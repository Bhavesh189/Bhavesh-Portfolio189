// EnterNet — home page: mobile drawer, catalogue search, genre chips,
// Continue Watching and My List (both rendered from catalog.js), and saved
// preferences.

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

// Honour the "reduce motion" preference saved on the Settings page.
try {
    const settings = JSON.parse(localStorage.getItem("enternet.settings") || "{}");
    if (settings.reduceMotion) document.body.classList.add("reduce-motion");
} catch (error) {
    // A corrupt settings value must never break the page.
}

// Toasts come from the shared nav script; degrade silently without it.
function toast(message, type) {
    if (window.EnterNet && window.EnterNet.showToast) {
        window.EnterNet.showToast(message, type);
    }
}

// ---------- Dynamic rows ----------
// Cards built here reuse the static `.m1` card language. The wrapper holds
// the card plus its remove button (a button cannot sit inside the link).
function buildTitleCard(entry, options) {
    const wrap = document.createElement("div");
    wrap.className = "m1-wrap";

    const card = document.createElement("a");
    card.className = "m1";
    card.href = `watch.html?title=${entry.slug}`;
    card.dataset.title = entry.title;
    card.dataset.genre = entry.genres.join(" ");

    const img = document.createElement("img");
    img.src = entry.poster;
    img.alt = `${entry.title} poster`;
    img.loading = "lazy";

    const name = document.createElement("div");
    name.className = "name";
    const heading = document.createElement("h3");
    heading.textContent = entry.title;
    const meta = document.createElement("p");
    meta.textContent = `${entry.year} · ${entry.genres[0]}`;
    name.append(heading, meta);
    card.append(img, name);

    if (options.progress) {
        const bar = document.createElement("span");
        bar.className = "progress";
        const fill = document.createElement("span");
        fill.style.width = `${Math.round((options.progress.t / options.progress.d) * 100)}%`;
        bar.append(fill);
        card.append(bar);
    }

    wrap.append(card);

    if (options.removeLabel) {
        const removeBtn = document.createElement("button");
        removeBtn.className = "card-remove";
        removeBtn.type = "button";
        removeBtn.textContent = "×";
        removeBtn.setAttribute("aria-label", options.removeLabel);
        removeBtn.dataset.slug = entry.slug;
        wrap.append(removeBtn);
    }

    return wrap;
}

const continueRow = document.getElementById("continueRow");
const continueList = document.getElementById("continueList");

function renderContinueWatching() {
    const slugs = window.EnterNetCatalog.continueWatching();
    const progress = window.EnterNetCatalog.loadProgress();
    continueList.textContent = "";
    slugs.forEach((slug) => {
        const entry = window.EnterNetCatalog.get(slug);
        continueList.append(buildTitleCard(entry, {
            progress: progress[slug],
            removeLabel: `Remove ${entry.title} from Continue Watching`
        }));
    });
    // The row starts hidden; unhide it only when there is something to show.
    continueRow.hidden = slugs.length === 0;
}

const myListGrid = document.getElementById("myListGrid");
const myListEmpty = document.getElementById("myListEmpty");

function renderMyList() {
    const slugs = window.EnterNetCatalog.loadMyList();
    myListGrid.textContent = "";
    slugs.forEach((slug) => {
        const entry = window.EnterNetCatalog.get(slug);
        myListGrid.append(buildTitleCard(entry, {
            removeLabel: `Remove ${entry.title} from My List`
        }));
    });
    myListEmpty.hidden = slugs.length !== 0;
}

renderContinueWatching();
renderMyList();

// Remove buttons (Continue Watching clears saved progress, My List removes
// the title). One delegated listener covers both rows.
[continueList, myListGrid].forEach((container) => {
    container.addEventListener("click", (event) => {
        const button = event.target.closest(".card-remove");
        if (!button) return;
        const slug = button.dataset.slug;
        const entry = window.EnterNetCatalog.get(slug);
        if (!entry) return;
        if (container === continueList) {
            window.EnterNetCatalog.clearProgress(slug);
            toast(`Removed ${entry.title} from Continue Watching.`, "info");
            renderContinueWatching();
        } else {
            window.EnterNetCatalog.toggleMyList(slug);
            toast(`Removed ${entry.title} from My List.`, "info");
            renderMyList();
        }
        runSearch();
    });
});

// ---------- Live search across every catalogue card (title and genre) ----------
const searchInput = document.getElementById("searchInput");
const resultCount = document.getElementById("resultCount");
const noResults = document.getElementById("noResults");

function runSearch() {
    // Query fresh each time: Continue Watching and My List cards are built
    // by JavaScript, so a list captured at load would miss them.
    const cards = Array.from(document.querySelectorAll(".m1"));
    const rows = Array.from(document.querySelectorAll("[data-row]"));
    const query = searchInput.value.trim().toLowerCase();
    let visible = 0;

    cards.forEach((card) => {
        const haystack = `${card.dataset.title} ${card.dataset.genre}`.toLowerCase();
        const match = !query || haystack.includes(query);
        // Hide the wrapper when there is one, otherwise the card itself.
        const box = card.closest(".m1-wrap") || card;
        box.style.display = match ? "" : "none";
        if (match) visible += 1;
    });

    // Hide a row entirely when none of its cards match.
    rows.forEach((row) => {
        const anyVisible = Array.from(row.querySelectorAll(".m1")).some((card) => {
            const box = card.closest(".m1-wrap") || card;
            return box.style.display !== "none";
        });
        row.style.display = anyVisible ? "" : "none";
    });

    noResults.hidden = visible !== 0;
    resultCount.textContent = query
        ? `${visible} title${visible === 1 ? "" : "s"} found`
        : "";
}

searchInput.addEventListener("input", () => {
    runSearch();
    syncChips();
});

// ---------- Genre chips: one tap fills the search box ----------
// (the search box is the filter; chips are just shortcuts into it).
const chipsContainer = document.getElementById("genreChips");

function syncChips() {
    const query = searchInput.value.trim();
    chipsContainer.querySelectorAll(".chip").forEach((chip) => {
        chip.classList.toggle("active", chip.dataset.genre === query);
    });
}

chipsContainer.addEventListener("click", (event) => {
    const chip = event.target.closest(".chip");
    if (!chip) return;
    searchInput.value = chip.dataset.genre;
    searchInput.dispatchEvent(new Event("input", { bubbles: true }));
    searchInput.focus();
});

// ---------- Opened from the nav search on another page ----------
// ?search=… prefills the search box and filters the catalogue.
const searchParams = new URLSearchParams(window.location.search);
const sharedQuery = searchParams.get("search");
if (sharedQuery) {
    searchInput.value = sharedQuery;
    runSearch();
    syncChips();
}
