
using Omkar.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace Omkar.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }

    public DbSet<JobVacancy> JobVacancies { get; set; }

    public DbSet<JobApplication> JobApplications { get; set; }

    public DbSet<Enquiry> Enquiries { get; set; }
}
