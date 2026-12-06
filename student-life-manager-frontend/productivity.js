const API_URL = "http://localhost:8081";
const USER_ID = Number(localStorage.getItem("userId"));

if (!Number.isInteger(USER_ID) || USER_ID <= 0) {
    window.location.replace("login.html");
}

let productivityRecords = [];

const loading = document.getElementById("loading");
const productivityContent = document.getElementById("productivityContent");
const pageMessage = document.getElementById("pageMessage");
const historyList = document.getElementById("historyList");
const historyStatus = document.getElementById("historyStatus");

function setMessage(message, type = "") {
    pageMessage.textContent = message;
    pageMessage.className = `page-message ${type}`.trim();
}

function formatDate(date) {
    if (!date) {
        return "Unknown date";
    }

    return new Date(`${date}T00:00:00`).toLocaleDateString();
}

function setText(id, value) {
    document.getElementById(id).textContent = value;
}

async function readOptionalJson(response) {
    const text = await response.text();
    return text.trim() ? JSON.parse(text) : null;
}

function localDateString(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function getCompletedTasksToday(tasks, today) {
    return tasks.filter(task =>
        String(task.status || "").toUpperCase() === "COMPLETED"
        && task.deadline === today
    ).length;
}

function getCompletedStudyPlansToday(studyPlans) {
    return studyPlans.filter(plan =>
        String(plan.status || "").toUpperCase() === "COMPLETED"
    ).length;
}

function displayTodayActivity(activity) {
    const container = document.getElementById("todayProductivity");
    container.replaceChildren();

    const values = [
        ["Completed tasks today", activity.completedTasks],
        ["Completed study plans today", activity.completedStudyPlans],
        ["Attendance status", activity.attendanceMarked],
        ["Productivity score", activity.productivityScore]
    ];

    values.forEach(([label, value]) => {
        const stat = document.createElement("div");
        stat.className = "today-stat";

        const statLabel = document.createElement("span");
        statLabel.textContent = label;

        const statValue = document.createElement("strong");
        statValue.textContent = value;

        stat.appendChild(statLabel);
        stat.appendChild(statValue);
        container.appendChild(stat);
    });
}

function createHistoryBadge(text) {
    const badge = document.createElement("span");
    badge.className = "history-badge";
    badge.textContent = text;
    return badge;
}

function displayHistory() {
    historyList.replaceChildren();
    historyStatus.textContent = `${productivityRecords.length} productivity day${productivityRecords.length === 1 ? "" : "s"}`;

    if (productivityRecords.length === 0) {
        const empty = document.createElement("p");
        empty.className = "loading";
        empty.textContent = "No productivity records found.";
        historyList.appendChild(empty);
        return;
    }

    productivityRecords
        .slice()
        .sort((first, second) => String(second.activityDate).localeCompare(String(first.activityDate)))
        .forEach(record => {
            const item = document.createElement("article");
            item.className = "history-record";

            const top = document.createElement("div");
            top.className = "history-record-top";

            const date = document.createElement("div");
            date.className = "history-date";
            date.textContent = formatDate(record.activityDate);

            const score = document.createElement("div");
            score.className = "history-score";
            score.textContent = `${record.productivityScore ?? 0}/100`;

            top.appendChild(date);
            top.appendChild(score);
            item.appendChild(top);

            const info = document.createElement("div");
            info.className = "history-info";
            info.appendChild(createHistoryBadge(`✅ Tasks: ${record.completedTasks ?? 0}`));
            info.appendChild(createHistoryBadge(`📚 Study plans: ${record.completedStudyPlans ?? 0}`));
            info.appendChild(createHistoryBadge(
                record.attendanceMarked ? "🗓️ Attendance marked" : "🗓️ Attendance not marked"
            ));
            item.appendChild(info);

            historyList.appendChild(item);
        });
}

function displaySummary(summary, streak) {
    setText("totalProductivityDays", summary.totalProductivityDays ?? productivityRecords.length);
    setText("currentStreak", `${streak.currentStreak ?? summary.currentStreak ?? 0} days`);
    setText("bestStreak", `${streak.bestStreak ?? summary.bestStreak ?? 0} days`);
    setText("averageProductivityScore", Number(summary.averageProductivityScore ?? 0).toFixed(2));
    setText("streakStatus", summary.streakStatus || "No streak status available.");
    setText("productivityLevel", summary.productivityLevel || "");
}

async function loadProductivity() {
    loading.hidden = false;
    productivityContent.hidden = true;
    setMessage("");

    try {
        const [recordsResponse, todayResponse, streakResponse, summaryResponse,
            tasksResponse, studyPlansResponse, attendanceResponse] = await Promise.all([
            fetch(`${API_URL}/productivity/user/${USER_ID}`),
            fetch(`${API_URL}/productivity/user/${USER_ID}/today`),
            fetch(`${API_URL}/productivity/user/${USER_ID}/streak`),
            fetch(`${API_URL}/productivity/user/${USER_ID}/summary`),
            fetch(`${API_URL}/tasks/user/${USER_ID}`),
            fetch(`${API_URL}/study-plans/user/${USER_ID}/today`),
            fetch(`${API_URL}/attendance/user/${USER_ID}`)
        ]);

        const responses = [
            recordsResponse,
            todayResponse,
            streakResponse,
            summaryResponse,
            tasksResponse,
            studyPlansResponse,
            attendanceResponse
        ];
        const failedResponse = responses.find(response => !response.ok);
        if (failedResponse) {
            throw new Error(`Unable to load productivity (${failedResponse.status})`);
        }

        productivityRecords = await recordsResponse.json();
        const todayRecord = await readOptionalJson(todayResponse);
        const streak = await streakResponse.json();
        const summary = await summaryResponse.json();
        const tasks = await tasksResponse.json();
        const studyPlansToday = await studyPlansResponse.json();
        await attendanceResponse.json();
        const today = localDateString();

        const activity = {
            completedTasks: getCompletedTasksToday(tasks, today),
            completedStudyPlans: getCompletedStudyPlansToday(studyPlansToday),
            attendanceMarked: "Attendance marked today: Unavailable — attendance records have no date field.",
            productivityScore: todayRecord
                ? `${todayRecord.productivityScore}/100`
                : "Unavailable: no score for today"
        };

        displaySummary(summary, streak);
        displayTodayActivity(activity);
        displayHistory();

        loading.hidden = true;
        productivityContent.hidden = false;
    } catch (error) {
        console.error("Productivity loading error:", error);
        loading.textContent = "Unable to load productivity.";
        setMessage(error.message || "Unable to load productivity.", "error");
    }
}

function setActiveNavItem() {
    const currentPage = window.location.pathname.split("/").pop() || "dashboard.html";

    document.querySelectorAll(".nav-item").forEach(item => {
        item.classList.toggle("active", item.getAttribute("href") === currentPage);
    });
}

function toggleSidebar() {
    document.getElementById("sidebar").classList.toggle("open");
}

function logout() {
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userId");
    window.location.href = "index.html";
}

setActiveNavItem();
loadProductivity();
