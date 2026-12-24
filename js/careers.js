
document.addEventListener("DOMContentLoaded", () => {
    const API_URL = "http://localhost:5157/api/jobs";
    const APPLICATION_URL = "http://localhost:5157/api/applications";

    const jobsContainer = document.getElementById("jobs-container");
    const jobsLoading = document.getElementById("jobs-loading");
    const jobsEmpty = document.getElementById("jobs-empty");
    const jobsError = document.getElementById("jobs-error");
    const retryButton = document.getElementById("retry-jobs");

    // Application form elements
    const applicationSection = document.getElementById("application-section");
    const applicationForm = document.getElementById("job-application-form");
    let isSubmitting = false;
    let applicationSubmitted = false;
    const jobVacancyId = document.getElementById("job-vacancy-id");
    const selectedJobTitle = document.getElementById("selected-job-title");
    const applicationMessage = document.getElementById("application-message");
    const submitButton = document.getElementById("submit-application");
    const clearButton = document.getElementById("clear-application");
    const resumeInput = document.getElementById("applicant-resume");

    const newApplicationButton = document.getElementById("new-application");
    let currentJobId = null;

   
async function loadJobs() {
    jobsContainer.innerHTML = "";
    jobsLoading.hidden = false;
    jobsEmpty.hidden = true;
    jobsError.hidden = true;

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error(`API error: ${response.status}`);
        }

        const jobs = await response.json();

        jobsLoading.hidden = true;

        // No job openings available
        if (!Array.isArray(jobs) || jobs.length === 0) {
            jobsEmpty.textContent = "No job openings available right now.";
            jobsEmpty.hidden = false;
            return;
        }

        // Display available job openings
        jobs.forEach(job => {
            jobsContainer.appendChild(createJobCard(job));
        });

    } catch (error) {
        console.error("Unable to load vacancies:", error);

        jobsLoading.hidden = true;
        jobsEmpty.hidden = true;
        jobsError.textContent =
            "Unable to load job openings. Please try again later.";
        jobsError.hidden = false;
    }
}

    function createJobCard(job) {
        const card = document.createElement("article");
        card.className = "job-card";

        const title = document.createElement("h3");
        title.textContent = job.jobTitle;

        const type = document.createElement("span");
        type.className = "job-type";
        type.textContent = job.employmentType;

        const meta = document.createElement("div");
        meta.className = "job-meta";

        const department = document.createElement("span");
        department.innerHTML = '<i class="fa-solid fa-building"></i> ';
        department.append(document.createTextNode(job.department));

        const location = document.createElement("span");
        location.innerHTML = '<i class="fa-solid fa-location-dot"></i> ';
        location.append(document.createTextNode(job.location));

        meta.append(department, location);

        const description = document.createElement("p");
        description.textContent = job.description;

        const deadline = document.createElement("span");
        deadline.className = "job-deadline";

        if (job.applicationDeadline) {
        deadline.textContent = "Apply before: " + new Date(job.applicationDeadline).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
        });
        } else {
        deadline.textContent = "Open until filled";
        }

        const applyButton = document.createElement("button");
        applyButton.type = "button";
        applyButton.className = "job-apply-button";
        applyButton.textContent = "Apply Now →";

        applyButton.addEventListener("click", () => {
            openApplicationForm(job);
        });

       card.append(title, type, meta, description, deadline, applyButton);

        return card;
    }

    function openApplicationForm(job) {
        applicationForm.reset();

        currentJobId = job.id;
        newApplicationButton.hidden = true;

        jobVacancyId.value = job.id;
        selectedJobTitle.textContent = job.jobTitle;

        isSubmitting = false;
        applicationSubmitted = false;

        submitButton.disabled = false;
        submitButton.textContent = "Submit Application →";

        applicationMessage.textContent = "";
        applicationMessage.style.color = "";

        applicationSection.hidden = false;
        applicationSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    clearButton?.addEventListener("click", () => {
    if (isSubmitting) return;

    applicationForm.reset();
    

    // Clear validation or error messages,
    // but preserve the successful submission message.
    if (!applicationSubmitted) {
        applicationMessage.textContent = "";
        applicationMessage.style.color = "";
    }
    });

    newApplicationButton?.addEventListener("click", () => {

    applicationForm.reset();

    // Restore selected job
    jobVacancyId.value = currentJobId;

    // Reset submission state
    isSubmitting = false;
    applicationSubmitted = false;

    // Clear success message
    applicationMessage.textContent = "";
    applicationMessage.style.color = "";

    // Enable submit button
    submitButton.disabled = false;
    submitButton.textContent = "Submit Application →";

    // Hide New Application button
    newApplicationButton.hidden = true;

    });
   
    applicationForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (isSubmitting || applicationSubmitted) return;

    const resume = resumeInput.files[0];

    if (!resume) {
        showMessage("Please upload your resume.", "red");
        return;
    }

    const allowedExtensions = [".pdf", ".doc", ".docx"];
    const extension = resume.name
        .substring(resume.name.lastIndexOf("."))
        .toLowerCase();

    if (!allowedExtensions.includes(extension)) {
        showMessage("Please upload a PDF, DOC or DOCX file.", "red");
        return;
    }

    if (resume.size > 5 * 1024 * 1024) {
        showMessage("Resume size must not exceed 5 MB.", "red");
        return;
    }

    const formData = new FormData(applicationForm);

    isSubmitting = true;
    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";

    try {
        const response = await fetch(APPLICATION_URL, {
            method: "POST",
            body: formData
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.message || "Application submission failed."
            );
        }

       applicationSubmitted = true;

       // Clear all form fields, including the uploaded resume
       applicationForm.reset();

       // Keep the success message visible
        showMessage(
        "Your application was submitted successfully! Thank you for applying to OMKAR Engineering & Fabrication.",
        "green"
         );

        applicationSection.hidden = false;

        submitButton.disabled = true;
        submitButton.textContent = "Application Submitted ✓";
        newApplicationButton.hidden = false;

    } catch (error) {
        console.error("Application submission error:", error);
        showMessage(error.message, "red");

    } finally {
        isSubmitting = false;

        if (!applicationSubmitted) {
            submitButton.disabled = false;
            submitButton.textContent = "Submit Application →";
        }
    }
});


    function showMessage(message, color) {
        applicationMessage.textContent = message;
        applicationMessage.style.color = color;
    }

    retryButton?.addEventListener("click", loadJobs);

    loadJobs();
});
