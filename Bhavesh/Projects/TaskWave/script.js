/* ============================================================
   TaskWave — social task board (front-end only)
   Data lives in localStorage under STORAGE_KEY. On first visit
   the feed is seeded with sample tasks so the board feels alive;
   the user can restore them any time from the footer.
   ============================================================ */

"use strict";

const STORAGE_KEY = "taskwave.v2";

/* Status definitions: label + the progress each status implies. */
const STATUSES = {
  "planned":     { label: "Planned",     defaultProgress: 0 },
  "started":     { label: "Started",     defaultProgress: 10 },
  "in-progress": { label: "In progress", defaultProgress: 40 },
  "stuck":       { label: "Stuck",       defaultProgress: 40 },
  "done":        { label: "Done",        defaultProgress: 100 },
};
const STATUS_ORDER = ["planned", "started", "in-progress", "stuck", "done"];

/* ---------- Sample data (first visit only) ---------- */
function sampleTasks() {
  const now = Date.now();
  const hoursAgo = (h) => new Date(now - h * 3600 * 1000).toISOString();
  const daysFromNow = (d) => {
    const date = new Date(now + d * 86400 * 1000);
    return date.toISOString().slice(0, 10);
  };

  return [
    {
      id: "seed-1",
      author: "Maya Chen",
      title: "Ship the new onboarding flow",
      details: "Three-step signup, email verification, and a welcome checklist. Goal: cut drop-off from 40% to under 15%.",
      category: "Work",
      due: daysFromNow(4),
      status: "in-progress",
      progress: 65,
      createdAt: hoursAgo(52),
      followers: 14,
      followedByMe: false,
      updates: [
        { at: hoursAgo(52), status: "planned", note: "Scoped the flow with design. Three screens, one email step." },
        { at: hoursAgo(30), status: "started", note: "First screen built and wired to the signup API." },
        { at: hoursAgo(6), status: "in-progress", note: "Verification email is live. Working on the welcome checklist now." },
      ],
    },
    {
      id: "seed-2",
      author: "Arjun Mehta",
      title: "Train for the Jaipur half marathon",
      details: "16-week plan, three runs a week plus one long run on Sundays. Target finish: under 2 hours.",
      category: "Health",
      due: daysFromNow(21),
      status: "stuck",
      progress: 45,
      createdAt: hoursAgo(190),
      followers: 9,
      followedByMe: false,
      updates: [
        { at: hoursAgo(190), status: "planned", note: "Plan printed, shoes bought, first run scheduled." },
        { at: hoursAgo(120), status: "in-progress", note: "Week 4 done — longest run so far was 12 km." },
        { at: hoursAgo(26), status: "stuck", note: "Knee flared up after the tempo run. Resting this week and seeing a physio on Thursday." },
      ],
    },
    {
      id: "seed-3",
      author: "Sofia Rossi",
      title: "Finish my thesis draft",
      details: "Chapter 4 is the last one. 8,000 words on renewable grid storage, then a full read-through.",
      category: "Study",
      due: daysFromNow(9),
      status: "started",
      progress: 20,
      createdAt: hoursAgo(74),
      followers: 22,
      followedByMe: false,
      updates: [
        { at: hoursAgo(74), status: "planned", note: "Outline approved by my supervisor. Writing starts Monday." },
        { at: hoursAgo(9), status: "started", note: "First 1,600 words drafted. The storage-cost section is coming together." },
      ],
    },
    {
      id: "seed-4",
      author: "Liam O'Connor",
      title: "Build a budget tracker in a weekend",
      details: "Simple web app: add expenses, see them by category, export a monthly summary. No frameworks, just vanilla JS.",
      category: "Side Project",
      due: daysFromNow(-1),
      status: "done",
      progress: 100,
      createdAt: hoursAgo(96),
      followers: 31,
      followedByMe: false,
      updates: [
        { at: hoursAgo(96), status: "planned", note: "Sketched the layout on paper. Categories: food, rent, transport, fun." },
        { at: hoursAgo(70), status: "started", note: "Expense form works, data saves to localStorage." },
        { at: hoursAgo(40), status: "in-progress", note: "Category chart added. Export still to do." },
        { at: hoursAgo(18), status: "done", note: "Export works — CSV download included. Shipped and shared the link." },
      ],
    },
  ];
}

/* ---------- State ---------- */
let state = loadState();
let view = "all";            // all | following | mine
let statusFilter = "all";
let searchQuery = "";
const openJourneys = new Set();   // task ids with the timeline expanded
const openUpdateForms = new Set(); // task ids with the update form open

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.tasks)) return parsed;
    }
  } catch (error) {
    console.warn("TaskWave: could not read saved data, starting fresh.", error);
  }
  return { identity: "", tasks: sampleTasks() };
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn("TaskWave: could not save data.", error);
  }
}

/* ---------- Helpers ---------- */
const $ = (selector) => document.querySelector(selector);

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function initials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function uid() {
  return "task-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
}

function relativeTime(iso) {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return minutes + (minutes === 1 ? " min ago" : " mins ago");
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours + (hours === 1 ? " hour ago" : " hours ago");
  const days = Math.floor(hours / 24);
  if (days < 7) return days + (days === 1 ? " day ago" : " days ago");
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function formatDue(dateString) {
  if (!dateString) return "";
  const due = new Date(dateString + "T12:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.round((due - today) / 86400e3);
  const label = due.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  if (diffDays < 0) return { text: "Overdue · " + label, overdue: true };
  if (diffDays === 0) return { text: "Due today", overdue: false };
  if (diffDays === 1) return { text: "Due tomorrow", overdue: false };
  return { text: "Due " + label, overdue: false };
}

function myName() {
  return state.identity.trim() || "Guest";
}

function isMine(task) {
  return task.author === myName();
}

/* ---------- Rendering ---------- */
function renderIdentity() {
  const name = myName();
  $("#identityName").textContent = name;
  $("#identityAvatar").textContent = initials(name);
}

function renderBoard() {
  const counts = Object.fromEntries(STATUS_ORDER.map((s) => [s, 0]));
  state.tasks.forEach((task) => { counts[task.status] = (counts[task.status] || 0) + 1; });
  $("#statusBoard").innerHTML = STATUS_ORDER.map((status) => `
    <button type="button" class="board-cell${statusFilter === status ? " is-active" : ""}"
            data-status="${status}" aria-label="Show ${STATUSES[status].label} tasks">
      <span class="board-count">${counts[status]}</span>
      <span class="board-label">${STATUSES[status].label}</span>
    </button>`).join("");
}

function visibleTasks() {
  const query = searchQuery.trim().toLowerCase();
  return state.tasks
    .filter((task) => {
      if (view === "following" && !task.followedByMe) return false;
      if (view === "mine" && !isMine(task)) return false;
      if (statusFilter !== "all" && task.status !== statusFilter) return false;
      if (query && !(task.title + " " + task.details + " " + task.author).toLowerCase().includes(query)) return false;
      return true;
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function taskCard(task) {
  const due = formatDue(task.due);
  const journeyOpen = openJourneys.has(task.id);
  const updateOpen = openUpdateForms.has(task.id);
  const latestNote = task.updates.length ? task.updates[task.updates.length - 1].note : "";

  return `
  <article class="task${task.status === "stuck" ? " is-stuck" : ""}${task.status === "done" ? " is-done" : ""}" data-task-id="${task.id}">
    <div class="task-head">
      <div class="task-avatar" aria-hidden="true">${escapeHtml(initials(task.author))}</div>
      <div class="task-meta">
        <span class="task-author">${escapeHtml(task.author)}</span>
        <span class="task-time"> &middot; ${escapeHtml(relativeTime(task.createdAt))}</span>
        <h3 class="task-title">${escapeHtml(task.title)}</h3>
      </div>
      <span class="status status-${task.status}">${STATUSES[task.status].label}</span>
    </div>
    ${task.details ? `<p class="task-desc">${escapeHtml(task.details)}</p>` : ""}
    <div class="task-tags">
      <span class="tag">${escapeHtml(task.category)}</span>
      ${due ? `<span class="tag tag-due${due.overdue ? " is-overdue" : ""}">${escapeHtml(due.text)}</span>` : ""}
      <span class="tag">${task.followers} follower${task.followers === 1 ? "" : "s"}</span>
    </div>
    <div class="progress-wrap">
      <div class="progress-label"><span>Progress</span><span>${task.progress}%</span></div>
      <div class="progress-track" role="progressbar" aria-valuenow="${task.progress}" aria-valuemin="0" aria-valuemax="100" aria-label="Progress on ${escapeHtml(task.title)}">
        <div class="progress-fill" style="width: ${task.progress}%"></div>
      </div>
    </div>
    ${latestNote ? `<p class="task-desc"><strong>Latest update:</strong> ${escapeHtml(latestNote)}</p>` : ""}
    <div class="task-actions">
      <button type="button" class="action-btn follow-btn${task.followedByMe ? " is-following" : ""}" data-action="follow">
        ${task.followedByMe ? "Following ✓" : "＋ Follow journey"}
      </button>
      <button type="button" class="action-btn" data-action="update">Post update</button>
      <button type="button" class="action-btn" data-action="journey">
        ${journeyOpen ? "Hide journey" : "View journey"} (${task.updates.length})
      </button>
      ${isMine(task) ? `<button type="button" class="action-btn danger" data-action="delete">Delete</button>` : ""}
    </div>
    ${updateOpen ? updateFormHtml(task) : ""}
    ${journeyOpen ? journeyHtml(task) : ""}
  </article>`;
}

function updateFormHtml(task) {
  return `
  <form class="update-form" data-update-form="${task.id}">
    <div class="field-row">
      <label class="field">
        <span class="field-label">New status</span>
        <select name="status">
          ${STATUS_ORDER.map((s) => `<option value="${s}"${s === task.status ? " selected" : ""}>${STATUSES[s].label}</option>`).join("")}
        </select>
      </label>
      <label class="field">
        <span class="field-label">Progress</span>
        <span class="range-row">
          <input type="range" name="progress" min="0" max="100" step="5" value="${task.progress}" aria-label="Progress percent">
          <span class="range-value">${task.progress}%</span>
        </span>
      </label>
    </div>
    <label class="field">
      <span class="field-label">What happened?</span>
      <textarea name="note" rows="2" maxlength="300" placeholder="e.g. Finished the first draft — now waiting on feedback."></textarea>
    </label>
    <button class="btn btn-primary btn-small" type="submit">Add to journey</button>
  </form>`;
}

function journeyHtml(task) {
  const items = [...task.updates].reverse().map((update) => `
    <li class="${update.status === "done" ? "tl-done" : ""}${update.status === "stuck" ? " tl-stuck" : ""}">
      <div class="timeline-head">
        <span class="timeline-status">${STATUSES[update.status].label}</span>
        <span class="timeline-time">${escapeHtml(relativeTime(update.at))}</span>
      </div>
      ${update.note ? `<p class="timeline-note">${escapeHtml(update.note)}</p>` : ""}
    </li>`).join("");
  return `
  <div class="journey">
    <h4 class="journey-title">The journey so far</h4>
    <ol class="timeline">${items}</ol>
  </div>`;
}

function renderFeed() {
  const tasks = visibleTasks();
  $("#feed").innerHTML = tasks.map(taskCard).join("");
  $("#feedEmpty").hidden = tasks.length > 0;
  $("#followingCount").textContent = state.tasks.filter((t) => t.followedByMe).length;
}

function renderAll() {
  renderIdentity();
  renderBoard();
  renderFeed();
}

/* ---------- Actions ---------- */
function addTask(event) {
  event.preventDefault();
  const title = $("#taskTitle").value.trim();
  if (!title) return;
  const status = $("#taskStatus").value;
  const task = {
    id: uid(),
    author: myName(),
    title,
    details: $("#taskDetails").value.trim(),
    category: $("#taskCategory").value,
    due: $("#taskDue").value,
    status,
    progress: STATUSES[status].defaultProgress,
    createdAt: new Date().toISOString(),
    followers: 0,
    followedByMe: true,
    updates: [{ at: new Date().toISOString(), status, note: "Task posted." }],
  };
  state.tasks.unshift(task);
  saveState();
  event.target.reset();
  view = "all";
  statusFilter = "all";
  searchQuery = "";
  $("#searchInput").value = "";
  syncViewButtons();
  syncStatusChips();
  renderAll();
  const card = document.querySelector(`[data-task-id="${task.id}"]`);
  if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
}

function handleFeedClick(event) {
  const button = event.target.closest("[data-action]");
  if (button) {
    const card = button.closest("[data-task-id]");
    const task = state.tasks.find((t) => t.id === card.dataset.taskId);
    if (!task) return;
    const action = button.dataset.action;
    if (action === "follow") {
      task.followedByMe = !task.followedByMe;
      task.followers += task.followedByMe ? 1 : -1;
      saveState();
      renderAll();
    } else if (action === "update") {
      openUpdateForms.has(task.id) ? openUpdateForms.delete(task.id) : openUpdateForms.add(task.id);
      renderFeed();
    } else if (action === "journey") {
      openJourneys.has(task.id) ? openJourneys.delete(task.id) : openJourneys.add(task.id);
      renderFeed();
    } else if (action === "delete") {
      if (window.confirm(`Delete "${task.title}"? This cannot be undone.`)) {
        state.tasks = state.tasks.filter((t) => t.id !== task.id);
        openJourneys.delete(task.id);
        openUpdateForms.delete(task.id);
        saveState();
        renderAll();
      }
    }
    return;
  }

  // Board cells also live inside #statusBoard, handled separately; ignore here.
}

function handleFeedSubmit(event) {
  const form = event.target.closest("[data-update-form]");
  if (!form) return;
  event.preventDefault();
  const task = state.tasks.find((t) => t.id === form.dataset.updateForm);
  if (!task) return;
  const formData = new FormData(form);
  const newStatus = formData.get("status");
  const note = String(formData.get("note") || "").trim();
  let progress = parseInt(formData.get("progress"), 10);
  if (Number.isNaN(progress)) progress = task.progress;
  if (newStatus === "done") progress = 100;
  if (newStatus === "planned") progress = 0;
  task.status = newStatus;
  task.progress = progress;
  task.updates.push({ at: new Date().toISOString(), status: newStatus, note: note || undefined });
  openUpdateForms.delete(task.id);
  openJourneys.add(task.id);
  saveState();
  renderAll();
}

function handleFeedInput(event) {
  // Live-update the % label next to the progress slider.
  if (event.target.matches('input[type="range"][name="progress"]')) {
    const label = event.target.closest(".range-row").querySelector(".range-value");
    if (label) label.textContent = event.target.value + "%";
  }
}

/* ---------- Filters & views ---------- */
function syncViewButtons() {
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.view === view);
  });
}
function syncStatusChips() {
  document.querySelectorAll("#statusFilters .chip").forEach((chip) => {
    chip.classList.toggle("is-active", chip.dataset.status === statusFilter);
  });
  document.querySelectorAll(".board-cell").forEach((cell) => {
    cell.classList.toggle("is-active", cell.dataset.status === statusFilter);
  });
}

function setView(next) {
  view = next;
  syncViewButtons();
  renderFeed();
}

function setStatusFilter(next) {
  statusFilter = next;
  syncStatusChips();
  renderFeed();
}

/* ---------- Identity dialog ---------- */
function openIdentityDialog() {
  const dialog = $("#identityDialog");
  $("#identityInput").value = state.identity;
  dialog.showModal();
  $("#identityInput").focus();
}

/* ---------- Init ---------- */
function init() {
  $("#todayDate").textContent = new Date().toLocaleDateString(undefined, {
    weekday: "long", month: "long", day: "numeric", year: "numeric",
  });

  $("#taskForm").addEventListener("submit", addTask);

  const feed = $("#feed");
  feed.addEventListener("click", handleFeedClick);
  feed.addEventListener("submit", handleFeedSubmit);
  feed.addEventListener("input", handleFeedInput);

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => setView(btn.dataset.view));
  });
  $("#statusFilters").addEventListener("click", (event) => {
    const chip = event.target.closest("[data-status]");
    if (chip) setStatusFilter(chip.dataset.status);
  });
  $("#statusBoard").addEventListener("click", (event) => {
    const cell = event.target.closest("[data-status]");
    if (cell) setStatusFilter(cell.dataset.status === statusFilter ? "all" : cell.dataset.status);
  });
  $("#searchInput").addEventListener("input", (event) => {
    searchQuery = event.target.value;
    renderFeed();
  });

  $("#editIdentityBtn").addEventListener("click", openIdentityDialog);
  $("#identityForm").addEventListener("submit", (event) => {
    if (event.submitter && event.submitter.value === "save") {
      const name = $("#identityInput").value.trim();
      if (name) {
        state.identity = name;
        saveState();
        renderAll();
      }
    }
  });

  $("#resetDemoBtn").addEventListener("click", () => {
    if (window.confirm("Restore the sample tasks? Your current tasks will be replaced.")) {
      state.tasks = sampleTasks();
      openJourneys.clear();
      openUpdateForms.clear();
      saveState();
      renderAll();
    }
  });

  renderAll();
}

document.addEventListener("DOMContentLoaded", init);
