import {
  openDB,
  addTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
  clearAllTasks,
  stopAllPausedTasks,
} from "./db.js";
import {
  getSavedTheme,
  saveTheme,
  hasActiveSession,
  markSessionActive,
} from "./storage.js";
import {
  formatTime,
  getRemainingSeconds,
  startTaskTimer,
  stopTaskTimer,
  stopAllTimers,
} from "./timer.js";

const VIEW_TITLES = {
  tasks: "Tasks",
  overview: "Overview",
  focus: "Focus Timer",
  settings: "Settings",
  guide: "Guide",
};


const STATUS_LABELS = {
  todo: "Todo",
  in_progress: "In Progress",
  paused: "Paused",
  stopped: "Stopped",
  completed: "Completed",
};

const state = {
  tasks: [],
  currentView: "tasks",
  currentFilter: "all",
  searchQuery: "",
};


// DOM Elements
const sidebar = document.getElementById("sidebar");
const menuToggle = document.getElementById("menu-toggle");
const pageTitle = document.getElementById("page-title");
const themeToggle = document.getElementById("theme-toggle");

const navItems = document.querySelectorAll(".nav-item[data-view]");
const viewPanels = document.querySelectorAll("[data-view-panel]");
const filterPills = document.querySelectorAll(".pill[data-status]");

const newTaskBtn = document.getElementById("new-task-btn");
const taskList = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");

const statCompleted = document.getElementById("stat-completed");
const statTime = document.getElementById("stat-time");
const statTodo = document.getElementById("stat-todo");

const focusPanel = document.getElementById("focus-panel");
const clearDataBtn = document.getElementById("clear-data-btn");

const taskModal = document.getElementById("task-modal");
const taskForm = document.getElementById("task-form");
const modalTitle = document.getElementById("modal-title");
const taskIdInput = document.getElementById("task-id");
const taskTitleInput = document.getElementById("task-title");
const taskDescInput = document.getElementById("task-description");
const taskMinutesInput = document.getElementById("task-minutes");
const taskSecondsInput = document.getElementById("task-seconds");
const cancelTaskBtn = document.getElementById("cancel-task-btn");
const taskSearch = document.getElementById("task-search");


// Helpers
function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function isSameDay(timestamp, date = new Date()) {
  if (!timestamp) return false;
  const d = new Date(timestamp);
  return (
    d.getFullYear() === date.getFullYear() &&
    d.getMonth() === date.getMonth() &&
    d.getDate() === date.getDate()
  );
}

// Theme
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeToggle.textContent = theme === "dark" ? "Light Mode" : "Dark Mode";
}

function toggleTheme() {
  const current = document.documentElement.dataset.theme;
  const next = current === "dark" ? "light" : "dark";
  applyTheme(next);
  saveTheme(next);
}

// Navigation & Sidebar
function switchView(view) {
  state.currentView = view;
  pageTitle.textContent = VIEW_TITLES[view] ?? "Tasks";

  navItems.forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.view === view);
  });

  viewPanels.forEach((panel) => {
    panel.hidden = panel.dataset.viewPanel !== view;
  });

  sidebar.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");

  if (view === "overview") renderOverview();
  if (view === "focus") renderFocusPanel();
}

// Modal
function openModal(task = null) {
  if (task) {
    modalTitle.textContent = "Edit Task";
    taskIdInput.value = String(task.id);
    taskTitleInput.value = task.title;
    taskDescInput.value = task.description;
    taskMinutesInput.value = String(Math.floor(task.durationSeconds / 60));
    taskSecondsInput.value = String(task.durationSeconds % 60);
  } else {
    modalTitle.textContent = "New Task";
    taskForm.reset();
    taskIdInput.value = "";
    taskMinutesInput.value = "25";
    taskSecondsInput.value = "0";
  }

  taskModal.showModal();
  taskTitleInput.focus();
}

function closeModal() {
  taskModal.close();
}

// Action Buttons Builder
function buildActionButtons(task) {
  const buttons = [];

  if (task.status === "todo" || task.status === "stopped") {
    buttons.push({ action: "start", label: "Start", style: "btn--primary" });
  }
  if (task.status === "in_progress") {
    buttons.push({ action: "pause", label: "Pause", style: "btn--ghost" });
  }
  if (task.status === "paused") {
    buttons.push({ action: "resume", label: "Resume", style: "btn--primary" });
  }
  if (task.status === "in_progress" || task.status === "paused") {
    buttons.push({ action: "stop", label: "Stop", style: "btn--ghost" });
  }
  if (
    task.status === "in_progress" ||
    task.status === "paused" ||
    task.status === "stopped"
  ) {
    buttons.push({ action: "complete", label: "Complete", style: "btn--ghost" });
  }
  if (task.status !== "completed") {
    buttons.push({ action: "edit", label: "Edit", style: "btn--ghost" });
  }

  buttons.push({ action: "delete", label: "Delete", style: "btn--danger" });

  return buttons
    .map(
      (btn) =>
        `<button type="button" class="btn btn--sm ${btn.style}" data-action="${btn.action}" data-task-id="${task.id}">${btn.label}</button>`
    )
    .join("");
}

// Rendering
function renderCounts() {
  const counts = {
    all: state.tasks.length,
    todo: 0,
    in_progress: 0,
    paused: 0,
    stopped: 0,
    completed: 0,
  };

  for (const task of state.tasks) {
    if (task.status in counts) counts[task.status]++;
  }

  for (const [status, count] of Object.entries(counts)) {
    const el = document.querySelector(`[data-count="${status}"]`);
    if (el) el.textContent = String(count);
  }
}

function renderTasks() {
    const filtered = [...state.tasks]
    .sort((a, b) => b.createdAt - a.createdAt)
    .filter((task) => {
      const matchesStatus =
        state.currentFilter === "all" || task.status === state.currentFilter;

      const matchesSearch =
        state.searchQuery === "" ||
        task.title.toLowerCase().includes(state.searchQuery);

      return matchesStatus && matchesSearch;
    });


  emptyState.hidden = filtered.length > 0;

  taskList.innerHTML = filtered
    .map((task) => {
      const remaining = formatTime(getRemainingSeconds(task));
      const descriptionHtml = task.description
        ? `<p class="task-card__description">${escapeHtml(task.description)}</p>`
        : "";

      return `
        <article class="task-card" data-task-id="${task.id}">
          <div class="task-card__header">
            <h3 class="task-card__title">${escapeHtml(task.title)}</h3>
            <span class="badge badge--${task.status}">${STATUS_LABELS[task.status]}</span>
          </div>
          ${descriptionHtml}
          <div class="task-card__footer">
            <span class="task-card__timer" data-timer-id="${task.id}">${remaining}</span>
            <div class="task-card__actions">
              ${buildActionButtons(task)}
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderOverview() {
  let completedToday = 0;
  let todoCount = 0;
  let totalTrackedSeconds = 0;

  for (const task of state.tasks) {
    if (task.status === "completed" && isSameDay(task.completedAt)) {
      completedToday++;
    }
    if (task.status === "todo") {
      todoCount++;
    }
    const spent = Math.max(0, task.durationSeconds - getRemainingSeconds(task));
    totalTrackedSeconds += spent;
  }

  statCompleted.textContent = String(completedToday);
  statTime.textContent = formatTime(totalTrackedSeconds);
  statTodo.textContent = String(todoCount);
}

function renderFocusPanel() {
  const activeTask =
    state.tasks.find((t) => t.status === "in_progress") ??
    state.tasks.find((t) => t.status === "paused");

  if (!activeTask) {
    focusPanel.innerHTML = `
      <p class="empty-state">
        No active task. Start a task from the Tasks view to focus on it.
      </p>
    `;
    return;
  }

  const remaining = formatTime(getRemainingSeconds(activeTask));
  const descriptionHtml = activeTask.description
    ? `<p class="focus-panel__description">${escapeHtml(activeTask.description)}</p>`
    : "";

  const toggleBtn =
    activeTask.status === "in_progress"
      ? `<button type="button" class="btn btn--ghost" data-action="pause" data-task-id="${activeTask.id}">Pause</button>`
      : `<button type="button" class="btn btn--primary" data-action="resume" data-task-id="${activeTask.id}">Resume</button>`;

  focusPanel.innerHTML = `
    <span class="badge badge--${activeTask.status}">${STATUS_LABELS[activeTask.status]}</span>
    <h2 class="focus-panel__title">${escapeHtml(activeTask.title)}</h2>
    ${descriptionHtml}
    <div class="focus-panel__timer" data-timer-id="${activeTask.id}">${remaining}</div>
    <div class="focus-panel__actions">
      ${toggleBtn}
      <button type="button" class="btn btn--ghost" data-action="stop" data-task-id="${activeTask.id}">Stop</button>
      <button type="button" class="btn btn--primary" data-action="complete" data-task-id="${activeTask.id}">Complete</button>
    </div>
  `;
}

async function refreshUI() {
  state.tasks = await getAllTasks();
  renderCounts();
  renderTasks();
  renderOverview();
  renderFocusPanel();
}

// Timer Callbacks
function handleTick(taskId, remainingSeconds) {
  const formatted = formatTime(remainingSeconds);
  document
    .querySelectorAll(`[data-timer-id="${taskId}"]`)
    .forEach((el) => (el.textContent = formatted));

  if (state.currentView === "overview") {
    renderOverview();
  }
}

async function handleFinish(taskId) {
  const task = await getTaskById(taskId);
  if (!task || task.status !== "in_progress") return;

  task.status = "completed";
  task.remainingSeconds = 0;
  task.startedAt = null;
  task.completedAt = Date.now();
  task.updatedAt = Date.now();

  await updateTask(task);
  await refreshUI();
}

// CRUD & Status Actions
async function handleFormSubmit(event) {
  event.preventDefault();

  const title = taskTitleInput.value.trim();
  const description = taskDescInput.value.trim();
  const minutes = Math.max(0, Number(taskMinutesInput.value) || 0);
  const seconds = Math.max(0, Number(taskSecondsInput.value) || 0);
  const totalSeconds = minutes * 60 + seconds;

  if (!title || totalSeconds <= 0) {
    alert("Please enter a title and a duration greater than 0 seconds.");
    return;
  }

  const now = Date.now();
  const existingId = taskIdInput.value;

  if (existingId) {
    const existing = await getTaskById(existingId);
    if (!existing) return;

    const durationChanged = totalSeconds !== existing.durationSeconds;
    existing.title = title;
    existing.description = description;
    existing.durationSeconds = totalSeconds;
    existing.updatedAt = now;

    if (durationChanged) {
      existing.remainingSeconds = totalSeconds;
      if (existing.status === "in_progress") {
        existing.startedAt = now;
        startTaskTimer(existing, handleTick, handleFinish);
      }
    }

    await updateTask(existing);
  } else {
    await addTask({
      title,
      description,
      durationSeconds: totalSeconds,
      remainingSeconds: totalSeconds,
      status: "todo",
      startedAt: null,
      completedAt: null,
      createdAt: now,
      updatedAt: now,
    });
  }

  closeModal();
  await refreshUI();
}

async function handleTaskAction(action, taskId) {
  const task = await getTaskById(taskId);
  if (!task) return;

  if (action === "edit") {
    openModal(task);
    return;
  }

  if (action === "delete") {
    stopTaskTimer(task.id);
    await deleteTask(task.id);
    await refreshUI();
    return;
  }

  const now = Date.now();

  if (action === "start" || action === "resume") {
    if (task.remainingSeconds <= 0) {
      task.remainingSeconds = task.durationSeconds;
    }
    task.status = "in_progress";
    task.startedAt = now;
    task.completedAt = null;
    task.updatedAt = now;

    await updateTask(task);
    await refreshUI();
    startTaskTimer(task, handleTick, handleFinish);
    return;
  }

  if (action === "pause") {
    task.remainingSeconds = getRemainingSeconds(task);
    task.status = "paused";
    task.startedAt = null;
    task.updatedAt = now;

    stopTaskTimer(task.id);
    await updateTask(task);
    await refreshUI();
    return;
  }

  if (action === "stop") {
    task.remainingSeconds = getRemainingSeconds(task);
    task.status = "stopped";
    task.startedAt = null;
    task.updatedAt = now;

    stopTaskTimer(task.id);
    await updateTask(task);
    await refreshUI();
    return;
  }

  if (action === "complete") {
    task.remainingSeconds = 0;
    task.status = "completed";
    task.startedAt = null;
    task.completedAt = now;
    task.updatedAt = now;

    stopTaskTimer(task.id);
    await updateTask(task);
    await refreshUI();
  }
}

function handleActionClick(event) {
  const btn = event.target.closest("button[data-action]");
  if (!btn) return;
  handleTaskAction(btn.dataset.action, btn.dataset.taskId);
}

// Events
function bindEvents() {
  themeToggle.addEventListener("click", toggleTheme);

  menuToggle.addEventListener("click", () => {
    const isOpen = sidebar.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navItems.forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      state.currentFilter = pill.dataset.status;
      filterPills.forEach((p) =>
        p.classList.toggle("is-active", p === pill)
      );
      renderTasks();
    });
  });

  newTaskBtn.addEventListener("click", () => openModal());
  cancelTaskBtn.addEventListener("click", closeModal);
  taskForm.addEventListener("submit", handleFormSubmit);

  taskModal.addEventListener("click", (event) => {
    if (event.target === taskModal) closeModal();
  });

  taskList.addEventListener("click", handleActionClick);
  focusPanel.addEventListener("click", handleActionClick);

  clearDataBtn.addEventListener("click", async () => {
    if (!confirm("Delete all tasks permanently?")) return;
    stopAllTimers();
    await clearAllTasks();
    await refreshUI();
  });

    taskSearch.addEventListener("input", () => {
    state.searchQuery = taskSearch.value.trim().toLowerCase();
    renderTasks();
  });

}

// App Entry Point
async function init() {
  applyTheme(getSavedTheme());
  bindEvents();

  await openDB();

  // إلا تسد الموقع وتعاود تحل، أي task كانت paused كتولي stopped
  if (!hasActiveSession()) {
    await stopAllPausedTasks();
    markSessionActive();
  }

  await refreshUI();

  // استئناف الـ timers ديال المهام اللي بقات in_progress بعد Refresh
  for (const task of state.tasks) {
    if (task.status === "in_progress") {
      startTaskTimer(task, handleTick, handleFinish);
    }
  }
}

init().catch((err) => {
  console.error("Failed to initialize app:", err);
});
