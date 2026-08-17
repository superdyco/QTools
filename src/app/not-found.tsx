import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-3 pt-[clamp(80px,16vw,160px)] text-center">
      <span aria-hidden className="font-mono text-[13px] text-ink-3">
        404
      </span>
      <h1 className="text-[clamp(24px,5vw,30px)] font-bold tracking-[-0.025em]">
        找不到這個頁面
      </h1>
      <p className="text-[15px] text-ink-2">
        這個工具可能還沒上線，或網址有誤。
      </p>
      <Link href="/" className="mt-2 text-[13px] text-ink-2 hover:text-ink">
        ← 所有工具
      </Link>
    </div>
  );
}
