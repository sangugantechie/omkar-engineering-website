
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Omkar.Api.Models;
using Omkar.Api.Data;

namespace Omkar.Api.Endpoints;

public static class JobEndpoints
{
    public static void MapJobEndpoints(this WebApplication app)
    {
        var jobs = app.MapGroup("/api/jobs");

        // GET: Retrieve all active vacancies
        jobs.MapGet("/", async (AppDbContext db) =>
        {
            var vacancies = await db.JobVacancies
                .Where(job => job.IsActive)
                .OrderByDescending(job => job.CreatedAt)
                .ToListAsync();

            return Results.Ok(vacancies);
        });

        // POST: Create a new vacancy
        jobs.MapPost("/", async (JobVacancy job, AppDbContext db) =>
        {
            if (string.IsNullOrWhiteSpace(job.JobTitle))
            {
                return Results.BadRequest("Job title is required.");
            }

            if (string.IsNullOrWhiteSpace(job.Description))
            {
                return Results.BadRequest("Job description is required.");
            }

            job.Id = 0;
            job.CreatedAt = DateTime.UtcNow;

            db.JobVacancies.Add(job);
            await db.SaveChangesAsync();

            return Results.Created($"/api/jobs/{job.Id}", job);
        });
    }
}
