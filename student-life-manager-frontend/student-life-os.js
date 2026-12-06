(function initializeStudentLifeTheme() {
    const topbar = document.querySelector(".topbar");
    if (!topbar) return;

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "os-theme-toggle";
    toggle.setAttribute("aria-label", "Toggle dark mode");
    toggle.title = "Toggle dark mode";

    const utility = document.createElement("div");
    utility.className = "os-topbar-utility";

    const notificationsLink = document.createElement("a");
    notificationsLink.className = "os-topbar-link";
    notificationsLink.href = "notifications.html";
    notificationsLink.setAttribute("aria-label", "Open notifications");
    notificationsLink.title = "Notifications";
    notificationsLink.textContent = "🔔";

    const profileLink = document.createElement("a");
    profileLink.className = "os-topbar-link";
    profileLink.href = "profile.html";
    profileLink.setAttribute("aria-label", "Open profile");
    profileLink.title = "Profile";
    profileLink.textContent = "👤";

    utility.append(notificationsLink, toggle, profileLink);

    const pageTitle = topbar.querySelector(".page-title, .topbar-profile");
    if (pageTitle) pageTitle.insertAdjacentElement("afterend", utility);
    else topbar.appendChild(utility);

    function applyTheme(isDark) {
        document.body.classList.toggle("dark", isDark);
        toggle.textContent = isDark ? "☀" : "☾";
        toggle.setAttribute("aria-pressed", String(isDark));
    }

    applyTheme(localStorage.getItem("darkMode") === "true");
    toggle.addEventListener("click", function () {
        const isDark = !document.body.classList.contains("dark");
        localStorage.setItem("darkMode", String(isDark));
        applyTheme(isDark);
    });

})();
