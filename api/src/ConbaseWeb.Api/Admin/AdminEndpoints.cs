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
        var id = new ClaimsIdentity([new(ClaimTypes.NameIdentifier, u.Id.ToString()), new(ClaimTypes.Email, u.Email), new(ClaimTypes.Name, u.DisplayName), new(ClaimTypes.Role, u.Role)],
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

    private static async Task<IResult> ListLeadsAsync(Db db, string? status, string? q, int page = 1, int pageSize = 25)
    {
        if (status is not null && !LeadRules.Statuses.Contains(status)) return Results.BadRequest(new { success = false, error = "invalid_status" });
        page = Math.Max(1, page); pageSize = Math.Clamp(pageSize, 1, 100);
        var like = string.IsNullOrWhiteSpace(q) ? null : "%" + q.Trim().Replace("[", "[[]").Replace("%", "[%]").Replace("_", "[_]") + "%";
        await using var c = await db.OpenAsync();
        const string where = "WHERE (@status IS NULL OR l.Status = @status) AND (@like IS NULL OR l.Code LIKE @like OR l.FullName LIKE @like OR l.CompanyName LIKE @like OR l.Email LIKE @like OR l.Phone LIKE @like)";
        var args = new { status, like, skip = (page - 1) * pageSize, take = pageSize };
        var total = await c.ExecuteScalarAsync<int>($"SELECT COUNT(*) FROM web.Lead l {where}", args);
        var items = await c.QueryAsync($"""
            SELECT l.Id AS id, l.Code AS code, l.Type AS type, l.Status AS status, l.FullName AS fullName, l.CompanyName AS companyName, l.Phone AS phone, l.Email AS email,
                   l.Industry AS industry, l.Modules AS modules, l.Package AS package, l.LeadSource AS leadSource, l.Locale AS locale, l.UtmSource AS utmSource, l.UtmCampaign AS utmCampaign, l.CreatedAt AS createdAt,
                   l.AssignedToId AS assignedToId, u.DisplayName AS assignedToName
            FROM web.Lead l LEFT JOIN web.AdminUser u ON u.Id = l.AssignedToId {where}
            ORDER BY l.CreatedAt DESC, l.Id DESC OFFSET @skip ROWS FETCH NEXT @take ROWS ONLY
            """, args);
        var counts = await c.QueryAsync("SELECT Status AS status, COUNT(*) AS count FROM web.Lead GROUP BY Status");
        return Results.Ok(new { success = true, data = new { total, page, pageSize, items, counts } });
    }

    private static async Task<IResult> GetLeadAsync(long id, Db db)
    {
        await using var c = await db.OpenAsync();
        var lead = await c.QuerySingleOrDefaultAsync("""
            SELECT l.Id AS id, l.Code AS code, l.Type AS type, l.Status AS status, l.FullName AS fullName, l.CompanyName AS companyName, l.JobTitle AS jobTitle,
                   l.Phone AS phone, l.Email AS email, l.Industry AS industry, l.CompanySize AS companySize, l.ActiveProjects AS activeProjects, l.Modules AS modules,
                   l.Package AS package, l.LegalEntities AS legalEntities, l.LeadSource AS leadSource,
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
