using System.Net;
using System.Threading.RateLimiting;
using ConbaseWeb.Api.Admin;
using ConbaseWeb.Api.Articles;
using ConbaseWeb.Api.Data;
using ConbaseWeb.Api.Email;
using ConbaseWeb.Api.Leads;
using ConbaseWeb.Api.Security;
using Dapper;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.HttpOverrides;

var builder = WebApplication.CreateBuilder(args);
var cfg = builder.Configuration;

builder.WebHost.ConfigureKestrel(k => { k.AddServerHeader = false; k.Limits.MaxRequestBodySize = 64 * 1024; });
builder.Services.AddSingleton<Db>();
builder.Services.AddSingleton<IpHasher>();
builder.Services.Configure<EmailOptions>(cfg.GetSection("Email"));
builder.Services.AddSingleton<EmailOutboxWorker>();
builder.Services.AddHostedService(sp => sp.GetRequiredService<EmailOutboxWorker>());
builder.Services.AddProblemDetails();

// Reverse proxy (IIS / nginx) in front: trust X-Forwarded-For only from configured proxies (loopback by default).
builder.Services.Configure<ForwardedHeadersOptions>(o =>
{
    o.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    foreach (var ip in cfg.GetSection("Security:KnownProxies").Get<string[]>() ?? []) o.KnownProxies.Add(IPAddress.Parse(ip));
});

builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme).AddCookie(o =>
{
    o.Cookie.Name = "cbw_admin";
    o.Cookie.HttpOnly = true;
    o.Cookie.SameSite = SameSiteMode.Strict;
    o.Cookie.SecurePolicy = builder.Environment.IsDevelopment() ? CookieSecurePolicy.SameAsRequest : CookieSecurePolicy.Always;
    o.Cookie.Path = "/api/admin";
    o.ExpireTimeSpan = TimeSpan.FromHours(8);
    o.SlidingExpiration = true;
    o.Events.OnRedirectToLogin = ctx => { ctx.Response.StatusCode = 401; return Task.CompletedTask; };
    o.Events.OnRedirectToAccessDenied = ctx => { ctx.Response.StatusCode = 403; return Task.CompletedTask; };
    // Re-check the account on every request: a deactivated user, a role change or a password change ends existing sessions,
    // and no session outlives Security:AdminSessionMaxHours, sliding expiration notwithstanding.
    o.Events.OnValidatePrincipal = AdminSession.ValidateAsync;
});
builder.Services.AddAuthorization();

int Limit(string key, int fallback) => cfg.GetValue($"RateLimit:{key}", fallback);
builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = 429;
    string Ip(HttpContext h) => ClientKey.For(h.Connection.RemoteIpAddress);
    o.AddPolicy("lead", h => RateLimitPartition.GetFixedWindowLimiter("lead:" + Ip(h), _ => new FixedWindowRateLimiterOptions { PermitLimit = Limit("LeadPerWindow", 5), Window = TimeSpan.FromMinutes(Limit("LeadWindowMinutes", 10)), QueueLimit = 0 }));
    o.AddPolicy("login", h => RateLimitPartition.GetFixedWindowLimiter("login:" + Ip(h), _ => new FixedWindowRateLimiterOptions { PermitLimit = Limit("LoginPerWindow", 10), Window = TimeSpan.FromMinutes(15), QueueLimit = 0 }));
    o.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(h => RateLimitPartition.GetFixedWindowLimiter("all:" + Ip(h), _ => new FixedWindowRateLimiterOptions { PermitLimit = Limit("GlobalPerMinute", 300), Window = TimeSpan.FromMinutes(1), QueueLimit = 0 }));
});

var app = builder.Build();

app.UseForwardedHeaders();
app.UseExceptionHandler(e => e.Run(async ctx =>
{
    ctx.Response.StatusCode = 500;
    await ctx.Response.WriteAsJsonAsync(new { success = false, error = "server_error" });
}));
if (!app.Environment.IsDevelopment()) app.UseHsts();

app.Use(async (ctx, next) =>
{
    var h = ctx.Response.Headers;
    h.XContentTypeOptions = "nosniff";
    h.XFrameOptions = "DENY";
    h["Referrer-Policy"] = "no-referrer";
    h.CacheControl = "no-store";
    h["X-Robots-Tag"] = "noindex, nofollow";
    h.ContentSecurityPolicy = "default-src 'none'; frame-ancestors 'none'";
    // CSRF defence in depth for the cookie-authenticated admin API: state-changing calls must carry a custom header
    // (cannot be sent cross-site without a CORS pre-flight, which this API never grants) on top of SameSite=Strict cookies.
    if (ctx.Request.Path.StartsWithSegments("/api/admin") && !HttpMethods.IsGet(ctx.Request.Method) && !HttpMethods.IsHead(ctx.Request.Method)
        && ctx.Request.Headers["X-Requested-With"] != "conbase-admin")
    {
        ctx.Response.StatusCode = 403;
        await ctx.Response.WriteAsJsonAsync(new { success = false, error = "csrf" });
        return;
    }
    await next();
});

app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();

app.MapGet("/api/health", async (Db db) =>
{
    await using var c = await db.OpenAsync();
    await c.ExecuteScalarAsync<int>("SELECT 1");
    return Results.Ok(new { status = "ok" });
});
app.MapLeadEndpoints();
app.MapAdminEndpoints();
app.MapArticleEndpoints();
app.MapFallback(() => Results.NotFound(new { success = false, error = "not_found" }));

if (cfg.GetValue("Database:RunMigrations", true))
{
    var db = app.Services.GetRequiredService<Db>();
    await Migrator.RunAsync(db, app.Logger);
    await AdminSeeder.SeedAsync(db, cfg, app.Logger);
}

app.Run();

public partial class Program;
