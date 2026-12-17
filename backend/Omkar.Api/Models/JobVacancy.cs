using System.ComponentModel.DataAnnotations;

namespace Omkar.Api.Models;

public class JobVacancy
{
    public int Id { get; set; }

    [Required(ErrorMessage = "Job title is required.")]
    [StringLength(150, MinimumLength = 3)]
    public string JobTitle { get; set; } = string.Empty;

    [Required(ErrorMessage = "Department is required.")]
    [StringLength(100)]
    public string Department { get; set; } = string.Empty;

    [Required(ErrorMessage = "Location is required.")]
    [StringLength(150)]
    public string Location { get; set; } = string.Empty;

    [Required]
    [StringLength(30)]
    public string EmploymentType { get; set; } = "Full-time";

    [Required(ErrorMessage = "Job description is required.")]
    [StringLength(5000, MinimumLength = 10)]
    public string Description { get; set; } = string.Empty;

    [StringLength(3000)]
    public string? Requirements { get; set; }

    public DateTime? ApplicationDeadline { get; set; }

    public bool IsActive { get; set; } = true;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
