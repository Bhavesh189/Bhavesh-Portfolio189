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

document.getElementById("signOutBtn").addEventListener("click", () => {
    sessionStorage.removeItem("enternet.signedIn");
    localStorage.removeItem("enternet.username");
    window.location.href = "index.html";
});
