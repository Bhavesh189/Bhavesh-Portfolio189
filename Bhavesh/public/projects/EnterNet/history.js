// EnterNet — history page: mobile drawer, a working "clear history", and
// titles actually watched in this browser (recorded by the watch page),
// shown above the demo entries.

const navbar = document.getElementById("mnav");
const openButton = document.getElementById("bars");
const closeButton = document.getElementById("cross");

function setDrawer(open) {
    navbar.classList.toggle("active", open);
    openButton.hidden = open;
    closeButton.hidden = !open;
}

openButton.addEventListener("click", () => setDrawer(true));
closeButton.addEventListener("click", () => setDrawer(false));
navbar.addEventListener("click", (event) => {
    if (event.target.closest("a")) setDrawer(false);
});

// Clearing is remembered for this browser: a cleared history stays cleared
// on the next visit (demo data only — nothing leaves the device).
const historyList = document.getElementById("historyList");
const emptyState = document.getElementById("emptyState");
const clearButton = document.getElementById("clearHistoryBtn");

function showEmpty() {
    historyList.hidden = true;
    emptyState.hidden = false;
    clearButton.disabled = true;
    clearButton.style.opacity = "0.45";
    clearButton.style.cursor = "default";
}

// ---------- Stats strip (real data from this browser) ----------
function renderStats() {
    const watched = window.EnterNetCatalog.loadHistory().length;
    const inProgress = window.EnterNetCatalog.continueWatching().length;
    const rated = Object.keys(window.EnterNetCatalog.loadRatings()).length;
    document.getElementById("statWatched").textContent = watched;
    document.getElementById("statProgress").textContent = inProgress;
    document.getElementById("statRated").textContent = rated;
}

renderStats();

// Titles watched in this browser, newest first. They use the same row
// markup as the demo entries, with "In progress" when playback was left
// unfinished (see Continue Watching on the home page).
function renderWatchedEntries() {
    if (localStorage.getItem("enternet.historyCleared") === "true") return;
    const watched = window.EnterNetCatalog.loadHistory();
    if (watched.length === 0) return;
    const progress = window.EnterNetCatalog.loadProgress();

    // Prepend in reverse so the newest watch ends up first in the list.
    watched.slice().reverse().forEach((item) => {
        const entry = window.EnterNetCatalog.get(item.slug);
        if (!entry) return;

        const row = document.createElement("a");
        row.className = "history-box";
        row.href = `watch.html?title=${entry.slug}`;

        const img = document.createElement("img");
        img.src = entry.poster;
        img.alt = `${entry.title} poster`;
        img.loading = "lazy";

        const info = document.createElement("div");
        info.className = "history-info";
        const title = document.createElement("h2");
        title.textContent = entry.title;
        const meta = document.createElement("p");
        meta.textContent = `${entry.year} · ${entry.genre}`;
        const watchedOn = document.createElement("p");
        watchedOn.className = "watched";
        const date = new Date(`${item.watchedOn}T00:00:00`);
        watchedOn.textContent = `Watched on ${date.toLocaleDateString("en-GB", {
            day: "numeric",
            month: "long",
            year: "numeric"
        })}`;
        info.append(title, meta, watchedOn);

        const status = document.createElement("span");
        status.className = "status";
        const entryProgress = progress[entry.slug];
        status.textContent = entryProgress ? "In progress" : "Completed";
        if (entryProgress && entryProgress.d > 0) {
            const bar = document.createElement("div");
            bar.className = "history-progress";
            const fill = document.createElement("span");
            fill.style.width = `${Math.round((entryProgress.t / entryProgress.d) * 100)}%`;
            bar.append(fill);
            info.append(bar);
        }

        row.append(img, info, status);
        historyList.prepend(row);
    });

    // A title watched in this browser replaces its demo row — never show
    // the same title twice. The first row for a slug is the fresh one.
    const seen = new Set();
    historyList.querySelectorAll(".history-box").forEach((row) => {
        const href = row.getAttribute("href") || "";
        const match = href.match(/title=([\w-]+)/);
        if (!match) return;
        if (seen.has(match[1])) row.remove();
        else seen.add(match[1]);
    });
}

renderWatchedEntries();

if (localStorage.getItem("enternet.historyCleared") === "true") {
    showEmpty();
}

clearButton.addEventListener("click", () => {
    localStorage.setItem("enternet.historyCleared", "true");
    window.EnterNetCatalog.clearHistory();
    showEmpty();
    renderStats();
});
