// EnterNet — account page: decorative background grid and sign-out.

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
