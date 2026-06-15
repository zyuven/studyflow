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
import type { PlannerData, PlannerTask, StudySession, StudySessionInput, TaskInput } from "@/lib/types";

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
    const parsed = JSON.parse(value) as PlannerData;

    if (!Array.isArray(parsed.tasks) || !Array.isArray(parsed.studySessions)) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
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
