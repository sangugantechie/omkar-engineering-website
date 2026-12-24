using System.ComponentModel.DataAnnotations;

namespace Omkar.Api.DTOs;

public class CreateEnquiryDto
{
    [Required(ErrorMessage = "Please enter your name.")]
    [StringLength(120)]
    public string Name { get; set; } = string.Empty;

    [Required(ErrorMessage = "Please enter your phone number.")]
    [StringLength(30)]
    public string Phone { get; set; } = string.Empty;

    [Required(ErrorMessage = "Please enter your email address.")]
    [EmailAddress(ErrorMessage = "Please enter a valid email address.")]
    [StringLength(150)]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Please select a service.")]
    [StringLength(120)]
    public string ServiceRequired { get; set; } = string.Empty;

    [StringLength(2000)]
    public string? ProjectDetails { get; set; }
}
