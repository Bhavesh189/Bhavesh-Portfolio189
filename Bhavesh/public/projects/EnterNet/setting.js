// EnterNet — settings page: mobile drawer and preferences saved to
// localStorage, read back by the home and watch pages.

const SETTINGS_KEY = "enternet.settings";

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

function loadSettings() {
    try {
        return JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
    } catch (error) {
        return {};
    }
}

function saveSettings(settings) {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

const settings = loadSettings();
const autoplayToggle = document.getElementById("autoplayNext");
const reduceMotionToggle = document.getElementById("reduceMotion");
const savedNote = document.getElementById("savedNote");

autoplayToggle.checked = settings.autoplayNext === true;
reduceMotionToggle.checked = settings.reduceMotion === true;

let saveTimer = null;
function showSaved() {
    savedNote.hidden = false;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
        savedNote.hidden = true;
    }, 2500);
}

autoplayToggle.addEventListener("change", () => {
    settings.autoplayNext = autoplayToggle.checked;
    saveSettings(settings);
    showSaved();
});

reduceMotionToggle.addEventListener("change", () => {
    settings.reduceMotion = reduceMotionToggle.checked;
    saveSettings(settings);
    showSaved();
});

document.getElementById("clearHistoryBtn").addEventListener("click", () => {
    localStorage.setItem("enternet.historyCleared", "true");
    if (window.EnterNetCatalog) window.EnterNetCatalog.clearHistory();
    document.getElementById("historyFeedback").hidden = false;
});

// Reset demo data: two taps to confirm, so a stray click cannot wipe
// My List, progress, ratings and history. Settings stay untouched.
const resetBtn = document.getElementById("resetDataBtn");
const resetFeedback = document.getElementById("resetFeedback");
let resetArmed = false;
let resetTimer = null;

resetBtn.addEventListener("click", () => {
    if (!resetArmed) {
        resetArmed = true;
        resetBtn.textContent = "Tap again to confirm reset";
        resetTimer = setTimeout(() => {
            resetArmed = false;
            resetBtn.textContent = "Reset demo data";
        }, 4000);
        return;
    }
    clearTimeout(resetTimer);
    resetArmed = false;
    resetBtn.textContent = "Reset demo data";
    ["enternet.mylist", "enternet.progress", "enternet.ratings", "enternet.history"].forEach((key) => {
        try { localStorage.removeItem(key); } catch (error) { /* Ignore storage failures. */ }
    });
    localStorage.setItem("enternet.historyCleared", "true");
    resetFeedback.hidden = false;
    if (window.EnterNet && window.EnterNet.showToast) {
        window.EnterNet.showToast("Demo data reset.", "info");
    }
});

document.getElementById("signOutBtn").addEventListener("click", () => {
    sessionStorage.removeItem("enternet.signedIn");
    localStorage.removeItem("enternet.username");
    window.location.href = "index.html";
});
