"use client";

import { useMemo } from "react";
import { BarChart3, CheckCircle2, Clock3, ClipboardCheck, Trash2, TrendingUp } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { MetricCard } from "@/components/metric-card";
import { PageHeader } from "@/components/page-header";
import { StudySessionForm } from "@/components/study-session-form";
import { completionRate, currentWeekSessions, currentWeekTasks, formatReadableDate } from "@/lib/date-utils";
import { collectKnownSubjects, formatMinutes, taskTypeOptions } from "@/lib/planner-utils";
import { usePlanner } from "@/lib/planner-store";

export default function StatsPage() {
  const { tasks, studySessions, addStudySession, deleteStudySession } = usePlanner();

  const weeklyTasks = useMemo(() => currentWeekTasks(tasks), [tasks]);
  const weeklyRate = completionRate(weeklyTasks);
  const weeklySessions = useMemo(() => currentWeekSessions(studySessions), [studySessions]);
  const weeklyMinutes = useMemo(
    () => weeklySessions.reduce((total, session) => total + session.durationMinutes, 0),
    [weeklySessions]
  );
  const totalCompletion = completionRate(tasks);

  const knownSubjects = useMemo(() => collectKnownSubjects(tasks, studySessions), [studySessions, tasks]);

  const subjectTotals = useMemo(() => {
    const totals = new Map<string, number>();

    for (const session of weeklySessions) {
      totals.set(session.subject, (totals.get(session.subject) ?? 0) + session.durationMinutes);
    }

    return Array.from(totals.entries())
      .map(([subject, minutes]) => ({ subject, minutes }))
      .sort((a, b) => b.minutes - a.minutes);
  }, [weeklySessions]);

  const taskSummary = useMemo(() => {
    const completed = tasks.filter((task) => task.completed).length;
    const open = tasks.length - completed;
    const highOpen = tasks.filter((task) => !task.completed && task.priority === "high").length;

    return { completed, open, highOpen };
  }, [tasks]);
  const taskTypeStats = useMemo(
    () =>
      taskTypeOptions.map((type) => {
        const typeTasks = tasks.filter((task) => task.taskType === type);
        const completed = typeTasks.filter((task) => task.completed).length;
        const estimatedMinutes = typeTasks.reduce((total, task) => total + (task.estimatedMinutes ?? 0), 0);

        return {
          type,
          total: typeTasks.length,
          completed,
          completionRate: completionRate(typeTasks),
          estimatedMinutes
        };
      }),
    [tasks]
  );
  const totalEstimatedMinutes = taskTypeStats.reduce((total, stat) => total + stat.estimatedMinutes, 0);

  function handleDeleteSession(id: string, subject: string) {
    if (window.confirm(`${subject} 공부 기록을 삭제할까요?`)) {
      deleteStudySession(id);
    }
  }

  const maxSubjectMinutes = Math.max(...subjectTotals.map((item) => item.minutes), 1);

  return (
    <div>
      <PageHeader
        eyebrow="통계"
        title="이번 주 공부 리포트"
        description="완료한 계획과 실제 공부 시간을 함께 보면서 과목별 균형을 조정하세요."
        icon={BarChart3}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="전체 완료율"
          value={`${totalCompletion}%`}
          helper={`${taskSummary.completed}개 완료`}
          icon={CheckCircle2}
          tone="teal"
        />
        <MetricCard
          label="이번 주 완료율"
          value={`${weeklyRate}%`}
          helper={`이번 주 마감 ${weeklyTasks.length}개`}
          icon={ClipboardCheck}
          tone="sky"
        />
        <MetricCard
          label="공부 시간"
          value={formatMinutes(weeklyMinutes)}
          helper={`이번 주 기록 ${weeklySessions.length}개`}
          icon={Clock3}
          tone="amber"
        />
        <MetricCard
          label="예상 소요"
          value={formatMinutes(totalEstimatedMinutes)}
          helper="계획에 입력한 예상 시간 합계"
          icon={TrendingUp}
          tone="rose"
        />
      </div>

      <div className="mt-7 grid gap-7 xl:grid-cols-[minmax(0,1fr)_380px]">
        <section className="grid gap-7">
          <section className="panel p-4 sm:p-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-white">과목별 공부 시간</h2>
                <p className="mt-1 text-sm text-zinc-500">이번 주에 기록한 학습 시간입니다.</p>
              </div>
              <span className="rounded-lg bg-white/[0.06] px-3 py-1 text-sm text-zinc-300 ring-1 ring-white/10">
                총 {formatMinutes(weeklyMinutes)}
              </span>
            </div>

            <div className="mt-6 grid gap-4">
              {subjectTotals.length > 0 ? (
                subjectTotals.map((item, index) => (
                  <div key={item.subject} className="grid gap-2">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-sm font-semibold text-white ring-1 ring-white/10">
                          {index + 1}
                        </span>
                        <span className="truncate font-medium text-white">{item.subject}</span>
                      </div>
                      <span className="text-sm text-zinc-500">{formatMinutes(item.minutes)}</span>
                    </div>
                    <div className="h-3 rounded-full bg-black/30 ring-1 ring-white/10">
                      <div
                        className="h-full rounded-full bg-teal-300"
                        style={{ width: `${Math.max((item.minutes / maxSubjectMinutes) * 100, 8)}%` }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <EmptyState
                  icon={Clock3}
                  title="이번 주 공부 기록이 없습니다"
                  description="오른쪽에서 공부 시간을 기록하면 과목별 학습량이 막대로 표시됩니다."
                />
              )}
            </div>
          </section>

          <section className="panel p-4 sm:p-5">
            <div>
              <h2 className="text-xl font-semibold text-white">유형별 계획 현황</h2>
              <p className="mt-1 text-sm text-zinc-500">수행평가, 시험, 준비물처럼 학생 일정에 맞춰 나눠 봅니다.</p>
            </div>

            {tasks.length > 0 ? (
              <div className="mt-6 grid gap-3">
                {taskTypeStats.map((stat) => (
                  <div key={stat.type} className="rounded-lg border border-white/10 bg-black/20 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-white">{stat.type}</p>
                        <p className="mt-1 text-sm text-zinc-500">
                          {stat.completed}/{stat.total}개 완료
                          {stat.estimatedMinutes > 0 ? ` · 예상 ${formatMinutes(stat.estimatedMinutes)}` : ""}
                        </p>
                      </div>
                      <span className="rounded-lg bg-white/[0.06] px-2.5 py-1 text-sm font-semibold text-zinc-200 ring-1 ring-white/10">
                        {stat.total}개
                      </span>
                    </div>
                    <div className="mt-3 h-2 rounded-full bg-black/30 ring-1 ring-white/10">
                      <div
                        className="h-full rounded-full bg-teal-300 transition-all"
                        style={{ width: `${stat.completionRate}%` }}
                      />
                    </div>
                    <p className="mt-2 text-xs text-zinc-500">완료율 {stat.completionRate}%</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-6">
                <EmptyState
                  icon={ClipboardCheck}
                  title="유형별 통계를 만들 계획이 없습니다"
                  description="계획 유형을 선택해 할 일을 추가하면 유형별 개수와 완료율이 표시됩니다."
                />
              </div>
            )}
          </section>

          <section className="panel p-4 sm:p-5">
            <div>
              <h2 className="text-xl font-semibold text-white">계획 완료 요약</h2>
              <p className="mt-1 text-sm text-zinc-500">완료한 항목과 남은 항목을 빠르게 확인하세요.</p>
            </div>

            {tasks.length > 0 ? (
              <>
                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-lg border border-white/10 bg-black/20 p-4">
                    <p className="text-sm text-zinc-500">완료</p>
                    <p className="mt-2 text-3xl font-semibold text-white">{taskSummary.completed}</p>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-black/20 p-4">
                    <p className="text-sm text-zinc-500">진행 중</p>
                    <p className="mt-2 text-3xl font-semibold text-white">{taskSummary.open}</p>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-black/20 p-4">
                    <p className="text-sm text-zinc-500">전체</p>
                    <p className="mt-2 text-3xl font-semibold text-white">{tasks.length}</p>
                  </div>
                </div>

                <div className="mt-6 h-4 overflow-hidden rounded-full bg-black/30 ring-1 ring-white/10">
                  <div
                    className="h-full bg-emerald-300 transition-all"
                    style={{ width: `${totalCompletion}%` }}
                  />
                </div>
              </>
            ) : (
              <div className="mt-6">
                <EmptyState
                  icon={ClipboardCheck}
                  title="아직 계획 데이터가 없습니다"
                  description="할 일 페이지에서 과제나 시험 준비를 추가하면 완료 요약이 자동으로 채워집니다."
                />
              </div>
            )}
          </section>

          <section>
            <div className="mb-4">
              <h2 className="text-xl font-semibold text-white">최근 공부 기록</h2>
              <p className="mt-1 text-sm text-zinc-500">최근에 남긴 학습 블록입니다.</p>
            </div>

            <div className="grid gap-3">
              {studySessions.length > 0 ? (
                studySessions
                  .slice()
                  .sort((a, b) => b.date.localeCompare(a.date))
                  .slice(0, 8)
                  .map((session) => (
                    <article
                      key={session.id}
                      className="rounded-lg border border-white/10 bg-white/[0.045] p-4 transition hover:border-white/20 hover:bg-white/[0.075]"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold text-white">{session.subject}</p>
                            <span className="rounded-lg bg-white/[0.06] px-2 py-1 text-xs text-zinc-300 ring-1 ring-white/10">
                              {formatMinutes(session.durationMinutes)}
                            </span>
                          </div>
                          <p className="mt-1 text-sm text-zinc-500">{formatReadableDate(session.date)}</p>
                          {session.notes ? (
                            <p className="mt-3 text-sm leading-6 text-zinc-400">{session.notes}</p>
                          ) : null}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteSession(session.id, session.subject)}
                          className="icon-button"
                          title="공부 기록 삭제"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </article>
                  ))
              ) : (
                <EmptyState
                  icon={Clock3}
                  title="공부 기록이 없습니다"
                  description="과목, 날짜, 시간을 입력하면 최근 기록과 과목별 통계에 반영됩니다."
                />
              )}
            </div>
          </section>
        </section>

        <aside className="xl:sticky xl:top-8 xl:self-start">
          <StudySessionForm onSubmit={addStudySession} knownSubjects={knownSubjects} />
        </aside>
      </div>
    </div>
  );
}
