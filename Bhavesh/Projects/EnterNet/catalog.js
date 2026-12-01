// EnterNet — shared catalogue and storage helpers.
// One source of truth for the six titles, so the home page (Continue
// Watching, My List), the watch page (progress, ratings) and the history
// page (recently watched) never drift apart. Everything is stored in
// localStorage under the `enternet.*` keys; nothing leaves the device.

window.EnterNetCatalog = (function () {
    "use strict";

    var TITLES = {
        "the-batman": {
            slug: "the-batman",
            title: "The Batman",
            year: 2022,
            genre: "Action · Crime",
            genres: ["Action", "Crime"],
            badge: "No. 1 Trending",
            poster: "b.jpg",
            desc: "Two years into his war on crime, Batman ventures into Gotham City's underworld when a sadistic killer leaves a trail of cryptic clues aimed at the city's elite."
        },
        "kishkindhapuri": {
            slug: "kishkindhapuri",
            title: "Kishkindhapuri",
            year: 2025,
            genre: "Horror · Mystery",
            genres: ["Horror", "Mystery"],
            badge: "New arrival",
            poster: "l.jpg",
            desc: "A radio jockey and his crew spend a night inside a haunted village mansion, where every broadcast seems to wake something that was listening."
        },
        "antony": {
            slug: "antony",
            title: "Antony",
            year: 2023,
            genre: "Action · Drama",
            genres: ["Action", "Drama"],
            poster: "p.jpg",
            desc: "A hardened enforcer raised in the world of crime must protect the family he has built when his past returns to settle its debts."
        },
        "junior": {
            slug: "junior",
            title: "Junior",
            year: 2025,
            genre: "Drama · Family",
            genres: ["Drama", "Family"],
            poster: "t.jpg",
            desc: "A carefree young man from a wealthy family learns what responsibility means when his father's empire — and his own future — are put to the test."
        },
        "dna": {
            slug: "dna",
            title: "DNA",
            year: 2025,
            genre: "Crime · Thriller",
            genres: ["Crime", "Thriller"],
            badge: "New arrival",
            poster: "y.jpg",
            desc: "Two strangers' lives collide after a single night, unravelling a chain of events neither of them can escape."
        },
        "siren": {
            slug: "siren",
            title: "Siren",
            year: 2024,
            genre: "Action · Thriller",
            genres: ["Action", "Thriller"],
            poster: "movies1.jpg",
            desc: "An ambulance driver with a violent past is forced back into the world he left behind to protect the people he loves."
        }
    };

    var ORDER = ["the-batman", "kishkindhapuri", "antony", "junior", "dna", "siren"];

    var MYLIST_KEY = "enternet.mylist";
    var PROGRESS_KEY = "enternet.progress";
    var RATINGS_KEY = "enternet.ratings";
    var HISTORY_KEY = "enternet.history";

    function load(key, fallback) {
        try {
            var raw = localStorage.getItem(key);
            if (raw === null) return fallback;
            var parsed = JSON.parse(raw);
            return parsed === null || parsed === undefined ? fallback : parsed;
        } catch (error) {
            return fallback;
        }
    }

    function save(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            // A full or unavailable store must never break playback.
        }
    }

    function remove(key) {
        try {
            localStorage.removeItem(key);
        } catch (error) {
            // Ignore storage failures.
        }
    }

    // ---------- My List ----------
    function loadMyList() {
        var list = load(MYLIST_KEY, []);
        return Array.isArray(list) ? list.filter(function (slug) { return !!TITLES[slug]; }) : [];
    }

    function saveMyList(list) {
        save(MYLIST_KEY, list);
    }

    // Toggles a title in My List. Returns true when it was added.
    function toggleMyList(slug) {
        if (!TITLES[slug]) return false;
        var list = loadMyList();
        var index = list.indexOf(slug);
        var added;
        if (index === -1) {
            list.push(slug);
            added = true;
        } else {
            list.splice(index, 1);
            added = false;
        }
        saveMyList(list);
        return added;
    }

    // ---------- Continue Watching ----------
    // progress: { slug: { t: seconds watched, d: duration, updated: epoch ms } }
    function loadProgress() {
        var progress = load(PROGRESS_KEY, {});
        return progress && typeof progress === "object" ? progress : {};
    }

    function saveProgress(slug, time, duration) {
        if (!TITLES[slug] || !duration || duration <= 0) return;
        var progress = loadProgress();
        progress[slug] = { t: Math.floor(time), d: Math.floor(duration), updated: Date.now() };
        save(PROGRESS_KEY, progress);
    }

    function clearProgress(slug) {
        var progress = loadProgress();
        delete progress[slug];
        save(PROGRESS_KEY, progress);
    }

    // Titles with real progress left, most recently watched first.
    // A title is finished (and drops out) once 95% has been watched.
    function continueWatching() {
        var progress = loadProgress();
        return ORDER.filter(function (slug) {
            var entry = progress[slug];
            return entry && entry.t > 10 && entry.d > 0 && entry.t / entry.d < 0.95;
        }).sort(function (a, b) {
            return progress[b].updated - progress[a].updated;
        });
    }

    // ---------- Ratings (1–5 stars, per title) ----------
    function loadRatings() {
        var ratings = load(RATINGS_KEY, {});
        return ratings && typeof ratings === "object" ? ratings : {};
    }

    function saveRating(slug, stars) {
        if (!TITLES[slug]) return;
        var ratings = loadRatings();
        if (stars >= 1 && stars <= 5) ratings[slug] = stars;
        else delete ratings[slug];
        save(RATINGS_KEY, ratings);
    }

    // ---------- Watch history (titles actually watched in this browser) ----------
    // history: [{ slug, watchedOn: "2026-12-01" }] — most recent first.
    function loadHistory() {
        var history = load(HISTORY_KEY, []);
        if (!Array.isArray(history)) return [];
        return history.filter(function (entry) {
            return entry && TITLES[entry.slug];
        });
    }

    function recordHistory(slug) {
        if (!TITLES[slug]) return;
        var history = loadHistory();
        var today = new Date().toISOString().slice(0, 10);
        history = history.filter(function (entry) { return entry.slug !== slug; });
        history.unshift({ slug: slug, watchedOn: today });
        save(HISTORY_KEY, history.slice(0, 20));
    }

    function clearHistory() {
        remove(HISTORY_KEY);
    }

    return {
        TITLES: TITLES,
        ORDER: ORDER,
        get: function (slug) { return TITLES[slug] || null; },
        loadMyList: loadMyList,
        toggleMyList: toggleMyList,
        loadProgress: loadProgress,
        saveProgress: saveProgress,
        clearProgress: clearProgress,
        continueWatching: continueWatching,
        loadRatings: loadRatings,
        saveRating: saveRating,
        loadHistory: loadHistory,
        recordHistory: recordHistory,
        clearHistory: clearHistory
    };
})();
