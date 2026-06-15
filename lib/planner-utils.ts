import { daysBetween } from "@/lib/date-utils";
import type { PlannerTask, Priority, StudySession, TaskKind, TaskType } from "@/lib/types";

export const subjectPresets = ["국어", "영어", "수학", "과학", "사회", "역사", "기타"];

export const taskTypeOptions: TaskType[] = ["일반", "수행평가", "시험", "공부계획", "준비물"];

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

export const taskTypeDescriptions: Record<TaskType, string> = {
  일반: "기본 할 일",
  수행평가: "발표, 보고서, 프로젝트",
  시험: "단원평가, 중간/기말, 쪽지시험",
  공부계획: "복습, 문제풀이, 암기",
  준비물: "수업/체육/발표 준비"
};

export function taskKindForTaskType(taskType: TaskType): TaskKind {
  if (taskType === "시험") {
    return "exam";
  }

  if (taskType === "수행평가") {
    return "assignment";
  }

  return "task";
}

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

export function taskTypeWeight(taskType: TaskType): number {
  if (taskType === "시험") {
    return 0;
  }

  if (taskType === "수행평가") {
    return 1;
  }

  if (taskType === "공부계획") {
    return 2;
  }

  if (taskType === "준비물") {
    return 3;
  }

  return 4;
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

  const prioritySort = priorityWeight(a.priority) - priorityWeight(b.priority);

  if (prioritySort !== 0) {
    return prioritySort;
  }

  return taskTypeWeight(a.taskType) - taskTypeWeight(b.taskType);
}

export function getTodayFocus(tasks: PlannerTask[]): { title: string; description: string; task?: PlannerTask } {
  const openTasks = tasks.filter((task) => !task.completed);
  const urgentTasks = openTasks
    .filter((task) => daysBetween(task.dueDate) <= 5)
    .sort(
      (a, b) =>
        taskTypeWeight(a.taskType) - taskTypeWeight(b.taskType) ||
        daysBetween(a.dueDate) - daysBetween(b.dueDate) ||
        priorityWeight(a.priority) - priorityWeight(b.priority)
    );
  const focusTask =
    urgentTasks.find((task) => task.priority === "high" && ["시험", "수행평가"].includes(task.taskType)) ??
    urgentTasks.find((task) => ["시험", "수행평가"].includes(task.taskType)) ??
    urgentTasks.find((task) => task.priority === "high") ??
    urgentTasks[0];

  if (!focusTask) {
    return {
      title: "오늘은 복습 루틴을 가볍게 정리하세요",
      description: "3일 안에 급한 마감이 없습니다. 약한 과목 30분 복습이나 오답 정리를 추천해요."
    };
  }

  const days = daysBetween(focusTask.dueDate);

  if (days < 0) {
    return {
      title: `${focusTask.subject} ${focusTask.taskType}부터 정리`,
      description: `"${focusTask.title}"이(가) 지났습니다. 완료 여부를 확인하고 다음 행동을 정하세요.`,
      task: focusTask
    };
  }

  if (days === 0) {
    return {
      title: `오늘은 ${focusTask.subject} ${focusTask.taskType} 우선`,
      description: `"${focusTask.title}"을(를) 가장 먼저 처리하면 오늘 계획이 안정됩니다.`,
      task: focusTask
    };
  }

  return {
    title: `${focusTask.subject} ${focusTask.taskType} D-${days}`,
    description: `"${focusTask.title}"이(가) 가까워졌습니다. 오늘 25분 집중 블록으로 시작해보세요.`,
    task: focusTask
  };
}
