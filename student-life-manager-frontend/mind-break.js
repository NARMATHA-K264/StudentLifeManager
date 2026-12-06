const STATS_KEY = "mindBreakStats";
const categories = {
    fruits: ["🍎", "🍌", "🍊", "🍇", "🍉", "🍓", "🍍", "🥝"], animals: ["🐶", "🐱", "🐼", "🦁", "🐯", "🐸", "🐵", "🐰"], vehicles: ["🚗", "🚌", "🚲", "✈️", "🚁", "🚢", "🚂", "🛵"], countries: ["🇮🇳", "🇯🇵", "🇫🇷", "🇧🇷", "🇨🇦", "🇦🇺", "🇪🇬", "🇮🇹"], food: ["🍕", "🍔", "🍣", "🌮", "🍜", "🍩", "🍎", "🥨"], technology: ["💻", "📱", "⌚", "🖥️", "🎧", "🖨️", "📷", "🎮"], sports: ["⚽", "🏀", "🏈", "⚾", "🎾", "🏐", "🥊", "🏊"], education: ["📚", "✏️", "🎓", "🔬", "🧮", "📝", "📐", "💡"]
};
const statsDefault = { gamesPlayed: 0, bestMemoryMoves: null, bestPuzzleScore: 0, bestFocusScore: 0, totalBreakSeconds: 0, breathingSessions: 0 };
let stats = readStats();
let breakDuration = 60, breakRemaining = 60, breakTimer = null;
let memoryCards = [], memoryMoves = 0, memoryPairs = 0, memoryOpen = [], memoryLock = false, memoryTimer = null, memoryStarted = 0, memoryRunning = false;
let puzzleIndex = 0, puzzleScore = 0, puzzleActive = false, puzzleCurrent = null, puzzleTimer = null, puzzleRemaining = 60;
let breathingTimer = null, breathingRunning = false, breathingPhase = 0, breathingRemaining = 4, breathingRemainingSession = 60, breathingDuration = 60;
let focusTimer = null, focusScore = 0, focusRunning = false, focusRemaining = 30, focusTarget = "BLUE";

function readStats() { try { return { ...statsDefault, ...(JSON.parse(localStorage.getItem(STATS_KEY) || "null") || {}) }; } catch { return { ...statsDefault }; } }
function saveStats() { localStorage.setItem(STATS_KEY, JSON.stringify(stats)); renderSummary(); }
function clock(value) { return `${Math.floor(value / 60).toString().padStart(2, "0")}:${(value % 60).toString().padStart(2, "0")}`; }
function renderSummary() { const has = stats.gamesPlayed > 0 || stats.totalBreakSeconds > 0 || stats.breathingSessions > 0; document.getElementById("summaryEmpty").hidden = has; document.getElementById("summaryValues").hidden = !has; document.getElementById("summaryGames").textContent = stats.gamesPlayed; document.getElementById("summaryMemory").textContent = stats.bestMemoryMoves ? `${stats.bestMemoryMoves} moves` : "--"; document.getElementById("summaryPuzzle").textContent = `${stats.bestPuzzleScore}/10`; document.getElementById("summaryFocus").textContent = stats.bestFocusScore; document.getElementById("summaryTime").textContent = clock(stats.totalBreakSeconds); document.getElementById("summaryBreathing").textContent = stats.breathingSessions; }
function addBreakSecond() { stats.totalBreakSeconds += 1; saveStats(); }

function renderBreak() { document.getElementById("breakTimerDisplay").textContent = clock(breakRemaining); }
function resetBreak() { clearInterval(breakTimer); breakTimer = null; breakRemaining = breakDuration; renderBreak(); document.getElementById("breakTimerStatus").textContent = "Choose a duration when you are ready."; }
function finishBreak() { clearInterval(breakTimer); breakTimer = null; breakRemaining = 0; renderBreak(); document.getElementById("breakTimerStatus").textContent = "Break complete! Ready to get back to your goals? 🚀"; }
function startBreak() { if (breakTimer) return; document.getElementById("breakTimerStatus").textContent = "Your break is in progress."; breakTimer = setInterval(() => { breakRemaining--; addBreakSecond(); renderBreak(); if (breakRemaining <= 0) finishBreak(); }, 1000); }
function pauseBreak() { clearInterval(breakTimer); breakTimer = null; document.getElementById("breakTimerStatus").textContent = "Break paused. Resume when you are ready."; }

function memoryDifficulty() { return { easy: 4, medium: 6, hard: 8 }[document.getElementById("memoryDifficulty").value]; }
function startMemory() { clearInterval(memoryTimer); const count = memoryDifficulty(); const source = categories[document.getElementById("memoryCategory").value]; const chosen = source.slice(0, count); memoryCards = [...chosen, ...chosen].sort(() => Math.random() - .5).map((symbol, id) => ({ symbol, id, open: false, matched: false })); memoryMoves = 0; memoryPairs = 0; memoryOpen = []; memoryLock = false; memoryRunning = true; memoryStarted = Date.now(); document.getElementById("memoryMoves").textContent = "Moves: 0"; document.getElementById("memoryPairs").textContent = `Pairs: 0/${count}`; document.getElementById("memoryStatus").textContent = `${document.getElementById("memoryCategory").selectedOptions[0].text} · ${document.getElementById("memoryDifficulty").selectedOptions[0].text}`; const grid = document.getElementById("memoryGrid"); grid.replaceChildren(); memoryCards.forEach(card => { const button = document.createElement("button"); button.className = "memory-card-tile"; button.type = "button"; button.dataset.id = card.id; button.addEventListener("click", () => flipMemory(card.id)); grid.appendChild(button); }); memoryTimer = setInterval(() => document.getElementById("memoryTime").textContent = `Time: ${Math.floor((Date.now() - memoryStarted) / 1000)}s`, 1000); }
function renderMemory() { memoryCards.forEach(card => { const button = document.querySelector(`[data-id="${card.id}"]`); if (button) { button.textContent = card.open || card.matched ? card.symbol : ""; button.classList.toggle("is-open", card.open || card.matched); button.classList.toggle("is-matched", card.matched); } }); }
function flipMemory(id) { if (!memoryRunning || memoryLock) return; const card = memoryCards.find(item => item.id === id); if (!card || card.open || card.matched) return; card.open = true; memoryOpen.push(card); renderMemory(); if (memoryOpen.length < 2) return; memoryMoves++; document.getElementById("memoryMoves").textContent = `Moves: ${memoryMoves}`; if (memoryOpen[0].symbol === memoryOpen[1].symbol) { memoryOpen.forEach(item => item.matched = true); memoryPairs++; document.getElementById("memoryPairs").textContent = `Pairs: ${memoryPairs}/${memoryDifficulty()}`; memoryOpen = []; renderMemory(); if (memoryPairs === memoryDifficulty()) finishMemory(); } else { memoryLock = true; setTimeout(() => { memoryOpen.forEach(item => item.open = false); memoryOpen = []; memoryLock = false; renderMemory(); }, 650); } }
function finishMemory() { clearInterval(memoryTimer); memoryRunning = false; const seconds = Math.floor((Date.now() - memoryStarted) / 1000); document.getElementById("memoryTime").textContent = `Time: ${seconds}s`; document.getElementById("memoryStatus").textContent = `Great memory! 🧠✨ ${memoryMoves} moves · ${seconds}s`; stats.gamesPlayed++; stats.bestMemoryMoves = stats.bestMemoryMoves === null ? memoryMoves : Math.min(stats.bestMemoryMoves, memoryMoves); saveStats(); }

function puzzleData() {
    const type = document.getElementById("puzzleType").value;
    const difficulty = document.getElementById("puzzleDifficulty").value;
    const scale = difficulty === "hard" ? 3 : difficulty === "medium" ? 2 : 1;
    if (type === "sequence") {
        const start = 2 + Math.floor(Math.random() * 12), step = (1 + Math.floor(Math.random() * 5)) * scale;
        const multiply = Math.random() > .55;
        const values = multiply ? [start, start * 2, start * 4, start * 8] : [start, start + step, start + step * 2, start + step * 3];
        const answer = multiply ? start * 16 : start + step * 4;
        return answerQuestion(`${values.join(", ")}, ?`, answer);
    }
    if (type === "scramble") {
        const words = difficulty === "hard" ? ["ALGORITHM", "EDUCATION", "CONCENTRATION", "KNOWLEDGE", "PRODUCTIVITY"] : ["APPLE", "FOCUS", "STUDY", "LAPTOP", "BREATHE", "CAMPUS", "WATER", "PHONE", "SPORTS", "NATURE"];
        const word = words[Math.floor(Math.random() * words.length)];
        return answerQuestion(word.split("").sort(() => Math.random() - .5).join(""), word);
    }
    if (type === "math") {
        const a = 5 + Math.floor(Math.random() * (15 * scale)), b = 2 + Math.floor(Math.random() * (10 * scale)), operations = difficulty === "easy" ? ["+", "-"] : ["+", "-", "×", "÷"], op = operations[Math.floor(Math.random() * operations.length)];
        const safeA = op === "÷" ? a * b : a;
        const answer = op === "+" ? safeA + b : op === "-" ? safeA - b : op === "×" ? safeA * b : safeA / b;
        return answerQuestion(`${safeA} ${op} ${b} = ?`, answer);
    }
    if (type === "odd") {
        const sets = [["🍎", "🍌", "🍊", "🚗"], ["🐶", "🐱", "🦁", "✈️"], ["💻", "📱", "🎧", "⚽"], ["🔴", "🔵", "🟢", "🚲"]];
        const set = sets[Math.floor(Math.random() * sets.length)].sort(() => Math.random() - .5);
        return { question: `${set.join(" ")}<br>Which one is different?`, answer: set.find(item => ["🚗", "✈️", "⚽", "🚲"].includes(item)), options: set };
    }
    if (type === "association") {
        const pairs = [["Pen", "Write"], ["Doctor", "Hospital"], ["Keyboard", "Type"], ["Teacher", "School"], ["Book", "Read"], ["Camera", "Photo"]];
        const pair = pairs[Math.floor(Math.random() * pairs.length)];
        return answerQuestion(`${pair[0]} → ?`, pair[1]);
    }
    if (type === "pattern") {
        const patterns = [["🔴", "🔵", "🔴", "🔵"], ["⭐", "🌙", "⭐", "🌙"], ["1", "2", "1", "2"], ["A", "B", "C", "A", "B"]];
        const pattern = patterns[Math.floor(Math.random() * patterns.length)];
        return answerQuestion(`${pattern.join(" ")}, ?`, pattern[pattern.length % 2 === 0 ? 0 : 2]);
    }
    if (type === "logic") {
        const problems = [["Ravi is taller than Arun. Arun is taller than Sam. Who is shortest?", "Sam"], ["Anu is facing North. She turns right. Which direction?", "East"], ["Mia arrives before Leo. Leo arrives before Kai. Who comes first?", "Mia"], ["A is older than B. B is older than C. Who is youngest?", "C"]];
        const problem = problems[Math.floor(Math.random() * problems.length)];
        return answerQuestion(problem[0], problem[1]);
    }
    const base = 2 + Math.floor(Math.random() * 8);
    return answerQuestion(`${base} → ${base * base}<br>${base + 1} → ?`, (base + 1) * (base + 1));
}

function answerQuestion(question, answer) {
    const value = String(answer);
    const numeric = Number(value);
    const alternatives = Number.isNaN(numeric)
        ? ["Read", "School", "Type"]
        : [String(numeric + 2), String(numeric + 4)];
    return { question, answer: value, options: [value, ...alternatives].sort(() => Math.random() - .5) };
}
function renderPuzzle() { puzzleCurrent = puzzleData(); document.getElementById("puzzleQuestion").innerHTML = puzzleCurrent.question; document.getElementById("puzzleInput").value = ""; document.getElementById("puzzleFeedback").textContent = ""; const options = document.getElementById("puzzleOptions"); options.replaceChildren(); puzzleCurrent.options.forEach(option => { const button = document.createElement("button"); button.className = "puzzle-option"; button.type = "button"; button.textContent = option; button.addEventListener("click", () => submitPuzzle(option)); options.appendChild(button); }); document.getElementById("puzzleInput").hidden = document.getElementById("puzzleType").value === "odd"; document.getElementById("puzzleSubmit").hidden = document.getElementById("puzzleType").value === "odd"; }
function startPuzzle() { clearInterval(puzzleTimer); puzzleIndex = 0; puzzleScore = 0; puzzleActive = true; puzzleRemaining = { easy: 60, medium: 90, hard: 120 }[document.getElementById("puzzleDifficulty").value]; document.getElementById("puzzleScore").textContent = "Score: 0"; document.getElementById("puzzleProgress").textContent = "0/10"; document.getElementById("puzzleTimer").textContent = `Time: ${puzzleRemaining}s`; renderPuzzle(); puzzleTimer = setInterval(() => { puzzleRemaining--; document.getElementById("puzzleTimer").textContent = `Time: ${puzzleRemaining}s`; if (puzzleRemaining <= 0) finishPuzzle("Time's up! ⏰"); }, 1000); }
function submitPuzzle(answer) { if (!puzzleActive || !puzzleCurrent) return; const value = String(answer || document.getElementById("puzzleInput").value).trim().toUpperCase(); const correct = value === puzzleCurrent.answer.toUpperCase(); puzzleScore += correct ? 1 : 0; puzzleIndex++; document.getElementById("puzzleScore").textContent = `Score: ${puzzleScore}`; document.getElementById("puzzleProgress").textContent = `${puzzleIndex}/10`; document.getElementById("puzzleFeedback").textContent = correct ? "Correct! 🎉" : `Not quite. The correct answer is ${puzzleCurrent.answer}.`; if (puzzleIndex >= 10) finishPuzzle("Brain session complete! 🧠🎉"); else setTimeout(renderPuzzle, 450); }
function finishPuzzle(message) { clearInterval(puzzleTimer); puzzleTimer = null; puzzleActive = false; document.getElementById("puzzleQuestion").textContent = `${message} Score: ${puzzleScore}/10`; document.getElementById("puzzleFeedback").textContent = `Correct: ${puzzleScore} · Wrong: ${10 - puzzleScore} · Accuracy: ${puzzleScore * 10}%`; stats.gamesPlayed++; stats.bestPuzzleScore = Math.max(stats.bestPuzzleScore, puzzleScore); saveStats(); }

const breathingPhases = [{ label: "Breathe In", seconds: 4, className: "is-inhaling" }, { label: "Hold", seconds: 2, className: "is-holding" }, { label: "Breathe Out", seconds: 6, className: "is-exhaling" }];
function renderBreathing() { const phase = breathingPhases[breathingPhase]; document.getElementById("breathingInstruction").textContent = phase.label; document.getElementById("breathingSeconds").textContent = `${breathingRemaining} seconds`; document.getElementById("breathingCircle").className = `breathing-circle${breathingRunning ? ` ${phase.className}` : ""}`; document.getElementById("breathingTime").textContent = clock(breathingRemainingSession); }
function startBreathing() { if (breathingTimer) return; breathingRunning = true; document.getElementById("breathingStatus").textContent = "Follow the circle and breathe at your own pace."; breathingTimer = setInterval(() => { breathingRemaining--; breathingRemainingSession--; if (breathingRemaining <= 0) { breathingPhase = (breathingPhase + 1) % 3; breathingRemaining = breathingPhases[breathingPhase].seconds; } if (breathingRemainingSession <= 0) finishBreathing(); renderBreathing(); }, 1000); renderBreathing(); }
function pauseBreathing() { clearInterval(breathingTimer); breathingTimer = null; breathingRunning = false; document.getElementById("breathingStatus").textContent = "Breathing paused."; renderBreathing(); }
function resetBreathing() { clearInterval(breathingTimer); breathingTimer = null; breathingRunning = false; breathingPhase = 0; breathingRemaining = 4; breathingRemainingSession = Number(document.getElementById("breathingDuration").value); document.getElementById("breathingStatus").textContent = "Ready when you are."; renderBreathing(); }
function finishBreathing() { clearInterval(breathingTimer); breathingTimer = null; breathingRunning = false; document.getElementById("breathingStatus").textContent = "Well done! Take a moment and return when you're ready. 🌿"; stats.breathingSessions++; saveStats(); renderBreathing(); }

const focusColors = [{ name: "BLUE", className: "focus-blue" }, { name: "RED", className: "focus-red" }, { name: "GREEN", className: "focus-green" }, { name: "YELLOW", className: "focus-yellow" }];
function renderFocus() { const arena = document.getElementById("focusArena"); arena.replaceChildren(); const requested = focusColors[Math.floor(Math.random() * focusColors.length)]; focusTarget = requested.name; document.getElementById("focusInstruction").textContent = `Tap ${focusTarget}`; focusColors.forEach((color, index) => { const button = document.createElement("button"); button.type = "button"; button.className = `focus-choice ${color.className}`; button.style.left = `${12 + (index % 2) * 48 + Math.random() * 18}%`; button.style.top = `${20 + Math.floor(index / 2) * 45 + Math.random() * 15}%`; button.addEventListener("click", () => { if (!focusRunning) return; focusScore += color.name === focusTarget ? 1 : -1; document.getElementById("focusScore").textContent = `Score: ${focusScore}`; renderFocus(); }); arena.appendChild(button); }); }
function startFocus() { clearInterval(focusTimer); focusScore = 0; focusRemaining = 30; focusRunning = true; document.getElementById("focusScore").textContent = "Score: 0"; document.getElementById("focusStatus").textContent = "Follow the requested color."; renderFocus(); focusTimer = setInterval(() => { focusRemaining--; document.getElementById("focusTime").textContent = `Time: ${focusRemaining}s`; if (focusRemaining <= 0) finishFocus(); }, 1000); }
function finishFocus() { clearInterval(focusTimer); focusTimer = null; focusRunning = false; document.getElementById("focusStatus").textContent = `Focus challenge complete! 🎯 Final score: ${focusScore}`; document.getElementById("focusArena").replaceChildren(); stats.gamesPlayed++; stats.bestFocusScore = Math.max(stats.bestFocusScore, focusScore); saveStats(); }

function toggleSidebar() { document.getElementById("sidebar").classList.toggle("open"); }
function logout() { localStorage.removeItem("userEmail"); localStorage.removeItem("userId"); window.location.href = "index.html"; }

document.querySelectorAll("[data-break-minutes]").forEach(button => button.addEventListener("click", () => { document.querySelectorAll("[data-break-minutes]").forEach(item => item.classList.remove("active")); button.classList.add("active"); breakDuration = Number(button.dataset.breakMinutes) * 60; resetBreak(); }));
document.getElementById("breakStart").addEventListener("click", startBreak); document.getElementById("breakPause").addEventListener("click", pauseBreak); document.getElementById("breakReset").addEventListener("click", resetBreak);
document.getElementById("memoryStart").addEventListener("click", startMemory); document.getElementById("memoryRestart").addEventListener("click", startMemory); document.getElementById("memoryCategory").addEventListener("change", () => { if (memoryRunning) startMemory(); }); document.getElementById("memoryDifficulty").addEventListener("change", () => { if (memoryRunning) startMemory(); });
document.getElementById("puzzleStart").addEventListener("click", startPuzzle); document.getElementById("puzzleRestart").addEventListener("click", startPuzzle); document.getElementById("puzzleType").addEventListener("change", () => { if (puzzleActive) renderPuzzle(); }); document.getElementById("puzzleDifficulty").addEventListener("change", () => { if (puzzleActive) startPuzzle(); }); document.getElementById("puzzleSubmit").addEventListener("click", () => submitPuzzle()); document.getElementById("puzzleInput").addEventListener("keydown", event => { if (event.key === "Enter") submitPuzzle(); });
document.getElementById("breathingDuration").addEventListener("change", resetBreathing); document.getElementById("breathingStart").addEventListener("click", startBreathing); document.getElementById("breathingPause").addEventListener("click", pauseBreathing); document.getElementById("breathingReset").addEventListener("click", resetBreathing);
document.getElementById("focusStart").addEventListener("click", startFocus); document.getElementById("focusRestart").addEventListener("click", startFocus);

renderBreak(); resetBreathing(); renderSummary();
