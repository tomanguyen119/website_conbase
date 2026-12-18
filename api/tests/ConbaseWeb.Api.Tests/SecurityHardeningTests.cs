using System.Net;
using System.Net.Http.Json;
using ConbaseWeb.Api.Security;
using Dapper;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;

namespace ConbaseWeb.Api.Tests;

[Collection("api")]
public sealed class SecurityHardeningTests(ApiFactory f)
{
    private static async Task<HttpClient> Login(WebApplicationFactory<Program> app, string email, string password)
    {
        var c = app.CreateClient(new WebApplicationFactoryClientOptions { BaseAddress = new Uri("https://localhost"), HandleCookies = true });
        c.DefaultRequestHeaders.Add("X-Requested-With", "conbase-admin");
        var res = await c.PostAsJsonAsync("/api/admin/auth/login", new { email, password });
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        return c;
    }

    private async Task<string> NewSalesUser()
    {
        var email = $"sales-{Guid.NewGuid():N}"[..20] + "@example.test";
        await using var c = f.Sql();
        await c.ExecuteAsync("INSERT INTO web.AdminUser (Email, DisplayName, PasswordHash, Role) VALUES (@email, N'Sales test', @h, 'SALES')",
            new { email, h = Passwords.Hash("Sales#Passw0rd!x") });
        return email;
    }

    [Fact]
    public async Task Deactivating_a_user_ends_their_open_session()
    {
        var email = await NewSalesUser();
        var c = await Login(f, email, "Sales#Passw0rd!x");
        Assert.Equal(HttpStatusCode.OK, (await c.GetAsync("/api/admin/leads")).StatusCode);
        await using (var sql = f.Sql()) await sql.ExecuteAsync("UPDATE web.AdminUser SET IsActive = 0 WHERE Email = @email", new { email });
        Assert.Equal(HttpStatusCode.Unauthorized, (await c.GetAsync("/api/admin/leads")).StatusCode);
    }

    [Fact]
    public async Task Password_or_role_change_ends_open_sessions()
    {
        var email = await NewSalesUser();
        var a = await Login(f, email, "Sales#Passw0rd!x");
        var b = await Login(f, email, "Sales#Passw0rd!x");
        await using (var sql = f.Sql()) await sql.ExecuteAsync("UPDATE web.AdminUser SET PasswordHash = @h WHERE Email = @email", new { email, h = Passwords.Hash("New#Passw0rd!yz") });
        Assert.Equal(HttpStatusCode.Unauthorized, (await a.GetAsync("/api/admin/auth/me")).StatusCode);

        var email2 = await NewSalesUser();
        var c = await Login(f, email2, "Sales#Passw0rd!x");
        await using (var sql = f.Sql()) await sql.ExecuteAsync("UPDATE web.AdminUser SET Role = 'ADMIN' WHERE Email = @email2", new { email2 });
        Assert.Equal(HttpStatusCode.Unauthorized, (await c.GetAsync("/api/admin/auth/me")).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await b.GetAsync("/api/admin/auth/me")).StatusCode);
    }

    [Fact]
    public async Task Sessions_have_an_absolute_lifetime()
    {
        await using var app = f.WithWebHostBuilder(b => b.UseSetting("Security:AdminSessionMaxHours", "0"));
        var c = await Login(app, ApiFactory.AdminEmail, ApiFactory.AdminPassword);
        Assert.Equal(HttpStatusCode.Unauthorized, (await c.GetAsync("/api/admin/auth/me")).StatusCode);
    }

    [Fact]
    public async Task Confirmation_emails_to_one_address_are_capped_per_day()
    {
        await using var app = f.WithWebHostBuilder(b => b.UseSetting("Email:CustomerPerAddressPerDay", "2"));
        var client = app.CreateClient(new WebApplicationFactoryClientOptions { BaseAddress = new Uri("https://localhost") });
        var to = $"victim-{Guid.NewGuid():N}"[..20] + "@example.test";
        for (var i = 0; i < 4; i++)
        {
            var body = LeadApiTests.ValidLead("Cap " + i); body["email"] = to;
            Assert.Equal(HttpStatusCode.OK, (await client.PostAsJsonAsync("/api/leads", body)).StatusCode);
        }
        await using var c = f.Sql();
        Assert.Equal(2, await c.ExecuteScalarAsync<int>("SELECT COUNT(*) FROM web.EmailOutbox WHERE ToAddress = @to AND Kind = 'CUSTOMER'", new { to }));
        Assert.Equal(4, await c.ExecuteScalarAsync<int>("SELECT COUNT(*) FROM web.Lead WHERE Email = @to", new { to })); // leads are still saved
    }

    [Theory]
    [InlineData("203.0.113.10", "203.0.113.10")]
    [InlineData("::ffff:203.0.113.10", "203.0.113.10")]
    [InlineData("2001:db8:1:2:aaaa:bbbb:cccc:dddd", "2001:db8:1:2::/64")]
    [InlineData("2001:db8:1:2::1", "2001:db8:1:2::/64")]
    public void Rate_limit_key_groups_ipv6_by_64(string ip, string expected) => Assert.Equal(expected, ClientKey.For(IPAddress.Parse(ip)));
}
