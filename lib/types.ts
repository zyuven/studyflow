export type Priority = "low" | "medium" | "high";

export type TaskKind = "task" | "assignment" | "exam";

export type PlannerTask = {
  id: string;
  title: string;
  subject: string;
  dueDate: string;
  priority: Priority;
  completed: boolean;
  createdAt: string;
  kind: TaskKind;
};

export type TaskInput = {
  title: string;
  subject: string;
  dueDate: string;
  priority: Priority;
  completed: boolean;
  kind: TaskKind;
};

export type StudySession = {
  id: string;
  subject: string;
  date: string;
  durationMinutes: number;
  notes: string;
  createdAt: string;
};

export type StudySessionInput = {
  subject: string;
  date: string;
  durationMinutes: number;
  notes: string;
};

export type PlannerData = {
  tasks: PlannerTask[];
  studySessions: StudySession[];
};
