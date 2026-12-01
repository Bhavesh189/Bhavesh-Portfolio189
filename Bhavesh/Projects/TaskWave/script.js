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
const CATEGORIES = ["Work", "Study", "Health", "Home", "Personal", "Side Project"];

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
      comments: [
        { at: hoursAgo(28), author: "Priya Nair", text: "The welcome checklist is the part everyone skips — good call building it first." },
        { at: hoursAgo(5), author: "Maya Chen", text: "Checklist is in. Two screens to go." },
      ],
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
      comments: [
        { at: hoursAgo(30), author: "Sofia Rossi", text: "Export as CSV is exactly what I needed for my own tracker — stealing this idea." },
      ],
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
let categoryFilter = "all";
let sortMode = "newest";     // newest | oldest | followers | due
let searchQuery = "";
const openJourneys = new Set();   // task ids with the timeline expanded
const openUpdateForms = new Set(); // task ids with the update form open

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.tasks)) {
        return {
          identity: typeof parsed.identity === "string" ? parsed.identity : "",
          tasks: parsed.tasks
            .filter((t) => t && typeof t.id === "string" && typeof t.title === "string")
            .map(normalizeTask),
        };
      }
    }
  } catch (error) {
    console.warn("TaskWave: could not read saved data, starting fresh.", error);
  }
  return { identity: "", tasks: sampleTasks().map(normalizeTask) };
}

/* Fill in safe defaults for any field an older or hand-edited saved record
   is missing, so one bad record can never blank the whole board. */
function normalizeTask(task) {
  const status = STATUSES[task.status] ? task.status : "planned";
  const updates = Array.isArray(task.updates)
    ? task.updates.filter((u) => u && STATUSES[u.status] && typeof u.at === "string")
    : [];
  return {
    ...task,
    author: typeof task.author === "string" && task.author.trim() ? task.author : "Guest",
    details: typeof task.details === "string" ? task.details : "",
    category: typeof task.category === "string" ? task.category : "Personal",
    due: typeof task.due === "string" && /^\d{4}-\d{2}-\d{2}$/.test(task.due) ? task.due : "",
    status,
    progress: Number.isFinite(task.progress)
      ? Math.min(100, Math.max(0, task.progress))
      : STATUSES[status].defaultProgress,
    createdAt: typeof task.createdAt === "string" && !Number.isNaN(Date.parse(task.createdAt))
      ? task.createdAt
      : new Date().toISOString(),
    followers: Number.isFinite(task.followers) ? Math.max(0, task.followers) : 0,
    followedByMe: task.followedByMe === true,
    comments: Array.isArray(task.comments)
      ? task.comments.filter((c) => c && typeof c.text === "string" && typeof c.author === "string")
      : [],
    updates: updates.length
      ? updates
      : [{ at: new Date().toISOString(), status, note: "Task posted." }],
  };
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn("TaskWave: could not save data.", error);
  }
}

/* ---------- Toast & confirm ---------- */
let toastTimer = null;
function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2800);
}

/* Styled confirm dialog (replaces the native window.confirm). Resolves
   true when the user confirms, false otherwise. */
let confirmResolve = null;
function askConfirm({ title, message, okLabel, cancelLabel }) {
  $("#confirmTitle").textContent = title;
  $("#confirmMessage").textContent = message;
  $("#confirmOk").textContent = okLabel || "Delete";
  $("#confirmCancel").textContent = cancelLabel || "Keep it";
  $("#confirmDialog").showModal();
  return new Promise((resolve) => { confirmResolve = resolve; });
}
function closeConfirm(result) {
  $("#confirmDialog").close();
  if (confirmResolve) {
    const resolve = confirmResolve;
    confirmResolve = null;
    resolve(result);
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
    .map((part) => (part[0] || "").toUpperCase())
    .join("") || "?";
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
  /* Compare calendar dates only (UTC midnight on both sides), so a task
     due yesterday never reads as "Due today". */
  const parts = dateString.split("-").map(Number);
  const dueMs = Date.UTC(parts[0], parts[1] - 1, parts[2]);
  const now = new Date();
  const todayMs = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round((dueMs - todayMs) / 86400e3);
  const label = new Date(dueMs).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  if (diffDays < 0) return { text: "Overdue · " + label, tone: "overdue", label };
  if (diffDays === 0) return { text: "Due today", tone: "soon", label };
  if (diffDays === 1) return { text: "Due tomorrow", tone: "soon", label };
  if (diffDays <= 7) return { text: "Due in " + diffDays + " days", tone: "soon", label };
  return { text: "Due " + label, tone: "normal", label };
}

function isOverdue(task) {
  return !!task.due && formatDue(task.due).tone === "overdue" && task.status !== "done";
}

/* The due tag for a task: a finished task is never "overdue" — its due
   date is just history. */
function dueTag(task) {
  if (!task.due) return "";
  const due = formatDue(task.due);
  if (task.status === "done" && due.tone === "overdue") {
    return { text: "Due " + due.label, tone: "normal" };
  }
  return due;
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

function updateComposerCounts() {
  $("#titleCount").textContent = `${$("#taskTitle").value.length} / 120`;
  $("#detailsCount").textContent = `${$("#taskDetails").value.length} / 500`;
}

function renderBoard() {
  const counts = Object.fromEntries(STATUS_ORDER.map((s) => [s, 0]));
  state.tasks.forEach((task) => { counts[task.status] = (counts[task.status] || 0) + 1; });
  $("#statusBoard").innerHTML = STATUS_ORDER.map((status) => `
    <button type="button" class="board-cell${statusFilter === status ? " is-active" : ""}"
            data-status="${status}" aria-label="Show ${STATUSES[status].label} tasks" aria-pressed="${statusFilter === status}">
      <span class="board-count">${counts[status]}</span>
      <span class="board-label">${STATUSES[status].label}</span>
    </button>`).join("");
  renderLedgerLine(counts);
}

/* One-line summary under the masthead: the ledger at a glance. */
function renderLedgerLine(counts) {
  const total = state.tasks.length;
  const done = counts.done || 0;
  const stuck = counts.stuck || 0;
  const overdue = state.tasks.filter(isOverdue).length;
  const following = state.tasks.filter((t) => t.followedByMe).length;
  const line = $("#ledgerLine");
  if (!total) {
    line.innerHTML = "The board is empty &mdash; post the first task above.";
    return;
  }
  const plural = (n, word) => `<strong>${n}</strong> ${word}${n === 1 ? "" : "s"}`;
  line.innerHTML =
    `${plural(total, "task")} on the board &middot; ${plural(done, "done")} &middot; ` +
    `${plural(stuck, "stuck")} &middot; ` +
    (overdue
      ? `<span class="is-overdue"><strong>${overdue}</strong> overdue</span> &middot; `
      : `<strong>${overdue}</strong> overdue &middot; `) +
    `${following} followed by you`;
}

function visibleTasks() {
  const query = searchQuery.trim().toLowerCase();
  const list = state.tasks
    .filter((task) => {
      if (view === "following" && !task.followedByMe) return false;
      if (view === "mine" && !isMine(task)) return false;
      if (statusFilter !== "all" && task.status !== statusFilter) return false;
      if (categoryFilter !== "all" && task.category !== categoryFilter) return false;
      if (query && !(task.title + " " + task.details + " " + task.author).toLowerCase().includes(query)) return false;
      return true;
    });
  const byCreatedDesc = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);
  if (sortMode === "oldest") return list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  if (sortMode === "followers") return list.sort((a, b) => (b.followers - a.followers) || byCreatedDesc(a, b));
  if (sortMode === "due") return list.sort((a, b) => {
    if (!a.due && !b.due) return byCreatedDesc(a, b);
    if (!a.due) return 1;
    if (!b.due) return -1;
    return (a.due < b.due ? -1 : a.due > b.due ? 1 : 0) || byCreatedDesc(a, b);
  });
  return list.sort(byCreatedDesc);
}

function taskCard(task) {
  const due = dueTag(task);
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
      </div>
      <span class="status status-${task.status}">${STATUSES[task.status].label}</span>
    </div>
    <h3 class="task-title"><button type="button" class="task-title-btn" data-action="detail">${escapeHtml(task.title)}</button></h3>
    ${task.details ? `<p class="task-desc">${escapeHtml(task.details)}</p>` : ""}
    <div class="task-tags">
      <span class="tag">${escapeHtml(task.category)}</span>
      ${due ? `<span class="tag tag-due${due.tone === "overdue" ? " is-overdue" : ""}${due.tone === "soon" ? " is-soon" : ""}">${escapeHtml(due.text)}</span>` : ""}
      <span class="tag">${task.followers} follower${task.followers === 1 ? "" : "s"}</span>
    </div>
    <div class="progress-wrap">
      <div class="progress-label"><span>Progress</span><strong>${task.progress}%</strong></div>
      <div class="progress-track" role="progressbar" aria-valuenow="${task.progress}" aria-valuemin="0" aria-valuemax="100" aria-label="Progress on ${escapeHtml(task.title)}">
        <div class="progress-fill" style="width: ${task.progress}%"></div>
      </div>
    </div>
    ${latestNote ? `<blockquote class="task-latest"><span class="task-latest-kicker">Latest update</span>${escapeHtml(latestNote)}</blockquote>` : ""}
    <div class="task-actions">
      <button type="button" class="action-btn follow-btn${task.followedByMe ? " is-following" : ""}" data-action="follow">
        ${task.followedByMe ? "Following ✓" : "＋ Follow journey"}
      </button>
      <button type="button" class="action-btn" data-action="update">Post update</button>
      <button type="button" class="action-btn" data-action="journey">
        ${journeyOpen ? "Hide journey" : "View journey"} (${task.updates.length})
      </button>
      <button type="button" class="action-btn" data-action="detail">
        Details${task.comments.length ? ` (${task.comments.length})` : ""}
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
    <li class="tl-${update.status}">
      <div class="timeline-head">
        <span class="timeline-status">${STATUSES[update.status].label}</span>
        <span class="timeline-time">${escapeHtml(relativeTime(update.at))}</span>
      </div>
      ${update.note ? `<p class="timeline-note">${escapeHtml(update.note)}</p>` : ""}
    </li>`).join("");
  return `
  <div class="journey">
    <h4 class="journey-title">The journey so far <span>(${task.updates.length} update${task.updates.length === 1 ? "" : "s"})</span></h4>
    <ol class="timeline">${items}</ol>
  </div>`;
}

function emptyFeedMessage() {
  const query = searchQuery.trim();
  if (query) {
    return `<strong>Nothing found</strong>No tasks match &ldquo;${escapeHtml(query)}&rdquo;. Try a different word, or clear the search.`;
  }
  if (view === "following") {
    return `<strong>Nothing here yet</strong>You are not following any task. Follow a journey from the feed and it will live here.`;
  }
  if (view === "mine") {
    return `<strong>No tasks of yours yet</strong>You have not posted a task. Your tasks will appear here once you do.`;
  }
  if (statusFilter !== "all") {
    return `<strong>No ${STATUSES[statusFilter].label.toLowerCase()} tasks</strong>Nothing is ${STATUSES[statusFilter].label.toLowerCase()} right now.`;
  }
  if (categoryFilter !== "all") {
    return `<strong>No ${escapeHtml(categoryFilter)} tasks</strong>Nothing in ${escapeHtml(categoryFilter)} yet. Try another category.`;
  }
  return `<strong>The board is empty</strong>No tasks on the board yet. Post the first one above.`;
}

function renderFeed() {
  const tasks = visibleTasks();
  $("#feed").innerHTML = tasks.map(taskCard).join("");
  const empty = $("#feedEmpty");
  empty.hidden = tasks.length > 0;
  if (tasks.length === 0) empty.innerHTML = emptyFeedMessage();
  $("#feedCount").textContent = tasks.length
    ? `Showing ${tasks.length} of ${state.tasks.length} task${state.tasks.length === 1 ? "" : "s"}` +
      (searchQuery.trim() ? ` for “${searchQuery.trim()}”` : "")
    : "";
  $("#followingCount").textContent = state.tasks.filter((t) => t.followedByMe).length;
}

/* ---------- Task detail & comments ---------- */
function taskDetailHtml(task) {
  const due = dueTag(task);
  const comments = task.comments.map((comment) => `
    <li class="comment">
      <span class="comment-avatar" aria-hidden="true">${escapeHtml(initials(comment.author))}</span>
      <div class="comment-body">
        <div class="comment-head">
          <span class="comment-author">${escapeHtml(comment.author)}</span>
          <span class="comment-time">${escapeHtml(relativeTime(comment.at))}</span>
        </div>
        <p class="comment-text">${escapeHtml(comment.text)}</p>
      </div>
    </li>`).join("");
  return `
  <div class="detail-head-row">
    <h2 class="section-title detail-title">${escapeHtml(task.title)}</h2>
    <span class="status status-${task.status}">${STATUSES[task.status].label}</span>
  </div>
  <p class="detail-byline">By ${escapeHtml(task.author)} &middot; ${escapeHtml(relativeTime(task.createdAt))}</p>
  ${task.details ? `<p class="task-desc">${escapeHtml(task.details)}</p>` : ""}
  <div class="task-tags">
    <span class="tag">${escapeHtml(task.category)}</span>
    ${due ? `<span class="tag tag-due${due.tone === "overdue" ? " is-overdue" : ""}${due.tone === "soon" ? " is-soon" : ""}">${escapeHtml(due.text)}</span>` : ""}
    <span class="tag">${task.followers} follower${task.followers === 1 ? "" : "s"}</span>
    <span class="tag">${task.progress}% complete</span>
  </div>
  <div class="progress-wrap">
    <div class="progress-label"><span>Progress</span><strong>${task.progress}%</strong></div>
    <div class="progress-track" role="progressbar" aria-valuenow="${task.progress}" aria-valuemin="0" aria-valuemax="100" aria-label="Progress on ${escapeHtml(task.title)}">
      <div class="progress-fill" style="width: ${task.progress}%"></div>
    </div>
  </div>
  <div class="detail-actions">
    <button type="button" class="btn ${task.followedByMe ? "btn-ghost" : "btn-primary"} btn-small" data-detail-action="follow">
      ${task.followedByMe ? "Following ✓" : "＋ Follow journey"}
    </button>
    <button type="button" class="btn btn-ghost btn-small" data-detail-action="close">Close</button>
  </div>
  ${journeyHtml(task)}
  <h3 class="detail-subtitle">Comments (${task.comments.length})</h3>
  ${task.comments.length
    ? `<ol class="comments">${comments}</ol>`
    : `<p class="detail-empty">No comments yet — ask a question or cheer them on.</p>`}
  <form class="comment-form" data-comment-form="${task.id}">
    <label class="field">
      <span class="field-label">Add a comment as ${escapeHtml(myName())}</span>
      <textarea name="comment" rows="2" maxlength="300" placeholder="e.g. How is the checklist going?" required></textarea>
    </label>
    <button class="btn btn-primary btn-small" type="submit">Post comment</button>
  </form>`;
}

function openTaskDetail(taskId) {
  const task = state.tasks.find((t) => t.id === taskId);
  if (!task) return;
  $("#taskDetail").innerHTML = taskDetailHtml(task);
  $("#taskDetail").dataset.taskId = task.id;
  $("#taskDialog").showModal();
}

function refreshTaskDetail() {
  const detail = $("#taskDetail");
  const task = state.tasks.find((t) => t.id === detail.dataset.taskId);
  if (!task) {
    $("#taskDialog").close();
    return;
  }
  detail.innerHTML = taskDetailHtml(task);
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
    comments: [],
    updates: [{ at: new Date().toISOString(), status, note: "Task posted." }],
  };
  state.tasks.unshift(task);
  saveState();
  event.target.reset();
  updateComposerCounts();
  view = "all";
  statusFilter = "all";
  categoryFilter = "all";
  searchQuery = "";
  $("#searchInput").value = "";
  syncViewButtons();
  syncStatusChips();
  renderCategoryChips();
  renderAll();
  showToast(`“${task.title}” is on the board.`);
  const card = document.querySelector(`[data-task-id="${task.id}"]`);
  if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
}

async function handleFeedClick(event) {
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
      showToast(task.followedByMe
        ? `Following “${task.title}”.`
        : `Unfollowed “${task.title}”.`);
    } else if (action === "update") {
      openUpdateForms.has(task.id) ? openUpdateForms.delete(task.id) : openUpdateForms.add(task.id);
      renderFeed();
    } else if (action === "journey") {
      openJourneys.has(task.id) ? openJourneys.delete(task.id) : openJourneys.add(task.id);
      renderFeed();
    } else if (action === "detail") {
      openTaskDetail(task.id);
    } else if (action === "delete") {
      const confirmed = await askConfirm({
        title: "Delete this task?",
        message: `“${task.title}” and its whole journey will be removed. This cannot be undone.`,
        okLabel: "Delete task",
        cancelLabel: "Keep it",
      });
      if (confirmed) {
        state.tasks = state.tasks.filter((t) => t.id !== task.id);
        openJourneys.delete(task.id);
        openUpdateForms.delete(task.id);
        saveState();
        renderAll();
        showToast("Task deleted.");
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
  showToast(`Update added — “${task.title}” is now ${STATUSES[newStatus].label.toLowerCase()} at ${progress}%.`);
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

function renderCategoryChips() {
  $("#categoryFilters").innerHTML =
    `<button class="chip${categoryFilter === "all" ? " is-active" : ""}" data-category="all" type="button">All categories</button>` +
    CATEGORIES.map((c) => `<button class="chip${categoryFilter === c ? " is-active" : ""}" data-category="${c}" type="button">${c}</button>`).join("");
}

function setCategoryFilter(next) {
  categoryFilter = next;
  renderCategoryChips();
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

  renderCategoryChips();
  $("#categoryFilters").addEventListener("click", (event) => {
    const chip = event.target.closest("[data-category]");
    if (chip) setCategoryFilter(chip.dataset.category);
  });
  $("#sortSelect").addEventListener("change", (event) => {
    sortMode = event.target.value;
    renderFeed();
  });

  // Task detail dialog: follow + close buttons, comment form.
  $("#taskDetail").addEventListener("click", (event) => {
    const button = event.target.closest("[data-detail-action]");
    if (!button) return;
    const task = state.tasks.find((t) => t.id === $("#taskDetail").dataset.taskId);
    if (!task) return;
    if (button.dataset.detailAction === "close") {
      $("#taskDialog").close();
    } else if (button.dataset.detailAction === "follow") {
      task.followedByMe = !task.followedByMe;
      task.followers += task.followedByMe ? 1 : -1;
      saveState();
      refreshTaskDetail();
      renderAll();
      showToast(task.followedByMe
        ? `Following “${task.title}”.`
        : `Unfollowed “${task.title}”.`);
    }
  });
  $("#taskDetail").addEventListener("submit", (event) => {
    const form = event.target.closest("[data-comment-form]");
    if (!form) return;
    event.preventDefault();
    const task = state.tasks.find((t) => t.id === form.dataset.commentForm);
    if (!task) return;
    const text = new FormData(form).get("comment");
    const comment = String(text || "").trim();
    if (!comment) return;
    task.comments.push({ at: new Date().toISOString(), author: myName(), text: comment });
    saveState();
    refreshTaskDetail();
    renderFeed();
    showToast("Comment posted.");
  });

  $("#editIdentityBtn").addEventListener("click", openIdentityDialog);
  $("#identityForm").addEventListener("submit", (event) => {
    if (event.submitter && event.submitter.value === "save") {
      const name = $("#identityInput").value.trim();
      if (name) {
        state.identity = name;
        saveState();
        renderAll();
        showToast(`Posting as ${name} now.`);
      }
    }
  });

  // Confirm dialog buttons.
  $("#confirmOk").addEventListener("click", () => closeConfirm(true));
  $("#confirmCancel").addEventListener("click", () => closeConfirm(false));
  $("#confirmDialog").addEventListener("close", () => closeConfirm(false));
  $("#confirmDialog").addEventListener("click", (event) => {
    if (event.target === $("#confirmDialog")) closeConfirm(false);
  });

  // Detail dialog close (×) button.
  $("#taskDialog").addEventListener("click", (event) => {
    if (event.target.closest("[data-detail-close]")) $("#taskDialog").close();
  });

  // Composer character counters.
  $("#taskTitle").addEventListener("input", updateComposerCounts);
  $("#taskDetails").addEventListener("input", updateComposerCounts);
  updateComposerCounts();

  // Press / anywhere to jump to search.
  document.addEventListener("keydown", (event) => {
    if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target;
    if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
    if (document.querySelector("dialog[open]")) return;
    event.preventDefault();
    $("#searchInput").focus();
  });

  $("#resetDemoBtn").addEventListener("click", async () => {
    const confirmed = await askConfirm({
      title: "Restore the sample tasks?",
      message: "Your current tasks will be replaced with the four sample tasks.",
      okLabel: "Restore samples",
      cancelLabel: "Keep my tasks",
    });
    if (confirmed) {
      state.tasks = sampleTasks().map(normalizeTask);
      openJourneys.clear();
      openUpdateForms.clear();
      saveState();
      renderAll();
      showToast("Sample tasks restored.");
    }
  });

  renderAll();
}

document.addEventListener("DOMContentLoaded", init);
