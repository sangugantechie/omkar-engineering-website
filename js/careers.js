
document.addEventListener("DOMContentLoaded", () => {
    const API_URL = "http://localhost:5157/api/jobs";

    const jobsContainer = document.getElementById("jobs-container");
    const jobsLoading = document.getElementById("jobs-loading");
    const jobsEmpty = document.getElementById("jobs-empty");
    const jobsError = document.getElementById("jobs-error");
    const retryButton = document.getElementById("retry-jobs");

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

            if (!Array.isArray(jobs) || jobs.length === 0) {
                jobsEmpty.hidden = false;
                return;
            }

            jobsContainer.innerHTML = "";

            jobs.forEach(job => {
                jobsContainer.appendChild(createJobCard(job));
            });

        } catch (error) {
            console.error("Unable to load vacancies:", error);

            jobsLoading.hidden = true;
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

        const applyButton = document.createElement("a");
        applyButton.className = "job-apply-button";
        applyButton.href =
            `mailto:careers@omkarengineering.com?subject=${encodeURIComponent(
                "Job Application - " + job.jobTitle
            )}`;

        applyButton.textContent = "Apply Now →";

        card.append(title, type, meta, description, applyButton);

        return card;
    }

    retryButton?.addEventListener("click", loadJobs);

    loadJobs();
});
