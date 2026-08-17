/**
 * Homepage headline. Copy is taken verbatim from the prototype — it states the
 * product's core promise (paste anything, we work out what it is).
 */
export function HomeHero() {
  return (
    <section className="pt-[clamp(40px,8vw,72px)] pb-[28px] text-center">
      <h1 className="mb-[10px] text-[clamp(30px,6vw,46px)] leading-[1.15] font-bold tracking-[-0.03em] text-balance">
        今天要處理什麼？
      </h1>
      <p className="text-[16px] text-ink-2">
        貼上內容，系統會判斷類型並推薦工具。
      </p>
    </section>
  );
}
