import type { ReactNode } from "react";
import { Header } from "./Header";
import { PAGE_FRAME } from "./Page";
import { cn } from "@/lib/cn";

/**
 * Outermost application frame: full-height column, themed background, and the
 * sticky header above a 1240px content column.
 */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center bg-bg text-ink transition-[background-color] duration-200">
      <div className="w-full">
        <Header />
        <main className={cn(PAGE_FRAME, "pb-24")}>{children}</main>
      </div>
    </div>
  );
}
