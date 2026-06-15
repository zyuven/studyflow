import { daysBetween } from "@/lib/date-utils";
import type { PlannerTask, Priority, StudySession, TaskKind } from "@/lib/types";

export const subjectPresets = ["국어", "영어", "수학", "과학", "사회", "역사", "기타"];

export const priorityLabels: Record<Priority, string> = {
  low: "낮음",
  medium: "보통",
  high: "높음"
};

export const kindLabels: Record<TaskKind, string> = {
  task: "학습",
  assignment: "과제",
  exam: "시험"
};

export function formatMinutes(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}분`;
  }

  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;

  return remainder === 0 ? `${hours}시간` : `${hours}시간 ${remainder}분`;
}

export function collectKnownSubjects(tasks: PlannerTask[], sessions: StudySession[]): string[] {
  const existingSubjects = new Set([
    ...tasks.map((task) => task.subject.trim()).filter(Boolean),
    ...sessions.map((session) => session.subject.trim()).filter(Boolean)
  ]);

  const customSubjects = Array.from(existingSubjects)
    .filter((subject) => !subjectPresets.includes(subject))
    .sort((a, b) => a.localeCompare(b, "ko-KR"));

  return [...subjectPresets, ...customSubjects];
}

export function priorityWeight(priority: Priority): number {
  if (priority === "high") {
    return 0;
  }

  if (priority === "medium") {
    return 1;
  }

  return 2;
}

export function sortTasksByAttention(a: PlannerTask, b: PlannerTask): number {
  const completionSort = Number(a.completed) - Number(b.completed);

  if (completionSort !== 0) {
    return completionSort;
  }

  const dueSort = a.dueDate.localeCompare(b.dueDate);

  if (dueSort !== 0) {
    return dueSort;
  }

  return priorityWeight(a.priority) - priorityWeight(b.priority);
}

export function getTodayFocus(tasks: PlannerTask[]): { title: string; description: string; task?: PlannerTask } {
  const openTasks = tasks.filter((task) => !task.completed);
  const urgentTasks = openTasks
    .filter((task) => daysBetween(task.dueDate) <= 3)
    .sort((a, b) => daysBetween(a.dueDate) - daysBetween(b.dueDate) || priorityWeight(a.priority) - priorityWeight(b.priority));
  const focusTask = urgentTasks.find((task) => task.priority === "high") ?? urgentTasks[0];

  if (!focusTask) {
    return {
      title: "오늘은 복습 루틴을 가볍게 정리하세요",
      description: "3일 안에 급한 마감이 없습니다. 약한 과목 30분 복습이나 오답 정리를 추천해요."
    };
  }

  const days = daysBetween(focusTask.dueDate);

  if (days < 0) {
    return {
      title: `${focusTask.subject} 마감 지난 항목부터 정리`,
      description: `"${focusTask.title}"이(가) 지났습니다. 완료 여부를 확인하고 다음 행동을 정하세요.`,
      task: focusTask
    };
  }

  if (days === 0) {
    return {
      title: `오늘은 ${focusTask.subject} 마감 우선`,
      description: `"${focusTask.title}"을(를) 가장 먼저 처리하면 오늘 계획이 안정됩니다.`,
      task: focusTask
    };
  }

  return {
    title: `${focusTask.subject} D-${days} 준비`,
    description: `"${focusTask.title}"이(가) 가까워졌습니다. 오늘 25분 집중 블록으로 시작해보세요.`,
    task: focusTask
  };
}
