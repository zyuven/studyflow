"use client";

import { useMemo, useState } from "react";
import { CalendarDays, Plus, TimerReset } from "lucide-react";
import { cn } from "@/lib/classnames";
import { toISODate } from "@/lib/date-utils";
import type { StudySessionInput } from "@/lib/types";

export function StudySessionForm({
  onSubmit,
  knownSubjects = []
}: {
  onSubmit: (input: StudySessionInput) => void;
  knownSubjects?: string[];
}) {
  const [subject, setSubject] = useState("");
  const [date, setDate] = useState(toISODate(new Date()));
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [notes, setNotes] = useState("");
  const subjectListId = useMemo(() => "study-session-subjects", []);
  const presetSubjects = knownSubjects.slice(0, 7);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!subject.trim() || !date || durationMinutes <= 0) {
      return;
    }

    onSubmit({
      subject: subject.trim(),
      date,
      durationMinutes,
      notes: notes.trim()
    });

    setSubject("");
    setDate(toISODate(new Date()));
    setDurationMinutes(45);
    setNotes("");
  }

  return (
    <form onSubmit={handleSubmit} className="panel p-4 sm:p-5">
      <div>
        <p className="text-base font-semibold text-white">공부 시간 기록</p>
        <p className="mt-1 text-sm text-zinc-500">이번 주 과목별 학습량을 남겨두세요.</p>
      </div>

      <div className="mt-5 grid gap-4">
        <label className="grid gap-2">
          <span className="text-sm font-medium text-zinc-300">과목</span>
          <input
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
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

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2">
            <span className="text-sm font-medium text-zinc-300">날짜</span>
            <span className="relative">
              <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className="field pl-10"
                required
              />
            </span>
          </label>

          <label className="grid gap-2">
            <span className="text-sm font-medium text-zinc-300">시간(분)</span>
            <span className="relative">
              <TimerReset className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="number"
                min={5}
                step={5}
                value={durationMinutes}
                onChange={(event) => setDurationMinutes(Number(event.target.value))}
                className="field pl-10"
                required
              />
            </span>
          </label>
        </div>

        <label className="grid gap-2">
          <span className="text-sm font-medium text-zinc-300">메모</span>
          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            className="textarea-field"
            placeholder="집중한 단원이나 오답 포인트"
          />
        </label>

        <button
          type="submit"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-teal-300 px-4 text-sm font-semibold text-zinc-950 transition hover:-translate-y-0.5 hover:bg-teal-200 focus:outline-none focus:ring-2 focus:ring-teal-200/50"
        >
          <Plus className="h-4 w-4" />
          기록 추가
        </button>
      </div>
    </form>
  );
}
