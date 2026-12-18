using System.Net;

namespace ConbaseWeb.Api.Email;

public sealed record LeadEmailData(string Code, string Type, string FullName, string? CompanyName, string? JobTitle, string? Phone, string? Email,
    string? Industry, string? CompanySize, string? ActiveProjects, string? Modules, string? Requirements, string? ContactTime, string? PreferredDate,
    string Locale, string? SourcePage, string? UtmSource, string? UtmCampaign, DateTime CreatedAtUtc,
    string? Package = null, string? LegalEntities = null, string? LeadSource = null, string? Resource = null);

/// <summary>Plain, inline-styled HTML e-mails. Every user-supplied value is HTML-encoded.</summary>
public static class EmailTemplates
{
    private static string E(string? s) => WebUtility.HtmlEncode(s ?? "");

    private static string Shell(string title, string body) => $"""
        <!doctype html><html><body style="margin:0;background:#F2F4F8;font-family:Arial,Helvetica,sans-serif;color:#1E293B">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden">
        <tr><td style="background:#0B3D91;color:#fff;padding:20px 28px;font-size:20px;font-weight:bold;letter-spacing:2px">CONBASE</td></tr>
        <tr><td style="padding:28px"><h1 style="font-size:20px;margin:0 0 16px">{E(title)}</h1>{body}</td></tr>
        <tr><td style="background:#082653;color:#cbd5e1;padding:16px 28px;font-size:12px">ConBase Construction ERP · Powered by xFlow AI</td></tr>
        </table></td></tr></table></body></html>
        """;

    public static (string Subject, string Html) Customer(LeadEmailData d)
    {
        var vi = d.Locale == "vi";
        var subject = vi ? $"ConBase đã nhận yêu cầu {d.Code}" : $"ConBase has received your request {d.Code}";
        var body = vi
            ? $"<p>Kính gửi {E(d.FullName)},</p><p>Cảm ơn {(d.CompanyName is null ? "bạn" : $"Quý doanh nghiệp <strong>{E(d.CompanyName)}</strong>")} đã quan tâm đến ConBase. Chúng tôi đã nhận được yêu cầu {d.Type switch { "DEMO" => "đặt lịch demo", "QUOTE" => "báo giá", "CALLBACK" => "gọi lại", "RESOURCE" => "tải tài liệu", _ => "tư vấn" }} của bạn.</p><p>Mã yêu cầu: <strong>{E(d.Code)}</strong></p><p>Đội ngũ tư vấn sẽ liên hệ để tìm hiểu nhu cầu và đề xuất giải pháp phù hợp.</p><p style=\"color:#64748b;font-size:13px\">Bạn nhận được e-mail này vì đã gửi biểu mẫu trên website ConBase. Nếu không phải bạn, vui lòng bỏ qua e-mail.</p>"
            : $"<p>Dear {E(d.FullName)},</p><p>Thank you for your interest in ConBase{(d.CompanyName is null ? "" : $" on behalf of <strong>{E(d.CompanyName)}</strong>")}. We have received your {d.Type switch { "DEMO" => "demo booking", "QUOTE" => "quote request", "CALLBACK" => "call-back request", "RESOURCE" => "resource download", _ => "consultation request" }}.</p><p>Request reference: <strong>{E(d.Code)}</strong></p><p>Our consultants will contact you to understand your needs and recommend a suitable solution.</p><p style=\"color:#64748b;font-size:13px\">You received this e-mail because you submitted a form on the ConBase website. If this was not you, please ignore it.</p>";
        return (subject, Shell(vi ? "Cảm ơn bạn đã liên hệ ConBase" : "Thank you for contacting ConBase", body));
    }

    public static (string Subject, string Html) Sales(LeadEmailData d, string? adminUrl)
    {
        var rows = new (string, string?)[]
        {
            ("Mã lead", d.Code), ("Loại", d.Type), ("Gói quan tâm", d.Package), ("Số pháp nhân", d.LegalEntities), ("Nguồn lead", d.LeadSource), ("Tài liệu", d.Resource), ("Họ tên", d.FullName), ("Doanh nghiệp", d.CompanyName), ("Chức vụ", d.JobTitle),
            ("Điện thoại", d.Phone), ("Email", d.Email), ("Ngành nghề", d.Industry), ("Quy mô", d.CompanySize), ("Số dự án", d.ActiveProjects),
            ("Phân hệ", d.Modules), ("Thời gian liên hệ", d.ContactTime), ("Ngày demo mong muốn", d.PreferredDate), ("Nhu cầu", d.Requirements),
            ("Ngôn ngữ", d.Locale), ("Trang gửi", d.SourcePage), ("UTM source", d.UtmSource), ("UTM campaign", d.UtmCampaign), ("Thời điểm (UTC)", d.CreatedAtUtc.ToString("yyyy-MM-dd HH:mm")),
        };
        var table = string.Concat(rows.Where(r => !string.IsNullOrEmpty(r.Item2)).Select(r =>
            $"<tr><td style=\"padding:6px 12px 6px 0;color:#64748b;vertical-align:top;white-space:nowrap\">{E(r.Item1)}</td><td style=\"padding:6px 0\">{E(r.Item2).Replace("\n", "<br>")}</td></tr>"));
        var link = string.IsNullOrEmpty(adminUrl) ? "" : $"<p><a href=\"{E(adminUrl)}\" style=\"color:#0B3D91;font-weight:bold\">Mở trang quản lý lead</a></p>";
        return ($"{(d.Type == "CALLBACK" ? "[Yêu cầu gọi lại]" : "[Lead mới]")} {d.Code} – {d.CompanyName ?? d.FullName}", Shell($"Lead mới {d.Code}", $"<table>{table}</table>{link}"));
    }
}
