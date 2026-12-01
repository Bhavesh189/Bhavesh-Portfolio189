// EnterNet — shared navigation: animated nav search, notifications
// dropdown, profile switcher and toasts.
// Loaded on every page after that page's own script. Every lookup is
// guarded, so pages without a desktop nav (the sign-in page) simply get
// the toast helper and nothing else. No icon font, no framework.

(function () {
    "use strict";

    var PROFILE_KEY = "enternet.profile";
    var NOTIFS_READ_KEY = "enternet.notifsRead";

    // Profiles mirror the portfolio variant's switcher: Bhavesh, Kids and
    // Guest, each with a poster thumbnail as its avatar.
    var PROFILES = {
        Bhavesh: "p.jpg",
        Kids: "l.jpg",
        Guest: "t.jpg"
    };

    function $(id) {
        return document.getElementById(id);
    }

    function readProfile() {
        try {
            var saved = localStorage.getItem(PROFILE_KEY);
            if (saved && PROFILES[saved]) return saved;
        } catch (error) {
            // A corrupt or unavailable store must never break the page.
        }
        return "Bhavesh";
    }

    function currentProfile() {
        return readProfile();
    }

    // ---------- Toasts ----------
    function ensureToastContainer() {
        var container = $("toastContainer");
        if (container) return container;
        container = document.createElement("div");
        container.className = "toast-container";
        container.id = "toastContainer";
        container.setAttribute("aria-live", "polite");
        document.body.appendChild(container);
        return container;
    }

    // type: "success" (default), "error" or "info".
    function showToast(message, type) {
        var container = ensureToastContainer();
        var toast = document.createElement("div");
        toast.className = "toast" + (type && type !== "success" ? " " + type : "");
        var mark = type === "error" ? "!" : type === "info" ? "i" : "\u2713";
        var markEl = document.createElement("span");
        markEl.className = "toast-mark";
        markEl.textContent = mark;
        markEl.setAttribute("aria-hidden", "true");
        var textEl = document.createElement("span");
        textEl.textContent = message;
        toast.appendChild(markEl);
        toast.appendChild(textEl);
        container.appendChild(toast);
        setTimeout(function () {
            toast.classList.add("hide");
            toast.addEventListener("animationend", function () {
                toast.remove();
            });
            // Fallback if the animation never fires (reduced motion).
            setTimeout(function () {
                if (toast.isConnected) toast.remove();
            }, 600);
        }, 3200);
    }

    // Exposed for the sign-in page (s.js), which shares these toasts.
    window.EnterNet = {
        showToast: showToast,
        currentProfile: currentProfile
    };

    // ---------- Profile switcher ----------
    // Close the mobile drawer too, when the switch happened inside it.
    function closeMobileDrawer() {
        var drawer = $("mnav");
        var bars = $("bars");
        var cross = $("cross");
        if (!drawer) return;
        drawer.classList.remove("active");
        if (bars) bars.hidden = false;
        if (cross) cross.hidden = true;
    }

    function updateProfileUI() {
        var profile = currentProfile();
        var avatarSrc = PROFILES[profile];
        document.querySelectorAll("[data-profile-avatar]").forEach(function (img) {
            img.src = avatarSrc;
            img.alt = profile + " profile";
        });
        document.querySelectorAll(".profile-option").forEach(function (option) {
            var isActive = option.getAttribute("data-profile") === profile;
            option.classList.toggle("active-profile", isActive);
            if (isActive) option.setAttribute("aria-current", "true");
            else option.removeAttribute("aria-current");
        });
    }

    document.addEventListener("click", function (event) {
        var option = event.target.closest(".profile-option");
        if (!option) return;
        var selected = option.getAttribute("data-profile");
        if (!selected || !PROFILES[selected]) return;
        if (selected === currentProfile()) {
            closeDropdowns();
            return;
        }
        try {
            localStorage.setItem(PROFILE_KEY, selected);
        } catch (error) {
            // Switching still works for this visit without storage.
        }
        updateProfileUI();
        closeDropdowns();
        closeMobileDrawer();
        showToast("Switched profile to " + selected + ".");
        // Pages that show profile data (Account) re-render on this event.
        window.dispatchEvent(new CustomEvent("enternet:profile-changed", { detail: { profile: selected } }));
    });

    // ---------- Dropdowns ----------
    var notifBtn = $("notifBtn");
    var notifMenu = $("notifMenu");
    var notifDot = $("notifDot");
    var profileBtn = $("profileBtn");
    var profileMenu = $("profileMenu");

    function closeDropdowns() {
        [notifMenu, profileMenu].forEach(function (menu) {
            if (menu) menu.classList.remove("open");
        });
        [notifBtn, profileBtn].forEach(function (btn) {
            if (btn) btn.setAttribute("aria-expanded", "false");
        });
    }

    function toggleDropdown(menu, btn) {
        if (!menu || !btn) return;
        var willOpen = !menu.classList.contains("open");
        closeDropdowns();
        if (willOpen) {
            menu.classList.add("open");
            btn.setAttribute("aria-expanded", "true");
        }
    }

    if (notifBtn && notifMenu) {
        // Hide the unread dot once the user has opened notifications.
        try {
            if (localStorage.getItem(NOTIFS_READ_KEY) === "true" && notifDot) {
                notifDot.hidden = true;
            }
        } catch (error) {
            // Ignore storage failures.
        }
        notifBtn.addEventListener("click", function (event) {
            event.stopPropagation();
            toggleDropdown(notifMenu, notifBtn);
            if (notifDot) {
                notifDot.hidden = true;
                try {
                    localStorage.setItem(NOTIFS_READ_KEY, "true");
                } catch (error) {
                    // Ignore storage failures.
                }
            }
        });
    }

    if (profileBtn && profileMenu) {
        profileBtn.addEventListener("click", function (event) {
            event.stopPropagation();
            toggleDropdown(profileMenu, profileBtn);
        });
    }

    document.addEventListener("click", function (event) {
        if (event.target.closest(".nav-dropdown")) return;
        closeDropdowns();
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") closeDropdowns();
    });

    // ---------- Animated nav search ----------
    var searchBox = $("navSearchBox");
    var searchBtn = $("navSearchBtn");
    var searchInput = $("navSearchInput");
    var searchClear = $("navSearchClear");
    // The home page's own toolbar search; on other pages this is absent.
    var homeSearchInput = $("searchInput");

    function isHomePage() {
        return !!homeSearchInput;
    }

    function syncHomeSearch(query) {
        if (!homeSearchInput) return;
        homeSearchInput.value = query;
        homeSearchInput.dispatchEvent(new Event("input", { bubbles: true }));
    }

    if (searchBox && searchBtn && searchInput) {
        searchBtn.addEventListener("click", function () {
            searchBox.classList.add("active");
            searchInput.focus();
        });

        searchInput.addEventListener("input", function () {
            var query = searchInput.value;
            if (isHomePage()) syncHomeSearch(query);
        });

        searchInput.addEventListener("keydown", function (event) {
            if (event.key === "Enter") {
                var query = searchInput.value.trim();
                if (isHomePage()) {
                    searchInput.blur();
                } else if (query) {
                    window.location.href = "home.html?search=" + encodeURIComponent(query);
                }
            } else if (event.key === "Escape") {
                searchInput.value = "";
                if (isHomePage()) syncHomeSearch("");
                searchBox.classList.remove("active");
                searchBtn.focus();
            }
        });

        if (searchClear) {
            searchClear.addEventListener("click", function () {
                searchInput.value = "";
                if (isHomePage()) syncHomeSearch("");
                searchBox.classList.remove("active");
                searchBtn.focus();
            });
        }

        // If the home page was opened with ?search=, the toolbar already
        // holds the query — mirror it into the nav search.
        if (homeSearchInput && homeSearchInput.value) {
            searchInput.value = homeSearchInput.value;
            searchBox.classList.add("active");
        }
    }

    // Initialise the avatar + active profile on every page.
    updateProfileUI();
})();
