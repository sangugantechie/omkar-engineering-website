
using System.ComponentModel.DataAnnotations;

namespace Omkar.Api.Models;

public class JobApplication
{
    public int Id { get; set; }

    [Required]
    public int JobVacancyId { get; set; }

    [Required]
    [StringLength(120)]
    public string FullName { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    [StringLength(150)]
    public string Email { get; set; } = string.Empty;

    [Required]
    [Phone]
    [StringLength(20)]
    public string Phone { get; set; } = string.Empty;

    [Required]
    [StringLength(150)]
    public string CurrentLocation { get; set; } = string.Empty;

    [Required]
    [StringLength(50)]
    public string Experience { get; set; } = string.Empty;

    [StringLength(2000)]
    public string? CoverLetter { get; set; }

    [Required]
    [StringLength(255)]
    public string ResumeFileName { get; set; } = string.Empty;

    [Required]
    [StringLength(255)]
    public string ResumeStoredName { get; set; } = string.Empty;

    public DateTime AppliedAt { get; set; } = DateTime.UtcNow;

    [Required]
    [StringLength(30)]
    public string Status { get; set; } = "Submitted";
}
