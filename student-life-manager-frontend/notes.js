const API_URL = "http://localhost:8081";
const USER_ID = Number(localStorage.getItem("userId"));

if (!Number.isInteger(USER_ID) || USER_ID <= 0) {
    window.location.replace("login.html");
}
let editingNoteId = null;

const pageMessage = document.getElementById("pageMessage");
const notesContent = document.getElementById("notesContent");
const noteForm = document.getElementById("noteForm");

function setMessage(message, isError = false) {
    pageMessage.textContent = message;
    pageMessage.classList.toggle("error", isError);
}

async function loadNotes() {
    await loadFromEndpoint(`${API_URL}/notes/user/${USER_ID}`, "Notes updated from the backend.");
}

async function searchByTitle(event) {
    if (event) event.preventDefault();
    const keyword = document.getElementById("titleKeyword").value.trim();
    if (!keyword) {
        await loadNotes();
        return;
    }
    await loadFromEndpoint(`${API_URL}/notes/user/${USER_ID}/search?keyword=${encodeURIComponent(keyword)}`, "Title search updated from the backend.");
}

async function searchBySubject() {
    const subject = document.getElementById("subjectKeyword").value.trim();
    if (!subject) {
        await loadNotes();
        return;
    }
    await loadFromEndpoint(`${API_URL}/notes/user/${USER_ID}/subject?subject=${encodeURIComponent(subject)}`, "Subject search updated from the backend.");
}

async function loadFromEndpoint(url, successMessage) {
    setMessage("Loading notes...");
    notesContent.hidden = true;

    try {
        const response = await fetch(url);
        const data = await response.json();
        if (!response.ok || !Array.isArray(data)) {
            throw new Error("The backend returned an unrecognized notes response.");
        }
        renderNotes(data);
        notesContent.hidden = false;
        setMessage(successMessage);
    } catch (error) {
        console.error("Notes error:", error);
        setMessage(error.message || "Unable to load notes.", true);
    }
}

function renderNotes(notes) {
    const list = document.getElementById("noteList");
    list.replaceChildren();
    document.getElementById("noteCount").textContent = `${notes.length} ${notes.length === 1 ? "note" : "notes"}`;

    if (notes.length === 0) {
        const empty = document.createElement("p");
        empty.className = "empty-message";
        empty.textContent = "No notes yet. Add your first note to get started.";
        list.appendChild(empty);
        return;
    }

    notes.forEach((note) => list.appendChild(createNoteCard(note)));
}

function createNoteCard(note) {
    const card = document.createElement("article");
    card.className = "note-card";

    const header = document.createElement("div");
    header.className = "note-header";
    const title = document.createElement("h3");
    title.textContent = note.title || "Untitled note";
    const subject = document.createElement("span");
    subject.className = "subject-badge";
    subject.textContent = note.subject || "No subject";
    header.append(title, subject);

    const content = document.createElement("p");
    content.className = "note-content";
    content.textContent = note.content || "";

    const footer = document.createElement("div");
    footer.className = "note-footer";
    const created = document.createElement("time");
    created.textContent = note.createdAt ? `Created ${formatDate(note.createdAt)}` : "Created date not provided";

    const actions = document.createElement("div");
    actions.className = "note-actions";
    const editButton = document.createElement("button");
    editButton.className = "edit-btn";
    editButton.type = "button";
    editButton.textContent = "✎ Edit";
    editButton.onclick = () => startEdit(note);
    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-btn";
    deleteButton.type = "button";
    deleteButton.textContent = "🗑️ Delete";
    deleteButton.onclick = () => deleteNote(note.id);
    actions.append(editButton, deleteButton);
    footer.append(created, actions);

    card.append(header, content, footer);
    return card;
}

async function saveNote(event) {
    event.preventDefault();
    const payload = {
        title: document.getElementById("title").value.trim(),
        content: document.getElementById("content").value.trim(),
        subject: document.getElementById("subject").value.trim()
    };

    if (!payload.title || !payload.content || !payload.subject) {
        setMessage("Title, content, and subject are required by this form.", true);
        return;
    }

    const isEditing = editingNoteId !== null;
    const url = isEditing ? `${API_URL}/notes/${editingNoteId}` : `${API_URL}/notes`;
    const body = isEditing ? payload : { ...payload, userId: USER_ID };

    try {
        const response = await fetch(url, {
            method: isEditing ? "PUT" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body)
        });
        const data = await response.json();
        if (!response.ok || !data || typeof data !== "object") {
            throw new Error(`Server returned ${response.status}.`);
        }
        resetForm();
        await loadNotes();
        setMessage(isEditing ? "Note updated successfully." : "Note added successfully.");
    } catch (error) {
        console.error("Save note error:", error);
        setMessage(error.message || "Unable to save note.", true);
    }
}

function startEdit(note) {
    editingNoteId = note.id;
    document.getElementById("title").value = note.title || "";
    document.getElementById("subject").value = note.subject || "";
    document.getElementById("content").value = note.content || "";
    document.getElementById("formTitle").textContent = "Edit note";
    document.getElementById("saveButton").textContent = "Save changes";
    document.getElementById("cancelButton").hidden = false;
    document.getElementById("title").focus();
}

async function deleteNote(id) {
    if (!confirm("Delete this note?")) return;

    try {
        const response = await fetch(`${API_URL}/notes/${id}`, { method: "DELETE" });
        const message = await response.text();
        if (!response.ok) throw new Error(message || `Server returned ${response.status}.`);
        await loadNotes();
        setMessage(message);
    } catch (error) {
        console.error("Delete note error:", error);
        setMessage(error.message || "Unable to delete note.", true);
    }
}

function cancelEdit() {
    resetForm();
    setMessage("Note editing cancelled.");
}

function resetForm() {
    editingNoteId = null;
    noteForm.reset();
    document.getElementById("formTitle").textContent = "Add a note";
    document.getElementById("saveButton").textContent = "➕ Add Note";
    document.getElementById("cancelButton").hidden = true;
}

function formatDate(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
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

noteForm.addEventListener("submit", saveNote);
document.getElementById("searchForm").addEventListener("submit", searchByTitle);
loadNotes();
