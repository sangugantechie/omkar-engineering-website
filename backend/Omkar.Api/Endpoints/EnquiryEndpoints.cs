using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Omkar.Api.Data;
using Omkar.Api.DTOs;
using Omkar.Api.Models;
using Omkar.Api.Services;

namespace Omkar.Api.Endpoints;

public static class EnquiryEndpoints
{
    private static Dictionary<string, string[]> ValidateEnquiry(
        CreateEnquiryDto enquiry)
    {
        var errors = new List<ValidationResult>();

        Validator.TryValidateObject(
            enquiry,
            new ValidationContext(enquiry),
            errors,
            validateAllProperties: true
        );

        return errors
            .GroupBy(error => error.MemberNames.FirstOrDefault() ?? "General")
            .ToDictionary(
                group => group.Key,
                group => group
                    .Select(error => error.ErrorMessage ?? "Invalid value.")
                    .ToArray()
            );
    }

    public static void MapEnquiryEndpoints(this WebApplication app)
    {
        // PUBLIC: Submit a customer enquiry
        app.MapPost("/api/enquiries", async (
            [FromBody] CreateEnquiryDto request,
            AppDbContext db,
            EmailService emailService,
            ILoggerFactory loggerFactory) =>
        {
            var errors = ValidateEnquiry(request);

            if (errors.Count > 0)
                return Results.ValidationProblem(errors);

            var enquiry = new Enquiry
            {
                Name = request.Name.Trim(),
                Phone = request.Phone.Trim(),
                Email = request.Email.Trim(),
                ServiceRequired = request.ServiceRequired.Trim(),
                ProjectDetails = request.ProjectDetails?.Trim(),
                CreatedAt = DateTime.UtcNow,
                Status = "New"
            };

            db.Enquiries.Add(enquiry);
            await db.SaveChangesAsync();

            // Send notification after saving the enquiry.
            // Email failure must not undo a successful submission.
            try
            {
                await emailService.SendNotificationAsync(
                    $"New OMKAR Customer Enquiry - {enquiry.ServiceRequired}",
                    $"""
                    A new customer enquiry has been received.

                    Name: {enquiry.Name}
                    Phone: {enquiry.Phone}
                    Email: {enquiry.Email}
                    Service Required: {enquiry.ServiceRequired}

                    Project Details:
                    {enquiry.ProjectDetails ?? "Not provided"}

                    Enquiry ID: {enquiry.Id}
                    """
                );
            }
            catch (Exception ex)
            {
                loggerFactory.CreateLogger("EnquiryEndpoints").LogError(
                    ex,
                    "Enquiry {EnquiryId} was saved, but email notification failed.",
                    enquiry.Id
                );
            }

            return Results.Created(
                $"/api/enquiries/{enquiry.Id}",
                new
                {
                    message = "Your enquiry was submitted successfully.",
                    enquiryId = enquiry.Id
                }
            );
        });

        // ADMIN: View all customer enquiries
        app.MapGet("/api/admin/enquiries", async (AppDbContext db) =>
        {
            var enquiries = await db.Enquiries
                .OrderByDescending(enquiry => enquiry.CreatedAt)
                .ToListAsync();

            return Results.Ok(enquiries);
        })
        .RequireAuthorization(policy => policy.RequireRole("Admin"));
    }
}
