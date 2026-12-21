
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http;

namespace Omkar.Api.DTOs;

public class CreateJobApplicationDto
{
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
    public IFormFile? Resume { get; set; }
}
