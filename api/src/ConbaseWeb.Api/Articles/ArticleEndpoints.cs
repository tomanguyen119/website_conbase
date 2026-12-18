using ConbaseWeb.Api.Data;
using System.Text.Json.Nodes;
using Dapper;

namespace ConbaseWeb.Api.Articles;

/// <summary>
/// Public, read-only access to published knowledge-centre articles (web.Article).
/// The website itself is prerendered from the same JSON source; this API serves other consumers
/// (apps, newsletters, partner portals). Only published rows and public columns are exposed.
/// </summary>
public static class ArticleEndpoints
{
    private const int MaxPageSize = 50;

    public sealed record ArticleSummary(string Key, string Locale, string Slug, string Title, string Description, string Category,
        string Author, string CoverImage, short ReadingMinutes, string PublishedOn, string? UpdatedOn);

    public sealed record ArticleRow(string Key, string Locale, string Slug, string Title, string Description, string Category,
        string Author, string CoverImage, string Modules, string RelatedKeys, short ReadingMinutes, int WordCount,
        string BodyJson, string FaqJson, DateTime PublishedOn, DateTime? UpdatedOn);

    public static void MapArticleEndpoints(this WebApplication app)
    {
        var g = app.MapGroup("/api/articles");
        g.MapGet("/", ListAsync);
        g.MapGet("/{locale}/{slug}", GetAsync);
    }

    private static bool ValidLocale(string? l) => l is "vi" or "en";

    private static void Cacheable(HttpContext h) => h.Response.Headers.CacheControl = "public, max-age=300";

    private static async Task<IResult> ListAsync(HttpContext h, Db db, string? locale, string? category, int page = 1, int pageSize = 20)
    {
        if (!ValidLocale(locale)) return Results.BadRequest(new { success = false, error = "locale" });
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, MaxPageSize);
        await using var c = await db.OpenAsync(h.RequestAborted);
        const string where = "WHERE Locale = @locale AND IsPublished = 1 AND (@category IS NULL OR Category = @category)";
        var args = new { locale, category = string.IsNullOrWhiteSpace(category) ? null : category.Trim(), skip = (page - 1) * pageSize, take = pageSize };
        var total = await c.ExecuteScalarAsync<int>($"SELECT COUNT(*) FROM web.Article {where}", args);
        var items = await c.QueryAsync<ArticleSummary>($"""
            SELECT ArticleKey AS [Key], Locale, Slug, Title, Description, Category, Author, CoverImage, ReadingMinutes,
                   CONVERT(char(10), PublishedOn, 23) AS PublishedOn, CONVERT(char(10), UpdatedOn, 23) AS UpdatedOn
            FROM web.Article {where}
            ORDER BY COALESCE(UpdatedOn, PublishedOn) DESC, ArticleKey
            OFFSET @skip ROWS FETCH NEXT @take ROWS ONLY
            """, args);
        Cacheable(h);
        return Results.Ok(new { success = true, data = new { total, page, pageSize, items } });
    }

    private static async Task<IResult> GetAsync(HttpContext h, Db db, string locale, string slug)
    {
        if (!ValidLocale(locale) || slug.Length > 200) return Results.NotFound(new { success = false, error = "not_found" });
        await using var c = await db.OpenAsync(h.RequestAborted);
        var row = await c.QuerySingleOrDefaultAsync<ArticleRow>("""
            SELECT ArticleKey AS [Key], Locale, Slug, Title, Description, Category, Author, CoverImage, Modules, RelatedKeys,
                   ReadingMinutes, WordCount, BodyJson, FaqJson, PublishedOn, UpdatedOn
            FROM web.Article WHERE Locale = @locale AND Slug = @slug AND IsPublished = 1
            """, new { locale, slug });
        if (row is null) return Results.NotFound(new { success = false, error = "not_found" });
        Cacheable(h);
        return Results.Ok(new
        {
            success = true,
            data = new
            {
                row.Key, row.Locale, row.Slug, row.Title, row.Description, row.Category, row.Author, row.CoverImage,
                modules = Split(row.Modules), related = Split(row.RelatedKeys), row.ReadingMinutes, row.WordCount,
                publishedOn = row.PublishedOn.ToString("yyyy-MM-dd"), updatedOn = row.UpdatedOn?.ToString("yyyy-MM-dd"),
                body = JsonNode.Parse(row.BodyJson), faq = JsonNode.Parse(row.FaqJson),
            },
        });
    }

    private static string[] Split(string s) => s.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
}
