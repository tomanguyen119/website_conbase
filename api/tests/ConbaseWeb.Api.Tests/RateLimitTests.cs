using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Hosting;

namespace ConbaseWeb.Api.Tests;

[Collection("api")]
public sealed class RateLimitTests(ApiFactory f)
{
    [Fact]
    public async Task Lead_endpoint_is_rate_limited_per_client()
    {
        await using var limited = f.WithWebHostBuilder(b => { b.UseSetting("RateLimit:LeadPerWindow", "3"); b.UseSetting("Database:RunMigrations", "false"); });
        var c = limited.CreateClient(new Microsoft.AspNetCore.Mvc.Testing.WebApplicationFactoryClientOptions { BaseAddress = new Uri("https://localhost") });
        var codes = new List<HttpStatusCode>();
        for (var i = 0; i < 5; i++) codes.Add((await c.PostAsJsonAsync("/api/leads", LeadApiTests.ValidLead("Rate " + i))).StatusCode);
        Assert.Equal(3, codes.Count(s => s == HttpStatusCode.OK));
        Assert.Equal(HttpStatusCode.TooManyRequests, codes[^1]);
    }

    [Fact]
    public async Task Login_endpoint_is_rate_limited_per_client()
    {
        await using var limited = f.WithWebHostBuilder(b => { b.UseSetting("RateLimit:LoginPerWindow", "2"); b.UseSetting("Database:RunMigrations", "false"); });
        var c = limited.CreateClient(new Microsoft.AspNetCore.Mvc.Testing.WebApplicationFactoryClientOptions { BaseAddress = new Uri("https://localhost") });
        c.DefaultRequestHeaders.Add("X-Requested-With", "conbase-admin");
        var codes = new List<HttpStatusCode>();
        for (var i = 0; i < 3; i++) codes.Add((await c.PostAsJsonAsync("/api/admin/auth/login", new { email = "nobody@example.test", password = "wrong" })).StatusCode);
        Assert.Equal([HttpStatusCode.Unauthorized, HttpStatusCode.Unauthorized, HttpStatusCode.TooManyRequests], codes);
    }
}
