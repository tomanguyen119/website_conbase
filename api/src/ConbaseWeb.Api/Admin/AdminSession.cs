using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using ConbaseWeb.Api.Data;
using Dapper;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;

namespace ConbaseWeb.Api.Admin;

/// <summary>Server-side checks on the admin session cookie (it is otherwise self-contained and would stay valid until it expires).</summary>
public static class AdminSession
{
    public const string AuthTimeClaim = "cbw:auth_time";
    public const string StampClaim = "cbw:stamp";

    /// <summary>Short fingerprint of the password hash: changing the password changes it, which invalidates older cookies.</summary>
    public static string Stamp(string passwordHash) => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(passwordHash)))[..16];

    public static async Task ValidateAsync(CookieValidatePrincipalContext ctx)
    {
        var p = ctx.Principal;
        var maxHours = ctx.HttpContext.RequestServices.GetRequiredService<IConfiguration>().GetValue("Security:AdminSessionMaxHours", 12);
        if (p is null || !int.TryParse(p.FindFirstValue(ClaimTypes.NameIdentifier), out var id)
            || !long.TryParse(p.FindFirstValue(AuthTimeClaim), out var authTime)
            || DateTimeOffset.UtcNow - DateTimeOffset.FromUnixTimeSeconds(authTime) > TimeSpan.FromHours(maxHours))
        {
            await Reject(ctx);
            return;
        }
        var db = ctx.HttpContext.RequestServices.GetRequiredService<Db>();
        await using var c = await db.OpenAsync(ctx.HttpContext.RequestAborted);
        var u = await c.QuerySingleOrDefaultAsync<(bool IsActive, string Role, string PasswordHash)>(
            "SELECT IsActive, Role, PasswordHash FROM web.AdminUser WHERE Id = @id", new { id });
        if (u == default || !u.IsActive || u.Role != p.FindFirstValue(ClaimTypes.Role) || Stamp(u.PasswordHash) != p.FindFirstValue(StampClaim))
            await Reject(ctx);
    }

    private static async Task Reject(CookieValidatePrincipalContext ctx)
    {
        ctx.RejectPrincipal();
        await ctx.HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
    }
}
