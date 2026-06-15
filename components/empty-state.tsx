import type { LucideIcon } from "lucide-react";

export function EmptyState({
  icon: Icon,
  title,
  description
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center rounded-lg border border-dashed border-white/12 bg-white/[0.035] px-6 py-10 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-white/[0.06] text-zinc-300 ring-1 ring-white/10">
        <Icon className="h-6 w-6" />
      </span>
      <p className="mt-4 font-medium text-white">{title}</p>
      <p className="mt-2 max-w-sm text-sm leading-6 text-zinc-500">{description}</p>
    </div>
  );
}
