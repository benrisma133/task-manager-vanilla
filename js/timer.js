const activeTimers = new Map();

export function formatTime(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;

  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");

  if (hours > 0) {
    const hh = String(hours).padStart(2, "0");
    return `${hh}:${mm}:${ss}`;
  }

  return `${mm}:${ss}`;
}

export function getRemainingSeconds(task) {
  if (task.status !== "in_progress" || !task.startedAt) {
    return Math.max(0, Math.floor(task.remainingSeconds));
  }

  const elapsedSeconds = Math.floor((Date.now() - task.startedAt) / 1000);
  return Math.max(0, Math.floor(task.remainingSeconds - elapsedSeconds));
}

export function startTaskTimer(task, onTick, onFinish) {
  const id = Number(task.id);
  stopTaskTimer(id);

  const snapshot = {
    remainingSeconds: task.remainingSeconds,
    startedAt: task.startedAt ?? Date.now(),
    status: "in_progress",
  };

  const elapsedMs = Date.now() - snapshot.startedAt;
  const remainingMs = Math.max(0, snapshot.remainingSeconds * 1000 - elapsedMs);

  if (remainingMs <= 0) {
    onFinish(id);
    return;
  }

  // كيتنفّذ مرة وحدة ملي يسالي الوقت بالضبط
  const timeoutId = setTimeout(() => {
    stopTaskTimer(id);
    onFinish(id);
  }, remainingMs);

  // كيحدّث العرض كل ثانية بالفرق الحقيقي ديال timestamps
  const intervalId = setInterval(() => {
    onTick(id, getRemainingSeconds(snapshot));
  }, 1000);

  activeTimers.set(id, { timeoutId, intervalId });
}

export function stopTaskTimer(taskId) {
  const id = Number(taskId);
  const timer = activeTimers.get(id);
  if (!timer) return;

  clearTimeout(timer.timeoutId);
  clearInterval(timer.intervalId);
  activeTimers.delete(id);
}

export function stopAllTimers() {
  for (const id of activeTimers.keys()) {
    stopTaskTimer(id);
  }
}
