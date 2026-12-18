using System.Net;
using System.Net.Mail;
using ConbaseWeb.Api.Data;
using Dapper;
using Microsoft.Extensions.Options;

namespace ConbaseWeb.Api.Email;

/// <summary>Sends queued e-mails from web.EmailOutbox with retry/backoff. Lead submission never waits for SMTP.</summary>
public sealed class EmailOutboxWorker(Db db, IOptions<EmailOptions> options, ILogger<EmailOutboxWorker> log) : BackgroundService
{
    private sealed record Row(long Id, string ToAddress, string Subject, string BodyHtml, int Attempts);

    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        var o = options.Value;
        if (!o.Enabled) { log.LogWarning("E-mail sending is disabled (Email:Mode={Mode}, From configured: {HasFrom}). Leads are still saved.", o.Mode, !string.IsNullOrWhiteSpace(o.From)); return; }
        while (!ct.IsCancellationRequested)
        {
            try { await ProcessBatchAsync(ct); }
            catch (Exception ex) when (ex is not OperationCanceledException) { log.LogError(ex, "Outbox batch failed"); }
            try { await Task.Delay(TimeSpan.FromSeconds(Math.Max(1, o.PollSeconds)), ct); } catch (OperationCanceledException) { }
        }
    }

    public async Task<int> ProcessBatchAsync(CancellationToken ct = default)
    {
        var o = options.Value;
        await using var c = await db.OpenAsync(ct);
        var rows = (await c.QueryAsync<Row>("""
            SET TRANSACTION ISOLATION LEVEL READ COMMITTED; -- READPAST requires it; pooled sessions may carry another level
            SELECT TOP (20) Id, ToAddress, Subject, BodyHtml, Attempts FROM web.EmailOutbox WITH (READPAST, UPDLOCK)
            WHERE Status = 'PENDING' AND NextAttemptAt <= DATEADD(SECOND, 1, SYSUTCDATETIME()) ORDER BY Id -- DATETIME2(0) rounds to the nearest second
            """)).ToList();
        foreach (var r in rows)
        {
            try
            {
                await SendAsync(o, r.ToAddress, r.Subject, r.BodyHtml, ct);
                await c.ExecuteAsync("UPDATE web.EmailOutbox SET Status='SENT', SentAt=SYSUTCDATETIME(), Attempts=Attempts+1, LastError=NULL WHERE Id=@Id", new { r.Id });
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                var attempts = r.Attempts + 1;
                var status = attempts >= o.MaxAttempts ? "FAILED" : "PENDING";
                var err = ex.Message.Length > 1000 ? ex.Message[..1000] : ex.Message;
                await c.ExecuteAsync("UPDATE web.EmailOutbox SET Status=@status, Attempts=@attempts, LastError=@err, NextAttemptAt=DATEADD(SECOND, @delay, SYSUTCDATETIME()) WHERE Id=@Id",
                    new { r.Id, status, attempts, err, delay = 30 * attempts * attempts });
                log.LogWarning("E-mail {Id} failed (attempt {Attempts}): {Error}", r.Id, attempts, err);
            }
        }
        return rows.Count;
    }

    private static async Task SendAsync(EmailOptions o, string to, string subject, string html, CancellationToken ct)
    {
        using var msg = new MailMessage { From = new MailAddress(o.From!, o.FromName), Subject = subject, Body = html, IsBodyHtml = true, BodyEncoding = System.Text.Encoding.UTF8, SubjectEncoding = System.Text.Encoding.UTF8 };
        msg.To.Add(to);
        using var client = new SmtpClient();
        if (o.Mode == "Pickup")
        {
            var dir = Path.GetFullPath(o.PickupDirectory ?? "mail-pickup");
            Directory.CreateDirectory(dir);
            client.DeliveryMethod = SmtpDeliveryMethod.SpecifiedPickupDirectory;
            client.PickupDirectoryLocation = dir;
        }
        else
        {
            client.Host = o.SmtpHost ?? throw new InvalidOperationException("Email:SmtpHost is not configured.");
            client.Port = o.SmtpPort;
            client.EnableSsl = o.SmtpSsl;
            if (!string.IsNullOrEmpty(o.SmtpUser)) client.Credentials = new NetworkCredential(o.SmtpUser, o.SmtpPassword);
        }
        await client.SendMailAsync(msg, ct);
    }
}
