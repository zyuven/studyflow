"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from "react";
import { createSeedData } from "@/lib/sample-data";
import type { PlannerData, PlannerTask, StudySession, StudySessionInput, TaskInput, TaskKind, TaskType } from "@/lib/types";

const storageKey = "studyflow.planner.v1";
const emptyPlannerData: PlannerData = {
  tasks: [],
  studySessions: []
};

type PlannerContextValue = PlannerData & {
  hydrated: boolean;
  addTask: (input: TaskInput) => PlannerTask;
  updateTask: (id: string, input: TaskInput) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
  addStudySession: (input: StudySessionInput) => StudySession;
  deleteStudySession: (id: string) => void;
};

const PlannerContext = createContext<PlannerContextValue | undefined>(undefined);

function createId(prefix: string): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function parseStoredData(value: string | null): PlannerData | null {
  if (value === null) {
    return null;
  }

  try {
    const parsed = JSON.parse(value) as Partial<PlannerData>;

    if (!Array.isArray(parsed.tasks) || !Array.isArray(parsed.studySessions)) {
      return null;
    }

    return {
      tasks: parsed.tasks.map(normalizeStoredTask),
      studySessions: parsed.studySessions.map(normalizeStoredSession)
    };
  } catch {
    return null;
  }
}

function isTaskKind(value: unknown): value is TaskKind {
  return value === "task" || value === "assignment" || value === "exam";
}

function isTaskType(value: unknown): value is TaskType {
  return value === "일반" || value === "수행평가" || value === "시험" || value === "공부계획" || value === "준비물";
}

function isPriority(value: unknown): value is PlannerTask["priority"] {
  return value === "low" || value === "medium" || value === "high";
}

function normalizeStoredTask(rawTask: unknown): PlannerTask {
  const task = rawTask as Partial<PlannerTask>;

  return {
    id: typeof task.id === "string" ? task.id : createId("task"),
    title: typeof task.title === "string" ? task.title : "제목 없는 계획",
    subject: typeof task.subject === "string" ? task.subject : "기타",
    dueDate: typeof task.dueDate === "string" ? task.dueDate : new Date().toISOString().slice(0, 10),
    priority: isPriority(task.priority) ? task.priority : "medium",
    completed: Boolean(task.completed),
    createdAt: typeof task.createdAt === "string" ? task.createdAt : new Date().toISOString(),
    kind: isTaskKind(task.kind) ? task.kind : "task",
    taskType: isTaskType(task.taskType) ? task.taskType : "일반",
    estimatedMinutes: typeof task.estimatedMinutes === "number" && task.estimatedMinutes > 0 ? task.estimatedMinutes : undefined
  };
}

function normalizeStoredSession(rawSession: unknown): StudySession {
  const session = rawSession as Partial<StudySession>;

  return {
    id: typeof session.id === "string" ? session.id : createId("session"),
    subject: typeof session.subject === "string" ? session.subject : "기타",
    date: typeof session.date === "string" ? session.date : new Date().toISOString().slice(0, 10),
    durationMinutes:
      typeof session.durationMinutes === "number" && session.durationMinutes > 0 ? session.durationMinutes : 0,
    notes: typeof session.notes === "string" ? session.notes : "",
    createdAt: typeof session.createdAt === "string" ? session.createdAt : new Date().toISOString()
  };
}

export function PlannerProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PlannerData>(emptyPlannerData);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const rawData = window.localStorage.getItem(storageKey);
    const storedData = parseStoredData(rawData);
    const initialData = rawData === null ? createSeedData() : storedData ?? emptyPlannerData;

    // eslint-disable-next-line react-hooks/set-state-in-effect -- LocalStorage can only be read after mount.
    setData(initialData);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    window.localStorage.setItem(storageKey, JSON.stringify(data));
  }, [data, hydrated]);

  const addTask = useCallback((input: TaskInput) => {
    const task: PlannerTask = {
      ...input,
      id: createId("task"),
      createdAt: new Date().toISOString()
    };

    setData((current) => ({
      ...current,
      tasks: [task, ...current.tasks]
    }));

    return task;
  }, []);

  const updateTask = useCallback((id: string, input: TaskInput) => {
    setData((current) => ({
      ...current,
      tasks: current.tasks.map((task) => (task.id === id ? { ...task, ...input } : task))
    }));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setData((current) => ({
      ...current,
      tasks: current.tasks.filter((task) => task.id !== id)
    }));
  }, []);

  const toggleTask = useCallback((id: string) => {
    setData((current) => ({
      ...current,
      tasks: current.tasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    }));
  }, []);

  const addStudySession = useCallback((input: StudySessionInput) => {
    const session: StudySession = {
      ...input,
      id: createId("session"),
      createdAt: new Date().toISOString()
    };

    setData((current) => ({
      ...current,
      studySessions: [session, ...current.studySessions]
    }));

    return session;
  }, []);

  const deleteStudySession = useCallback((id: string) => {
    setData((current) => ({
      ...current,
      studySessions: current.studySessions.filter((session) => session.id !== id)
    }));
  }, []);

  const value = useMemo<PlannerContextValue>(
    () => ({
      ...data,
      hydrated,
      addTask,
      updateTask,
      deleteTask,
      toggleTask,
      addStudySession,
      deleteStudySession
    }),
    [addStudySession, addTask, data, deleteStudySession, deleteTask, hydrated, toggleTask, updateTask]
  );

  return <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>;
}

export function usePlanner() {
  const context = useContext(PlannerContext);

  if (!context) {
    throw new Error("usePlanner must be used inside PlannerProvider");
  }

  return context;
}
