using System.Data;
using System.Reflection;
using System.Text.RegularExpressions;
using Dapper;
using Microsoft.Data.SqlClient;

namespace ConbaseWeb.Api.Data;

public sealed class Db(IConfiguration config)
{
    private readonly string _cs = config["Database:ConnectionString"]
        ?? throw new InvalidOperationException("Database:ConnectionString is not configured.");

    public async Task<SqlConnection> OpenAsync(CancellationToken ct = default)
    {
        var c = new SqlConnection(_cs);
        await c.OpenAsync(ct);
        return c;
    }
}

/// <summary>Runs the embedded, additive SQL migrations (Migrations/*.sql) once each, tracked in web.SchemaVersion.</summary>
public static partial class Migrator
{
    [GeneratedRegex(@"^\s*GO\s*$", RegexOptions.Multiline | RegexOptions.IgnoreCase)]
    private static partial Regex GoSeparator();

    public static async Task RunAsync(Db db, ILogger logger, CancellationToken ct = default)
    {
        await using var c = await db.OpenAsync(ct);
        await c.ExecuteAsync("""
            IF SCHEMA_ID('web') IS NULL EXEC('CREATE SCHEMA web');
            IF OBJECT_ID('web.SchemaVersion','U') IS NULL
              CREATE TABLE web.SchemaVersion (Name VARCHAR(200) NOT NULL PRIMARY KEY, AppliedAt DATETIME2(0) NOT NULL DEFAULT SYSUTCDATETIME());
            """);
        var applied = (await c.QueryAsync<string>("SELECT Name FROM web.SchemaVersion")).ToHashSet();
        var asm = Assembly.GetExecutingAssembly();
        foreach (var res in asm.GetManifestResourceNames().Where(n => n.EndsWith(".sql")).OrderBy(n => n, StringComparer.Ordinal))
        {
            var name = res[(res.IndexOf(".Migrations.", StringComparison.Ordinal) + 12)..];
            if (applied.Contains(name)) continue;
            using var reader = new StreamReader(asm.GetManifestResourceStream(res)!);
            var sql = await reader.ReadToEndAsync(ct);
            await using var tx = (SqlTransaction)await c.BeginTransactionAsync(IsolationLevel.Serializable, ct);
            foreach (var batch in GoSeparator().Split(sql).Where(b => !string.IsNullOrWhiteSpace(b)))
                await c.ExecuteAsync(batch, transaction: tx);
            await c.ExecuteAsync("INSERT INTO web.SchemaVersion(Name) VALUES (@name)", new { name }, tx);
            await tx.CommitAsync(ct);
            logger.LogInformation("Applied migration {Name}", name);
        }
        // SqlClient keeps a session's isolation level when the connection goes back to the pool: reset it so the
        // SERIALIZABLE level used above cannot leak into later work (READPAST in the outbox fails under SERIALIZABLE).
        await c.ExecuteAsync("SET TRANSACTION ISOLATION LEVEL READ COMMITTED");
    }
}
