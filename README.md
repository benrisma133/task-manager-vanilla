# Task Manager (Vanilla)

Client-side task manager built with **Vanilla HTML, CSS, and JavaScript**. It focuses on task time tracking, status workflow management, theme switching, and offline-first browser storage using **IndexedDB** and **Web Storage** (`localStorage` & `sessionStorage`) — with zero frameworks or build tools.

> **Status:** In Progress (initial project setup)

## Planned Features (v1)

- **Task Management:** Create, edit, and delete tasks with title, description, and target duration.
- **Status Workflow & Filtering:** Filter tasks with live counters using status pills:
  - `Todo`
  - `In Progress`
  - `Paused`
  - `Stopped`
  - `Completed`
- **Built-in Task Timers:** Countdown tracking with `Start`, `Pause`, `Resume`, `Stop`, and `Complete` controls using timestamp-based calculations (`startedAt`) paired with `setTimeout` / `setInterval` for background-tab accuracy.
- **Session-Aware Pause Rule:** Closing the browser/tab while a task is `Paused` automatically transitions it to `Stopped` on the next visit (detected via `sessionStorage`), while preserving `Paused` state across page refreshes.
- **Dark & Light Themes:** Dark mode by default with a Light mode toggle persisted in `localStorage`.
- **Navigation Views:** Collapsible sidebar (`aside`) with:
  - **Tasks** — main list, status pills, and `+ New Task` action
  - **Overview** — daily completed count, total tracked time, and remaining tasks
  - **Focus Timer** — distraction-free view for the active task
  - **Settings** — data reset (and planned JSON export/import)

## Tech Stack & Browser APIs

- **Markup & Styling:** HTML5, CSS3 (CSS Custom Properties, Grid, Flexbox)
- **Logic:** Vanilla JavaScript (ES6+)
- **Persistence:** `IndexedDB` (tasks store indexed by `status`)
- **Preferences & Session State:** `localStorage` (theme preference) & `sessionStorage` (active session flag)

## Planned Project Structure

```text
task-manager-vanilla/
├── index.html
├── css/
│   ├── variables.css    # Theme colors (Dark/Light) and spacing tokens
│   ├── layout.css       # Header, sidebar (aside), and main grid layout
│   └── components.css   # Status pills, task cards, buttons, and modal
└── js/
    ├── db.js            # IndexedDB wrapper (CRUD operations)
    ├── storage.js       # localStorage and sessionStorage helpers
    ├── timer.js         # Timestamp-based timer and timeout handling
    └── app.js           # DOM rendering and event wiring
```

## Getting Started

No build step or package installation is required.

```bash
git clone [https://github.com/benrisma133/task-manager-vanilla.git](https://github.com/benrisma133/task-manager-vanilla.git)
cd task-manager-vanilla
```

Open `index.html` directly in a browser, or run it with VS Code **Live Server** (recommended while working with `IndexedDB` and ES modules).

## Roadmap

1. **v1 (This Repository):** Core task manager with Vanilla HTML/CSS/JS, timers, `IndexedDB`, and Web Storage.
2. **Enhancements:** Search, tags, sorting, and JSON export/import.
3. **Full-Stack Iteration:** Connect to a local `ASP.NET Core` + `EF Core` + `SQL Server` backend via `fetch`.
4. **TypeScript Migration:** Rebuilt as `task-manager-ts`.
5. **Tailwind CSS Iteration:** Rebuilt as `task-manager-tailwind`.

## Author

Ismail — [@benrisma133](https://github.com/benrisma133)
