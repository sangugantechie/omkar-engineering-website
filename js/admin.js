
document.addEventListener("DOMContentLoaded", () => {
    // ------------------------------------
    // CONFIGURATION
    // ------------------------------------

    const API_BASE_URL = "http://localhost:5157/api";
    const TOKEN_KEY = "omkarAdminToken";
    const USER_KEY = "omkarAdminUser";

    const loginScreen = document.getElementById("login-screen");
    const adminApp = document.getElementById("admin-app");
    const loginForm = document.getElementById("login-form");
    const loginButton = document.getElementById("login-button");
    const loginMessage = document.getElementById("login-message");

    const applicationsBody = document.getElementById("applications-body");
    const recentApplicationsBody = document.getElementById("recent-applications-body");
    const vacanciesBody = document.getElementById("vacancies-body");

    const vacancyFormPanel = document.getElementById("vacancy-form-panel");
    const vacancyForm = document.getElementById("vacancy-form");
    const candidateDetails = document.getElementById("candidate-details");

    let applications = [];
    let vacancies = [];

    document.getElementById("current-year").textContent =
        new Date().getFullYear();

    // ------------------------------------
    // HELPERS
    // ------------------------------------

    function getToken() {
        return sessionStorage.getItem(TOKEN_KEY);
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
    }

    function formatDate(value) {
        if (!value) return "—";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) return "—";

        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    function statusClass(status) {
        return "status-" + String(status || "submitted").toLowerCase();
    }

    async function readResponse(response) {
        const text = await response.text();

        if (!text) return {};

        try {
            return JSON.parse(text);
        } catch {
            return { message: text };
        }
    }

    async function apiRequest(path, options = {}) {
        const headers = new Headers(options.headers || {});
        const token = getToken();

        if (token) {
            headers.set("Authorization", `Bearer ${token}`);
        }

        if (options.body && typeof options.body === "string") {
            headers.set("Content-Type", "application/json");
        }

        const response = await fetch(`${API_BASE_URL}${path}`, {
            ...options,
            headers
        });

        if (response.status === 401 || response.status === 403) {
            logout();
            throw new Error("Your session has expired or access was denied. Please sign in again.");
        }

        const result = await readResponse(response);

        if (!response.ok) {
            const validationMessage = result.errors
                ? Object.values(result.errors).flat().join(" ")
                : "";

            throw new Error(
                validationMessage ||
                result.message ||
                result.title ||
                (typeof result === "string" ? result : "") ||
                `Request failed (${response.status}).`
            );
        }

        return result;
    }

    function showGlobalMessage(message, type = "success") {
        const element = document.getElementById("global-message");

        element.textContent = message;
        element.className = `global-message visible ${type}`;

        window.clearTimeout(showGlobalMessage.timer);

        showGlobalMessage.timer = window.setTimeout(() => {
            element.className = "global-message";
            element.textContent = "";
        }, 5000);
    }

    function setLoginMessage(message, color = "red") {
        loginMessage.textContent = message;
        loginMessage.style.color = color;
    }

    // ------------------------------------
    // LOGIN AND LOGOUT
    // ------------------------------------

    loginForm.addEventListener("submit", async event => {
        event.preventDefault();

        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;

        loginButton.disabled = true;
        loginButton.textContent = "Signing in...";
        setLoginMessage("");

        try {
            const response = await fetch(`${API_BASE_URL}/admin/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ username, password })
            });

            const result = await readResponse(response);

            if (!response.ok || !result.accessToken) {
                throw new Error(
                    result.message || "Invalid username or password."
                );
            }

            // Token is kept only for this browser tab session.
            sessionStorage.setItem(TOKEN_KEY, result.accessToken);
            sessionStorage.setItem(USER_KEY, username);

            document.getElementById("password").value = "";

            await openDashboard();

        } catch (error) {
            setLoginMessage(error.message);
        } finally {
            loginButton.disabled = false;
            loginButton.innerHTML =
                'Sign In <i class="fa-solid fa-arrow-right"></i>';
        }
    });

    function logout() {
        sessionStorage.removeItem(TOKEN_KEY);
        sessionStorage.removeItem(USER_KEY);

        applications = [];
        vacancies = [];

        adminApp.hidden = true;
        loginScreen.hidden = false;
        loginForm.reset();

        setLoginMessage("Please sign in to continue.", "#718096");
    }

    document.getElementById("logout-button")
        .addEventListener("click", logout);

    // ------------------------------------
    // DASHBOARD
    // ------------------------------------

    async function openDashboard() {
        loginScreen.hidden = true;
        adminApp.hidden = false;

        document.getElementById("admin-username").textContent =
            sessionStorage.getItem(USER_KEY) || "Administrator";

        await loadDashboard();
        showView("overview");
    }

    async function loadDashboard() {
        await Promise.all([
            loadApplications(),
            loadVacancies()
        ]);

        updateStatistics();
        renderRecentApplications();
    }

    async function loadApplications() {
        applicationsBody.innerHTML =
            '<tr><td colspan="6" class="empty-cell">Loading applications...</td></tr>';

        try {
            applications = await apiRequest("/admin/applications");
            if (!Array.isArray(applications)) applications = [];

            renderApplications();
            renderRecentApplications();
            updateStatistics();
        } catch (error) {
            applicationsBody.innerHTML =
                `<tr><td colspan="6" class="empty-cell">${escapeHTML(error.message)}</td></tr>`;
            throw error;
        }
    }

    async function loadVacancies() {
        vacanciesBody.innerHTML =
            '<tr><td colspan="6" class="empty-cell">Loading vacancies...</td></tr>';

        try {
            // Public GET endpoint returns active vacancies only.
            vacancies = await apiRequest("/jobs");

            if (!Array.isArray(vacancies)) vacancies = [];

            renderVacancies();
            updateStatistics();
        } catch (error) {
            vacanciesBody.innerHTML =
                `<tr><td colspan="6" class="empty-cell">${escapeHTML(error.message)}</td></tr>`;
            throw error;
        }
    }

    function updateStatistics() {
        document.getElementById("total-applications").textContent =
            applications.length;

        document.getElementById("review-applications").textContent =
            applications.filter(item => item.status === "Reviewing").length;

        document.getElementById("shortlisted-applications").textContent =
            applications.filter(item => item.status === "Shortlisted").length;

        document.getElementById("active-vacancies").textContent =
            vacancies.length;

        document.getElementById("application-nav-count").textContent =
            applications.length;
    }

    function renderRecentApplications() {
        const recent = [...applications]
            .sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt))
            .slice(0, 5);

        if (!recent.length) {
            recentApplicationsBody.innerHTML =
                '<tr><td colspan="4" class="empty-cell">No applications received yet.</td></tr>';
            return;
        }

        recentApplicationsBody.innerHTML = recent.map(item => `
            <tr>
                <td>
                    <strong>${escapeHTML(item.fullName)}</strong>
                    <span class="candidate-email">${escapeHTML(item.email)}</span>
                </td>
                <td>${escapeHTML(item.jobTitle)}</td>
                <td>${formatDate(item.appliedAt)}</td>
                <td>
                    <span class="status-badge ${statusClass(item.status)}">
                        ${escapeHTML(item.status)}
                    </span>
                </td>
            </tr>
        `).join("");
    }

    // ------------------------------------
    // NAVIGATION
    // ------------------------------------

    function showView(viewName) {
        document.querySelectorAll(".view-section").forEach(section => {
            section.hidden = section.id !== `view-${viewName}`;
        });

        document.querySelectorAll(".nav-item").forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.view === viewName
            );
        });

        document.getElementById("sidebar").classList.remove("open");

        if (viewName === "applications") {
            candidateDetails.hidden = true;
        }

        if (viewName === "vacancies") {
            vacancyFormPanel.hidden = true;
        }
    }

    document.querySelectorAll("[data-view]").forEach(button => {
        button.addEventListener("click", () => {
            showView(button.dataset.view);
        });
    });

    document.getElementById("sidebar-toggle")
        .addEventListener("click", () => {
            document.getElementById("sidebar").classList.toggle("open");
        });

    document.getElementById("refresh-overview")
        .addEventListener("click", async () => {
            try {
                await loadDashboard();
                showGlobalMessage("Dashboard refreshed.");
            } catch (error) {
                showGlobalMessage(error.message, "error");
            }
        });

    document.getElementById("refresh-applications")
        .addEventListener("click", async () => {
            try {
                await loadApplications();
                showGlobalMessage("Applications refreshed.");
            } catch (error) {
                showGlobalMessage(error.message, "error");
            }
        });

    // ------------------------------------
    // APPLICATIONS
    // ------------------------------------

    function renderApplications() {
        const search = document.getElementById("application-search")
            .value.trim().toLowerCase();

        const status = document.getElementById("status-filter").value;

        const filtered = applications.filter(item => {
            const searchable = [
                item.fullName,
                item.email,
                item.jobTitle,
                item.currentLocation
            ].join(" ").toLowerCase();

            return searchable.includes(search) &&
                (!status || item.status === status);
        });

        if (!filtered.length) {
            applicationsBody.innerHTML =
                '<tr><td colspan="6" class="empty-cell">No matching applications found.</td></tr>';
            return;
        }

        applicationsBody.innerHTML = filtered.map(item => `
            <tr>
                <td>
                    <button class="candidate-link"
                            data-action="details"
                            data-id="${item.id}">
                        ${escapeHTML(item.fullName)}
                    </button>
                    <span class="candidate-email">${escapeHTML(item.email)}</span>
                </td>
                <td>${escapeHTML(item.jobTitle)}</td>
                <td>${escapeHTML(item.experience)}</td>
                <td>${formatDate(item.appliedAt)}</td>
                <td>
                    <select class="status-select"
                            data-action="status"
                            data-id="${item.id}"
                            aria-label="Change application status">
                        ${["Submitted", "Reviewing", "Shortlisted", "Rejected", "Hired"]
                            .map(value => `
                                <option value="${value}"
                                    ${item.status === value ? "selected" : ""}>
                                    ${value}
                                </option>
                            `).join("")}
                    </select>
                </td>
                <td>
                    <button class="download-button"
                            data-action="resume"
                            data-id="${item.id}">
                        <i class="fa-solid fa-download"></i> Resume
                    </button>
                </td>
            </tr>
        `).join("");
    }

    document.getElementById("application-search")
        .addEventListener("input", renderApplications);

    document.getElementById("status-filter")
        .addEventListener("change", renderApplications);

    applicationsBody.addEventListener("click", async event => {
        const button = event.target.closest("[data-action]");

        if (!button) return;

        const id = Number(button.dataset.id);
        const action = button.dataset.action;

        if (action === "details") {
            const application = applications.find(item => item.id === id);

            if (application) showCandidateDetails(application);
        }

        if (action === "resume") {
            await downloadResume(id, button);
        }
    });

    applicationsBody.addEventListener("change", async event => {
        const select = event.target.closest('[data-action="status"]');

        if (!select) return;

        const id = Number(select.dataset.id);
        const newStatus = select.value;

        select.disabled = true;

        try {
            await apiRequest(`/admin/applications/${id}/status`, {
                method: "PUT",
                body: JSON.stringify({ status: newStatus })
            });

            const application = applications.find(item => item.id === id);

            if (application) application.status = newStatus;

            renderApplications();
            renderRecentApplications();
            updateStatistics();

            showGlobalMessage("Application status updated successfully.");
        } catch (error) {
            showGlobalMessage(error.message, "error");
            await loadApplications();
        }
    });

    function showCandidateDetails(item) {
        document.getElementById("candidate-name").textContent =
            item.fullName || "Candidate Details";

        const fields = [
            ["Email", item.email],
            ["Phone", item.phone],
            ["Position", item.jobTitle],
            ["Department ID", item.jobVacancyId],
            ["Current Location", item.currentLocation],
            ["Experience", item.experience],
            ["Applied On", formatDate(item.appliedAt)],
            ["Status", item.status],
            ["Resume", item.resumeFileName],
            ["Cover Letter", item.coverLetter || "Not provided"]
        ];

        document.getElementById("candidate-info").innerHTML =
            fields.map(([label, value]) => `
                <div class="info-item">
                    <span>${escapeHTML(label)}</span>
                    <strong>${escapeHTML(value || "—")}</strong>
                </div>
            `).join("");

        candidateDetails.hidden = false;
        candidateDetails.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    document.getElementById("close-details")
        .addEventListener("click", () => {
            candidateDetails.hidden = true;
        });

    async function downloadResume(id, button) {
        const originalText = button.innerHTML;
        button.disabled = true;
        button.textContent = "Downloading...";

        try {
            const response = await fetch(
                `${API_BASE_URL}/admin/applications/${id}/resume`,
                {
                    headers: {
                        Authorization: `Bearer ${getToken()}`
                    }
                }
            );

            if (response.status === 401 || response.status === 403) {
                logout();
                throw new Error("Please sign in again.");
            }

            if (!response.ok) {
                const result = await readResponse(response);
                throw new Error(result.message || "Resume download failed.");
            }

            const blob = await response.blob();
            const url = URL.createObjectURL(blob);

            const application = applications.find(item => item.id === id);
            const filename = application?.resumeFileName || `resume-${id}`;

            const link = document.createElement("a");
            link.href = url;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            link.remove();

            URL.revokeObjectURL(url);

            showGlobalMessage("Resume downloaded.");
        } catch (error) {
            showGlobalMessage(error.message, "error");
        } finally {
            button.disabled = false;
            button.innerHTML = originalText;
        }
    }

    // ------------------------------------
    // JOB VACANCIES
    // ------------------------------------

    function renderVacancies() {
        if (!vacancies.length) {
            vacanciesBody.innerHTML =
                '<tr><td colspan="6" class="empty-cell">No active vacancies found.</td></tr>';
            return;
        }

        vacanciesBody.innerHTML = vacancies.map(job => `
            <tr>
                <td><strong>${escapeHTML(job.jobTitle)}</strong></td>
                <td>${escapeHTML(job.department)}</td>
                <td>${escapeHTML(job.location)}</td>
                <td>${escapeHTML(job.employmentType)}</td>
                <td>${formatDate(job.applicationDeadline)}</td>
                <td>
                    <button class="small-action"
                            data-action="edit-job"
                            data-id="${job.id}">
                        <i class="fa-solid fa-pen"></i> Edit
                    </button>
                    <button class="small-action danger"
                            data-action="deactivate-job"
                            data-id="${job.id}">
                        <i class="fa-solid fa-ban"></i> Deactivate
                    </button>
                </td>
            </tr>
        `).join("");
    }

    function openVacancyForm(job = null) {
        vacancyForm.reset();

        document.getElementById("vacancy-id").value = job?.id || "";
        document.getElementById("vacancy-form-title").textContent =
            job ? "Edit Vacancy" : "Add New Vacancy";

        document.getElementById("job-title").value = job?.jobTitle || "";
        document.getElementById("job-department").value = job?.department || "";
        document.getElementById("job-location").value = job?.location || "";
        document.getElementById("job-type").value =
            job?.employmentType || "Full-time";
        document.getElementById("job-description").value =
            job?.description || "";
        document.getElementById("job-requirements").value =
            job?.requirements || "";

        document.getElementById("job-deadline").value =
            job?.applicationDeadline
                ? String(job.applicationDeadline).slice(0, 10)
                : "";

        document.getElementById("job-active").value =
            String(job?.isActive ?? true);

        document.getElementById("vacancy-message").textContent = "";

        vacancyFormPanel.hidden = false;
        vacancyFormPanel.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    document.getElementById("add-vacancy-button")
        .addEventListener("click", () => openVacancyForm());

    function closeVacancyForm() {
        vacancyFormPanel.hidden = true;
        vacancyForm.reset();
    }

    document.getElementById("close-vacancy-form")
        .addEventListener("click", closeVacancyForm);

    document.getElementById("cancel-vacancy")
        .addEventListener("click", closeVacancyForm);

    vacanciesBody.addEventListener("click", async event => {
        const button = event.target.closest("[data-action]");

        if (!button) return;

        const id = Number(button.dataset.id);
        const job = vacancies.find(item => item.id === id);

        if (button.dataset.action === "edit-job" && job) {
            openVacancyForm(job);
        }

        if (button.dataset.action === "deactivate-job" && job) {
            const confirmed = window.confirm(
                `Deactivate "${job.jobTitle}"? It will no longer appear on the public Careers page.`
            );

            if (!confirmed) return;

            button.disabled = true;

            try {
                await apiRequest(`/jobs/${id}`, {
                    method: "DELETE"
                });

                await loadVacancies();
                showGlobalMessage("Vacancy deactivated successfully.");
            } catch (error) {
                showGlobalMessage(error.message, "error");
                button.disabled = false;
            }
        }
    });

    vacancyForm.addEventListener("submit", async event => {
        event.preventDefault();

        const id = document.getElementById("vacancy-id").value;

        const deadline = document.getElementById("job-deadline").value;

        const jobData = {
            jobTitle: document.getElementById("job-title").value.trim(),
            department: document.getElementById("job-department").value.trim(),
            location: document.getElementById("job-location").value.trim(),
            employmentType: document.getElementById("job-type").value,
            description: document.getElementById("job-description").value.trim(),
            requirements: document.getElementById("job-requirements").value.trim() || null,
            applicationDeadline: deadline
                ? new Date(`${deadline}T00:00:00`).toISOString()
                : null,
            isActive: document.getElementById("job-active").value === "true"
        };

        const saveButton = document.getElementById("save-vacancy");
        const message = document.getElementById("vacancy-message");

        saveButton.disabled = true;
        saveButton.textContent = "Saving...";
        message.textContent = "";

        try {
            if (id) {
                await apiRequest(`/jobs/${id}`, {
                    method: "PUT",
                    body: JSON.stringify(jobData)
                });
            } else {
                await apiRequest("/jobs", {
                    method: "POST",
                    body: JSON.stringify(jobData)
                });
            }

            closeVacancyForm();
            await loadVacancies();

            showGlobalMessage(
                id ? "Vacancy updated successfully." : "New vacancy created successfully."
            );

        } catch (error) {
            message.textContent = error.message;
            message.style.color = "#c74747";
        } finally {
            saveButton.disabled = false;
            saveButton.textContent = "Save Vacancy";
        }
    });

    // ------------------------------------
    // INITIAL SESSION CHECK
    // ------------------------------------

    async function initialize() {
        if (!getToken()) {
            loginScreen.hidden = false;
            adminApp.hidden = true;
            return;
        }

        try {
            await openDashboard();
        } catch (error) {
            console.error("Dashboard initialization failed:", error);
            logout();
            setLoginMessage("Please sign in again to access the admin portal.");
        }
    }

    initialize();
});
