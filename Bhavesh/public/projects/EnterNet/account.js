// EnterNet — account page: decorative background grid, sign-out, and a
// profile card that follows the active profile (Bhavesh / Kids / Guest).

// Demo profile data — the card used to always show Bhavesh, even when
// Kids or Guest was the active profile in the nav.
const PROFILES = {
    Bhavesh: {
        name: "Bhavesh Sharma",
        username: "@Bhavesh189",
        avatar: "bhavesh.jpg",
        avatarAlt: "Profile photo of Bhavesh Sharma",
        badge: "Premium · Demo plan",
        email: "bhavesh189@gmail.com",
        location: "Jaipur, Rajasthan, India",
        since: "2024",
        plan: "Premium — 4K, 4 screens, downloads"
    },
    Kids: {
        name: "Kids",
        username: "@kids",
        avatar: "l.jpg",
        avatarAlt: "Kids profile",
        badge: "Kids · Family plan",
        email: "Managed by Bhavesh",
        location: "Jaipur, Rajasthan, India",
        since: "2024",
        plan: "Premium — Kids safe, ages 7+"
    },
    Guest: {
        name: "Guest",
        username: "@guest",
        avatar: "t.jpg",
        avatarAlt: "Guest profile",
        badge: "Guest · Basic demo",
        email: "Not signed in",
        location: "—",
        since: "—",
        plan: "Basic — 1 screen, sample clip"
    }
};

function currentProfileName() {
    try {
        const saved = localStorage.getItem("enternet.profile");
        if (saved && PROFILES[saved]) return saved;
    } catch (error) {
        // Ignore storage failures.
    }
    return "Bhavesh";
}

function renderProfileCard() {
    const profile = PROFILES[currentProfileName()];
    document.getElementById("profileAvatar").src = profile.avatar;
    document.getElementById("profileAvatar").alt = profile.avatarAlt;
    document.getElementById("profileName").textContent = profile.name;
    document.getElementById("profileUsername").textContent = profile.username;
    document.getElementById("profileBadge").textContent = profile.badge;
    document.getElementById("detailEmail").textContent = profile.email;
    document.getElementById("detailLocation").textContent = profile.location;
    document.getElementById("detailSince").textContent = profile.since;
    document.getElementById("detailPlan").textContent = profile.plan;

    // Live activity in this browser, from the shared catalogue.
    if (window.EnterNetCatalog) {
        document.getElementById("statMyList").textContent = window.EnterNetCatalog.loadMyList().length;
        document.getElementById("statWatched").textContent = window.EnterNetCatalog.loadHistory().length;
        document.getElementById("statRated").textContent = Object.keys(window.EnterNetCatalog.loadRatings()).length;
    }
}

renderProfileCard();

// The nav switcher (nav.js) announces every profile change.
window.addEventListener("enternet:profile-changed", renderProfileCard);

const grid = document.getElementById("bgGrid");

// Size the grid to the viewport instead of creating a fixed 999 cells —
// the old version built far more cells than any screen can show.
(function buildBackgroundGrid() {
    if (!grid) return;
    const columns = Math.ceil(window.innerWidth / 110) || 12;
    const rows = Math.ceil(window.innerHeight / 72) || 10;
    const count = Math.min(columns * rows, 200);
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
        const cell = document.createElement("div");
        cell.className = "grids";
        fragment.appendChild(cell);
    }
    grid.appendChild(fragment);
})();

document.getElementById("signOutBtn").addEventListener("click", () => {
    sessionStorage.removeItem("enternet.signedIn");
    localStorage.removeItem("enternet.username");
    window.location.href = "index.html";
});

// Mobile drawer (same pattern as the other pages).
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
