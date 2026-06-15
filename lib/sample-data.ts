import { addDays, toISODate } from "@/lib/date-utils";
import type { PlannerData } from "@/lib/types";

export function createSeedData(): PlannerData {
  const today = new Date();
  const now = new Date().toISOString();

  return {
    tasks: [
      {
        id: "seed-science-report",
        title: "실험 보고서 결론 정리",
        subject: "과학",
        dueDate: toISODate(today),
        priority: "high",
        completed: false,
        createdAt: now,
        kind: "assignment"
      },
      {
        id: "seed-history-notes",
        title: "조선 후기 단원 필기 복습",
        subject: "역사",
        dueDate: toISODate(today),
        priority: "medium",
        completed: true,
        createdAt: now,
        kind: "task"
      },
      {
        id: "seed-math-review",
        title: "수학 모의고사 오답 20문제",
        subject: "수학",
        dueDate: toISODate(addDays(today, 1)),
        priority: "high",
        completed: false,
        createdAt: now,
        kind: "exam"
      },
      {
        id: "seed-english-vocab",
        title: "영어 수행평가 발표 대본 초안",
        subject: "영어",
        dueDate: toISODate(addDays(today, 3)),
        priority: "medium",
        completed: false,
        createdAt: now,
        kind: "assignment"
      },
      {
        id: "seed-korean-reading",
        title: "국어 문학 작품 핵심 표현 정리",
        subject: "국어",
        dueDate: toISODate(addDays(today, 5)),
        priority: "low",
        completed: false,
        createdAt: now,
        kind: "task"
      },
      {
        id: "seed-social-quiz",
        title: "사회 쪽지시험 개념 확인",
        subject: "사회",
        dueDate: toISODate(addDays(today, -1)),
        priority: "high",
        completed: true,
        createdAt: now,
        kind: "exam"
      }
    ],
    studySessions: [
      {
        id: "seed-session-math",
        subject: "수학",
        date: toISODate(today),
        durationMinutes: 75,
        notes: "오답노트와 함수 단원 복습",
        createdAt: now
      },
      {
        id: "seed-session-history",
        subject: "역사",
        date: toISODate(addDays(today, -1)),
        durationMinutes: 45,
        notes: "근현대사 흐름 정리",
        createdAt: now
      },
      {
        id: "seed-session-science",
        subject: "과학",
        date: toISODate(addDays(today, -2)),
        durationMinutes: 60,
        notes: "실험 계산과 그래프 해석",
        createdAt: now
      },
      {
        id: "seed-session-english",
        subject: "영어",
        date: toISODate(addDays(today, -4)),
        durationMinutes: 35,
        notes: "듣기 지문 표현 암기",
        createdAt: now
      }
    ]
  };
}
