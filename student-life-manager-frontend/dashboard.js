const API_URL = "http://localhost:8081";

const userId = localStorage.getItem("userId");


// ===============================
// CHECK LOGIN
// ===============================

if (!userId) {

    window.location.replace("login.html");

}


// ===============================
// LOAD DASHBOARD
// ===============================

async function loadDashboard() {

    const loading = document.getElementById("loading");
    const content = document.getElementById("dashboardContent");

    try {

        loading.style.display = "block";
        content.style.display = "none";


        const response = await fetch(
            `${API_URL}/dashboard/${userId}`
        );


        if (!response.ok) {

            throw new Error(
                "Unable to load dashboard"
            );

        }


        const data = await response.json();


        // ===============================
        // USER
        // ===============================

        let userName = "";
        try {
            const usersResponse = await fetch(`${API_URL}/users`);
            if (usersResponse.ok) {
                const users = await usersResponse.json();
                const currentUser = Array.isArray(users)
                    ? users.find(user => String(user.id) === String(userId))
                    : null;
                userName = currentUser?.name || "";
            }
        } catch (userError) {
            console.warn("Unable to load dashboard user name:", userError);
        }

        document.getElementById("welcomeText").textContent =
            `Welcome back${userName ? `, ${userName}` : ""}! 👋`;


        // ===============================
        // TASKS
        // ===============================

        document.getElementById("pendingTasks").textContent =
            data.pendingTasks ?? 0;


        // ===============================
        // EXPENSES
        // ===============================

        document.getElementById("totalExpenses").textContent =
            "₹" + (data.totalExpenses ?? 0);


        // ===============================
        // ATTENDANCE
        // ===============================

        document.getElementById("attendanceRecords").textContent =
            data.attendanceRecords ?? 0;

        document.getElementById("dashboardAttendanceMetric").textContent =
            data.attendanceRecords ?? 0;


        // ===============================
        // SCORE
        // ===============================

        const scoreText =
            data.studentLifeScore || "";

        document.getElementById("scoreText").textContent =
            scoreText;


        const scoreMatch =
            scoreText.match(/(\d+\.\d+)\/100/);


        if (scoreMatch) {

            document.getElementById("scoreValue").textContent =
                scoreMatch[1];

            document.getElementById("dashboardScoreMetric").textContent =
                scoreMatch[1];

        }

            document.getElementById("academicScore").textContent = scoreMatch ? scoreMatch[1] : "--";
            document.getElementById("academicAttendance").textContent = data.attendanceRecords ?? "--";

            await loadDashboardSupportingData();


        // ===============================
        // SMART INSIGHTS
        // ===============================

        displayInsights(
            data.smartInsights
        );


        // ===============================
        // RECOMMENDATIONS
        // ===============================

        displayRecommendations(
            data.recommendations
        );


        loading.style.display = "none";
        content.style.display = "block";


    } catch (error) {

        console.error(
            "Dashboard error:",
            error
        );

        loading.textContent =
            "Unable to load dashboard. Please make sure the backend is running.";

    }

}


// ===============================
// SMART INSIGHTS
// ===============================

function displayInsights(insights) {

    const container =
        document.getElementById(
            "insightsContainer"
        );

    container.innerHTML = "";


    if (!insights || insights.length === 0) {

        container.innerHTML =
            "<p>No insights available.</p>";

        return;

    }


    insights.forEach(function (insight) {

        const div =
            document.createElement("div");

        div.className =
            "insight-item";

        div.textContent =
            "💡 " + insight;

        container.appendChild(div);

    });

}


// ===============================
// RECOMMENDATIONS
// ===============================

function displayRecommendations(
    recommendations
) {

    const container =
        document.getElementById(
            "recommendationsContainer"
        );

    container.innerHTML = "";


    if (
        !recommendations ||
        recommendations.length === 0
    ) {

        container.innerHTML =
            "<p>No recommendations available.</p>";

        return;

    }


    recommendations.forEach(
        function (recommendation) {

            const div =
                document.createElement(
                    "div"
                );

            div.className =
                "recommendation-item";

            div.textContent =
                "👉 " + recommendation;

            container.appendChild(div);

        }
    );

}


// ===============================
// SIDEBAR
// ===============================

function toggleSidebar() {

    document
        .getElementById("sidebar")
        .classList.toggle("open");

}


// ===============================
// LOGOUT
// ===============================

function logout() {

    localStorage.removeItem("userEmail");
    localStorage.removeItem("userId");

    window.location.href =
        "index.html";

}


// ===============================
// START
// ===============================

function setActiveNavItem() {

    const currentPage =
        window.location.pathname.split("/").pop() || "dashboard.html";

    document.querySelectorAll(".nav-item").forEach(function (item) {
        item.classList.toggle(
            "active",
            item.getAttribute("href") === currentPage
        );
    });
}

setActiveNavItem();

loadDashboard();
// ===============================
// SIDEBAR OPEN / CLOSE
// ===============================

function toggleSidebar() {

    const sidebar = document.getElementById("sidebar");

    if (sidebar) {
        sidebar.classList.toggle("open");
    }
}


// ===============================
// LOGOUT
// ===============================

function logout() {

    localStorage.removeItem("userId");
    localStorage.removeItem("userEmail");

    window.location.href = "index.html";
}
function toggleSidebar() {

    const sidebar = document.getElementById("sidebar");

    if (sidebar) {
        sidebar.classList.toggle("open");
    }
}


function logout() {

    localStorage.removeItem("userId");
    localStorage.removeItem("userEmail");

    window.location.href = "index.html";
}

async function loadDashboardSupportingData() {
    const results = await Promise.allSettled([
        fetch(`${API_URL}/tasks/user/${userId}`).then(response => response.ok ? response.json() : Promise.reject(response.status)),
        fetch(`${API_URL}/study-plans/user/${userId}`).then(response => response.ok ? response.json() : Promise.reject(response.status)),
        fetch(`${API_URL}/productivity/user/${userId}/streak`).then(response => response.ok ? response.json() : Promise.reject(response.status))
    ]);

    const tasks = results[0].status === "fulfilled" && Array.isArray(results[0].value) ? results[0].value : [];
    const plans = results[1].status === "fulfilled" && Array.isArray(results[1].value) ? results[1].value : [];
    const streak = results[2].status === "fulfilled" ? results[2].value : null;

    document.getElementById("dashboardPlansMetric").textContent = results[1].status === "fulfilled" ? plans.length : "--";
    document.getElementById("academicPlans").textContent = results[1].status === "fulfilled" ? plans.length : "--";
    document.getElementById("dashboardStreakMetric").textContent = streak && streak.currentStreak !== undefined
        ? `${streak.currentStreak}d`
        : "--";

    renderDashboardTaskList(tasks);
}

function renderDashboardTaskList(tasks) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const upcomingTasks = tasks
        .filter(task => String(task.status || "").toUpperCase() !== "COMPLETED")
        .filter(task => task.deadline && new Date(`${task.deadline}T00:00:00`) >= today)
        .sort((first, second) => new Date(first.deadline) - new Date(second.deadline));

    renderTaskRows("dashboardFocus", upcomingTasks.slice(0, 3), "No upcoming task focus records.");
    renderTaskRows("dashboardDeadlines", upcomingTasks.slice(0, 5), "No upcoming deadlines found.");
}

function renderTaskRows(elementId, tasks, emptyText) {
    const container = document.getElementById(elementId);
    container.replaceChildren();

    if (tasks.length === 0) {
        const empty = document.createElement("p");
        empty.className = "honest-state-copy";
        empty.textContent = emptyText;
        container.appendChild(empty);
        return;
    }

    tasks.forEach(task => {
        const row = document.createElement("a");
        row.className = "dashboard-task-row";
        row.href = "tasks.html";
        const title = document.createElement("strong");
        title.textContent = task.title || "Untitled task";
        const detail = document.createElement("span");
        detail.textContent = `${task.subject || "Task"} · Due ${formatDashboardDate(task.deadline)}`;
        const priority = document.createElement("em");
        priority.className = `dashboard-priority priority-${String(task.priority || "medium").toLowerCase()}`;
        priority.textContent = task.priority || "MEDIUM";
        row.append(title, detail, priority);
        container.appendChild(row);
    });
}

function formatDashboardDate(value) {
    const date = new Date(`${value}T00:00:00`);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}