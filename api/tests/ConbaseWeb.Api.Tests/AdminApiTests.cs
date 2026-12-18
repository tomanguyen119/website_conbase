using System.Net;
using System.Net.Http.Json;
using System.Text.Json;

namespace ConbaseWeb.Api.Tests;

[Collection("api")]
public sealed class AdminApiTests(ApiFactory f)
{
    private HttpClient NewClient()
    {
        var c = f.Https(cookies: true);
        c.DefaultRequestHeaders.Add("X-Requested-With", "conbase-admin");
        return c;
    }

    private async Task<HttpClient> LoggedIn()
    {
        var c = NewClient();
        var res = await c.PostAsJsonAsync("/api/admin/auth/login", new { email = ApiFactory.AdminEmail, password = ApiFactory.AdminPassword });
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        return c;
    }

    private async Task<long> CreateLead()
    {
        var res = await f.Https().PostAsJsonAsync("/api/leads", LeadApiTests.ValidLead("Admin flow " + Guid.NewGuid().ToString("N")[..6]));
        var code = (await res.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("data").GetProperty("code").GetString();
        await using var c = f.Sql();
        return await Dapper.SqlMapper.ExecuteScalarAsync<long>(c, "SELECT Id FROM web.Lead WHERE Code = @code", new { code });
    }

    [Theory]
    [InlineData("GET", "/api/admin/leads")]
    [InlineData("GET", "/api/admin/leads/1")]
    [InlineData("GET", "/api/admin/users")]
    [InlineData("GET", "/api/admin/auth/me")]
    public async Task Lead_data_is_not_publicly_accessible(string method, string url)
    {
        var res = await f.Https().SendAsync(new HttpRequestMessage(new HttpMethod(method), url));
        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task Wrong_password_is_refused_and_cookie_is_hardened()
    {
        var c = NewClient();
        var bad = await c.PostAsJsonAsync("/api/admin/auth/login", new { email = ApiFactory.AdminEmail, password = "wrong-password" });
        Assert.Equal(HttpStatusCode.Unauthorized, bad.StatusCode);
        var unknown = await c.PostAsJsonAsync("/api/admin/auth/login", new { email = "nobody@example.test", password = "whatever" });
        Assert.Equal(HttpStatusCode.Unauthorized, unknown.StatusCode);

        var ok = await c.PostAsJsonAsync("/api/admin/auth/login", new { email = ApiFactory.AdminEmail, password = ApiFactory.AdminPassword });
        Assert.Equal(HttpStatusCode.OK, ok.StatusCode);
        var cookie = ok.Headers.GetValues("Set-Cookie").Single(h => h.StartsWith("cbw_admin="));
        Assert.Contains("httponly", cookie, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("samesite=strict", cookie, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("path=/api/admin", cookie, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task State_changes_without_csrf_header_are_refused()
    {
        var c = await LoggedIn();
        var id = await CreateLead();
        var req = new HttpRequestMessage(HttpMethod.Patch, $"/api/admin/leads/{id}") { Content = JsonContent.Create(new { status = "WON" }) };
        req.Headers.Remove("X-Requested-With");
        c.DefaultRequestHeaders.Remove("X-Requested-With");
        var res = await c.SendAsync(req);
        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task Sales_workflow_status_assignment_and_contact_history()
    {
        var c = await LoggedIn();
        var id = await CreateLead();

        var list = await c.GetFromJsonAsync<JsonElement>("/api/admin/leads?status=NEW&pageSize=100");
        Assert.Contains(list.GetProperty("data").GetProperty("items").EnumerateArray(), x => x.GetProperty("id").GetInt64() == id);

        var me = (await c.GetFromJsonAsync<JsonElement>("/api/admin/auth/me")).GetProperty("data").GetProperty("id").GetInt32();
        var patched = await c.PatchAsJsonAsync($"/api/admin/leads/{id}", new { status = "CONTACTED", assignedToId = me, note = "Đã gọi lần 1" });
        Assert.Equal(HttpStatusCode.OK, patched.StatusCode);
        var lead = (await patched.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("data");
        Assert.Equal("CONTACTED", lead.GetProperty("lead").GetProperty("status").GetString());
        Assert.Equal(me, lead.GetProperty("lead").GetProperty("assignedToId").GetInt32());

        var act = await c.PostAsJsonAsync($"/api/admin/leads/{id}/activities", new { type = "CALL", note = "Khách hẹn demo tuần sau" });
        Assert.Equal(HttpStatusCode.OK, act.StatusCode);
        var detail = (await act.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("data");
        var types = detail.GetProperty("activities").EnumerateArray().Select(a => a.GetProperty("type").GetString()).ToList();
        Assert.Contains("CREATED", types); Assert.Contains("STATUS_CHANGE", types); Assert.Contains("ASSIGNMENT", types); Assert.Contains("CALL", types);

        foreach (var s in new[] { "QUALIFIED", "DEMO_SCHEDULED", "PROPOSAL_SENT", "NEGOTIATION", "WON", "LOST" })
            Assert.Equal(HttpStatusCode.OK, (await c.PatchAsJsonAsync($"/api/admin/leads/{id}", new { status = s })).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await c.PatchAsJsonAsync($"/api/admin/leads/{id}", new { status = "DELETED" })).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await c.PostAsJsonAsync($"/api/admin/leads/{id}/activities", new { type = "CALL", note = "" })).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await c.GetAsync("/api/admin/leads/999999999")).StatusCode);

        var search = await c.GetFromJsonAsync<JsonElement>("/api/admin/leads?q=%25'%20OR%201=1--");
        Assert.Equal(0, search.GetProperty("data").GetProperty("total").GetInt32());

        Assert.Equal(HttpStatusCode.OK, (await c.PostAsync("/api/admin/auth/logout", null)).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await c.GetAsync("/api/admin/leads")).StatusCode);
    }
}
