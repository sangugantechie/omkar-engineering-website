using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Omkar.Api.Data;
using Omkar.Api.DTOs;
using Omkar.Api.Models;
using Omkar.Api.Services;

namespace Omkar.Api.Endpoints;

public static class JobApplicationEndpoints
{
    private const long MaxResumeSize = 5 * 1024 * 1024;

    private static readonly string[] AllowedExtensions =
    {
        ".pdf", ".doc", ".docx"
    };

    private static Dictionary<string, string[]> ValidateApplication(
        CreateJobApplicationDto application)
    {
        var errors = new List<ValidationResult>();

        Validator.TryValidateObject(
            application,
            new ValidationContext(application),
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

    public static void MapJobApplicationEndpoints(this WebApplication app)
    {
        // PUBLIC: Submit a job application
        app.MapPost("/api/applications", async (
         [FromForm] CreateJobApplicationDto request,
         AppDbContext db,
         IWebHostEnvironment environment,
         EmailService emailService,
        ILoggerFactory loggerFactory) =>
        {
          var logger = loggerFactory.CreateLogger("JobApplicationEndpoints");

          var errors = ValidateApplication(request);

            if (errors.Count > 0)
                return Results.ValidationProblem(errors);

            if (request.Resume is null || request.Resume.Length == 0)
            {
                return Results.BadRequest(new
                {
                    message = "Please upload your resume."
                });
            }

            if (request.Resume.Length > MaxResumeSize)
            {
                return Results.BadRequest(new
                {
                    message = "Resume size must not exceed 5 MB."
                });
            }

            var extension = Path.GetExtension(request.Resume.FileName)
                .ToLowerInvariant();

            if (!AllowedExtensions.Contains(extension))
            {
                return Results.BadRequest(new
                {
                    message = "Only PDF, DOC, and DOCX resumes are allowed."
                });
            }

            var vacancy = await db.JobVacancies
                .FirstOrDefaultAsync(job =>
                    job.Id == request.JobVacancyId && job.IsActive);

            if (vacancy is null)
            {
                return Results.BadRequest(new
                {
                    message = "This job vacancy is no longer available."
                });
            }

            // Store resumes outside wwwroot.
            var resumeDirectory = Path.Combine(
                environment.ContentRootPath,
                "App_Data",
                "Resumes"
            );

            Directory.CreateDirectory(resumeDirectory);

            // Generate a safe, unique storage name.
            var storedFileName = $"{Guid.NewGuid():N}{extension}";
            var filePath = Path.Combine(resumeDirectory, storedFileName);

            try
            {
                await using (var stream = new FileStream(
                    filePath,
                    FileMode.CreateNew,
                    FileAccess.Write))
                {
                    await request.Resume.CopyToAsync(stream);
                }

                var application = new JobApplication
                {
                    JobVacancyId = request.JobVacancyId,
                    FullName = request.FullName.Trim(),
                    Email = request.Email.Trim(),
                    Phone = request.Phone.Trim(),
                    CurrentLocation = request.CurrentLocation.Trim(),
                    Experience = request.Experience.Trim(),
                    CoverLetter = request.CoverLetter?.Trim(),
                    ResumeFileName = Path.GetFileName(request.Resume.FileName),
                    ResumeStoredName = storedFileName,
                    AppliedAt = DateTime.UtcNow,
                    Status = "Submitted"
                };

                db.JobApplications.Add(application);
                await db.SaveChangesAsync();
                
            try
            {
                var emailSubject = $"New Job Application - {vacancy.JobTitle}";

                var emailBody = $"""
                A new job application has been received.

                Application ID: {application.Id}
                Job Position: {vacancy.JobTitle}

                Candidate Details:
                Name: {application.FullName}
                Email: {application.Email}
                Phone: {application.Phone}
                Location: {application.CurrentLocation}
                Experience: {application.Experience}

                Cover Letter:
                {application.CoverLetter ?? "Not provided"}

                Applied At: {application.AppliedAt:dd-MMM-yyyy HH:mm} UTC

                Please log in to the OMKAR Admin Panel to review the application and download the resume. 
                """;

                await emailService.SendNotificationAsync(
                emailSubject,
                emailBody
                );
            }
            catch (Exception emailException)
            {
                logger.LogError(
                emailException,
                "Application {ApplicationId} was saved, but HR email notification failed.",
                application.Id
                );
            }

            
                return Results.Created(
                    $"/api/applications/{application.Id}",
                    new
                    {
                        message = "Your application was submitted successfully.",
                        applicationId = application.Id
                    }
                );
            }
            catch
            {
                // Remove the uploaded file if database saving fails.
                if (File.Exists(filePath))
                    File.Delete(filePath);

                throw;
            }
        }).DisableAntiforgery();

        // ADMIN: View all applications
        app.MapGet("/api/admin/applications", async (AppDbContext db) =>
        {
            var applications = await (
                from application in db.JobApplications
                join vacancy in db.JobVacancies
                    on application.JobVacancyId equals vacancy.Id
                orderby application.AppliedAt descending
                select new
                {
                    application.Id,
                    application.JobVacancyId,
                    JobTitle = vacancy.JobTitle,
                    application.FullName,
                    application.Email,
                    application.Phone,
                    application.CurrentLocation,
                    application.Experience,
                    application.CoverLetter,
                    application.ResumeFileName,
                    application.AppliedAt,
                    application.Status
                }
            ).ToListAsync();

            return Results.Ok(applications);
        })
        .RequireAuthorization(policy => policy.RequireRole("Admin"));

        // ADMIN: Download an applicant's resume
        app.MapGet("/api/admin/applications/{id:int}/resume", async (
            int id,
            AppDbContext db,
            IWebHostEnvironment environment) =>
        {
            var application = await db.JobApplications
                .FirstOrDefaultAsync(item => item.Id == id);

            if (application is null)
                return Results.NotFound("Application not found.");

            var extension = Path.GetExtension(application.ResumeStoredName)
                .ToLowerInvariant();

            if (!AllowedExtensions.Contains(extension))
                return Results.Problem("Invalid stored resume file.");

            var resumeDirectory = Path.Combine(
                environment.ContentRootPath,
                "App_Data",
                "Resumes"
            );

            var filePath = Path.Combine(
                resumeDirectory,
                application.ResumeStoredName
            );

            if (!File.Exists(filePath))
                return Results.NotFound("Resume file not found.");

            var contentType = extension switch
            {
                ".pdf" => "application/pdf",
                ".doc" => "application/msword",
                ".docx" => "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                _ => "application/octet-stream"
            };

            return Results.File(
                filePath,
                contentType,
                application.ResumeFileName
            );
        })
        .RequireAuthorization(policy => policy.RequireRole("Admin"));

        // ADMIN: Update application status
        app.MapPut("/api/admin/applications/{id:int}/status", async (
            int id,
            UpdateApplicationStatusRequest request,
            AppDbContext db) =>
        {
            var allowedStatuses = new[]
            {
                "Submitted",
                "Reviewing",
                "Shortlisted",
                "Rejected",
                "Hired"
            };

            if (string.IsNullOrWhiteSpace(request.Status) ||
                !allowedStatuses.Contains(
                    request.Status.Trim(),
                    StringComparer.OrdinalIgnoreCase))
            {
                return Results.BadRequest(new
                {
                    message = "Status must be Submitted, Reviewing, Shortlisted, Rejected, or Hired."
                });
            }

            var application = await db.JobApplications
                .FirstOrDefaultAsync(item => item.Id == id);

            if (application is null)
                return Results.NotFound("Application not found.");

            application.Status = allowedStatuses.First(status =>
                status.Equals(
                    request.Status.Trim(),
                    StringComparison.OrdinalIgnoreCase));

            await db.SaveChangesAsync();

            return Results.Ok(new
            {
                message = "Application status updated successfully.",
                applicationId = application.Id,
                status = application.Status
            });
        })
        .RequireAuthorization(policy => policy.RequireRole("Admin"));
    }
}

public class UpdateApplicationStatusRequest
{
    public string Status { get; set; } = string.Empty;
}
