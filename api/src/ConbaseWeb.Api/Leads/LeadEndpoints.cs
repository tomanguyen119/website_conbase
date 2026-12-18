using ConbaseWeb.Api.Data;
using ConbaseWeb.Api.Email;
using ConbaseWeb.Api.Security;
using Dapper;
using Microsoft.Extensions.Options;

namespace ConbaseWeb.Api.Leads;

public static class LeadEndpoints
{
    public static void MapLeadEndpoints(this WebApplication app)
    {
        app.MapPost("/api/leads", CreateAsync).RequireRateLimiting("lead").DisableAntiforgery();
    }

    private static async Task<IResult> CreateAsync(LeadRequest? r, HttpContext http, Db db, IpHasher ipHasher, IOptions<EmailOptions> emailOptions, ILogger<LeadRequest> log, CancellationToken ct)
    {
        if (r is null) return Results.BadRequest(new { success = false, errors = new { form = "invalid" } });
        // Anti-spam: honeypot field must be empty and the form must not be submitted implausibly fast.
        if (!string.IsNullOrEmpty(r.Website) || r.ElapsedMs < LeadRules.MinFillMs)
        {
            log.LogInformation("Lead rejected by anti-spam (honeypot: {Hp}, elapsed: {Ms}ms)", !string.IsNullOrEmpty(r.Website), r.ElapsedMs);
            return Results.BadRequest(new { success = false, errors = new { form = "rejected" } });
        }
        var errors = LeadRules.Validate(r);
        if (errors.Count > 0) return Results.BadRequest(new { success = false, errors });

        var now = DateTime.UtcNow;
        var modules = r.Modules is { Length: > 0 } ? string.Join(",", r.Modules.Distinct()) : null;
        await using var c = await db.OpenAsync(ct);
        await using var tx = c.BeginTransaction();
        var seq = await c.ExecuteScalarAsync<int>("SELECT NEXT VALUE FOR web.LeadCodeSeq", transaction: tx);
        var code = $"LD-{now:yyyy}-{seq:D6}";
        var p = new
        {
            code, type = r.Type, fullName = LeadRules.Clean(r.FullName, 120), companyName = LeadRules.Clean(r.CompanyName, 200), jobTitle = LeadRules.Clean(r.JobTitle, 120),
            phone = LeadRules.Clean(r.Phone, 30), email = LeadRules.Clean(r.Email, 200)?.ToLowerInvariant(), industry = r.Industry, companySize = r.CompanySize,
            activeProjects = LeadRules.Clean(r.ActiveProjects, 20), modules, requirements = LeadRules.Clean(r.Requirements, 2000), contactTime = LeadRules.Clean(r.ContactTime, 20),
            preferredDate = string.IsNullOrWhiteSpace(r.PreferredDate) ? (DateTime?)null : DateTime.ParseExact(r.PreferredDate, "yyyy-MM-dd", null),
            locale = r.Locale, sourcePage = LeadRules.Clean(r.SourcePage, 300), landingPage = LeadRules.Clean(r.LandingPage, 300), referrer = LeadRules.Clean(r.Referrer, 500),
            utmSource = LeadRules.Clean(r.UtmSource, 100), utmMedium = LeadRules.Clean(r.UtmMedium, 100), utmCampaign = LeadRules.Clean(r.UtmCampaign, 150),
            utmTerm = LeadRules.Clean(r.UtmTerm, 150), utmContent = LeadRules.Clean(r.UtmContent, 150), consentVersion = r.ConsentVersion!.Trim(), consentAt = now,
            ipHash = ipHasher.Hash(http.Connection.RemoteIpAddress?.ToString()), userAgent = LeadRules.Clean(http.Request.Headers.UserAgent.ToString(), 300), createdAt = now,
            package = r.Package, legalEntities = r.LegalEntities, leadSource = r.LeadSource ?? "WEBSITE", resource = r.Resource,
        };
        var id = await c.ExecuteScalarAsync<long>("""
            INSERT INTO web.Lead (Code, Type, FullName, CompanyName, JobTitle, Phone, Email, Industry, CompanySize, ActiveProjects, Modules, Requirements, ContactTime,
              PreferredDate, Locale, SourcePage, LandingPage, Referrer, UtmSource, UtmMedium, UtmCampaign, UtmTerm, UtmContent, ConsentVersion, ConsentAt, IpHash, UserAgent, CreatedAt, UpdatedAt,
              Package, LegalEntities, LeadSource, Resource)
            OUTPUT INSERTED.Id
            VALUES (@code, @type, @fullName, @companyName, @jobTitle, @phone, @email, @industry, @companySize, @activeProjects, @modules, @requirements, @contactTime,
              @preferredDate, @locale, @sourcePage, @landingPage, @referrer, @utmSource, @utmMedium, @utmCampaign, @utmTerm, @utmContent, @consentVersion, @consentAt, @ipHash, @userAgent, @createdAt, @createdAt,
              @package, @legalEntities, @leadSource, @resource)
            """, p, tx);
        await c.ExecuteAsync("INSERT INTO web.LeadActivity (LeadId, Type, ToStatus, Note) VALUES (@id, 'CREATED', 'NEW', @note)",
            new { id, note = string.Join(" · ", new[] { r.Type, r.Package, r.Resource, r.Package is null ? null : p.leadSource, p.sourcePage }.Where(x => !string.IsNullOrEmpty(x))) }, tx);

        var o = emailOptions.Value;
        if (o.Enabled)
        {
            var d = new LeadEmailData(code, r.Type!, p.fullName!, p.companyName, p.jobTitle, p.phone, p.email, p.industry, p.companySize, p.activeProjects, modules,
                p.requirements, p.contactTime, r.PreferredDate, p.locale!, p.sourcePage, p.utmSource, p.utmCampaign, now,
                p.package, p.legalEntities, p.leadSource, p.resource);
            var queue = new List<(string Kind, string To, string Subject, string Html)>();
            // Cap confirmation e-mails per recipient: anyone can type someone else's address into the form.
            if (p.email is not null && await c.ExecuteScalarAsync<int>(
                    "SELECT COUNT(*) FROM web.EmailOutbox WHERE ToAddress = @email AND Kind = 'CUSTOMER' AND CreatedAt > DATEADD(HOUR, -24, SYSUTCDATETIME())",
                    new { p.email }, tx) < o.CustomerPerAddressPerDay)
            {
                var cust = EmailTemplates.Customer(d);
                queue.Add(("CUSTOMER", p.email, cust.Subject, cust.Html));
            }
            var sales = EmailTemplates.Sales(d, o.AdminUrl);
            foreach (var to in o.SalesRecipients.Where(x => !string.IsNullOrWhiteSpace(x))) queue.Add(("SALES", to.Trim(), sales.Subject, sales.Html));
            foreach (var m in queue)
                await c.ExecuteAsync("INSERT INTO web.EmailOutbox (LeadId, Kind, ToAddress, Subject, BodyHtml) VALUES (@id, @Kind, @To, @Subject, @Html)",
                    new { id, m.Kind, m.To, m.Subject, m.Html }, tx);
        }
        await tx.CommitAsync(ct);
        log.LogInformation("Lead {Code} created ({Type})", code, r.Type);
        return Results.Ok(new { success = true, data = new { code } });
    }
}
