using Dapper;
using System.Net;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.SqlClient;

namespace ConbaseWeb.Api.Tests;

/// <summary>
/// Runs the real API against a real SQL Server database given by TEST_SQL_CONNECTION (a dedicated, disposable test database).
/// The web.* tables are emptied before the test run; nothing outside that schema is touched.
/// </summary>
public sealed class ApiFactory : WebApplicationFactory<Program>
{
    public static readonly string ConnectionString = Environment.GetEnvironmentVariable("TEST_SQL_CONNECTION")
        ?? throw new InvalidOperationException("Set TEST_SQL_CONNECTION to a disposable SQL Server test database, e.g. Server=localhost,1433;Database=ConbaseWeb_Test;User Id=sa;Password=...;TrustServerCertificate=true");
    public const string AdminEmail = "admin@example.test";
    public const string AdminPassword = "Test#Passw0rd!2026";
    public readonly string PickupDir = Path.Combine(Path.GetTempPath(), "cbw-mail-" + Guid.NewGuid().ToString("N"));

    public ApiFactory()
    {
        using var c = new SqlConnection(ConnectionString);
        c.Execute("""
            IF OBJECT_ID('web.EmailOutbox','U') IS NOT NULL DELETE FROM web.EmailOutbox;
            IF OBJECT_ID('web.LeadActivity','U') IS NOT NULL DELETE FROM web.LeadActivity;
            IF OBJECT_ID('web.Lead','U') IS NOT NULL DELETE FROM web.Lead;
            IF OBJECT_ID('web.AdminUser','U') IS NOT NULL DELETE FROM web.AdminUser;
            IF OBJECT_ID('web.Article','U') IS NOT NULL DELETE FROM web.Article;
            """);
    }

    protected override void ConfigureWebHost(IWebHostBuilder b)
    {
        b.UseEnvironment("Testing");
        b.UseSetting("Database:ConnectionString", ConnectionString);
        b.UseSetting("Security:IpHashSalt", "test-salt");
        b.UseSetting("Admin:SeedEmail", AdminEmail);
        b.UseSetting("Admin:SeedPassword", AdminPassword);
        b.UseSetting("Admin:SeedName", "Test Admin");
        b.UseSetting("Email:Mode", "Pickup");
        b.UseSetting("Email:From", "no-reply@example.test");
        b.UseSetting("Email:SalesRecipients:0", "sales@example.test");
        b.UseSetting("Email:PickupDirectory", PickupDir);
        b.UseSetting("Email:PollSeconds", "3600"); // tests drive the outbox explicitly
        b.UseSetting("Email:CustomerPerAddressPerDay", "1000"); // the shared test address receives many leads
        b.UseSetting("RateLimit:LeadPerWindow", "1000");
        b.UseSetting("RateLimit:LoginPerWindow", "1000"); // RateLimitTests checks the real limits on a derived host
        b.UseSetting("RateLimit:GlobalPerMinute", "100000");
        // TestServer has no socket: give every request a client IP, as Kestrel / the reverse proxy would.
        b.ConfigureServices(s => s.AddTransient<IStartupFilter, FakeRemoteIp>());
    }

    private sealed class FakeRemoteIp : IStartupFilter
    {
        public Action<IApplicationBuilder> Configure(Action<IApplicationBuilder> next) => app =>
        {
            app.Use((ctx, n) => { ctx.Connection.RemoteIpAddress ??= IPAddress.Parse("203.0.113.10"); return n(); });
            next(app);
        };
    }

    /// <summary>HTTPS client (the admin cookie is Secure outside Development).</summary>
    public HttpClient Https(bool cookies = false) => CreateClient(new WebApplicationFactoryClientOptions { BaseAddress = new Uri("https://localhost"), HandleCookies = cookies });

    /// <summary>Reads the pickup .eml files and decodes their base64 bodies.</summary>
    public List<(string Headers, string Body)> Mails() => Directory.Exists(PickupDir) ? Directory.GetFiles(PickupDir, "*.eml").Select(f =>
    {
        var t = File.ReadAllText(f); var i = t.IndexOf("\r\n\r\n", StringComparison.Ordinal);
        var body = t[(i + 4)..].Replace("\r\n", "");
        try { body = System.Text.Encoding.UTF8.GetString(Convert.FromBase64String(body)); } catch (FormatException) { }
        return (t[..i], body);
    }).ToList() : [];

    public SqlConnection Sql() => new(ConnectionString);
}

[CollectionDefinition("api")]
public sealed class ApiCollection : ICollectionFixture<ApiFactory>;
