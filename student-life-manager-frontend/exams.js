const API_URL = "http://localhost:8081";
const USER_ID = Number(localStorage.getItem("userId"));

if (!Number.isInteger(USER_ID) || USER_ID <= 0) {
    window.location.replace("login.html");
}

const pageMessage = document.getElementById("pageMessage");
const examsContent = document.getElementById("examsContent");

function setMessage(message, isError = false) {
    pageMessage.textContent = message;
    pageMessage.classList.toggle("error", isError);
}

async function loadExams() {
    const refreshButton = document.querySelector(".refresh-btn");
    refreshButton.disabled = true;
    examsContent.hidden = true;
    setMessage("Loading exams...");

    try {
        const [examsResponse, preparationResponse] = await Promise.all([
            fetch(`${API_URL}/exams/user/${USER_ID}`),
            fetch(`${API_URL}/exam-preparation/${USER_ID}`)
        ]);

        const exams = await examsResponse.json();
        const preparation = await preparationResponse.json();

        if (!examsResponse.ok) {
            throw new Error("Unable to load exams from the backend.");
        }

        if (!preparationResponse.ok) {
            throw new Error("Unable to load exam preparation information from the backend.");
        }

        if (!Array.isArray(exams) || !Array.isArray(preparation)) {
            throw new Error("The backend returned an unrecognized exam response.");
        }

        renderExams(exams);
        renderPreparation(preparation);
        examsContent.hidden = false;
        setMessage("Exams updated from the backend.");
        document.getElementById("updatedAt").textContent =
            `Updated ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
    } catch (error) {
        console.error("Exams error:", error);
        setMessage(error.message || "Unable to load exams.", true);
    } finally {
        refreshButton.disabled = false;
    }
}

function renderExams(exams) {
    const list = document.getElementById("examList");
    list.replaceChildren();
    document.getElementById("examCount").textContent =
        `${exams.length} ${exams.length === 1 ? "exam" : "exams"}`;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const datedExams = exams
        .map((exam) => ({ exam, date: new Date(`${exam.examDate}T00:00:00`) }))
        .filter(({ date }) => !Number.isNaN(date.getTime()));
    const upcoming = datedExams.filter(({ date }) => date >= today);
    const past = datedExams.filter(({ date }) => date < today);
    const nextExam = upcoming.sort((first, second) => first.date - second.date)[0];

    document.getElementById("upcomingExamCount").textContent = upcoming.length;
    document.getElementById("pastExamCount").textContent = past.length;
    document.getElementById("nextExamDate").textContent = nextExam
        ? nextExam.date.toLocaleDateString()
        : "--";

    if (exams.length === 0) {
        list.appendChild(createEmptyMessage("No exams were returned by the backend."));
        return;
    }

    exams.forEach((exam) => list.appendChild(createExamCard(exam)));
}

function createExamCard(exam) {
    const card = document.createElement("article");
    card.className = "exam-card";

    const heading = document.createElement("div");
    heading.className = "exam-heading";

    const subjectBlock = document.createElement("div");
    const subject = document.createElement("h3");
    subject.className = "exam-subject";
    subject.textContent = exam.subject || "Subject not provided";
    subjectBlock.appendChild(subject);

    const type = document.createElement("p");
    type.className = "exam-type";
    type.textContent = exam.examType || "Exam type not provided";
    subjectBlock.appendChild(type);

    const status = document.createElement("span");
    status.className = "status-badge";
    status.textContent = exam.status || "Status not provided";
    heading.append(subjectBlock, status);

    const details = document.createElement("div");
    details.className = "exam-details";
    addDetail(details, "Exam date", exam.examDate || "Not provided");
    addDetail(details, "Start time", exam.startTime || "Not provided");
    addDetail(details, "Room", exam.room || "Not provided");
    addDetail(details, "Priority", exam.priority || "Not provided");

    card.append(heading, details);
    return card;
}

function renderPreparation(preparation) {
    const list = document.getElementById("preparationList");
    list.replaceChildren();

    if (preparation.length === 0) {
        list.appendChild(createEmptyMessage("No preparation information was returned by the backend."));
        return;
    }

    preparation.forEach((message) => {
        const item = document.createElement("p");
        item.className = "preparation-item";
        item.textContent = message;
        list.appendChild(item);
    });
}

function createEmptyMessage(message) {
    const element = document.createElement("p");
    element.className = "empty-message";
    element.textContent = message;
    return element;
}

function addDetail(container, label, value) {
    const row = document.createElement("p");
    row.className = "detail-row";

    const labelElement = document.createElement("span");
    labelElement.textContent = label;
    const valueElement = document.createElement("strong");
    valueElement.textContent = value;

    row.append(labelElement, valueElement);
    container.appendChild(row);
}

function toggleSidebar() {
    document.getElementById("sidebar").classList.toggle("open");
}

function logout() {
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userId");
    window.location.href = "index.html";
}

if (localStorage.getItem("darkMode") === "true") {
    document.body.classList.add("dark");
}

loadExams();
