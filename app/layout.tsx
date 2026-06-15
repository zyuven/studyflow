import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import { PlannerProvider } from "@/lib/planner-store";
import "./globals.css";

export const metadata: Metadata = {
  title: "StudyFlow",
  description: "한국 학생을 위한 과제, 시험, 공부 시간 관리 플래너."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>
        <PlannerProvider>
          <AppShell>{children}</AppShell>
        </PlannerProvider>
      </body>
    </html>
  );
}
