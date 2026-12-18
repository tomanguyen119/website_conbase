using ConbaseWeb.Api.Data;
using ConbaseWeb.Api.Security;
using Dapper;

namespace ConbaseWeb.Api.Admin;

/// <summary>Creates the first admin account from configuration (Admin:SeedEmail / Admin:SeedPassword) when none exists.</summary>
public static class AdminSeeder
{
    public static async Task SeedAsync(Db db, IConfiguration config, ILogger logger)
    {
        var email = config["Admin:SeedEmail"]?.Trim().ToLowerInvariant();
        var password = config["Admin:SeedPassword"];
        await using var c = await db.OpenAsync();
        if (await c.ExecuteScalarAsync<int>("SELECT COUNT(*) FROM web.AdminUser") > 0) return;
        if (string.IsNullOrEmpty(email) || string.IsNullOrEmpty(password)) { logger.LogWarning("No admin account exists. Set Admin:SeedEmail and Admin:SeedPassword to create one."); return; }
        if (!Passwords.IsStrong(password)) throw new InvalidOperationException("Admin:SeedPassword must be at least 12 characters with upper, lower, digit and symbol.");
        await c.ExecuteAsync("INSERT INTO web.AdminUser (Email, DisplayName, PasswordHash, Role) VALUES (@email, @name, @hash, 'ADMIN')",
            new { email, name = config["Admin:SeedName"] ?? "Administrator", hash = Passwords.Hash(password) });
        logger.LogInformation("Seeded first admin account.");
    }
}
