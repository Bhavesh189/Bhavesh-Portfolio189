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

function formatTime(seconds) {
    const total = Math.max(0, Math.floor(seconds));
    const minutes = Math.floor(total / 60);
    const secs = total % 60;
    return `${minutes}:${String(secs).padStart(2, "0")}`;
}

// ---------- Featured carousel ----------
// JavaScript-driven (replaces the old CSS-only rotation): arrows, dots,
// auto-advance every 6 seconds, paused on hover/focus and when the tab is
// hidden. Reduce-motion disables the auto-advance only — manual control
// always works.
const hero = document.getElementById("heroCarousel");
const heroSlides = Array.from(hero.querySelectorAll(".slide"));
const heroDots = Array.from(document.querySelectorAll(".hero-dot"));
const reduceMotionOn = document.body.classList.contains("reduce-motion");
let heroIndex = 0;
let heroTimer = null;

function showSlide(index) {
    heroIndex = (index + heroSlides.length) % heroSlides.length;
    heroSlides.forEach((slide, i) => slide.classList.toggle("is-active", i === heroIndex));
    heroDots.forEach((dot, i) => {
        dot.classList.toggle("is-active", i === heroIndex);
        dot.setAttribute("aria-selected", i === heroIndex ? "true" : "false");
    });
}

function startHeroTimer() {
    if (reduceMotionOn || heroTimer !== null || document.hidden) return;
    heroTimer = setInterval(() => showSlide(heroIndex + 1), 6000);
}

function stopHeroTimer() {
    if (heroTimer !== null) {
        clearInterval(heroTimer);
        heroTimer = null;
    }
}

function restartHeroTimer() {
    stopHeroTimer();
    startHeroTimer();
}

document.getElementById("heroPrev").addEventListener("click", () => {
    showSlide(heroIndex - 1);
    restartHeroTimer();
});
document.getElementById("heroNext").addEventListener("click", () => {
    showSlide(heroIndex + 1);
    restartHeroTimer();
});
heroDots.forEach((dot) => {
    dot.addEventListener("click", () => {
        showSlide(Number(dot.dataset.slide));
        restartHeroTimer();
    });
});
hero.addEventListener("mouseenter", stopHeroTimer);
hero.addEventListener("mouseleave", startHeroTimer);
hero.addEventListener("focusin", stopHeroTimer);
hero.addEventListener("focusout", startHeroTimer);
document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopHeroTimer();
    else startHeroTimer();
});
startHeroTimer();

// "My List" buttons on the hero slides.
function renderHeroListButtons() {
    const saved = window.EnterNetCatalog.loadMyList();
    document.querySelectorAll(".hero-list-btn").forEach((button) => {
        const inList = saved.includes(button.dataset.slug);
        button.textContent = inList ? "✓ In My List" : "+ My List";
        button.classList.toggle("saved", inList);
        button.setAttribute("aria-pressed", inList ? "true" : "false");
    });
}

document.querySelectorAll(".hero-list-btn").forEach((button) => {
    button.addEventListener("click", () => {
        const entry = window.EnterNetCatalog.get(button.dataset.slug);
        if (!entry) return;
        const added = window.EnterNetCatalog.toggleMyList(button.dataset.slug);
        renderHeroListButtons();
        renderMyList();
        toast(
            added ? `Added ${entry.title} to My List.` : `Removed ${entry.title} from My List.`,
            added ? "success" : "info"
        );
    });
});

renderHeroListButtons();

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

    if (entry.badge) {
        const badge = document.createElement("span");
        badge.className = "card-badge";
        badge.textContent = entry.badge;
        card.append(badge);
    }

    const name = document.createElement("div");
    name.className = "name";
    const heading = document.createElement("h3");
    heading.textContent = entry.title;
    const meta = document.createElement("p");
    meta.textContent = `${entry.year} · ${entry.genres[0]}`;
    name.append(heading, meta);

    // "Resume · 12:34 left" on Continue Watching cards, "★ 4/5" where the
    // viewer already rated the title.
    if (options.progress) {
        const remaining = Math.max(0, options.progress.d - options.progress.t);
        const resume = document.createElement("p");
        resume.className = "resume";
        resume.textContent = `Resume · ${formatTime(remaining)} left`;
        name.append(resume);
    } else {
        const rating = window.EnterNetCatalog.loadRatings()[entry.slug];
        if (rating) {
            const rated = document.createElement("p");
            rated.className = "card-rating";
            rated.textContent = `\u2605 ${rating}/5`;
            name.append(rated);
        }
    }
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

// ---------- Row scroll buttons (desktop pointer devices only) ----------
// Sticky chevrons at the visible edges of each scrolling row.
document.querySelectorAll(".movies1").forEach((row) => {
    const prev = document.createElement("button");
    prev.className = "row-scroll prev";
    prev.type = "button";
    prev.innerHTML = "&#8249;";
    prev.setAttribute("aria-label", "Scroll row left");
    const next = document.createElement("button");
    next.className = "row-scroll next";
    next.type = "button";
    next.innerHTML = "&#8250;";
    next.setAttribute("aria-label", "Scroll row right");

    function updateButtons() {
        const canScroll = row.scrollWidth > row.clientWidth + 4;
        prev.hidden = !canScroll;
        next.hidden = !canScroll;
        prev.disabled = row.scrollLeft <= 0;
        next.disabled = row.scrollLeft + row.clientWidth >= row.scrollWidth - 4;
    }

    prev.addEventListener("click", () => row.scrollBy({ left: -row.clientWidth * 0.8, behavior: "smooth" }));
    next.addEventListener("click", () => row.scrollBy({ left: row.clientWidth * 0.8, behavior: "smooth" }));
    row.addEventListener("scroll", updateButtons, { passive: true });
    window.addEventListener("resize", updateButtons);

    // Buttons live on the section (outside the scrolling div) so they stay
    // pinned to the visible edges.
    const section = row.closest(".row");
    if (section) section.append(prev, next);
    // Cards are added after this runs for the dynamic rows — refresh once
    // the rows are rendered.
    requestAnimationFrame(updateButtons);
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
