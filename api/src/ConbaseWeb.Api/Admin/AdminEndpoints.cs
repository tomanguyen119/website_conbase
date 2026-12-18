using System.Security.Claims;
using ConbaseWeb.Api.Data;
using ConbaseWeb.Api.Leads;
using ConbaseWeb.Api.Security;
using Dapper;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;

namespace ConbaseWeb.Api.Admin;

public sealed record LoginRequest(string? Email, string? Password);
public sealed record LeadPatch(string? Status, int? AssignedToId, bool? Unassign, string? Note);
public sealed record ActivityRequest(string? Type, string? Note);

public static class AdminEndpoints
{
    private sealed record UserRow(int Id, string Email, string DisplayName, string PasswordHash, string Role, bool IsActive, int FailedLogins, DateTime? LockedUntil);

    public static void MapAdminEndpoints(this WebApplication app)
    {
        var auth = app.MapGroup("/api/admin/auth");
        auth.MapPost("/login", LoginAsync).RequireRateLimiting("login");
        auth.MapPost("/logout", async (HttpContext h) => { await h.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme); return Results.Ok(new { success = true }); }).RequireAuthorization();
        auth.MapGet("/me", (ClaimsPrincipal u) => Results.Ok(new { success = true, data = Me(u) })).RequireAuthorization();

        var g = app.MapGroup("/api/admin").RequireAuthorization();
        g.MapGet("/users", ListUsersAsync);
        g.MapGet("/leads", ListLeadsAsync);
        // CSV contains personal data: administrators only, never sales accounts.
        g.MapGet("/leads/export", ExportLeadsAsync).RequireAuthorization(p => p.RequireRole("ADMIN"));
        g.MapGet("/leads/{id:long}", GetLeadAsync);
        g.MapPatch("/leads/{id:long}", PatchLeadAsync);
        g.MapPost("/leads/{id:long}/activities", AddActivityAsync);
    }

    private static object Me(ClaimsPrincipal u) => new
    {
        id = int.Parse(u.FindFirstValue(ClaimTypes.NameIdentifier)!), email = u.FindFirstValue(ClaimTypes.Email), name = u.FindFirstValue(ClaimTypes.Name), role = u.FindFirstValue(ClaimTypes.Role),
    };
    private static int ActorId(ClaimsPrincipal u) => int.Parse(u.FindFirstValue(ClaimTypes.NameIdentifier)!);

    private static async Task<IResult> LoginAsync(LoginRequest r, HttpContext http, Db db, ILogger<LoginRequest> log)
    {
        var fail = Results.Json(new { success = false, error = "invalid_credentials" }, statusCode: 401);
        if (string.IsNullOrWhiteSpace(r.Email) || string.IsNullOrEmpty(r.Password) || r.Password.Length > 200) return fail;
        await using var c = await db.OpenAsync();
        var u = await c.QuerySingleOrDefaultAsync<UserRow>("SELECT Id, Email, DisplayName, PasswordHash, Role, IsActive, FailedLogins, LockedUntil FROM web.AdminUser WHERE Email = @e", new { e = r.Email.Trim().ToLowerInvariant() });
        if (u is null) { Passwords.Verify(r.Password, "pbkdf2$210000$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA="); return fail; } // equalise timing
        if (!u.IsActive) return fail;
        if (u.LockedUntil > DateTime.UtcNow) return Results.Json(new { success = false, error = "locked" }, statusCode: 423);
        if (!Passwords.Verify(r.Password, u.PasswordHash))
        {
            await c.ExecuteAsync("""
                UPDATE web.AdminUser SET FailedLogins = FailedLogins + 1,
                  LockedUntil = CASE WHEN FailedLogins + 1 >= 5 THEN DATEADD(MINUTE, 15, SYSUTCDATETIME()) ELSE LockedUntil END WHERE Id = @Id
                """, new { u.Id });
            log.LogWarning("Failed admin login for user {Id}", u.Id);
            return fail;
        }
        await c.ExecuteAsync("UPDATE web.AdminUser SET FailedLogins = 0, LockedUntil = NULL, LastLoginAt = SYSUTCDATETIME() WHERE Id = @Id", new { u.Id });
        var id = new ClaimsIdentity([new(ClaimTypes.NameIdentifier, u.Id.ToString()), new(ClaimTypes.Email, u.Email), new(ClaimTypes.Name, u.DisplayName), new(ClaimTypes.Role, u.Role),
            new(AdminSession.AuthTimeClaim, DateTimeOffset.UtcNow.ToUnixTimeSeconds().ToString()), new(AdminSession.StampClaim, AdminSession.Stamp(u.PasswordHash))],
            CookieAuthenticationDefaults.AuthenticationScheme);
        await http.SignInAsync(CookieAuthenticationDefaults.AuthenticationScheme, new ClaimsPrincipal(id));
        return Results.Ok(new { success = true, data = new { id = u.Id, email = u.Email, name = u.DisplayName, role = u.Role } });
    }

    private static async Task<IResult> ListUsersAsync(Db db)
    {
        await using var c = await db.OpenAsync();
        var rows = await c.QueryAsync("SELECT Id AS id, DisplayName AS name, Email AS email, Role AS role FROM web.AdminUser WHERE IsActive = 1 ORDER BY DisplayName");
        return Results.Ok(new { success = true, data = rows });
    }

    /// <summary>
    /// Priority score (0–100) from what the lead told us: request type, package, company size, legal entities, projects.
    /// HIGH ≥ 50, MEDIUM ≥ 25, LOW otherwise. Kept in SQL so the list can be filtered and sorted by it.
    /// </summary>
    internal const string ScoreSql = """
        (CASE l.Type WHEN 'QUOTE' THEN 20 WHEN 'DEMO' THEN 15 WHEN 'CONSULTATION' THEN 10 WHEN 'CALLBACK' THEN 10 ELSE 0 END
         + CASE l.Package WHEN 'CORPORATE' THEN 30 WHEN 'ENTERPRISE' THEN 25 WHEN 'PROFESSIONAL' THEN 15 WHEN 'STANDARD' THEN 10 ELSE 0 END
         + CASE l.CompanySize WHEN '1000+' THEN 25 WHEN '501-1000' THEN 20 WHEN '201-500' THEN 15 WHEN '51-200' THEN 8 ELSE 0 END
         + CASE l.LegalEntities WHEN '10+' THEN 15 WHEN '4-10' THEN 15 WHEN '2-3' THEN 8 ELSE 0 END
         + CASE l.ActiveProjects WHEN '50+' THEN 15 WHEN '21-50' THEN 12 WHEN '6-20' THEN 6 ELSE 0 END)
        """;
    private const string OverdueSql = "(CASE WHEN l.Status = 'NEW' AND l.CreatedAt < DATEADD(HOUR, -24, SYSUTCDATETIME()) THEN 1 ELSE 0 END)";
    private static readonly string[] Priorities = ["HIGH", "MEDIUM", "LOW"];

    private sealed record LeadFilter(string? Status, string? Like, string? Type, string? Package, string? Priority, bool Overdue);

    private static (LeadFilter? Filter, IResult? Error) ParseFilter(string? status, string? q, string? type, string? package, string? priority, bool? overdue)
    {
        if (status is not null && !LeadRules.Statuses.Contains(status)) return (null, Results.BadRequest(new { success = false, error = "invalid_status" }));
        if (type is not null && !LeadRules.Types.Contains(type)) return (null, Results.BadRequest(new { success = false, error = "invalid_type" }));
        if (package is not null && !LeadRules.Packages.Contains(package)) return (null, Results.BadRequest(new { success = false, error = "invalid_package" }));
        if (priority is not null && !Priorities.Contains(priority)) return (null, Results.BadRequest(new { success = false, error = "invalid_priority" }));
        var like = string.IsNullOrWhiteSpace(q) ? null : "%" + q.Trim().Replace("[", "[[]").Replace("%", "[%]").Replace("_", "[_]") + "%";
        return (new LeadFilter(status, like, type, package, priority, overdue == true), null);
    }

    private const string FilterWhere = $"""
        WHERE (@Status IS NULL OR l.Status = @Status) AND (@Type IS NULL OR l.Type = @Type) AND (@Package IS NULL OR l.Package = @Package)
          AND (@Overdue = 0 OR {OverdueSql} = 1)
          AND (@Priority IS NULL OR (CASE WHEN {ScoreSql} >= 50 THEN 'HIGH' WHEN {ScoreSql} >= 25 THEN 'MEDIUM' ELSE 'LOW' END) = @Priority)
          AND (@Like IS NULL OR l.Code LIKE @Like OR l.FullName LIKE @Like OR l.CompanyName LIKE @Like OR l.Email LIKE @Like OR l.Phone LIKE @Like)
        """;

    private static async Task<IResult> ListLeadsAsync(Db db, string? status, string? q, string? type, string? package, string? priority, bool? overdue, int page = 1, int pageSize = 25)
    {
        var (f, err) = ParseFilter(status, q, type, package, priority, overdue);
        if (f is null) return err!;
        page = Math.Max(1, page); pageSize = Math.Clamp(pageSize, 1, 100);
        await using var c = await db.OpenAsync();
        var args = new { f.Status, f.Like, f.Type, f.Package, f.Priority, f.Overdue, skip = (page - 1) * pageSize, take = pageSize };
        var total = await c.ExecuteScalarAsync<int>($"SELECT COUNT(*) FROM web.Lead l {FilterWhere}", args);
        var items = await c.QueryAsync($"""
            SELECT l.Id AS id, l.Code AS code, l.Type AS type, l.Status AS status, l.FullName AS fullName, l.CompanyName AS companyName, l.Phone AS phone, l.Email AS email,
                   l.Industry AS industry, l.Modules AS modules, l.Package AS package, l.LeadSource AS leadSource, l.Resource AS resource, l.Locale AS locale,
                   l.UtmSource AS utmSource, l.UtmCampaign AS utmCampaign, l.CreatedAt AS createdAt,
                   l.AssignedToId AS assignedToId, u.DisplayName AS assignedToName, {ScoreSql} AS score, CAST({OverdueSql} AS bit) AS overdue
            FROM web.Lead l LEFT JOIN web.AdminUser u ON u.Id = l.AssignedToId {FilterWhere}
            ORDER BY l.CreatedAt DESC, l.Id DESC OFFSET @skip ROWS FETCH NEXT @take ROWS ONLY
            """, args);
        var counts = await c.QueryAsync("SELECT Status AS status, COUNT(*) AS count FROM web.Lead GROUP BY Status");
        var overdueCount = await c.ExecuteScalarAsync<int>($"SELECT COUNT(*) FROM web.Lead l WHERE {OverdueSql} = 1");
        return Results.Ok(new { success = true, data = new { total, page, pageSize, items, counts, overdue = overdueCount } });
    }

    /// <summary>CSV (UTF-8 with BOM for Excel) of the filtered leads, newest first, at most 5,000 rows. Cells are protected against formula injection.</summary>
    private static async Task<IResult> ExportLeadsAsync(Db db, ClaimsPrincipal user, ILogger<LoginRequest> log, string? status, string? q, string? type, string? package, string? priority, bool? overdue)
    {
        var (f, err) = ParseFilter(status, q, type, package, priority, overdue);
        if (f is null) return err!;
        await using var c = await db.OpenAsync();
        var rows = await c.QueryAsync($"""
            SELECT TOP (5000) l.Code, l.CreatedAt, l.Type, l.Status, {ScoreSql} AS Score, l.FullName, l.CompanyName, l.JobTitle, l.Phone, l.Email, l.Industry,
                   l.CompanySize, l.ActiveProjects, l.LegalEntities, l.Package, l.Modules, l.Resource, l.LeadSource, l.Locale, l.SourcePage,
                   l.UtmSource, l.UtmMedium, l.UtmCampaign, u.DisplayName AS AssignedTo
            FROM web.Lead l LEFT JOIN web.AdminUser u ON u.Id = l.AssignedToId {FilterWhere}
            ORDER BY l.CreatedAt DESC, l.Id DESC
            """, new { f.Status, f.Like, f.Type, f.Package, f.Priority, f.Overdue });
        var sb = new System.Text.StringBuilder();
        string[] cols = ["Code", "CreatedAt", "Type", "Status", "Score", "FullName", "CompanyName", "JobTitle", "Phone", "Email", "Industry", "CompanySize",
            "ActiveProjects", "LegalEntities", "Package", "Modules", "Resource", "LeadSource", "Locale", "SourcePage", "UtmSource", "UtmMedium", "UtmCampaign", "AssignedTo"];
        sb.AppendLine(string.Join(",", cols));
        var n = 0;
        foreach (IDictionary<string, object?> r in rows)
        {
            sb.AppendLine(string.Join(",", cols.Select(k => Csv(r[k] is DateTime d ? d.ToString("yyyy-MM-dd HH:mm") : r[k]?.ToString()))));
            n++;
        }
        log.LogInformation("Lead CSV export by admin {Actor}: {Rows} rows", ActorId(user), n);
        var bytes = System.Text.Encoding.UTF8.GetPreamble().Concat(System.Text.Encoding.UTF8.GetBytes(sb.ToString())).ToArray();
        return Results.File(bytes, "text/csv; charset=utf-8", $"conbase-leads-{DateTime.UtcNow:yyyyMMdd-HHmm}.csv");
    }

    /// <summary>Quotes a CSV cell; a leading = + - @ (or tab/CR) is prefixed with ' so spreadsheets never evaluate it as a formula.</summary>
    public static string Csv(string? v)
    {
        if (string.IsNullOrEmpty(v)) return "";
        if ("=+-@\t\r".Contains(v[0])) v = "'" + v;
        return "\"" + v.Replace("\"", "\"\"") + "\"";
    }

    private static async Task<IResult> GetLeadAsync(long id, Db db)
    {
        await using var c = await db.OpenAsync();
        var lead = await c.QuerySingleOrDefaultAsync($"""
            SELECT l.Id AS id, l.Code AS code, l.Type AS type, l.Status AS status, l.FullName AS fullName, l.CompanyName AS companyName, l.JobTitle AS jobTitle,
                   l.Phone AS phone, l.Email AS email, l.Industry AS industry, l.CompanySize AS companySize, l.ActiveProjects AS activeProjects, l.Modules AS modules,
                   l.Package AS package, l.LegalEntities AS legalEntities, l.LeadSource AS leadSource, l.Resource AS resource,
                   {ScoreSql} AS score,
                   l.Requirements AS requirements, l.ContactTime AS contactTime, l.PreferredDate AS preferredDate, l.Locale AS locale, l.SourcePage AS sourcePage,
                   l.LandingPage AS landingPage, l.Referrer AS referrer, l.UtmSource AS utmSource, l.UtmMedium AS utmMedium, l.UtmCampaign AS utmCampaign,
                   l.UtmTerm AS utmTerm, l.UtmContent AS utmContent, l.ConsentVersion AS consentVersion, l.ConsentAt AS consentAt, l.CreatedAt AS createdAt,
                   l.UpdatedAt AS updatedAt, l.AssignedToId AS assignedToId, u.DisplayName AS assignedToName
            FROM web.Lead l LEFT JOIN web.AdminUser u ON u.Id = l.AssignedToId WHERE l.Id = @id
            """, new { id });
        if (lead is null) return Results.NotFound(new { success = false, error = "not_found" });
        var activities = await c.QueryAsync("""
            SELECT a.Id AS id, a.Type AS type, a.Note AS note, a.FromStatus AS fromStatus, a.ToStatus AS toStatus, a.CreatedAt AS createdAt, u.DisplayName AS actorName
            FROM web.LeadActivity a LEFT JOIN web.AdminUser u ON u.Id = a.ActorId WHERE a.LeadId = @id ORDER BY a.CreatedAt DESC, a.Id DESC
            """, new { id });
        var emails = await c.QueryAsync("SELECT Kind AS kind, Status AS status, Attempts AS attempts, CreatedAt AS createdAt, SentAt AS sentAt FROM web.EmailOutbox WHERE LeadId = @id ORDER BY Id", new { id });
        return Results.Ok(new { success = true, data = new { lead, activities, emails } });
    }

    private static async Task<IResult> PatchLeadAsync(long id, LeadPatch p, ClaimsPrincipal user, Db db)
    {
        if (p.Status is not null && !LeadRules.Statuses.Contains(p.Status)) return Results.BadRequest(new { success = false, errors = new { status = "invalid" } });
        var note = LeadRules.Clean(p.Note, 2000);
        await using var c = await db.OpenAsync();
        await using var tx = c.BeginTransaction();
        var cur = await c.QuerySingleOrDefaultAsync<(string Status, int? AssignedToId)>("SELECT Status, AssignedToId FROM web.Lead WITH (UPDLOCK) WHERE Id = @id", new { id }, tx);
        if (cur == default) return Results.NotFound(new { success = false, error = "not_found" });
        var actor = ActorId(user);
        if (p.Status is not null && p.Status != cur.Status)
        {
            await c.ExecuteAsync("UPDATE web.Lead SET Status = @s, UpdatedAt = SYSUTCDATETIME() WHERE Id = @id", new { s = p.Status, id }, tx);
            await c.ExecuteAsync("INSERT INTO web.LeadActivity (LeadId, Type, FromStatus, ToStatus, Note, ActorId) VALUES (@id, 'STATUS_CHANGE', @f, @t, @note, @actor)",
                new { id, f = cur.Status, t = p.Status, note, actor }, tx);
        }
        int? newAssignee = p.Unassign == true ? null : p.AssignedToId ?? cur.AssignedToId;
        if (newAssignee != cur.AssignedToId)
        {
            if (newAssignee is not null && await c.ExecuteScalarAsync<int>("SELECT COUNT(*) FROM web.AdminUser WHERE Id = @a AND IsActive = 1", new { a = newAssignee }, tx) == 0)
                return Results.BadRequest(new { success = false, errors = new { assignedToId = "invalid" } });
            await c.ExecuteAsync("UPDATE web.Lead SET AssignedToId = @a, UpdatedAt = SYSUTCDATETIME() WHERE Id = @id", new { a = newAssignee, id }, tx);
            var name = newAssignee is null ? "—" : await c.ExecuteScalarAsync<string>("SELECT DisplayName FROM web.AdminUser WHERE Id = @a", new { a = newAssignee }, tx);
            await c.ExecuteAsync("INSERT INTO web.LeadActivity (LeadId, Type, Note, ActorId) VALUES (@id, 'ASSIGNMENT', @n, @actor)", new { id, n = name, actor }, tx);
        }
        await tx.CommitAsync();
        return await GetLeadAsync(id, db);
    }

    private static async Task<IResult> AddActivityAsync(long id, ActivityRequest r, ClaimsPrincipal user, Db db)
    {
        if (r.Type is null || !LeadRules.ActivityTypes.Contains(r.Type)) return Results.BadRequest(new { success = false, errors = new { type = "invalid" } });
        var note = LeadRules.Clean(r.Note, 2000);
        if (note is null) return Results.BadRequest(new { success = false, errors = new { note = "required" } });
        await using var c = await db.OpenAsync();
        if (await c.ExecuteScalarAsync<int>("SELECT COUNT(*) FROM web.Lead WHERE Id = @id", new { id }) == 0) return Results.NotFound(new { success = false, error = "not_found" });
        await c.ExecuteAsync("INSERT INTO web.LeadActivity (LeadId, Type, Note, ActorId) VALUES (@id, @t, @note, @a); UPDATE web.Lead SET UpdatedAt = SYSUTCDATETIME() WHERE Id = @id",
            new { id, t = r.Type, note, a = ActorId(user) });
        return await GetLeadAsync(id, db);
    }
}
