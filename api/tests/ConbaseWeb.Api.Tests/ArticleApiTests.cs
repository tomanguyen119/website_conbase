using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Dapper;

namespace ConbaseWeb.Api.Tests;

[Collection("api")]
public sealed class ArticleApiTests(ApiFactory f)
{
    private static async Task<JsonElement> Json(HttpResponseMessage r) => (await r.Content.ReadFromJsonAsync<JsonElement>())!;

    private async Task SeedAsync(string key, string locale, string slug, bool published, string category = "Quản lý chi phí")
    {
        await using var c = f.Sql();
        await c.ExecuteAsync("""
            DELETE FROM web.Article WHERE ArticleKey = @key AND Locale = @locale;
            INSERT INTO web.Article (ArticleKey, Locale, Slug, Title, Description, Category, Author, CoverImage, Modules, RelatedKeys,
              ReadingMinutes, WordCount, BodyJson, FaqJson, ContentHash, PublishedOn, IsPublished)
            VALUES (@key, @locale, @slug, N'Tiêu đề ' + @key, N'Mô tả', @category, N'Đội ngũ ConBase', '/images/product/x.webp', 'cost,finance', 'a,b',
              5, 900, N'[{"type":"p","text":"Xin chào"}]', N'[{"q":"Hỏi?","a":"Đáp."}]', REPLICATE('0', 64), '2026-12-18', @published);
            """, new { key, locale, slug, published, category });
    }

    [Fact]
    public async Task List_requires_a_valid_locale()
    {
        var res = await f.Https().GetAsync("/api/articles?locale=fr");
        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
    }

    [Fact]
    public async Task List_and_detail_return_only_published_articles_and_are_cacheable()
    {
        await SeedAsync("t-published", "vi", "bai-da-dang", true);
        await SeedAsync("t-draft", "vi", "bai-nhap", false);
        var client = f.Https();

        var list = await client.GetAsync("/api/articles?locale=vi&pageSize=50");
        Assert.Equal(HttpStatusCode.OK, list.StatusCode);
        Assert.Contains("public", list.Headers.CacheControl!.ToString());
        var listItems = (await Json(list)).GetProperty("data").GetProperty("items").EnumerateArray().ToList();
        var items = listItems.Select(i => i.GetProperty("slug").GetString()).ToList();
        Assert.Contains("bai-da-dang", items);
        Assert.DoesNotContain("bai-nhap", items);
        var first = listItems.First(i => i.GetProperty("slug").GetString() == "bai-da-dang");
        Assert.Equal("2026-12-18", first.GetProperty("publishedOn").GetString());

        var detail = await Json(await client.GetAsync("/api/articles/vi/bai-da-dang"));
        var data = detail.GetProperty("data");
        Assert.Equal("Xin chào", data.GetProperty("body")[0].GetProperty("text").GetString());
        Assert.Equal("Hỏi?", data.GetProperty("faq")[0].GetProperty("q").GetString());
        Assert.Equal(["cost", "finance"], data.GetProperty("modules").EnumerateArray().Select(m => m.GetString()).ToArray());
        Assert.False(data.TryGetProperty("contentHash", out _));

        Assert.Equal(HttpStatusCode.NotFound, (await client.GetAsync("/api/articles/vi/bai-nhap")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await client.GetAsync("/api/articles/en/bai-da-dang")).StatusCode);
    }

    [Fact]
    public async Task List_filters_by_category_and_caps_page_size()
    {
        await SeedAsync("t-cat-a", "en", "cat-a", true, "Procurement");
        await SeedAsync("t-cat-b", "en", "cat-b", true, "Finance & cash flow");
        var body = await Json(await f.Https().GetAsync("/api/articles?locale=en&category=Procurement&pageSize=999"));
        var data = body.GetProperty("data");
        Assert.Equal(50, data.GetProperty("pageSize").GetInt32());
        Assert.All(data.GetProperty("items").EnumerateArray(), i => Assert.Equal("Procurement", i.GetProperty("category").GetString()));
    }

    [Fact]
    public async Task Articles_api_is_read_only()
    {
        var res = await f.Https().PostAsJsonAsync("/api/articles", new { title = "x" });
        Assert.NotEqual(HttpStatusCode.OK, res.StatusCode);
        Assert.NotEqual(HttpStatusCode.Created, res.StatusCode);
    }
}
