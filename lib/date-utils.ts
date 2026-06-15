import type { PlannerTask, StudySession } from "@/lib/types";

const dayMs = 24 * 60 * 60 * 1000;

export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function fromISODate(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function startOfWeek(date: Date): Date {
  const start = startOfDay(date);
  const day = start.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  start.setDate(start.getDate() + mondayOffset);
  return start;
}

export function endOfWeek(date: Date): Date {
  return addDays(startOfWeek(date), 6);
}

export function isSameISODate(value: string, date: Date): boolean {
  return value === toISODate(date);
}

export function isDateInRange(value: string, start: Date, end: Date): boolean {
  const day = fromISODate(value).getTime();
  return day >= startOfDay(start).getTime() && day <= startOfDay(end).getTime();
}

export function daysBetween(from: string, to = toISODate(new Date())): number {
  return Math.round((fromISODate(from).getTime() - fromISODate(to).getTime()) / dayMs);
}

export function formatReadableDate(value: string): string {
  return fromISODate(value).toLocaleDateString("ko-KR", {
    month: "short",
    day: "numeric"
  });
}

export function formatLongDate(value: string): string {
  return fromISODate(value).toLocaleDateString("ko-KR", {
    weekday: "long",
    month: "long",
    day: "numeric"
  });
}

export function getDueLabel(value: string): string {
  const diff = daysBetween(value);

  if (diff === 0) {
    return "오늘";
  }

  if (diff === 1) {
    return "내일";
  }

  if (diff === -1) {
    return "어제";
  }

  if (diff < 0) {
    return `${Math.abs(diff)}일 지남`;
  }

  return `${diff}일 남음`;
}

export function getDdayLabel(value: string): string {
  const diff = daysBetween(value);

  if (diff === 0) {
    return "D-Day";
  }

  if (diff < 0) {
    return "마감 지남";
  }

  return `D-${diff}`;
}

export function currentWeekTasks(tasks: PlannerTask[]): PlannerTask[] {
  const now = new Date();
  return tasks.filter((task) => isDateInRange(task.dueDate, startOfWeek(now), endOfWeek(now)));
}

export function currentWeekSessions(sessions: StudySession[]): StudySession[] {
  const now = new Date();
  return sessions.filter((session) => isDateInRange(session.date, startOfWeek(now), endOfWeek(now)));
}

export function completionRate(tasks: PlannerTask[]): number {
  if (tasks.length === 0) {
    return 0;
  }

  return Math.round((tasks.filter((task) => task.completed).length / tasks.length) * 100);
}

export function monthMatrix(monthDate: Date): Date[] {
  const firstOfMonth = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
  const startOffset = firstOfMonth.getDay();
  const gridStart = addDays(firstOfMonth, -startOffset);

  return Array.from({ length: 42 }, (_, index) => addDays(gridStart, index));
}
