// EnterNet — watch page: mobile drawer, title details from the shared
// catalogue, resume playback, My List, star ratings, and the autoplay
// preference saved on the Settings page.

const CATALOG = window.EnterNetCatalog.TITLES;

// Toasts come from the shared nav script; degrade silently without it.
function toast(message, type) {
    if (window.EnterNet && window.EnterNet.showToast) {
        window.EnterNet.showToast(message, type);
    }
}

function formatTime(seconds) {
    const total = Math.max(0, Math.floor(seconds));
    const minutes = Math.floor(total / 60);
    const secs = total % 60;
    return `${minutes}:${String(secs).padStart(2, "0")}`;
}

// Mobile drawer.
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

// Load saved preferences (never let a corrupt value break the page).
let settings = {};
try {
    settings = JSON.parse(localStorage.getItem("enternet.settings") || "{}");
} catch (error) {
    settings = {};
}

// Fill in the title details from ?title=<slug>, falling back to The Batman.
const params = new URLSearchParams(window.location.search);
const slug = params.get("title");
const entry = CATALOG[slug] || CATALOG["the-batman"];
const currentSlug = CATALOG[slug] ? slug : "the-batman";

document.title = `${entry.title} — EnterNet`;
document.getElementById("titleHeading").textContent = entry.title;
document.getElementById("titleMeta").textContent = `${entry.year} · ${entry.genre}`;
document.getElementById("titleDesc").textContent = entry.desc;
document.getElementById("player").poster = entry.poster;

// Highlight the title currently playing in the "More like this" grid.
document.querySelectorAll(".moviesList .movie").forEach((card) => {
    if (card.getAttribute("href").includes(`title=${currentSlug}`)) {
        card.classList.add("current");
    }
});

const player = document.getElementById("player");

// ---------- Resume playback ----------
// Where the viewer left off is saved while watching (below). On load, jump
// back to that spot instead of starting over.
const savedProgress = window.EnterNetCatalog.loadProgress()[currentSlug];
let resumed = false;

player.addEventListener("loadedmetadata", () => {
    if (resumed || !savedProgress) return;
    const savedTime = savedProgress.t;
    const duration = player.duration || savedProgress.d;
    if (savedTime > 10 && duration > 0 && savedTime / duration < 0.95) {
        player.currentTime = savedTime;
        resumed = true;
        toast(`Resumed ${entry.title} from ${formatTime(savedTime)}.`, "info");
    }
});

// ---------- Continue Watching + History ----------
// Save progress every few seconds while watching (not on every frame —
// localStorage writes are cheap, but there is no reason to do hundreds).
// Watching at least ten seconds counts as a real watch, so the title joins
// the History page.
let historyRecorded = false;
let lastSavedSecond = -10;

player.addEventListener("timeupdate", () => {
    if (!player.duration || Number.isNaN(player.duration)) return;
    if (player.currentTime - lastSavedSecond >= 5) {
        lastSavedSecond = Math.floor(player.currentTime);
        window.EnterNetCatalog.saveProgress(currentSlug, player.currentTime, player.duration);
    }
    if (!historyRecorded && player.currentTime >= 10) {
        historyRecorded = true;
        window.EnterNetCatalog.recordHistory(currentSlug);
    }
});

// Autoplay next title: when the sample clip ends, move to the next title in
// the catalogue — but only if the viewer enabled it in Settings. A finished
// title leaves Continue Watching either way.
player.addEventListener("ended", () => {
    window.EnterNetCatalog.clearProgress(currentSlug);
    window.EnterNetCatalog.recordHistory(currentSlug);
    if (!settings.autoplayNext) return;
    const slugs = window.EnterNetCatalog.ORDER;
    const next = slugs[(slugs.indexOf(currentSlug) + 1) % slugs.length];
    window.location.href = `watch.html?title=${next}`;
});

// ---------- My List ----------
const myListBtn = document.getElementById("myListBtn");

function renderMyListBtn() {
    const saved = window.EnterNetCatalog.loadMyList().includes(currentSlug);
    myListBtn.textContent = saved ? "✓ In My List" : "+ My List";
    myListBtn.classList.toggle("saved", saved);
    myListBtn.setAttribute("aria-pressed", saved ? "true" : "false");
}

myListBtn.addEventListener("click", () => {
    const added = window.EnterNetCatalog.toggleMyList(currentSlug);
    renderMyListBtn();
    toast(
        added ? `Added ${entry.title} to My List.` : `Removed ${entry.title} from My List.`,
        added ? "success" : "info"
    );
});

renderMyListBtn();

// ---------- Star rating (1–5, saved per title) ----------
const starRating = document.getElementById("starRating");
const ratingValue = document.getElementById("ratingValue");
const starButtons = Array.from(starRating.querySelectorAll(".star"));

function renderStars() {
    const rating = window.EnterNetCatalog.loadRatings()[currentSlug] || 0;
    starButtons.forEach((button) => {
        const stars = Number(button.dataset.stars);
        button.classList.toggle("filled", stars <= rating);
        button.setAttribute("aria-checked", stars === rating ? "true" : "false");
    });
    ratingValue.textContent = rating === 0
        ? "Not rated yet"
        : `Your rating: ${rating} out of 5`;
}

starRating.addEventListener("click", (event) => {
    const button = event.target.closest(".star");
    if (!button) return;
    const stars = Number(button.dataset.stars);
    const current = window.EnterNetCatalog.loadRatings()[currentSlug] || 0;
    // Tapping the current rating clears it again.
    const next = stars === current ? 0 : stars;
    window.EnterNetCatalog.saveRating(currentSlug, next);
    renderStars();
    toast(
        next === 0
            ? `Rating cleared for ${entry.title}.`
            : `You rated ${entry.title} ${next} out of 5.`,
        "success"
    );
});

renderStars();
