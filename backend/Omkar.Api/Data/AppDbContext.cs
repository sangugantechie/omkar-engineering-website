using Omkar.Api.Models;
using Omkar.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace Omkar.Api.Data;

public class AppDbContext : DbContext
{
       public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }
     public DbSet<JobVacancy> JobVacancies { get; set; }
}