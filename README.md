# Task Manager (Vanilla JS) — v1.0

A responsive, offline-first task manager built with pure **HTML, CSS, and Vanilla JavaScript (ES Modules)**—no frameworks or build tools. Tasks persist locally via **IndexedDB**, while theme and session state use **Web Storage**.

> **Status:** `v1.0` complete (core CRUD, timers, views, and persistence).

## Features

- **Task CRUD:** Create, edit, delete tasks, and clear all data from Settings.
- **Status Workflow:** Manage tasks across five states: `Todo`, `In Progress`, `Paused`, `Stopped`, and `Completed`.
- **Timestamp-Based Countdown Timer:** Uses `setTimeout` for exact completion and `setInterval` with `Date.now()` deltas for drift-free UI updates, even in background tabs. Running timers automatically resume after a page refresh.
- **Session Persistence Rule:** Tracked via `sessionStorage`. Refreshing keeps `Paused` tasks paused; closing the tab/session and reopening converts any `Paused` tasks to `Stopped`.
- **Views & Filtering:**
  - **Tasks:** Filterable list using status pills with live counters.
  - **Overview:** Completed today, total tracked time, and pending `Todo` count.
  - **Focus Timer:** Dedicated view for the active (`In Progress` or `Paused`) task.
  - **Settings:** One-click data reset (clears all IndexedDB tasks and stops active timers).
- **Theming & Responsive UI:** Dark mode by default with a Light mode toggle (persisted in `localStorage`) built on CSS custom properties. Responsive Sidebar + Header + Main layout with a native `<dialog>` modal and HTML escaping against XSS.

## Tech Stack

- **HTML5:** Semantic layout and native `<dialog>` modal
- **CSS3:** Custom properties (theming), Grid, and Flexbox
- **JavaScript (ES2022+):** Native ES Modules (`type="module"`), Promise-wrapped async layer
- **IndexedDB:** Local task storage (`task-manager-db`)
- **Web Storage API:** `localStorage` (theme preference) & `sessionStorage` (active session flag)

## Project Structure

```text
task-manager-vanilla/
├── css/
│   ├── components.css   # Pills, badges, task cards, buttons, and modal styles
│   ├── layout.css       # App shell, sidebar, header, and responsive breakpoints
│   └── variables.css    # Dark & light theme CSS custom properties
├── js/
│   ├── app.js           # DOM wiring, event delegation, views, and state sync
│   ├── db.js            # Promise-based IndexedDB CRUD wrapper & pause cleanup
│   ├── storage.js       # localStorage (theme) & sessionStorage (session) helpers
│   └── timer.js         # Drift-free countdown timer module (Map-tracked)
├── index.html           # Semantic shell, views, and task modal markup
└── README.md
```

## IndexedDB Schema

- **Database:** `task-manager-db` (version `1`)
- **Object Store:** `tasks` (`keyPath: "id"`, `autoIncrement: true`)
- **Index:** `status` (`unique: false`)
- **Fields:** `id`, `title`, `description`, `durationSeconds`, `remainingSeconds`, `status`, `startedAt`, `completedAt`, `createdAt`, `updatedAt`

## Getting Started

> Because `index.html` loads `js/app.js` as an ES module (`type="module"`), serve the project over HTTP rather than opening `index.html` directly via `file://`.

```bash
git clone [https://github.com/benrisma133/task-manager-vanilla.git](https://github.com/benrisma133/task-manager-vanilla.git)
cd task-manager-vanilla
```

Then run any static server:

- **VS Code:** Open the folder and click **Go Live** (Live Server extension).
- **Python:** `python -m http.server 8000` then open `http://localhost:8000`.

## Roadmap

- [x] **v1.0:** Semantic UI, Dark/Light themes, IndexedDB repository, Web Storage session rule, countdown timer, multi-view shell
- [ ] **v1.1:** Search, sorting, JSON Export/Import, and timer completion notifications
- [ ] **v2.0:** Refactor frontend to **TypeScript** and **Tailwind CSS**
- [ ] **v3.0:** Full-stack backend integration with **ASP.NET Core**
