"use client";

import { useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, ClipboardList } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { TaskCard } from "@/components/task-card";
import { cn } from "@/lib/classnames";
import { formatLongDate, getDdayLabel, monthMatrix, toISODate } from "@/lib/date-utils";
import { sortTasksByAttention, taskTypeOptions } from "@/lib/planner-utils";
import { usePlanner } from "@/lib/planner-store";
import type { PlannerTask, TaskType } from "@/lib/types";

const dayNames = ["일", "월", "화", "수", "목", "금", "토"];
const taskTypeDotStyles: Record<TaskType, string> = {
  일반: "bg-zinc-400",
  수행평가: "bg-amber-300",
  시험: "bg-rose-300",
  공부계획: "bg-teal-300",
  준비물: "bg-sky-300"
};

export default function CalendarPage() {
  const { tasks, toggleTask } = usePlanner();
  const [monthCursor, setMonthCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(toISODate(new Date()));
  const todayISO = toISODate(new Date());

  const days = useMemo(() => monthMatrix(monthCursor), [monthCursor]);
  const tasksByDate = useMemo(() => {
    const grouped = new Map<string, PlannerTask[]>();

    for (const task of tasks) {
      const existing = grouped.get(task.dueDate) ?? [];
      existing.push(task);
      grouped.set(task.dueDate, existing);
    }

    for (const taskList of grouped.values()) {
      taskList.sort(sortTasksByAttention);
    }

    return grouped;
  }, [tasks]);

  const selectedTasks = tasksByDate.get(selectedDate) ?? [];
  const selectedTasksByType = taskTypeOptions
    .map((type) => ({
      type,
      tasks: selectedTasks.filter((task) => task.taskType === type)
    }))
    .filter((group) => group.tasks.length > 0);
  const monthLabel = monthCursor.toLocaleDateString("ko-KR", {
    month: "long",
    year: "numeric"
  });

  function moveMonth(direction: -1 | 1) {
    setMonthCursor((current) => new Date(current.getFullYear(), current.getMonth() + direction, 1));
  }

  return (
    <div>
      <PageHeader
        eyebrow="캘린더"
        title="마감일 한눈에 보기"
        description="날짜별 과제와 시험 준비를 확인하고, 선택한 날짜의 계획을 바로 완료 처리하세요."
        icon={CalendarDays}
      />

      <div className="grid gap-7 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="panel min-w-0 overflow-hidden p-3 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3 px-1">
            <button type="button" onClick={() => moveMonth(-1)} className="icon-button" title="이전 달">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <h2 className="text-xl font-semibold text-white">{monthLabel}</h2>
            <button type="button" onClick={() => moveMonth(1)} className="icon-button" title="다음 달">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-zinc-500">
            {dayNames.map((day) => (
              <div key={day} className="py-2">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {days.map((day) => {
              const iso = toISODate(day);
              const dayTasks = tasksByDate.get(iso) ?? [];
              const isCurrentMonth = day.getMonth() === monthCursor.getMonth();
              const isToday = iso === todayISO;
              const isSelected = iso === selectedDate;
              const hasTasks = dayTasks.length > 0;
              const hasExam = dayTasks.some((task) => !task.completed && task.taskType === "시험");
              const hasAssignment = dayTasks.some((task) => !task.completed && task.taskType === "수행평가");
              const hasHighPriority = dayTasks.some((task) => !task.completed && task.priority === "high");
              const visibleTypes = taskTypeOptions.filter((type) => dayTasks.some((task) => task.taskType === type));

              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setSelectedDate(iso)}
                  className={cn(
                    "min-h-24 rounded-lg border p-2 text-left transition hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.07] sm:min-h-28",
                    isSelected
                      ? "border-teal-300/40 bg-teal-300/10"
                      : hasExam
                        ? "border-rose-300/[0.48] bg-rose-300/[0.085]"
                        : hasAssignment
                          ? "border-amber-300/[0.36] bg-amber-300/[0.065]"
                          : hasHighPriority
                            ? "border-rose-300/[0.35] bg-rose-300/[0.07]"
                            : hasTasks
                              ? "border-amber-300/25 bg-amber-300/[0.055]"
                              : "border-white/10 bg-black/20",
                    !isCurrentMonth && "opacity-45"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "flex h-7 w-7 items-center justify-center rounded-lg text-sm font-medium",
                        isToday ? "bg-teal-300 text-zinc-950 shadow-[0_0_0_3px_rgba(45,212,191,0.18)]" : "text-zinc-300"
                      )}
                    >
                      {day.getDate()}
                    </span>
                    {hasTasks ? (
                      <span className="rounded-full bg-white/[0.12] px-2 py-0.5 text-xs font-medium text-zinc-200 ring-1 ring-white/10">
                        {dayTasks.length}
                      </span>
                    ) : null}
                  </div>

                  {visibleTypes.length > 0 ? (
                    <div className="mt-2 flex gap-1">
                      {visibleTypes.slice(0, 5).map((type) => (
                        <span key={type} className={`h-1.5 flex-1 rounded-full ${taskTypeDotStyles[type]}`} />
                      ))}
                    </div>
                  ) : null}

                  <div className="mt-2 grid gap-1">
                    {dayTasks.slice(0, 3).map((task) => (
                      <span
                        key={task.id}
                        className={cn(
                          "truncate rounded-md px-2 py-1 text-xs",
                          task.completed
                            ? "bg-emerald-300/10 text-emerald-100"
                            : task.priority === "high"
                              ? "bg-rose-300/[0.12] text-rose-100"
                              : "bg-white/[0.06] text-zinc-300"
                        )}
                      >
                        {task.taskType} · {task.title}
                      </span>
                    ))}
                    {dayTasks.length > 3 ? (
                      <span className="px-2 text-xs text-zinc-500">+{dayTasks.length - 3}개 더</span>
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <aside>
          <div className="mb-4 rounded-lg border border-white/10 bg-white/[0.045] p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-white">{formatLongDate(selectedDate)}</h2>
                <p className="mt-1 text-sm text-zinc-500">선택한 날짜의 계획</p>
              </div>
              <span className="rounded-lg bg-white/[0.06] px-2.5 py-1 text-xs font-medium text-zinc-300 ring-1 ring-white/10">
                {selectedTasks.length}개
              </span>
            </div>
            {selectedTasks.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {selectedTasks.slice(0, 3).map((task) => (
                  <span key={task.id} className="rounded-md bg-teal-300/10 px-2 py-1 text-xs text-teal-100 ring-1 ring-teal-300/20">
                    {getDdayLabel(task.dueDate)}
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          <div className="grid gap-3">
            {selectedTasksByType.length > 0 ? (
              selectedTasksByType.map((group) => (
                <section key={group.type} className="grid gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <span className={`h-2.5 w-2.5 rounded-full ${taskTypeDotStyles[group.type]}`} />
                    {group.type}
                    <span className="text-xs font-medium text-zinc-500">{group.tasks.length}개</span>
                  </div>
                  <div className="grid gap-3">
                    {group.tasks.map((task) => (
                      <TaskCard key={task.id} task={task} onToggle={toggleTask} compact />
                    ))}
                  </div>
                </section>
              ))
            ) : (
              <EmptyState
                icon={ClipboardList}
                title="이 날짜에는 계획이 없습니다"
                description="해당 마감일로 추가한 과제와 시험 준비가 이곳에 표시됩니다."
              />
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
