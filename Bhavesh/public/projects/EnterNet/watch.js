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

// Genre pills under the title.
const genrePills = document.getElementById("genrePills");
entry.genres.forEach((genre) => {
    const pill = document.createElement("span");
    pill.className = "genre-pill";
    pill.textContent = genre;
    genrePills.append(pill);
});

// Highlight the title currently playing in the "More like this" grid.
document.querySelectorAll(".moviesList .movie").forEach((card) => {
    if (card.getAttribute("href").includes(`title=${currentSlug}`)) {
        card.classList.add("current");
    }
});

const player = document.getElementById("player");
const playerWrap = document.getElementById("playerWrap");
const bigPlayBtn = document.getElementById("bigPlay");
const playPauseBtn = document.getElementById("playPauseBtn");
const timeLabel = document.getElementById("timeLabel");
const seekBar = document.getElementById("seekBar");
const seekFill = document.getElementById("seekFill");
const seekBuffered = document.getElementById("seekBuffered");
const seekKnob = document.getElementById("seekKnob");
const muteBtn = document.getElementById("muteBtn");
const volumeRange = document.getElementById("volumeRange");
const fullBtn = document.getElementById("fullBtn");
const endCard = document.getElementById("endCard");
const endEyebrow = document.getElementById("endEyebrow");
const endTitle = document.getElementById("endTitle");
const endSub = document.getElementById("endSub");
const endPlayNext = document.getElementById("endPlayNext");
const endReplay = document.getElementById("endReplay");
const endCancel = document.getElementById("endCancel");
const endCountdown = document.getElementById("endCountdown");
const endCountFill = document.getElementById("endCountFill");

const NEXT_SLUG = window.EnterNetCatalog.ORDER[
    (window.EnterNetCatalog.ORDER.indexOf(currentSlug) + 1) % window.EnterNetCatalog.ORDER.length
];
const NEXT_ENTRY = window.EnterNetCatalog.get(NEXT_SLUG);

function setPlayingUI(playing) {
    playerWrap.classList.toggle("playing", playing);
    playerWrap.classList.toggle("paused", !playing);
    playPauseBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
    bigPlayBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
}

function togglePlay() {
    if (player.paused) {
        const playPromise = player.play();
        if (playPromise) playPromise.catch(() => { /* Autoplay blocked — the user can tap again. */ });
    } else {
        player.pause();
    }
}

player.addEventListener("play", () => {
    setPlayingUI(true);
    hideEndCard();
    scheduleIdleHide();
});
player.addEventListener("pause", () => {
    setPlayingUI(false);
    playerWrap.classList.remove("idle");
});
player.addEventListener("click", togglePlay);
bigPlayBtn.addEventListener("click", togglePlay);
playPauseBtn.addEventListener("click", togglePlay);

document.getElementById("back10Btn").addEventListener("click", () => {
    player.currentTime = Math.max(0, player.currentTime - 10);
});
document.getElementById("fwd10Btn").addEventListener("click", () => {
    player.currentTime = Math.min(player.duration || 0, player.currentTime + 10);
});

// ---------- Seek bar (click + drag) ----------
function seekToEvent(event) {
    if (!player.duration) return;
    const rect = seekBar.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    player.currentTime = ratio * player.duration;
    updateSeekUI();
}

let seeking = false;
seekBar.addEventListener("pointerdown", (event) => {
    seeking = true;
    seekBar.setPointerCapture(event.pointerId);
    seekToEvent(event);
});
seekBar.addEventListener("pointermove", (event) => {
    if (seeking) seekToEvent(event);
});
seekBar.addEventListener("pointerup", () => { seeking = false; });
seekBar.addEventListener("keydown", (event) => {
    if (!player.duration) return;
    if (event.key === "ArrowLeft") { player.currentTime = Math.max(0, player.currentTime - 5); event.preventDefault(); }
    if (event.key === "ArrowRight") { player.currentTime = Math.min(player.duration, player.currentTime + 5); event.preventDefault(); }
});

function updateSeekUI() {
    if (!player.duration) return;
    const ratio = player.currentTime / player.duration;
    const pct = ratio * 100;
    seekFill.style.width = `${pct}%`;
    seekKnob.style.left = `${pct}%`;
    seekBar.setAttribute("aria-valuenow", String(Math.round(pct)));
    seekBar.setAttribute("aria-valuetext", `${formatTime(player.currentTime)} of ${formatTime(player.duration)}`);
    timeLabel.textContent = `${formatTime(player.currentTime)} / ${formatTime(player.duration)}`;
    if (player.buffered.length > 0) {
        const bufferedEnd = player.buffered.end(player.buffered.length - 1);
        seekBuffered.style.width = `${Math.min(100, (bufferedEnd / player.duration) * 100)}%`;
    }
}

player.addEventListener("timeupdate", updateSeekUI);
player.addEventListener("loadedmetadata", updateSeekUI);
player.addEventListener("progress", updateSeekUI);

// ---------- Volume ----------
function paintVolume() {
    const pct = player.muted ? 0 : player.volume * 100;
    volumeRange.style.background = `linear-gradient(to right, var(--accent) ${pct}%, rgba(255, 255, 255, 0.28) ${pct}%)`;
    volumeRange.value = player.volume;
    playerWrap.classList.toggle("muted", player.muted || player.volume === 0);
    muteBtn.setAttribute("aria-label", player.muted || player.volume === 0 ? "Unmute" : "Mute");
}

volumeRange.addEventListener("input", () => {
    player.volume = Number(volumeRange.value);
    player.muted = player.volume === 0;
    paintVolume();
});

muteBtn.addEventListener("click", () => {
    player.muted = !player.muted;
    if (!player.muted && player.volume === 0) player.volume = 0.8;
    paintVolume();
});

// ---------- Fullscreen ----------
fullBtn.addEventListener("click", () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (playerWrap.requestFullscreen) playerWrap.requestFullscreen();
});

player.addEventListener("dblclick", () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (playerWrap.requestFullscreen) playerWrap.requestFullscreen();
});

// ---------- Auto-hide controls while playing ----------
let idleTimer = null;
function scheduleIdleHide() {
    clearTimeout(idleTimer);
    playerWrap.classList.remove("idle");
    if (player.paused) return;
    idleTimer = setTimeout(() => playerWrap.classList.add("idle"), 2600);
}

["mousemove", "touchstart"].forEach((eventName) => {
    playerWrap.addEventListener(eventName, scheduleIdleHide, { passive: true });
});

// ---------- Keyboard shortcuts (when not typing) ----------
document.addEventListener("keydown", (event) => {
    if (event.target.closest("input, textarea, select, button, a")) return;
    if (event.key === " " || event.key.toLowerCase() === "k") {
        event.preventDefault();
        togglePlay();
    } else if (event.key === "ArrowLeft") {
        player.currentTime = Math.max(0, player.currentTime - 10);
    } else if (event.key === "ArrowRight") {
        player.currentTime = Math.min(player.duration || 0, player.currentTime + 10);
    } else if (event.key.toLowerCase() === "f") {
        fullBtn.click();
    } else if (event.key.toLowerCase() === "m") {
        muteBtn.click();
    }
});

// ---------- End card: replay / up next ----------
let endCountdownTimer = null;
let endCountdownAnimation = null;

function hideEndCard() {
    endCard.hidden = true;
    if (endCountdownTimer !== null) {
        clearTimeout(endCountdownTimer);
        endCountdownTimer = null;
    }
    if (endCountdownAnimation !== null) {
        endCountdownAnimation.cancel();
        endCountdownAnimation = null;
    }
}

function showEndCard() {
    setPlayingUI(false);
    endEyebrow.textContent = settings.autoplayNext ? "Up next" : "Sample finished";
    endTitle.textContent = NEXT_ENTRY ? NEXT_ENTRY.title : entry.title;
    endSub.textContent = settings.autoplayNext
        ? "Autoplay starts in 5 seconds — or play it now."
        : "The 30-second sample has ended. Watch it again or move on.";
    endPlayNext.textContent = settings.autoplayNext ? "Play next now" : `Play next: ${NEXT_ENTRY.title}`;
    endCountdown.hidden = !settings.autoplayNext;
    endCard.hidden = false;
    if (settings.autoplayNext) {
        endCountFill.style.transform = "scaleX(1)";
        endCountdownAnimation = endCountFill.animate(
            [{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }],
            { duration: 5000, easing: "linear", fill: "forwards" }
        );
        endCountdownTimer = setTimeout(() => {
            window.location.href = `watch.html?title=${NEXT_SLUG}`;
        }, 5000);
    }
}

endPlayNext.addEventListener("click", () => {
    window.location.href = `watch.html?title=${NEXT_SLUG}`;
});
endReplay.addEventListener("click", () => {
    hideEndCard();
    player.currentTime = 0;
    player.play();
});
endCancel.addEventListener("click", hideEndCard);

// Initial state: paused, volume painted, seek at zero.
setPlayingUI(false);
paintVolume();
updateSeekUI();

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

// When the sample clip ends, the title leaves Continue Watching either
// way — and the end card offers replay or the next title (autoplay with a
// 5-second countdown when enabled in Settings).
player.addEventListener("ended", () => {
    window.EnterNetCatalog.clearProgress(currentSlug);
    window.EnterNetCatalog.recordHistory(currentSlug);
    showEndCard();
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
