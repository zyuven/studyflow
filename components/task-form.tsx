"use client";

import { useMemo, useState } from "react";
import {
  Backpack,
  BookOpen,
  CalendarClock,
  ClipboardList,
  Clock3,
  Flag,
  FlaskConical,
  Save,
  Timer,
  X
} from "lucide-react";
import { cn } from "@/lib/classnames";
import { toISODate } from "@/lib/date-utils";
import { priorityLabels, taskKindForTaskType, taskTypeDescriptions, taskTypeOptions } from "@/lib/planner-utils";
import type { PlannerTask, Priority, TaskInput, TaskType } from "@/lib/types";

const priorityOptions: Array<{ value: Priority; label: string }> = [
  { value: "low", label: priorityLabels.low },
  { value: "medium", label: priorityLabels.medium },
  { value: "high", label: priorityLabels.high }
];

const taskTypeIcons: Record<TaskType, typeof ClipboardList> = {
  일반: ClipboardList,
  수행평가: BookOpen,
  시험: FlaskConical,
  공부계획: Clock3,
  준비물: Backpack
};

export function TaskForm({
  task,
  onSubmit,
  onCancel,
  submitLabel = "저장하기",
  knownSubjects = []
}: {
  task?: PlannerTask;
  onSubmit: (input: TaskInput) => void;
  onCancel?: () => void;
  submitLabel?: string;
  knownSubjects?: string[];
}) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [subject, setSubject] = useState(task?.subject ?? "");
  const [dueDate, setDueDate] = useState(task?.dueDate ?? toISODate(new Date()));
  const [priority, setPriority] = useState<Priority>(task?.priority ?? "medium");
  const [completed, setCompleted] = useState(task?.completed ?? false);
  const [taskType, setTaskType] = useState<TaskType>(task?.taskType ?? "일반");
  const [estimatedMinutes, setEstimatedMinutes] = useState(task?.estimatedMinutes?.toString() ?? "");
  const [formError, setFormError] = useState("");

  const subjectListId = useMemo(
    () => `subjects-${task?.id ?? "new"}`,
    [task?.id]
  );
  const presetSubjects = knownSubjects.slice(0, 7);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim()) {
      setFormError("할 일 제목을 입력해 주세요.");
      return;
    }

    if (!subject.trim()) {
      setFormError("과목을 선택하거나 입력해 주세요.");
      return;
    }

    if (!dueDate) {
      setFormError("마감일을 선택해 주세요.");
      return;
    }

    if (estimatedMinutes && Number(estimatedMinutes) < 5) {
      setFormError("예상 시간은 5분 이상으로 입력해 주세요.");
      return;
    }

    onSubmit({
      title: title.trim(),
      subject: subject.trim(),
      dueDate,
      priority,
      completed,
      kind: taskKindForTaskType(taskType),
      taskType,
      estimatedMinutes: estimatedMinutes ? Number(estimatedMinutes) : undefined
    });
    setFormError("");

    if (!task) {
      setTitle("");
      setSubject("");
      setDueDate(toISODate(new Date()));
      setPriority("medium");
      setCompleted(false);
      setTaskType("일반");
      setEstimatedMinutes("");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="panel p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-base font-semibold text-white">{task ? "계획 수정" : "새 계획 추가"}</p>
          <p className="mt-1 text-sm text-zinc-500">과제, 시험, 공부 계획을 마감일과 함께 정리하세요.</p>
        </div>
        {onCancel ? (
          <button type="button" onClick={onCancel} className="icon-button" title="수정 취소">
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      <div className="mt-5 grid gap-4">
        <label className="grid gap-2">
          <span className="text-sm font-medium text-zinc-300">제목</span>
          <input
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              if (formError) {
                setFormError("");
              }
            }}
            className="field"
            placeholder="수학 오답노트 20문제 정리"
            aria-invalid={formError ? true : undefined}
            required
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2">
            <span className="text-sm font-medium text-zinc-300">과목</span>
            <input
              value={subject}
              onChange={(event) => {
                setSubject(event.target.value);
                if (formError) {
                  setFormError("");
                }
              }}
              className="field"
              placeholder="수학"
              list={subjectListId}
              required
            />
            <datalist id={subjectListId}>
              {knownSubjects.map((knownSubject) => (
                <option key={knownSubject} value={knownSubject} />
              ))}
            </datalist>
            <div className="flex flex-wrap gap-1.5">
              {presetSubjects.map((presetSubject) => (
                <button
                  key={presetSubject}
                  type="button"
                  onClick={() => setSubject(presetSubject)}
                  className={cn(
                    "rounded-md border px-2.5 py-1 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-teal-300/30",
                    subject === presetSubject
                      ? "border-teal-300/40 bg-teal-300/[0.12] text-teal-100"
                      : "border-white/10 bg-black/20 text-zinc-500 hover:border-white/20 hover:text-white"
                  )}
                >
                  {presetSubject}
                </button>
              ))}
            </div>
          </label>

          <label className="grid gap-2">
            <span className="text-sm font-medium text-zinc-300">마감일</span>
            <span className="relative">
              <CalendarClock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                className="field pl-10"
                required
              />
            </span>
          </label>

          <label className="grid gap-2">
            <span className="text-sm font-medium text-zinc-300">예상 시간</span>
            <span className="relative">
              <Timer className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="number"
                min={5}
                step={5}
                value={estimatedMinutes}
                onChange={(event) => setEstimatedMinutes(event.target.value)}
                className="field pl-10"
                placeholder="선택 입력"
              />
            </span>
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2">
            <span className="text-sm font-medium text-zinc-300">중요도</span>
            <span className="relative">
              <Flag className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <select
                value={priority}
                onChange={(event) => setPriority(event.target.value as Priority)}
                className="field pl-10"
              >
                {priorityOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </span>
          </label>

          <label className="grid gap-2">
            <span className="text-sm font-medium text-zinc-300">상태</span>
            <button
              type="button"
              onClick={() => setCompleted((value) => !value)}
              aria-pressed={completed}
              className={cn(
                "flex h-11 items-center justify-between rounded-lg border px-3 text-sm transition",
                completed
                  ? "border-emerald-300/30 bg-emerald-300/10 text-emerald-100"
                  : "border-white/10 bg-black/20 text-zinc-400 hover:text-white"
              )}
            >
              <span>{completed ? "완료" : "진행 중"}</span>
              <span className="h-5 w-9 rounded-full bg-black/30 p-0.5 ring-1 ring-white/10">
                <span
                  className={cn(
                    "block h-4 w-4 rounded-full bg-current transition",
                    completed ? "translate-x-4" : "translate-x-0"
                  )}
                />
              </span>
            </button>
          </label>
        </div>

        <div className="grid gap-2">
          <span className="text-sm font-medium text-zinc-300">계획 유형</span>
          <div className="grid gap-2 sm:grid-cols-5">
            {taskTypeOptions.map((option) => {
              const Icon = taskTypeIcons[option];
              const active = taskType === option;

              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setTaskType(option)}
                  className={cn(
                    "flex min-h-20 flex-col items-center justify-center gap-1 rounded-lg border px-2 text-center text-xs font-medium transition sm:text-sm",
                    active
                      ? "border-teal-300/30 bg-teal-300/[0.12] text-teal-100"
                      : "border-white/10 bg-black/20 text-zinc-500 hover:text-white"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{option}</span>
                  <span className="hidden text-[11px] font-normal leading-4 text-zinc-500 xl:block">
                    {taskTypeDescriptions[option]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {formError ? (
          <p className="rounded-lg border border-rose-300/20 bg-rose-300/10 px-3 py-2 text-sm text-rose-100">
            {formError}
          </p>
        ) : null}

        <button
          type="submit"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-teal-300 px-4 text-sm font-semibold text-zinc-950 transition hover:-translate-y-0.5 hover:bg-teal-200 focus:outline-none focus:ring-2 focus:ring-teal-200/50 active:translate-y-0"
        >
          <Save className="h-4 w-4" />
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
