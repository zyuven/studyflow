"use client";

import { useMemo } from "react";
import {
  BarChart3,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  LayoutDashboard,
  TimerReset
} from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { MetricCard } from "@/components/metric-card";
import { PageHeader } from "@/components/page-header";
import { TaskCard } from "@/components/task-card";
import {
  completionRate,
  currentWeekSessions,
  currentWeekTasks,
  daysBetween,
  getDdayLabel,
  toISODate
} from "@/lib/date-utils";
import { usePlanner } from "@/lib/planner-store";
import { formatMinutes, getTodayFocus, sortTasksByAttention } from "@/lib/planner-utils";

export default function DashboardPage() {
  const { tasks, studySessions, toggleTask } = usePlanner();

  const todayISO = toISODate(new Date());
  const todayTasks = useMemo(
    () =>
      tasks
        .filter((task) => task.dueDate === todayISO)
        .sort(sortTasksByAttention),
    [tasks, todayISO]
  );

  const upcomingDeadlines = useMemo(
    () =>
      tasks
        .filter((task) => !task.completed)
        .filter((task) => {
          const days = daysBetween(task.dueDate);
          return days <= 7;
        })
        .sort(sortTasksByAttention)
        .slice(0, 5),
    [tasks]
  );
  const upcomingAssignments = useMemo(
    () =>
      tasks
        .filter((task) => !task.completed && task.taskType === "수행평가")
        .filter((task) => {
          const days = daysBetween(task.dueDate);
          return days >= 0 && days <= 14;
        })
        .sort(sortTasksByAttention)
        .slice(0, 4),
    [tasks]
  );
  const upcomingExams = useMemo(
    () =>
      tasks
        .filter((task) => !task.completed && task.taskType === "시험")
        .filter((task) => daysBetween(task.dueDate) >= 0)
        .sort(sortTasksByAttention)
        .slice(0, 4),
    [tasks]
  );

  const overdueCount = useMemo(
    () => tasks.filter((task) => !task.completed && daysBetween(task.dueDate) < 0).length,
    [tasks]
  );

  const weeklyTasks = useMemo(() => currentWeekTasks(tasks), [tasks]);
  const weeklyRate = completionRate(weeklyTasks);
  const weeklySessions = useMemo(() => currentWeekSessions(studySessions), [studySessions]);
  const weeklyStudyMinutes = weeklySessions.reduce((total, session) => total + session.durationMinutes, 0);
  const focus = useMemo(() => getTodayFocus(tasks), [tasks]);

  const subjectMinutes = useMemo(() => {
    const totals = new Map<string, number>();

    for (const session of weeklySessions) {
      totals.set(session.subject, (totals.get(session.subject) ?? 0) + session.durationMinutes);
    }

    return Array.from(totals.entries())
      .map(([subject, minutes]) => ({ subject, minutes }))
      .sort((a, b) => b.minutes - a.minutes);
  }, [weeklySessions]);
  const maxSubjectMinutes = Math.max(...subjectMinutes.map((subject) => subject.minutes), 1);

  return (
    <div>
      <PageHeader
        eyebrow={new Date().toLocaleDateString("ko-KR", { weekday: "long", month: "long", day: "numeric" })}
        title="오늘 공부 흐름을 잡아볼까요?"
        description="오늘 할 일, 급한 마감, 이번 주 완료율을 한 번에 확인하고 우선순위를 정리하세요."
        icon={LayoutDashboard}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="오늘 할 일"
          value={String(todayTasks.length)}
          helper="오늘 마감되는 계획"
          icon={ClipboardCheck}
          tone="teal"
        />
        <MetricCard
          label="시험/수행"
          value={String(upcomingDeadlines.length)}
          helper="7일 안에 신경 쓸 항목"
          icon={CalendarClock}
          tone="amber"
        />
        <MetricCard
          label="이번 주 완료율"
          value={`${weeklyRate}%`}
          helper={`${weeklyTasks.filter((task) => task.completed).length}/${weeklyTasks.length}개 완료`}
          icon={CheckCircle2}
          tone="sky"
        />
        <MetricCard
          label="공부 기록"
          value={formatMinutes(weeklyStudyMinutes)}
          helper="이번 주 과목별 학습 시간"
          icon={TimerReset}
          tone="rose"
        />
      </div>

      <div className="mt-7 grid gap-7 xl:grid-cols-[minmax(0,1.3fr)_minmax(320px,0.7fr)]">
        <section>
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-white">오늘 할 일</h2>
              <p className="mt-1 text-sm text-zinc-500">오늘 마감이거나 오늘 처리하기 좋은 계획입니다.</p>
            </div>
            {overdueCount > 0 ? (
              <span className="rounded-lg bg-rose-300/[0.12] px-3 py-1 text-sm font-medium text-rose-100 ring-1 ring-rose-300/20">
                마감 지남 {overdueCount}개
              </span>
            ) : null}
          </div>

          <div className="grid gap-3">
            {todayTasks.length > 0 ? (
              todayTasks.map((task) => <TaskCard key={task.id} task={task} onToggle={toggleTask} />)
            ) : (
              <EmptyState
                icon={ClipboardCheck}
                title="오늘 마감은 비어 있어요"
                description="새 과제나 시험 일정이 생기면 할 일 페이지에서 바로 추가하세요."
              />
            )}
          </div>
        </section>

        <aside className="grid gap-5">
          <section className="panel border-teal-300/20 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-white">오늘 집중 추천</h2>
                <p className="mt-1 text-sm text-zinc-500">중요도와 마감일을 기준으로 골랐어요.</p>
              </div>
              {focus.task ? (
                <span className="rounded-lg bg-teal-300 px-2.5 py-1 text-xs font-semibold text-zinc-950">
                  {getDdayLabel(focus.task.dueDate)}
                </span>
              ) : null}
            </div>
            <div className="mt-5 rounded-lg border border-white/10 bg-black/20 p-4">
              <p className="font-semibold text-white">{focus.title}</p>
              <p className="mt-2 text-sm leading-6 text-zinc-400">{focus.description}</p>
            </div>
          </section>

          <section>
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-white">임박한 수행평가</h2>
              <p className="mt-1 text-sm text-zinc-500">14일 안에 마감되는 발표, 보고서, 프로젝트입니다.</p>
            </div>

            <div className="grid gap-3">
              {upcomingAssignments.length > 0 ? (
                upcomingAssignments.map((task) => (
                  <TaskCard key={task.id} task={task} onToggle={toggleTask} compact />
                ))
              ) : (
                <EmptyState
                  icon={ClipboardCheck}
                  title="임박한 수행평가가 없습니다"
                  description="새 수행평가를 추가하면 D-day와 함께 이곳에 표시됩니다."
                />
              )}
            </div>
          </section>

          <section>
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-white">다가오는 시험</h2>
              <p className="mt-1 text-sm text-zinc-500">단원평가, 쪽지시험, 정기고사 일정을 우선 확인하세요.</p>
            </div>

            <div className="grid gap-3">
              {upcomingExams.length > 0 ? (
                upcomingExams.map((task) => <TaskCard key={task.id} task={task} onToggle={toggleTask} compact />)
              ) : (
                <EmptyState
                  icon={CalendarClock}
                  title="다가오는 시험이 없습니다"
                  description="시험 유형으로 계획을 추가하면 이 섹션에서 따로 관리할 수 있어요."
                />
              )}
            </div>
          </section>

          <section className="panel p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">이번 주 진행률</h2>
                <p className="mt-1 text-sm text-zinc-500">이번 주 마감 기준 완료율입니다.</p>
              </div>
              <BarChart3 className="h-5 w-5 text-teal-200" />
            </div>

            <div className="mt-5">
              <div className="flex items-end justify-between">
                <span className="text-4xl font-semibold text-white">{weeklyRate}%</span>
                <span className="text-sm text-zinc-500">{weeklyTasks.length}개 계획</span>
              </div>
              <div className="mt-4 h-3 rounded-full bg-black/30 ring-1 ring-white/10">
                <div
                  className="h-full rounded-full bg-teal-300 transition-all"
                  style={{ width: `${weeklyRate}%` }}
                />
              </div>
            </div>

            <div className="mt-6 grid gap-3">
              {subjectMinutes.length > 0 ? (
                subjectMinutes.map((item) => {
                  return (
                    <div key={item.subject}>
                      <div className="mb-1 flex justify-between text-sm">
                        <span className="text-zinc-300">{item.subject}</span>
                        <span className="text-zinc-500">{formatMinutes(item.minutes)}</span>
                      </div>
                      <div className="h-2 rounded-full bg-black/30">
                        <div
                          className="h-full rounded-full bg-amber-300"
                          style={{ width: `${Math.max((item.minutes / maxSubjectMinutes) * 100, 8)}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="rounded-lg border border-white/10 bg-black/20 p-3 text-sm leading-6 text-zinc-500">
                  이번 주 공부 기록이 아직 없습니다.
                </p>
              )}
            </div>
          </section>

        </aside>
      </div>
    </div>
  );
}
