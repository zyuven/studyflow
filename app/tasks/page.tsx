"use client";

import { useMemo, useState } from "react";
import { Filter, Plus, Search, SlidersHorizontal } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { TaskCard } from "@/components/task-card";
import { TaskForm } from "@/components/task-form";
import { cn } from "@/lib/classnames";
import { daysBetween } from "@/lib/date-utils";
import {
  collectKnownSubjects,
  kindLabels,
  priorityLabels,
  sortTasksByAttention,
  taskTypeOptions
} from "@/lib/planner-utils";
import { usePlanner } from "@/lib/planner-store";
import type { PlannerTask, Priority, TaskInput, TaskType } from "@/lib/types";

type StatusFilter = "all" | "open" | "completed";
type PriorityFilter = "all" | Priority;
type TaskTypeFilter = "all" | TaskType;

const statusFilters: Array<{ label: string; value: StatusFilter }> = [
  { label: "전체", value: "all" },
  { label: "진행", value: "open" },
  { label: "완료", value: "completed" }
];

export default function TasksPage() {
  const { tasks, studySessions, addTask, updateTask, deleteTask, toggleTask } = usePlanner();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [priority, setPriority] = useState<PriorityFilter>("all");
  const [taskType, setTaskType] = useState<TaskTypeFilter>("all");
  const [subject, setSubject] = useState("all");
  const [editingTask, setEditingTask] = useState<PlannerTask | undefined>();

  const knownSubjects = useMemo(() => collectKnownSubjects(tasks, studySessions), [studySessions, tasks]);

  const filteredTasks = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return tasks
      .filter((task) => {
        if (status === "open" && task.completed) {
          return false;
        }

        if (status === "completed" && !task.completed) {
          return false;
        }

        if (priority !== "all" && task.priority !== priority) {
          return false;
        }

        if (taskType !== "all" && task.taskType !== taskType) {
          return false;
        }

        if (subject !== "all" && task.subject !== subject) {
          return false;
        }

        if (!normalizedQuery) {
          return true;
        }

        return [task.title, task.subject, task.kind, kindLabels[task.kind], task.taskType]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery);
      })
      .sort(sortTasksByAttention);
  }, [priority, query, status, subject, taskType, tasks]);

  const openCount = tasks.filter((task) => !task.completed).length;
  const overdueCount = tasks.filter((task) => !task.completed && daysBetween(task.dueDate) < 0).length;

  function handleSubmit(input: TaskInput) {
    if (editingTask) {
      updateTask(editingTask.id, input);
      setEditingTask(undefined);
      return;
    }

    addTask(input);
  }

  return (
    <div>
      <PageHeader
        eyebrow={`진행 ${openCount}개 · 마감 지남 ${overdueCount}개`}
        title="할 일 관리"
        description="과제, 시험 준비, 자습 계획을 과목과 마감일 기준으로 정리하세요."
        icon={SlidersHorizontal}
        action={
          <a
            href="#task-form"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-teal-300 px-4 text-sm font-semibold text-zinc-950 transition hover:-translate-y-0.5 hover:bg-teal-200 focus:outline-none focus:ring-2 focus:ring-teal-200/50"
          >
            <Plus className="h-4 w-4" />
            새 계획
          </a>
        }
      />

      <div className="grid gap-7 xl:grid-cols-[minmax(0,1fr)_380px]">
        <section className="min-w-0">
          <div className="panel mb-4 p-3">
            <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_auto_auto_auto_auto]">
              <label className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  className="field pl-10"
                  placeholder="계획, 과목, 유형 검색"
                />
              </label>

              <div className="flex min-w-64 rounded-lg border border-white/10 bg-black/20 p-1">
                {statusFilters.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setStatus(option.value)}
                    className={cn(
                      "h-9 flex-1 rounded-md px-3 text-sm font-medium transition",
                      status === option.value ? "bg-white/[0.12] text-white" : "text-zinc-500 hover:text-white"
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              <label className="relative min-w-40">
                <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <select
                  value={taskType}
                  onChange={(event) => setTaskType(event.target.value as TaskTypeFilter)}
                  className="field pl-10"
                >
                  <option value="all">모든 유형</option>
                  {taskTypeOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>

              <label className="relative min-w-40">
                <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <select
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                  className="field pl-10"
                >
                  <option value="all">모든 과목</option>
                  {knownSubjects.map((knownSubject) => (
                    <option key={knownSubject} value={knownSubject}>
                      {knownSubject}
                    </option>
                  ))}
                </select>
              </label>

              <label className="relative min-w-44">
                <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <select
                  value={priority}
                  onChange={(event) => setPriority(event.target.value as PriorityFilter)}
                  className="field pl-10"
                >
                  <option value="all">모든 중요도</option>
                  <option value="high">중요도 {priorityLabels.high}</option>
                  <option value="medium">중요도 {priorityLabels.medium}</option>
                  <option value="low">중요도 {priorityLabels.low}</option>
                </select>
              </label>
            </div>
          </div>

          <div className="grid gap-3">
            {filteredTasks.length > 0 ? (
              filteredTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onToggle={toggleTask}
                  onEdit={setEditingTask}
                  onDelete={deleteTask}
                />
              ))
            ) : (
              <EmptyState
                icon={Search}
                title="조건에 맞는 계획이 없습니다"
                description="검색어나 필터를 바꾸거나, 새 과제와 시험 일정을 추가해 보세요."
              />
            )}
          </div>
        </section>

        <aside id="task-form" className="xl:sticky xl:top-8 xl:self-start">
          <TaskForm
            key={editingTask?.id ?? "new-task"}
            task={editingTask}
            onSubmit={handleSubmit}
            onCancel={editingTask ? () => setEditingTask(undefined) : undefined}
            submitLabel={editingTask ? "수정 저장" : "계획 추가"}
            knownSubjects={knownSubjects}
          />
        </aside>
      </div>
    </div>
  );
}
