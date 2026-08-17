import Link from "next/link";
import { Page } from "./Page";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

/**
 * Sticky top bar: wordmark on the left, theme toggle on the right.
 *
 * The prototype also contains a search field and a ⌘K badge, but both are
 * wrapped in a hardcoded-false conditional and never render. Command palette
 * is a later phase, so the markup is intentionally not carried over here.
 */
export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg">
      <Page className="flex items-center gap-3 py-[14px]">
        <Link
          href="/"
          className="flex items-center gap-[9px] text-ink hover:text-ink"
        >
          <span
            aria-hidden
            className="block h-[26px] w-[26px] rounded-[8px] bg-accent"
          />
          <span className="text-[16px] font-bold tracking-[-0.01em]">
            QTools
          </span>
        </Link>
        <div className="flex-1" />
        <ThemeToggle />
      </Page>
    </header>
  );
}
