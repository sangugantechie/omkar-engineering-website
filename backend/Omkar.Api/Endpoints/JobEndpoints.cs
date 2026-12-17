using System.ComponentModel.DataAnnotations;
using System.Linq;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using Omkar.Api.Data;
using Omkar.Api.Models;

namespace Omkar.Api.Endpoints;

public static class JobEndpoints
{

private static Dictionary<string, string[]> ValidateJob(JobVacancy job)
{
    var errors = new List<ValidationResult>();

    var context = new ValidationContext(job);

    Validator.TryValidateObject(
        job,
        context,
        errors,
        validateAllProperties: true
    );

    var validationErrors = errors
        .GroupBy(error => error.MemberNames.FirstOrDefault() ?? "General")
        .ToDictionary(
            group => group.Key,
            group => group.Select(error => error.ErrorMessage ?? "Invalid value.")
                           .ToArray()
        );

    // Validate allowed employment types
    var allowedTypes = new[]
    {
        "Full-time",
        "Part-time",
        "Contract",
        "Internship"
    };

    if (!allowedTypes.Contains(job.EmploymentType,
        StringComparer.OrdinalIgnoreCase))
    {
        validationErrors["EmploymentType"] =
            new[] { "Employment type must be Full-time, Part-time, Contract, or Internship." };
    }

    // Validate application deadline
    if (job.ApplicationDeadline.HasValue &&
        job.ApplicationDeadline.Value.Date < DateTime.UtcNow.Date)
    {
        validationErrors["ApplicationDeadline"] =
            new[] { "Application deadline cannot be in the past." };
    }

    return validationErrors;
}

    public static void MapJobEndpoints(this WebApplication app)
    {
        var jobs = app.MapGroup("/api/jobs");

        // GET: Public access to active vacancies
        jobs.MapGet("/", async (AppDbContext db) =>
        {
            var vacancies = await db.JobVacancies
                .Where(job => job.IsActive)
                .OrderByDescending(job => job.CreatedAt)
                .ToListAsync();

            return Results.Ok(vacancies);
        });

        // GET: Retrieve a single active vacancy by ID
        jobs.MapGet("/{id:int}", async (int id, AppDbContext db) =>
        {
         var job = await db.JobVacancies
        .FirstOrDefaultAsync(j => j.Id == id && j.IsActive);

         if (job is null)
         {
        return Results.NotFound("Job vacancy not found.");
        }

         return Results.Ok(job);
        });

        // POST: Admin only - Create vacancy
        jobs.MapPost("/", async (JobVacancy job, AppDbContext db) =>
        {
           var errors = ValidateJob(job);

        if (errors.Count > 0)
        {
         return Results.ValidationProblem(errors);
        }

            job.Id = 0;
            job.CreatedAt = DateTime.UtcNow;

            db.JobVacancies.Add(job);
            await db.SaveChangesAsync();

            return Results.Created($"/api/jobs/{job.Id}", job);
        })
        .RequireAuthorization(policy => policy.RequireRole("Admin"));

        // PUT: Admin only - Update vacancy
        jobs.MapPut("/{id:int}", async (
            int id, JobVacancy updatedJob, AppDbContext db) =>
        {
            var job = await db.JobVacancies.FindAsync(id);

            if (job is null)
                return Results.NotFound("Job vacancy not found.");

            var errors = ValidateJob(updatedJob);

            if (errors.Count > 0)
            {
             return Results.ValidationProblem(errors);
            }

            job.JobTitle = updatedJob.JobTitle;
            job.Department = updatedJob.Department;
            job.Location = updatedJob.Location;
            job.EmploymentType = updatedJob.EmploymentType;
            job.Description = updatedJob.Description;
            job.Requirements = updatedJob.Requirements;
            job.ApplicationDeadline = updatedJob.ApplicationDeadline;
            job.IsActive = updatedJob.IsActive;

            await db.SaveChangesAsync();

            return Results.Ok(job);
        })
        .RequireAuthorization(policy => policy.RequireRole("Admin"));

        // DELETE: Admin only - Deactivate vacancy
        jobs.MapDelete("/{id:int}", async (int id, AppDbContext db) =>
        {
            var job = await db.JobVacancies.FindAsync(id);

            if (job is null)
                return Results.NotFound("Job vacancy not found.");

            job.IsActive = false;

            await db.SaveChangesAsync();

            return Results.Ok("Job vacancy deactivated successfully.");
        })
        .RequireAuthorization(policy => policy.RequireRole("Admin"));

       
    }
}
