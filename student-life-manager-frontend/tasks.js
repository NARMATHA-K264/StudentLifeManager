const API = "http://localhost:8081";
const USER_ID = Number(localStorage.getItem("userId"));

if (!USER_ID) {
    window.location.replace("login.html");
}

async function loadTasks() {
    const taskList = document.getElementById("taskList");

    taskList.innerHTML = `<p class="loading">Loading tasks...</p>`;

    try {
        const response = await fetch(`${API}/tasks/user/${USER_ID}`);

        console.log("Tasks API status:", response.status);

        if (!response.ok) {
            throw new Error(`Server returned ${response.status}`);
        }

        const tasks = await response.json();

        console.log("Tasks received:", tasks);

        displayTasks(tasks);
        updateStatistics(tasks);

    } catch (error) {
        console.error("Task loading error:", error);

        taskList.innerHTML = `
            <div class="loading">
                ❌ Unable to load tasks.<br><br>
                <small>${error.message}</small>
            </div>
        `;
    }
}


function displayTasks(tasks) {

    const taskList = document.getElementById("taskList");

    if (!tasks || tasks.length === 0) {
        taskList.innerHTML = `
            <p class="loading">
                🎉 No tasks yet. Add your first task!
            </p>
        `;
        return;
    }

    taskList.innerHTML = "";

    tasks.forEach(task => {

        const completed =
            task.status &&
            task.status.toUpperCase() === "COMPLETED";

        const priority =
            task.priority
                ? task.priority.toLowerCase()
                : "medium";

        const deadline =
            task.deadline
                ? new Date(task.deadline).toLocaleString()
                : "No deadline";

        const taskDiv = document.createElement("div");

        taskDiv.className = "task-item";

        taskDiv.innerHTML = `
            <div class="task-top">
                <div>
                    <div class="task-title ${completed ? "completed" : ""}">
                        ${escapeHtml(task.title)}
                    </div>

                    <div class="task-description">
                        ${escapeHtml(task.description || "No description")}
                    </div>
                </div>
            </div>

            <div class="task-info">

                <span class="badge">
                    📚 ${escapeHtml(task.subject || "General")}
                </span>

                <span class="badge ${priority}">
                    ⚡ ${escapeHtml(task.priority || "MEDIUM")}
                </span>

                <span class="badge">
                    ⏰ ${deadline}
                </span>

                <span class="badge">
                    ${completed ? "✅ COMPLETED" : "⏳ PENDING"}
                </span>

            </div>

            <div class="task-actions">

                ${
                    !completed
                    ? `<button class="complete-btn"
                        onclick="completeTask(${task.id})">
                        ✅ Complete
                       </button>`
                    : ""
                }

                <button class="radar-btn"
                    onclick="showRadar(${task.id})">
                    ⏰ Radar
                </button>

                <button class="delete-btn"
                    onclick="deleteTask(${task.id})">
                    🗑️ Delete
                </button>

            </div>
        `;

        taskList.appendChild(taskDiv);
    });
}


document.getElementById("taskForm").addEventListener("submit", async function(event) {

    event.preventDefault();

    const task = {
        title: document.getElementById("title").value,
        description: document.getElementById("description").value,
        subject: document.getElementById("subject").value,
        deadline: document.getElementById("deadline").value.split("T")[0],
        priority: document.getElementById("priority").value,
        status: "PENDING",
        userId: USER_ID
    };

    try {

        const response = await fetch(`${API}/tasks`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(task)
        });

        if (!response.ok) {
            throw new Error(`Server returned ${response.status}`);
        }

        alert("✅ Task added successfully!");

        document.getElementById("taskForm").reset();

        loadTasks();

    } catch (error) {
        console.error("Add task error:", error);
        alert("❌ Unable to add task.");
    }
});


async function completeTask(id) {

    try {

        const response = await fetch(
            `${API}/tasks/${id}/complete`,
            {
                method: "PUT"
            }
        );

        if (!response.ok) {
            throw new Error(`Server returned ${response.status}`);
        }

        alert("✅ Task completed!");

        loadTasks();

    } catch (error) {
        console.error("Complete task error:", error);
        alert("❌ Unable to complete task.");
    }
}


async function deleteTask(id) {

    if (!confirm("Are you sure you want to delete this task?")) {
        return;
    }

    try {

        const response = await fetch(
            `${API}/tasks/${id}`,
            {
                method: "DELETE"
            }
        );

        if (!response.ok) {
            throw new Error(`Server returned ${response.status}`);
        }

        alert("🗑️ Task deleted!");

        loadTasks();

    } catch (error) {
        console.error("Delete task error:", error);
        alert("❌ Unable to delete task.");
    }
}


async function showRadar(id) {

    try {

        const response = await fetch(
            `${API}/tasks/${id}/radar`
        );

        if (!response.ok) {
            throw new Error(`Server returned ${response.status}`);
        }

        const message = await response.text();

        alert(`⏰ Deadline Radar\n\n${message}`);

    } catch (error) {
        console.error("Radar error:", error);
        alert("❌ Unable to get deadline radar.");
    }
}


function updateStatistics(tasks) {

    const total = tasks.length;

    const completed = tasks.filter(task =>
        task.status &&
        task.status.toUpperCase() === "COMPLETED"
    ).length;

    const pending = total - completed;

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("pendingTasks").textContent = pending;
}


function toggleSidebar() {

    document
        .getElementById("sidebar")
        .classList.toggle("open");
}


function logout() {

    localStorage.removeItem("userEmail");
    localStorage.removeItem("userId");

    window.location.href = "index.html";
}


function toggleDarkMode() {

    document.body.classList.toggle("dark");

    localStorage.setItem(
        "darkMode",
        document.body.classList.contains("dark")
    );
}


if (localStorage.getItem("darkMode") === "true") {
    document.body.classList.add("dark");
}


function escapeHtml(value) {

    const div = document.createElement("div");

    div.textContent = value;

    return div.innerHTML;
}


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
loadTasks();