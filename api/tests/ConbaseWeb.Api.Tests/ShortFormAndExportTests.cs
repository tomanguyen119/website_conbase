using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using ConbaseWeb.Api.Admin;
using ConbaseWeb.Api.Security;
using Dapper;

namespace ConbaseWeb.Api.Tests;

[Collection("api")]
public sealed class ShortFormAndExportTests(ApiFactory f)
{
    private static Dictionary<string, object?> Short(string type, string name) => new()
    {
        ["type"] = type, ["fullName"] = name, ["consent"] = true, ["consentVersion"] = "2026-12-v2", ["locale"] = "vi",
        ["sourcePage"] = "/vi", ["website"] = "", ["elapsedMs"] = 5000,
    };

    private static async Task<string> Code(HttpResponseMessage r) =>
        (await r.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("data").GetProperty("code").GetString()!;

    private async Task<HttpClient> Login(string email, string password)
    {
        var c = f.Https(cookies: true);
        c.DefaultRequestHeaders.Add("X-Requested-With", "conbase-admin");
        var res = await c.PostAsJsonAsync("/api/admin/auth/login", new { email, password });
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        return c;
    }

    [Fact]
    public async Task Callback_needs_only_name_phone_and_consent_and_sends_no_customer_email()
    {
        var body = Short("CALLBACK", "Gọi lại " + Guid.NewGuid().ToString("N")[..6]); body["phone"] = "0912 345 678";
        var res = await f.Https().PostAsJsonAsync("/api/leads", body);
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var code = await Code(res);
        await using var c = f.Sql();
        var lead = await c.QuerySingleAsync("SELECT Id, Type, Phone, Email, CompanyName, Modules FROM web.Lead WHERE Code = @code", new { code });
        Assert.Equal("CALLBACK", (string)lead.Type);
        Assert.Null(lead.Email); Assert.Null(lead.CompanyName); Assert.Null(lead.Modules);
        var kinds = (await c.QueryAsync<string>("SELECT Kind FROM web.EmailOutbox WHERE LeadId = @Id", new { lead.Id })).ToList();
        Assert.Equal(["SALES"], kinds);
    }

    [Fact]
    public async Task Callback_without_phone_is_rejected()
    {
        var res = await f.Https().PostAsJsonAsync("/api/leads", Short("CALLBACK", "Thiếu số"));
        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
        Assert.Equal("required", (await res.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("errors").GetProperty("phone").GetString());
    }

    [Theory]
    [InlineData("cost-control-checklist", HttpStatusCode.OK)]
    [InlineData("unknown-file", HttpStatusCode.BadRequest)]
    public async Task Resource_download_needs_email_company_and_a_known_resource(string resource, HttpStatusCode expected)
    {
        var body = Short("RESOURCE", "Tải tài liệu"); body["email"] = "res@example.test"; body["companyName"] = "Công ty Tài liệu"; body["resource"] = resource;
        var res = await f.Https().PostAsJsonAsync("/api/leads", body);
        Assert.Equal(expected, res.StatusCode);
        if (expected == HttpStatusCode.OK)
        {
            await using var c = f.Sql();
            Assert.Equal(resource, await c.ExecuteScalarAsync<string>("SELECT Resource FROM web.Lead WHERE Code = @code", new { code = await Code(res) }));
        }
    }

    [Fact]
    public async Task Lead_list_filters_by_type_and_priority_and_scores_quotes()
    {
        var q = LeadApiTests.ValidLead("Ưu tiên cao " + Guid.NewGuid().ToString("N")[..6]);
        q["type"] = "QUOTE"; q["package"] = "CORPORATE"; q["companySize"] = "1000+"; q["legalEntities"] = "4-10";
        var code = await Code(await f.Https().PostAsJsonAsync("/api/leads", q));
        var admin = await Login(ApiFactory.AdminEmail, ApiFactory.AdminPassword);
        var list = await admin.GetFromJsonAsync<JsonElement>("/api/admin/leads?type=QUOTE&priority=HIGH&pageSize=100");
        var items = list.GetProperty("data").GetProperty("items").EnumerateArray().ToList();
        Assert.Contains(items, i => i.GetProperty("code").GetString() == code && i.GetProperty("score").GetInt32() >= 50);
        Assert.All(items, i => Assert.Equal("QUOTE", i.GetProperty("type").GetString()));
        Assert.Equal(HttpStatusCode.BadRequest, (await admin.GetAsync("/api/admin/leads?priority=URGENT")).StatusCode);
    }

    [Fact]
    public async Task Csv_export_is_admin_only_and_neutralises_formulas()
    {
        var evil = LeadApiTests.ValidLead("=HYPERLINK(\"http://x\")"); evil["companyName"] = "+cmd|' /C calc'!A0";
        var code = await Code(await f.Https().PostAsJsonAsync("/api/leads", evil));

        Assert.Equal(HttpStatusCode.Unauthorized, (await f.Https().GetAsync("/api/admin/leads/export")).StatusCode);

        await using (var c = f.Sql())
            await c.ExecuteAsync("IF NOT EXISTS (SELECT 1 FROM web.AdminUser WHERE Email = 'sales@example.test') INSERT INTO web.AdminUser (Email, DisplayName, PasswordHash, Role) VALUES ('sales@example.test', N'Sales', @h, 'SALES')",
                new { h = Passwords.Hash("Sales#Passw0rd!x") });
        var sales = await Login("sales@example.test", "Sales#Passw0rd!x");
        Assert.Equal(HttpStatusCode.Forbidden, (await sales.GetAsync("/api/admin/leads/export")).StatusCode);

        var admin = await Login(ApiFactory.AdminEmail, ApiFactory.AdminPassword);
        var res = await admin.GetAsync("/api/admin/leads/export");
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        Assert.Equal("text/csv", res.Content.Headers.ContentType?.MediaType);
        var csv = await res.Content.ReadAsStringAsync();
        var line = csv.Split('\n').Single(l => l.Contains(code));
        Assert.Contains("\"'=HYPERLINK(\"\"http://x\"\")\"", line);
        Assert.Contains("\"'+cmd|' /C calc'!A0\"", line);
    }

    [Theory]
    [InlineData(null, "")]
    [InlineData("abc", "\"abc\"")]
    [InlineData("-1", "\"'-1\"")]
    [InlineData("@x", "\"'@x\"")]
    [InlineData("a\"b", "\"a\"\"b\"")]
    public void Csv_cells_are_quoted_and_escaped(string? input, string expected) => Assert.Equal(expected, AdminEndpoints.Csv(input));
}
