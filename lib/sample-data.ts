import { addDays, toISODate } from "@/lib/date-utils";
import type { PlannerData } from "@/lib/types";

export function createSeedData(): PlannerData {
  const today = new Date();
  const now = new Date().toISOString();

  return {
    tasks: [
      {
        id: "seed-math-unit-test",
        title: "수학 단원평가 오답 정리",
        subject: "수학",
        dueDate: toISODate(today),
        priority: "high",
        completed: false,
        createdAt: now,
        kind: "exam",
        taskType: "시험",
        estimatedMinutes: 60
      },
      {
        id: "seed-english-presentation",
        title: "영어 수행평가 발표 대본 연습",
        subject: "영어",
        dueDate: toISODate(today),
        priority: "high",
        completed: false,
        createdAt: now,
        kind: "assignment",
        taskType: "수행평가",
        estimatedMinutes: 45
      },
      {
        id: "seed-science-report",
        title: "과학 실험 보고서 결론 작성",
        subject: "과학",
        dueDate: toISODate(addDays(today, 1)),
        priority: "high",
        completed: false,
        createdAt: now,
        kind: "assignment",
        taskType: "수행평가",
        estimatedMinutes: 50
      },
      {
        id: "seed-history-memorize",
        title: "역사 시험 암기 카드 복습",
        subject: "역사",
        dueDate: toISODate(addDays(today, 3)),
        priority: "medium",
        completed: false,
        createdAt: now,
        kind: "exam",
        taskType: "시험",
        estimatedMinutes: 40
      },
      {
        id: "seed-pe-items",
        title: "체육 준비물 챙기기",
        subject: "체육",
        dueDate: toISODate(addDays(today, 2)),
        priority: "low",
        completed: false,
        createdAt: now,
        kind: "task",
        taskType: "준비물",
        estimatedMinutes: 10
      },
      {
        id: "seed-korean-reading",
        title: "국어 문학 작품 핵심 표현 정리",
        subject: "국어",
        dueDate: toISODate(addDays(today, -1)),
        priority: "medium",
        completed: true,
        createdAt: now,
        kind: "task",
        taskType: "공부계획",
        estimatedMinutes: 30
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
