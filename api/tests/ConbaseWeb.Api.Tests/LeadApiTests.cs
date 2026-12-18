using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using ConbaseWeb.Api.Email;
using Dapper;
using Microsoft.Extensions.DependencyInjection;

namespace ConbaseWeb.Api.Tests;

[Collection("api")]
public sealed class LeadApiTests(ApiFactory f)
{
    public static Dictionary<string, object?> ValidLead(string? marker = null) => new()
    {
        ["type"] = "CONSULTATION", ["fullName"] = marker ?? "Nguyễn Văn Kiểm Thử", ["companyName"] = "Công ty Demo Xây dựng", ["jobTitle"] = "Giám đốc",
        ["phone"] = "0901 234 567", ["email"] = "Test.User@Example.test", ["industry"] = "GENERAL_CONTRACTOR", ["companySize"] = "51-200",
        ["activeProjects"] = "6-20", ["modules"] = new[] { "COST", "ESTIMATION" }, ["requirements"] = "Cần kiểm soát chi phí theo WBS.",
        ["contactTime"] = "MORNING", ["consent"] = true, ["consentVersion"] = "2026-12-v2", ["locale"] = "vi", ["sourcePage"] = "/vi/dang-ky-tu-van",
        ["website"] = "", ["elapsedMs"] = 15000, ["utmSource"] = "google", ["utmCampaign"] = "erp-q4", ["landingPage"] = "/vi/giai-phap/du-toan",
    };

    private static async Task<JsonElement> Json(HttpResponseMessage r) => (await r.Content.ReadFromJsonAsync<JsonElement>())!;

    [Fact]
    public async Task Valid_lead_is_saved_with_code_attribution_consent_and_queued_emails()
    {
        var client = f.Https();
        var res = await client.PostAsJsonAsync("/api/leads", ValidLead());
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var code = (await Json(res)).GetProperty("data").GetProperty("code").GetString()!;
        Assert.Matches(@"^LD-\d{4}-\d{6}$", code);

        await using var c = f.Sql();
        var lead = await c.QuerySingleAsync("SELECT * FROM web.Lead WHERE Code = @code", new { code });
        Assert.Equal("NEW", (string)lead.Status);
        Assert.Equal("test.user@example.test", (string)lead.Email);
        Assert.Equal("COST,ESTIMATION", (string)lead.Modules);
        Assert.Equal("google", (string)lead.UtmSource);
        Assert.Equal("/vi/giai-phap/du-toan", (string)lead.LandingPage);
        Assert.Equal("2026-12-v2", (string)lead.ConsentVersion);
        Assert.NotNull(lead.ConsentAt);
        Assert.Equal(64, ((string)lead.IpHash).Length); // hashed, never the raw IP
        var kinds = (await c.QueryAsync<string>("SELECT Kind FROM web.EmailOutbox WHERE LeadId = @Id ORDER BY Kind", new { lead.Id })).ToList();
        Assert.Equal(["CUSTOMER", "SALES"], kinds);
        Assert.Equal(1, await c.ExecuteScalarAsync<int>("SELECT COUNT(*) FROM web.LeadActivity WHERE LeadId = @Id AND Type = 'CREATED'", new { lead.Id }));
    }

    [Fact]
    public async Task Outbox_worker_delivers_customer_and_sales_emails()
    {
        var client = f.Https();
        var res = await client.PostAsJsonAsync("/api/leads", ValidLead("Email <b>Worker</b>"));
        var code = (await Json(res)).GetProperty("data").GetProperty("code").GetString()!;
        var worker = f.Services.GetRequiredService<EmailOutboxWorker>();
        while (await worker.ProcessBatchAsync() > 0) { }

        await using var c = f.Sql();
        var statuses = (await c.QueryAsync<string>("SELECT o.Status FROM web.EmailOutbox o JOIN web.Lead l ON l.Id = o.LeadId WHERE l.Code = @code", new { code })).ToList();
        Assert.All(statuses, s => Assert.Equal("SENT", s));
        var mails = f.Mails().Where(m => m.Body.Contains(code)).ToList();
        Assert.Contains(mails, m => m.Headers.Contains("To: test.user@example.test"));
        Assert.Contains(mails, m => m.Headers.Contains("To: sales@example.test"));
        // user input is HTML-encoded in e-mails
        Assert.DoesNotContain(mails, m => m.Body.Contains("<b>Worker</b>"));
        Assert.Contains(mails, m => m.Body.Contains("&lt;b&gt;Worker&lt;/b&gt;"));
    }

    [Fact]
    public async Task Quote_lead_from_pricing_page_stores_package_legal_entities_and_source()
    {
        var body = ValidLead("Báo giá Enterprise");
        body["type"] = "QUOTE"; body["package"] = "ENTERPRISE"; body["legalEntities"] = "2-3"; body["leadSource"] = "PRICING_PAGE";
        body["sourcePage"] = "/vi/bang-gia/nhan-bao-gia";
        var res = await f.Https().PostAsJsonAsync("/api/leads", body);
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var code = (await Json(res)).GetProperty("data").GetProperty("code").GetString()!;
        await using var c = f.Sql();
        var lead = await c.QuerySingleAsync("SELECT Type, Package, LegalEntities, LeadSource FROM web.Lead WHERE Code = @code", new { code });
        Assert.Equal("QUOTE", (string)lead.Type);
        Assert.Equal("ENTERPRISE", (string)lead.Package);
        Assert.Equal("2-3", (string)lead.LegalEntities);
        Assert.Equal("PRICING_PAGE", (string)lead.LeadSource);
    }

    [Theory]
    [InlineData(null, "required")]
    [InlineData("PLATINUM", "invalid")]
    public async Task Quote_lead_requires_a_known_package(string? package, string error)
    {
        var body = ValidLead(); body["type"] = "QUOTE"; body["package"] = package;
        var res = await f.Https().PostAsJsonAsync("/api/leads", body);
        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
        Assert.Equal(error, (await Json(res)).GetProperty("errors").GetProperty("package").GetString());
    }

    [Fact]
    public async Task Website_leads_default_to_website_source()
    {
        var res = await f.Https().PostAsJsonAsync("/api/leads", ValidLead("Nguồn mặc định"));
        var code = (await Json(res)).GetProperty("data").GetProperty("code").GetString()!;
        await using var c = f.Sql();
        Assert.Equal("WEBSITE", await c.ExecuteScalarAsync<string>("SELECT LeadSource FROM web.Lead WHERE Code = @code", new { code }));
    }

    [Theory]
    [InlineData("fullName", "", "required")]
    [InlineData("email", "not-an-email", "invalid")]
    [InlineData("phone", "12ab", "invalid")]
    [InlineData("industry", "HACKER", "invalid")]
    [InlineData("type", "OTHER", "invalid")]
    [InlineData("leadSource", "ADS", "invalid")]
    [InlineData("legalEntities", "many", "invalid")]
    public async Task Invalid_fields_are_rejected(string field, string value, string error)
    {
        var body = ValidLead(); body[field] = value;
        var res = await f.Https().PostAsJsonAsync("/api/leads", body);
        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
        Assert.Equal(error, (await Json(res)).GetProperty("errors").GetProperty(field).GetString());
    }

    [Fact]
    public async Task Work_and_assets_modules_are_accepted_and_unknown_modules_are_rejected()
    {
        var body = ValidLead(); body["modules"] = new[] { "WORK", "PROJECT", "ASSETS" };
        var ok = await f.Https().PostAsJsonAsync("/api/leads", body);
        Assert.Equal(HttpStatusCode.OK, ok.StatusCode);
        var code = (await Json(ok)).GetProperty("data").GetProperty("code").GetString()!;
        await using var c = f.Sql();
        Assert.Equal("WORK,PROJECT,ASSETS", await c.ExecuteScalarAsync<string>("SELECT Modules FROM web.Lead WHERE Code = @code", new { code }));

        // the modules added later (quality & safety, BIM, documents, subcontracts, approvals, accounting, portals, carbon) – all 21 codes fit the column
        body = ValidLead(); body["modules"] = new[] { "BIDDING", "ESTIMATION", "PROJECT", "WORK", "CONSTRUCTION", "QUALITY", "BIM", "DOCUMENTS", "ASSETS", "PROCUREMENT", "SUBCONTRACTS", "MATERIALS",
            "CONTRACTS", "APPROVALS", "COST", "FINANCE", "ACCOUNTING", "PORTALS", "CARBON", "REPORTING", "AI" };
        var all = await f.Https().PostAsJsonAsync("/api/leads", body);
        Assert.Equal(HttpStatusCode.OK, all.StatusCode);
        var allCode = (await Json(all)).GetProperty("data").GetProperty("code").GetString()!;
        var stored = await c.ExecuteScalarAsync<string>("SELECT Modules FROM web.Lead WHERE Code = @code", new { code = allCode });
        Assert.Equal(21, stored!.Split(',').Length);
        Assert.Contains("ACCOUNTING", stored); Assert.Contains("PORTALS", stored); Assert.Contains("SUBCONTRACTS", stored); Assert.Contains("DOCUMENTS", stored);

        body = ValidLead(); body["modules"] = new[] { "TASKS" };
        var bad = await f.Https().PostAsJsonAsync("/api/leads", body);
        Assert.Equal(HttpStatusCode.BadRequest, bad.StatusCode);
        Assert.Equal("invalid", (await Json(bad)).GetProperty("errors").GetProperty("modules").GetString());
    }

    [Fact]
    public async Task Consent_and_modules_are_required()
    {
        var body = ValidLead(); body["consent"] = false; body["modules"] = Array.Empty<string>();
        var res = await f.Https().PostAsJsonAsync("/api/leads", body);
        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
        var errors = (await Json(res)).GetProperty("errors");
        Assert.Equal("required", errors.GetProperty("consent").GetString());
        Assert.Equal("required", errors.GetProperty("modules").GetString());
    }

    [Theory]
    [InlineData("website", "http://spam.example")]
    [InlineData("elapsedMs", 300)]
    public async Task Spam_signals_are_rejected_and_not_stored(string field, object value)
    {
        var marker = "Spam " + Guid.NewGuid().ToString("N")[..8];
        var body = ValidLead(marker); body[field] = value;
        var res = await f.Https().PostAsJsonAsync("/api/leads", body);
        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
        await using var c = f.Sql();
        Assert.Equal(0, await c.ExecuteScalarAsync<int>("SELECT COUNT(*) FROM web.Lead WHERE FullName = @marker", new { marker }));
    }

    [Fact]
    public async Task Sql_injection_payload_is_stored_as_plain_text()
    {
        var payload = "Robert'); DROP TABLE web.Lead;--";
        var res = await f.Https().PostAsJsonAsync("/api/leads", ValidLead(payload));
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        await using var c = f.Sql();
        Assert.Equal(1, await c.ExecuteScalarAsync<int>("SELECT COUNT(*) FROM web.Lead WHERE FullName = @payload", new { payload }));
    }

    [Fact]
    public async Task Non_json_form_post_is_refused()
    {
        var res = await f.Https().PostAsync("/api/leads", new FormUrlEncodedContent(new Dictionary<string, string> { ["fullName"] = "x" }));
        // The JSON-only endpoint does not match a form post (no HTML-form CSRF / no binding): the request falls through to 404/415.
        Assert.True(res.StatusCode is HttpStatusCode.UnsupportedMediaType or HttpStatusCode.BadRequest or HttpStatusCode.NotFound, $"got {res.StatusCode}");
        Assert.False(res.IsSuccessStatusCode);
    }

    [Fact]
    public async Task Responses_carry_security_headers()
    {
        var res = await f.Https().GetAsync("/api/health");
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        Assert.Equal("nosniff", res.Headers.GetValues("X-Content-Type-Options").Single());
        Assert.Equal("DENY", res.Headers.GetValues("X-Frame-Options").Single());
        Assert.Contains("noindex", res.Headers.GetValues("X-Robots-Tag").Single());
        Assert.False(res.Headers.Contains("Server"));
    }
}
