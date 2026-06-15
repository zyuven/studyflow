"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, CalendarDays, CheckSquare2, GraduationCap, LayoutDashboard } from "lucide-react";
import { cn } from "@/lib/classnames";

const navItems = [
  {
    href: "/",
    label: "대시보드",
    icon: LayoutDashboard
  },
  {
    href: "/tasks",
    label: "할 일",
    icon: CheckSquare2
  },
  {
    href: "/calendar",
    label: "캘린더",
    icon: CalendarDays
  },
  {
    href: "/stats",
    label: "통계",
    icon: BarChart3
  }
];

function NavItem({
  href,
  label,
  icon: Icon,
  compact
}: {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  compact?: boolean;
}) {
  const pathname = usePathname();
  const active = href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <Link
      href={href}
      className={cn(
        "group flex items-center rounded-lg text-sm font-medium text-zinc-400 transition",
        compact
          ? "h-14 flex-1 flex-col justify-center gap-1"
          : "h-11 gap-3 px-3 hover:translate-x-1",
        active
          ? "bg-teal-300/[0.12] text-teal-100 ring-1 ring-teal-300/20"
          : "hover:bg-white/[0.06] hover:text-white"
      )}
    >
      <Icon className={cn("h-5 w-5", active ? "text-teal-200" : "text-zinc-500 group-hover:text-zinc-200")} />
      <span className={compact ? "text-[11px] leading-none" : ""}>{label}</span>
    </Link>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen pb-[calc(7rem+env(safe-area-inset-bottom))] text-zinc-100 md:pb-0">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r border-white/10 bg-[#080a0f]/90 px-5 py-6 backdrop-blur-xl md:flex md:flex-col">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-teal-300/[0.14] text-teal-100 ring-1 ring-teal-300/20">
            <GraduationCap className="h-6 w-6" />
          </span>
          <span>
            <span className="block text-lg font-semibold text-white">StudyFlow</span>
            <span className="block text-sm text-zinc-500">학생 플래너</span>
          </span>
        </Link>

        <nav className="mt-9 flex flex-col gap-2">
          {navItems.map((item) => (
            <NavItem key={item.href} {...item} />
          ))}
        </nav>

        <div className="mt-auto rounded-lg border border-white/10 bg-white/[0.045] p-4">
          <p className="text-sm font-medium text-white">다음 집중 블록</p>
          <p className="mt-2 text-sm leading-6 text-zinc-400">
            오늘 마감, 시험 대비, 공부 시간을 한 화면에서 확인하세요.
          </p>
        </div>
      </aside>

      <main className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 md:ml-72 md:px-8 md:py-8">
        {children}
      </main>

      <nav className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 flex rounded-lg border border-white/10 bg-[#090b11]/95 p-1 shadow-glow backdrop-blur-xl md:hidden">
        {navItems.map((item) => (
          <NavItem key={item.href} {...item} compact />
        ))}
      </nav>
    </div>
  );
}
