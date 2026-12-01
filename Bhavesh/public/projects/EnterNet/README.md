# EnterNet

A Netflix-style streaming front end built with plain HTML, CSS and vanilla JavaScript — no build step, no framework, no backend. It is a demo of a complete streaming product: browse a film catalogue, resume where you left off, save titles to My List, rate them, and manage profiles, watch history and settings — all in the browser.

Live demo: **https://bhavesh189.github.io/EnterNet/home.html**

## What it does

- **Sign-in page** (`index.html`): floating-label username/password form with a show/hide password toggle, a custom gold "remember me" checkbox, a loading spinner on the button, and toast notifications for success and failure. Only the username is remembered (in `localStorage`); the password is never stored. A public demo account is shown on the page, and "Create a demo account" fills it in with one click. Failed sign-ins show an inline error instead of an alert.
- **Home page** (`home.html`): "EnterNet" branding, a featured-title carousel with arrows, dots and auto-advance (pauses on hover and when the tab is hidden), live search across titles and genres with one-tap genre chips, and scrolling rows ("Continue Watching", "Top picks for you", "My List", "Hollywood", "Indian cinema") with desktop scroll buttons. Every card links to the watch page for that title. A hamburger drawer replaces the top nav on mobile.
- **Continue Watching**: playback position is saved while watching, so a half-watched title reappears on the home page with a progress bar and a "Resume · 12:34 left" label — opening it resumes where it stopped. Finishing a title (or tapping ×) removes it.
- **My List**: any title can be saved from its watch page ("+ My List") or straight from a hero slide, and shows up in the My List row on the home page and in the nav. Saved titles persist in `localStorage`. Cards carry a gold badge for featured titles ("No. 1 Trending", "New arrival") and show your star rating once rated.
- **Navigation everywhere**: every page shares the same header — an animated search box (expands on click; filters the catalogue on Home, jumps to Home with the query from other pages), a notifications dropdown with real catalogue news, and a profile switcher (Bhavesh / Kids / Guest) that persists across pages. The mobile drawer carries the same profile and notification sections.
- **Watch page** (`watch.html`): a custom video player (no native browser controls) with a big centre play button, click-to-seek progress bar with buffered indicator, 10-second skip buttons, volume slider and mute, fullscreen, auto-hiding controls, and keyboard shortcuts (Space/K play-pause, arrows seek, F fullscreen, M mute). It plays the 30-second sample clip, with the title, year, genre pills and synopsis loaded from the `?title=` parameter, a 1–5 star rating saved per title, a My List toggle, plus a "More like this" grid. When the clip ends, an end card offers replay or the next title — with a 5-second autoplay countdown if "Autoplay next title" is enabled in Settings.
- **History page** (`history.html`): previously watched titles with watched-on dates, a stats strip (titles watched, in progress, titles rated), and a gold progress bar on unfinished titles. Each row links back to its watch page, and "Clear history" empties the list (remembered in `localStorage`). Titles actually watched in this browser appear at the top, marked "In progress" or "Completed".
- **Account page** (`account.html`): a profile card that follows the active profile (Bhavesh / Kids / Guest) — avatar, name, plan and details change with the switcher in the nav or on the card itself — plus live stats (My List, titles watched, titles rated) and working sign-out.
- **Settings page** (`setting.html`): real, persisted preferences — autoplay next title, reduce motion (pauses the home carousel), clear watch history, reset all demo data (two taps to confirm; settings stay untouched), and sign out. Preferences live in `localStorage` under `enternet.settings` and are honoured by the home and watch pages.

## How the data works

There is no backend. One shared module, `catalog.js`, holds the six-title catalogue and every `localStorage` helper: My List (`enternet.mylist`), playback progress (`enternet.progress`), star ratings (`enternet.ratings`), watched history (`enternet.history`), the active profile (`enternet.profile`) and settings (`enternet.settings`). Each page loads `catalog.js` and reads only what it needs, so the home, watch and history pages can never disagree about a title. `nav.js` is the other shared module: toasts, the animated nav search, the notifications dropdown and the profile switcher, used by every page.

## Design

One coherent cinema identity throughout: warm near-black backgrounds, warm-white text, and a single marquee-gold accent (`#e8b64c`). No gradients-as-decoration, no clashing per-page colour schemes — the same navigation, type scale and card language on every page.

## Tech stack

- HTML5, CSS3, vanilla JavaScript — no build step, no frameworks, no icon font dependency (navigation and search icons are inline SVG / text glyphs)

## Project structure

```
EnterNet/
├── index.html      # Sign-in page (entry point)
├── home.html       # Home / browse page
├── watch.html      # Video player page
├── history.html    # Watch history page
├── account.html    # User profile page
├── setting.html    # Settings page (preferences, data, sign out)
├── catalog.js      # Shared catalogue + localStorage helpers (My List, progress, ratings, history)
├── nav.js          # Shared navigation: toasts, nav search, notifications, profile switcher
├── s.js            # Sign-in logic (demo credentials, loader, toasts, inline errors)
├── home.js         # Mobile nav, hero carousel, live search, genre chips, Continue Watching, My List, row scroll buttons
├── watch.js        # Mobile nav, custom player controls, resume playback, My List toggle, star rating, end card + autoplay-next
├── history.js      # Mobile nav, clear-history, watched titles from this browser
├── account.js      # Animated grid background, mobile drawer, profile-aware card, sign-out
├── setting.js      # Settings toggles + persistence, clear history, reset demo data
├── nav.css         # Shared nav extras: animated search, dropdowns, profile, toasts
├── st.css          # Sign-in page styles
├── s.css           # Home page styles
├── watch.css       # Watch page styles
├── history.css     # History page styles
├── account.css     # Account page styles
├── setting.css     # Settings page styles
├── sample-30s.mp4  # Demo video played on the watch page
├── bhavesh.jpg     # Demo profile photo
└── *.jpg           # Movie poster art (b, l, p, t, y, movies1)
```

## Run it locally

There is no build step and no server required — just open `index.html` in a browser. For the smoothest experience (video + relative links), serve the folder with any static server, e.g.:

```bash
npx serve .
# or
python3 -m http.server 8000
```

Then visit `http://localhost:8000/index.html` and sign in with the demo account:

- Username: `bhavesh`
- Password: `demonking`

## Notes

- This is a front-end-only demo project: there is no backend, database, or real authentication. The sign-in accepts only the demo credentials above, and everything else is static placeholder content.
- Poster artwork belongs to the respective film studios and is used here as demo placeholder art. The catalogue plays a single 30-second sample clip for every title.

