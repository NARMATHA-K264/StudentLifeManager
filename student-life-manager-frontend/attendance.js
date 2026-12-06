const API_URL = "http://localhost:8081";
const USER_ID = Number(localStorage.getItem("userId")) || 1;

let attendanceRecords = [];

const attendanceList = document.getElementById("attendanceList");
const recordCount = document.getElementById("recordCount");
const pageMessage = document.getElementById("pageMessage");
const saveButton = document.getElementById("saveAttendanceButton");
const attendanceForm = document.getElementById("attendanceForm");
const totalClassesInput = document.getElementById("totalClassesInput");
const attendedClassesInput = document.getElementById("attendedClassesInput");
const absentClassesInput = document.getElementById("absentClassesInput");

function setMessage(message, type = "") {
    pageMessage.textContent = message;
    pageMessage.className = `page-message ${type}`.trim();
}

function formatPercentage(attended, total) {
    if (!total) {
        return "0.00%";
    }

    return `${((attended / total) * 100).toFixed(2)}%`;
}

function createBadge(text, className = "") {
    const badge = document.createElement("span");
    badge.className = `record-badge ${className}`.trim();
    badge.textContent = text;
    return badge;
}

function updateSummary() {
    const total = attendanceRecords.reduce(
        (sum, record) => sum + Number(record.totalClasses || 0),
        0
    );
    const attended = attendanceRecords.reduce(
        (sum, record) => sum + Number(record.attendedClasses || 0),
        0
    );
    const absent = total - attended;
    const percentage = total > 0 ? (attended / total) * 100 : 0;

    document.getElementById("totalClasses").textContent = total;
    document.getElementById("attendedClasses").textContent = attended;
    document.getElementById("absentClasses").textContent = absent;
    document.getElementById("attendancePercentage").textContent = `${percentage.toFixed(2)}%`;
    document.getElementById("subjectCount").textContent = attendanceRecords.length;
}

function updateAbsentClasses() {
    const totalClasses = Number(totalClassesInput.value) || 0;
    const attendedClasses = Number(attendedClassesInput.value) || 0;

    absentClassesInput.value = Math.max(totalClasses - attendedClasses, 0);
}

function displayAttendance() {
    attendanceList.replaceChildren();
    recordCount.textContent = `${attendanceRecords.length} record${attendanceRecords.length === 1 ? "" : "s"}`;

    if (attendanceRecords.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "empty-records";
        emptyMessage.textContent = "No attendance records yet. Add your first subject.";
        attendanceList.appendChild(emptyMessage);
        return;
    }

    attendanceRecords.forEach(record => {
        const attended = Number(record.attendedClasses || 0);
        const total = Number(record.totalClasses || 0);
        const absent = Math.max(total - attended, 0);
        const percentage = total > 0 ? (attended / total) * 100 : 0;

        const article = document.createElement("article");
        article.className = "attendance-record";

        const top = document.createElement("div");
        top.className = "record-top";

        const subject = document.createElement("div");
        subject.className = "record-subject";
        subject.textContent = record.subject || "Unnamed subject";
        top.appendChild(subject);

        const percentClass = percentage >= 75 ? "good" : "warning";
        top.appendChild(createBadge(formatPercentage(attended, total), percentClass));
        article.appendChild(top);

        const progress = document.createElement("div");
        progress.className = "attendance-progress";
        progress.setAttribute("role", "progressbar");
        progress.setAttribute("aria-label", `${record.subject || "Subject"} attendance`);
        progress.setAttribute("aria-valuenow", percentage.toFixed(2));
        progress.setAttribute("aria-valuemin", "0");
        progress.setAttribute("aria-valuemax", "100");
        const progressFill = document.createElement("span");
        progressFill.style.width = `${Math.min(percentage, 100)}%`;
        progress.appendChild(progressFill);
        article.appendChild(progress);

        const stats = document.createElement("div");
        stats.className = "record-stats";
        stats.appendChild(createBadge(`📚 Total: ${total}`));
        stats.appendChild(createBadge(`✅ Attended: ${attended}`, "good"));
        stats.appendChild(createBadge(`❌ Absent: ${absent}`, absent > 0 ? "warning" : "good"));
        article.appendChild(stats);

        const actions = document.createElement("div");
        actions.className = "record-actions";

        const predictButton = document.createElement("button");
        predictButton.className = "predict-btn";
        predictButton.type = "button";
        predictButton.textContent = "📈 Predict 75%";
        predictButton.addEventListener("click", () => predictAttendance(record.id));
        actions.appendChild(predictButton);

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.type = "button";
        deleteButton.textContent = "🗑️ Delete";
        deleteButton.addEventListener("click", () => deleteAttendance(record.id));
        actions.appendChild(deleteButton);

        article.appendChild(actions);
        attendanceList.appendChild(article);
    });
}

async function loadAttendance() {
    attendanceList.innerHTML = "<p class=\"loading\">Loading attendance...</p>";
    recordCount.textContent = "Loading records...";
    setMessage("");

    try {
        const response = await fetch(`${API_URL}/attendance/user/${USER_ID}`);
        if (!response.ok) {
            throw new Error(`Unable to load attendance (${response.status})`);
        }

        attendanceRecords = await response.json();
        updateSummary();
        displayAttendance();
    } catch (error) {
        console.error("Attendance loading error:", error);
        recordCount.textContent = "Unable to load records";
        attendanceList.innerHTML = "<p class=\"loading\">Unable to load attendance.</p>";
        updateSummary();
        setMessage(error.message || "Unable to load attendance.", "error");
    }
}

async function addAttendance(event) {
    event.preventDefault();

    const subject = document.getElementById("subject").value.trim();
    const attendedClasses = Number(document.getElementById("attendedClassesInput").value);
    const totalClasses = Number(document.getElementById("totalClassesInput").value);

    if (attendedClasses > totalClasses) {
        setMessage("Attended classes cannot be greater than total classes.", "error");
        return;
    }

    saveButton.disabled = true;
    setMessage("Saving attendance...");

    try {
        const response = await fetch(`${API_URL}/attendance`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                userId: USER_ID,
                subject,
                attendedClasses,
                totalClasses
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || `Unable to save attendance (${response.status})`);
        }

        attendanceForm.reset();
        await loadAttendance();
        setMessage("Attendance added successfully.", "success");
    } catch (error) {
        console.error("Attendance save error:", error);
        setMessage(error.message || "Unable to save attendance.", "error");
    } finally {
        saveButton.disabled = false;
    }
}

async function predictAttendance(id) {
    try {
        const response = await fetch(`${API_URL}/attendance/${id}/predict?target=75`);
        if (!response.ok) {
            throw new Error(`Unable to predict attendance (${response.status})`);
        }

        const message = await response.text();
        window.alert(`Attendance prediction\n\n${message}`);
    } catch (error) {
        console.error("Attendance prediction error:", error);
        setMessage(error.message || "Unable to predict attendance.", "error");
    }
}

async function deleteAttendance(id) {
    if (!window.confirm("Are you sure you want to delete this attendance record?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/attendance/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || `Unable to delete attendance (${response.status})`);
        }

        await loadAttendance();
        setMessage("Attendance deleted successfully.", "success");
    } catch (error) {
        console.error("Attendance delete error:", error);
        setMessage(error.message || "Unable to delete attendance.", "error");
    }
}

function toggleSidebar() {
    document.getElementById("sidebar").classList.toggle("open");
}

function logout() {
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userId");
    window.location.href = "index.html";
}

attendanceForm.addEventListener("submit", addAttendance);
totalClassesInput.addEventListener("input", updateAbsentClasses);
attendedClassesInput.addEventListener("input", updateAbsentClasses);

function setActiveNavItem() {
    const currentPage = window.location.pathname.split("/").pop() || "dashboard.html";

    document.querySelectorAll(".nav-item").forEach(item => {
        item.classList.toggle("active", item.getAttribute("href") === currentPage);
    });
}

setActiveNavItem();
loadAttendance();
