
using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;

namespace Omkar.Api.Services;

public class EmailService
{
    private readonly IConfiguration _configuration;
    private readonly ILogger<EmailService> _logger;

    public EmailService(
        IConfiguration configuration,
        ILogger<EmailService> logger)
    {
        _configuration = configuration;
        _logger = logger;
    }

    public async Task SendNotificationAsync(
        string subject,
        string message,
        CancellationToken cancellationToken = default)
    {
        var smtpHost = _configuration["EmailSettings:SmtpHost"];
        var smtpPort = _configuration.GetValue<int>(
            "EmailSettings:SmtpPort");

        var username = _configuration["EmailSettings:Username"];
        var appPassword = _configuration["EmailSettings:AppPassword"];

        var notificationEmail =
            _configuration["EmailSettings:NotificationEmail"];

        var fromName =
            _configuration["EmailSettings:FromName"]
            ?? "OMKAR Engineering & Fabrication";

        if (string.IsNullOrWhiteSpace(smtpHost) ||
            smtpPort <= 0 ||
            string.IsNullOrWhiteSpace(username) ||
            string.IsNullOrWhiteSpace(appPassword) ||
            string.IsNullOrWhiteSpace(notificationEmail))
        {
            throw new InvalidOperationException(
                "Email settings are missing or incomplete.");
        }

        var email = new MimeMessage();

        email.From.Add(new MailboxAddress(fromName, username));
        email.To.Add(MailboxAddress.Parse(notificationEmail));
        email.Subject = subject;

        email.Body = new TextPart("plain")
        {
            Text = message
        };

        using var smtp = new SmtpClient();

        await smtp.ConnectAsync(
            smtpHost,
            smtpPort,
            SecureSocketOptions.StartTls,
            cancellationToken);

        await smtp.AuthenticateAsync(
            username,
            appPassword,
            cancellationToken);

        await smtp.SendAsync(
        new SmtpSendRequest(email),
        cancellationToken);

        await smtp.DisconnectAsync(
            true,
            cancellationToken);

        _logger.LogInformation(
            "Notification email sent successfully to {Recipient}",
            notificationEmail);
    }
}
