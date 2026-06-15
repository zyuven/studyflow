import type { LucideIcon } from "lucide-react";

export function MetricCard({
  label,
  value,
  helper,
  icon: Icon,
  tone = "teal"
}: {
  label: string;
  value: string;
  helper: string;
  icon: LucideIcon;
  tone?: "teal" | "amber" | "rose" | "sky";
}) {
  const toneClass = {
    teal: "bg-teal-300/[0.12] text-teal-100 ring-teal-300/20",
    amber: "bg-amber-300/[0.12] text-amber-100 ring-amber-300/20",
    rose: "bg-rose-300/[0.12] text-rose-100 ring-rose-300/20",
    sky: "bg-sky-300/[0.12] text-sky-100 ring-sky-300/20"
  }[tone];

  return (
    <section className="panel p-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-zinc-400">{label}</p>
          <p className="mt-2 text-3xl font-semibold text-white">{value}</p>
        </div>
        <span className={`flex h-11 w-11 items-center justify-center rounded-lg ring-1 ${toneClass}`}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <p className="mt-4 text-sm text-zinc-500">{helper}</p>
    </section>
  );
}
