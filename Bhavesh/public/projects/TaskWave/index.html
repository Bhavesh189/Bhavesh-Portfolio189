<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="TaskWave — a social task board. Post a task, follow its journey, and watch its status change in public.">
  <title>TaskWave — Follow the work</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header class="masthead">
    <div class="masthead-inner">
      <div class="masthead-top">
        <p class="masthead-date" id="todayDate"></p>
        <p class="masthead-edition">The Daily Ledger &middot; Vol. 1</p>
      </div>
      <h1 class="masthead-title">TaskWave</h1>
      <p class="masthead-tagline">Post a task. Follow its journey. Watch it move &mdash; from first idea to done.</p>
      <nav class="masthead-nav" aria-label="Views">
        <button class="nav-btn is-active" data-view="all" type="button">All Tasks</button>
        <button class="nav-btn" data-view="following" type="button">Following <span class="nav-count" id="followingCount">0</span></button>
        <button class="nav-btn" data-view="mine" type="button">My Tasks</button>
      </nav>
    </div>
  </header>

  <main class="page">
    <!-- Identity strip -->
    <section class="identity card" aria-label="Your identity">
      <div class="identity-avatar" id="identityAvatar" aria-hidden="true">?</div>
      <div class="identity-body">
        <p class="identity-label">Posting as</p>
        <p class="identity-name" id="identityName">Guest</p>
      </div>
      <button class="btn btn-ghost" id="editIdentityBtn" type="button">Change name</button>
    </section>

    <!-- Composer -->
    <section class="composer card" aria-label="Post a new task">
      <h2 class="section-title">Post a task</h2>
      <p class="section-hint">Say what you are taking on. People can follow the task and see every step of its journey.</p>
      <form id="taskForm">
        <label class="field">
          <span class="field-label">Task title</span>
          <input type="text" id="taskTitle" maxlength="120" placeholder="e.g. Redesign the onboarding flow" required>
        </label>
        <label class="field">
          <span class="field-label">What is it about?</span>
          <textarea id="taskDetails" rows="3" maxlength="500" placeholder="A sentence or two — the goal, the scope, what done looks like."></textarea>
        </label>
        <div class="field-row">
          <label class="field">
            <span class="field-label">Category</span>
            <select id="taskCategory">
              <option>Work</option>
              <option>Study</option>
              <option>Health</option>
              <option>Home</option>
              <option>Personal</option>
              <option>Side Project</option>
            </select>
          </label>
          <label class="field">
            <span class="field-label">Due date</span>
            <input type="date" id="taskDue">
          </label>
          <label class="field">
            <span class="field-label">Starting status</span>
            <select id="taskStatus">
              <option value="planned">Planned</option>
              <option value="started">Started</option>
              <option value="in-progress">In progress</option>
            </select>
          </label>
        </div>
        <button class="btn btn-primary" type="submit">Publish task</button>
      </form>
    </section>

    <!-- Status board -->
    <section class="board" aria-label="Status overview">
      <h2 class="section-title">Where things stand</h2>
      <div class="board-grid" id="statusBoard"></div>
    </section>

    <!-- Feed toolbar -->
    <section class="toolbar" aria-label="Feed controls">
      <div class="status-filters" id="statusFilters" role="group" aria-label="Filter by status">
        <button class="chip is-active" data-status="all" type="button">All statuses</button>
        <button class="chip" data-status="planned" type="button">Planned</button>
        <button class="chip" data-status="started" type="button">Started</button>
        <button class="chip" data-status="in-progress" type="button">In progress</button>
        <button class="chip" data-status="stuck" type="button">Stuck</button>
        <button class="chip" data-status="done" type="button">Done</button>
      </div>
      <label class="search">
        <span class="visually-hidden">Search tasks</span>
        <input type="search" id="searchInput" placeholder="Search tasks or people&hellip;" aria-label="Search tasks">
      </label>
    </section>

    <!-- Feed -->
    <section class="feed" aria-label="Task feed">
      <h2 class="section-title">The feed</h2>
      <p class="feed-empty" id="feedEmpty" hidden>No tasks match this view yet. Post the first one above.</p>
      <div id="feed"></div>
    </section>

    <footer class="footer">
      <p>TaskWave is a front-end demo. Everything is stored in your browser (localStorage) — no account, no server.</p>
      <button class="btn btn-ghost btn-small" id="resetDemoBtn" type="button">Restore sample tasks</button>
    </footer>
  </main>

  <!-- Identity dialog -->
  <dialog class="dialog" id="identityDialog">
    <form method="dialog" id="identityForm">
      <h2 class="section-title">Your display name</h2>
      <p class="section-hint">This is the name shown on every task you post.</p>
      <label class="field">
        <span class="field-label">Display name</span>
        <input type="text" id="identityInput" maxlength="40" placeholder="e.g. Bhavesh Sharma" required>
      </label>
      <div class="dialog-actions">
        <button class="btn btn-ghost" value="cancel" formnovalidate type="submit">Cancel</button>
        <button class="btn btn-primary" id="identitySaveBtn" value="save" type="submit">Save name</button>
      </div>
    </form>
  </dialog>

  <script src="script.js"></script>
</body>
</html>
