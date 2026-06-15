"use client";

import {
  Backpack,
  BookOpen,
  Check,
  Circle,
  Clock3,
  ClipboardList,
  FlaskConical,
  Pencil,
  Trash2
} from "lucide-react";
import { cn } from "@/lib/classnames";
import { daysBetween, formatReadableDate, getDdayLabel, getDueLabel } from "@/lib/date-utils";
import { formatMinutes, priorityLabels } from "@/lib/planner-utils";
import type { PlannerTask, Priority, TaskType } from "@/lib/types";

const priorityStyles: Record<Priority, string> = {
  low: "bg-sky-300/10 text-sky-100 ring-sky-300/20",
  medium: "bg-amber-300/10 text-amber-100 ring-amber-300/20",
  high: "bg-rose-300/[0.12] text-rose-100 ring-rose-300/20"
};

const taskTypeIcons: Record<TaskType, typeof ClipboardList> = {
  일반: ClipboardList,
  수행평가: BookOpen,
  시험: FlaskConical,
  공부계획: Clock3,
  준비물: Backpack
};

const taskTypeStyles: Record<TaskType, string> = {
  일반: "bg-white/[0.06] text-zinc-300 ring-white/10",
  수행평가: "bg-amber-300/[0.14] text-amber-100 ring-amber-300/30",
  시험: "bg-rose-300/[0.16] text-rose-100 ring-rose-300/30",
  공부계획: "bg-teal-300/[0.12] text-teal-100 ring-teal-300/20",
  준비물: "bg-sky-300/[0.12] text-sky-100 ring-sky-300/20"
};

export function TaskCard({
  task,
  onToggle,
  onEdit,
  onDelete,
  compact = false
}: {
  task: PlannerTask;
  onToggle?: (id: string) => void;
  onEdit?: (task: PlannerTask) => void;
  onDelete?: (id: string) => void;
  compact?: boolean;
}) {
  const TaskTypeIcon = taskTypeIcons[task.taskType];
  const daysLeft = daysBetween(task.dueDate);
  const isHighPriority = task.priority === "high" && !task.completed;
  const isExam = task.taskType === "시험" && !task.completed;
  const isAssignment = task.taskType === "수행평가" && !task.completed;
  const ddayClass =
    daysLeft < 0
      ? "bg-rose-400/[0.16] text-rose-100 ring-rose-300/30"
      : daysLeft === 0
        ? "bg-teal-300 text-zinc-950 ring-teal-200/60"
        : daysLeft <= 3
          ? "bg-amber-300/[0.14] text-amber-100 ring-amber-300/30"
          : "bg-white/[0.06] text-zinc-300 ring-white/10";

  function handleDelete() {
    if (!onDelete) {
      return;
    }

    if (window.confirm(`"${task.title}" 계획을 삭제할까요?`)) {
      onDelete(task.id);
    }
  }

  return (
    <article
      className={cn(
        "group relative overflow-hidden rounded-lg border bg-white/[0.045] transition hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.075]",
        isExam
          ? "border-rose-300/[0.42] bg-rose-300/[0.085]"
          : isAssignment
            ? "border-amber-300/[0.36] bg-amber-300/[0.065]"
            : isHighPriority
              ? "border-rose-300/[0.35] bg-rose-300/[0.075]"
              : "border-white/10",
        compact ? "p-3" : "p-4"
      )}
    >
      {isExam ? <span className="absolute inset-y-0 left-0 w-1 bg-rose-300" /> : null}
      {isAssignment ? <span className="absolute inset-y-0 left-0 w-1 bg-amber-300" /> : null}
      {isHighPriority && !isExam && !isAssignment ? <span className="absolute inset-y-0 left-0 w-1 bg-rose-300" /> : null}
      <div className="flex items-start gap-3">
        {onToggle ? (
          <button
            type="button"
            onClick={() => onToggle(task.id)}
            className={cn(
              "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition",
              task.completed
                ? "border-emerald-300/30 bg-emerald-300/[0.12] text-emerald-100"
                : "border-white/10 bg-black/20 text-zinc-500 hover:text-white"
            )}
            title={task.completed ? "미완료로 표시" : "완료로 표시"}
          >
            {task.completed ? <Check className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
          </button>
        ) : null}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`inline-flex h-7 items-center gap-1 rounded-lg px-2 text-xs font-semibold ring-1 ${taskTypeStyles[task.taskType]}`}>
              <TaskTypeIcon className="h-3.5 w-3.5" />
              {task.taskType}
            </span>
            <span className={`inline-flex h-7 items-center rounded-lg px-2 text-xs font-medium ring-1 ${priorityStyles[task.priority]}`}>
              중요도 {priorityLabels[task.priority]}
            </span>
            <span className={`inline-flex h-7 items-center rounded-lg px-2 text-xs font-semibold ring-1 ${ddayClass}`}>
              {getDdayLabel(task.dueDate)}
            </span>
          </div>

          <h3 className={cn("mt-3 font-semibold text-white", task.completed && "text-zinc-500 line-through")}>
            {task.title}
          </h3>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-zinc-500">
            <span>{task.subject}</span>
            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="h-3.5 w-3.5" />
              {formatReadableDate(task.dueDate)} · {getDueLabel(task.dueDate)}
            </span>
            {task.estimatedMinutes ? <span>예상 {formatMinutes(task.estimatedMinutes)}</span> : null}
          </div>
        </div>

        {(onEdit || onDelete) && !compact ? (
          <div className="flex shrink-0 flex-col gap-2 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
            {onEdit ? (
              <button
                type="button"
                onClick={() => onEdit(task)}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.06] px-3 text-xs font-medium text-zinc-300 transition hover:border-white/20 hover:bg-white/[0.1] hover:text-white focus:outline-none focus:ring-2 focus:ring-teal-300/30"
                title="계획 수정"
              >
                <Pencil className="h-4 w-4" />
                수정
              </button>
            ) : null}
            {onDelete ? (
              <button
                type="button"
                onClick={handleDelete}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.06] px-3 text-xs font-medium text-zinc-300 transition hover:border-rose-300/30 hover:bg-rose-300/10 hover:text-rose-100 focus:outline-none focus:ring-2 focus:ring-rose-300/30"
                title="계획 삭제"
              >
                <Trash2 className="h-4 w-4" />
                삭제
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}
