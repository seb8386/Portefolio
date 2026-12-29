document.addEventListener("DOMContentLoaded", () => {
    const menuToggle = document.getElementById("menu-toggle");
    const navLinks = document.getElementById("nav-links");

    menuToggle?.addEventListener("click", () => {
        const isOpen = navLinks.classList.toggle("open");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks?.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            navLinks.classList.remove("open");
            menuToggle?.setAttribute("aria-expanded", "false");
        });
    });

    loadGitHubProjects();
    setupContactForm();
});

async function loadGitHubProjects() {
    const grid = document.getElementById("projects-grid");
    const count = document.getElementById("repo-count");
    if (!grid) return;

    try {
        const response = await fetch("https://api.github.com/users/seb8386/repos?per_page=100&sort=updated");
        if (!response.ok) throw new Error("GitHub API unavailable");

        const repositories = (await response.json())
            .filter((repo) => !repo.fork)
            .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));

        if (count) count.textContent = repositories.length;
        grid.innerHTML = repositories.map(createProjectCard).join("");
    } catch (error) {
        grid.innerHTML = `
            <div class="project-loading">
                Impossible de charger GitHub automatiquement.
                <a class="text-link" href="https://github.com/seb8386?tab=repositories" target="_blank" rel="noreferrer">
                    Voir les projets sur GitHub
                </a>
            </div>`;
    }
}

function createProjectCard(repo) {
    const name = escapeHtml(repo.name);
    const description = escapeHtml(repo.description || "Projet personnel publié sur GitHub.");
    const language = escapeHtml(repo.language || "Projet");
    const liveLink = repo.homepage
        ? `<a href="${escapeAttribute(repo.homepage)}" target="_blank" rel="noreferrer" aria-label="Voir la démonstration de ${name}" title="Voir la démonstration"><i class="fas fa-arrow-up-right-from-square"></i></a>`
        : "";

    return `
        <article class="project-card">
            <div class="project-top">
                <span class="repo-icon"><i class="fas fa-code"></i></span>
                <span class="repo-language">${language}</span>
            </div>
            <h3>${name}</h3>
            <p>${description}</p>
            <div class="project-meta">
                <span><i class="far fa-star"></i> ${repo.stargazers_count}</span>
                <span><i class="far fa-circle"></i> Public</span>
                <div class="project-links">
                    ${liveLink}
                    <a href="${escapeAttribute(repo.html_url)}" target="_blank" rel="noreferrer" aria-label="Voir ${name} sur GitHub" title="Code source">
                        <i class="fab fa-github"></i>
                    </a>
                </div>
            </div>
        </article>`;
}

function setupContactForm() {
    const form = document.getElementById("contact-form");
    const status = document.getElementById("form-status");
    const button = document.getElementById("submit-button");
    if (!form || !status || !button) return;

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        button.disabled = true;
        button.innerHTML = 'Envoi en cours <i class="fas fa-spinner fa-spin"></i>';

        try {
            const response = await fetch(form.action, {
                method: "POST",
                body: new FormData(form),
                headers: { Accept: "application/json" }
            });
            if (!response.ok) throw new Error("Submission failed");
            status.textContent = "Message envoyé avec succès. Merci !";
            status.style.color = "#13a873";
            form.reset();
        } catch (error) {
            status.textContent = "L'envoi a échoué. Écrivez-moi directement par email.";
            status.style.color = "#d33";
        } finally {
            button.disabled = false;
            button.innerHTML = 'Envoyer le message <i class="fas fa-paper-plane"></i>';
        }
    });
}

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    })[character]);
}

function escapeAttribute(value) {
    return escapeHtml(value).replace(/`/g, "&#096;");
}
