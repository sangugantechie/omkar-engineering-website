
namespace Omkar.Api.Models;

public class JobVacancy
{
    public int Id { get; set; }

    public string JobTitle { get; set; } = string.Empty;

    public string Department { get; set; } = string.Empty;

    public string Location { get; set; } = string.Empty;

    public string EmploymentType { get; set; } = "Full-time";

    public string Description { get; set; } = string.Empty;

    public string? Requirements { get; set; }

    public DateTime? ApplicationDeadline { get; set; }

    public bool IsActive { get; set; } = true;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
