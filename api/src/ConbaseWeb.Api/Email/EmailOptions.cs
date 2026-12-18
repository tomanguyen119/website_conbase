namespace ConbaseWeb.Api.Email;

public sealed class EmailOptions
{
    /// <summary>Disabled | Pickup (writes .eml files to PickupDirectory, for development) | Smtp.</summary>
    public string Mode { get; set; } = "Disabled";
    public string? From { get; set; }
    public string FromName { get; set; } = "ConBase";
    public string[] SalesRecipients { get; set; } = [];
    public string? PickupDirectory { get; set; }
    public string? SmtpHost { get; set; }
    public int SmtpPort { get; set; } = 587;
    public bool SmtpSsl { get; set; } = true;
    public string? SmtpUser { get; set; }
    public string? SmtpPassword { get; set; }
    public string? AdminUrl { get; set; }
    public int PollSeconds { get; set; } = 10;
    public int MaxAttempts { get; set; } = 5;
    /// <summary>At most this many confirmation e-mails to one address per 24 hours, so the form cannot be used to flood a third party's inbox.</summary>
    public int CustomerPerAddressPerDay { get; set; } = 3;

    public bool Enabled => Mode is "Pickup" or "Smtp" && !string.IsNullOrWhiteSpace(From);
}
