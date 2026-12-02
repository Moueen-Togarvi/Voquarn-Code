import type { Stat } from "@/lib/site-data";
import { CountUp } from "./count-up";
import { Reveal } from "./reveal";

const card =
  "group relative h-[300px] overflow-hidden rounded-[6px] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 md:h-[380px]";

/** Three-card bento for the about page, drawn entirely in code. */
export function AboutBento({ stats }: { stats: Stat[] }) {
  const shown = stats.slice(0, 2);
  return (
    <div className="grid gap-3 md:grid-cols-12">
      {/* Night card: wordmark on a glowing horizon. */}
      <Reveal className={`${card} bg-[var(--night)] text-[var(--on-night)] md:col-span-5`}>
        <div
          aria-hidden="true"
          className="absolute inset-x-[-25%] bottom-[-55%] h-[95%] rounded-[50%] transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-[5%]"
          style={{ background: "radial-gradient(closest-side, rgba(123,63,228,0.6), rgba(194,80,138,0.25) 55%, transparent 75%)" }}
        />
        <div aria-hidden="true" className="absolute inset-x-0 top-[70%] h-px bg-[image:var(--accent-gradient)] shadow-[0_0_24px_3px_rgba(255,84,0,0.35)]" />
        <p className="absolute left-6 top-6 text-[12px] text-[var(--on-night-2)]">Est. in Pakistan</p>
        <p className="absolute right-6 top-6 text-[12px] text-[var(--on-night-2)]">Web · Apps · Games · AI</p>
        <p
          aria-hidden="true"
          className="absolute inset-x-6 top-[70%] -translate-y-full pb-1 text-[clamp(3.5rem,8vw,6.5rem)] font-semibold leading-[0.85] tracking-[-0.07em]"
          style={{
            maskImage: "linear-gradient(0deg, transparent 0%, #000 55%)",
            WebkitMaskImage: "linear-gradient(0deg, transparent 0%, #000 55%)",
          }}
        >
          voquarn
        </p>
      </Reveal>

      {/* Code card. */}
      <Reveal className={`${card} bg-[var(--night-2)] text-[13px] text-[var(--on-night)] md:col-span-4`} delay={0.08}>
        <div className="flex items-center gap-1.5 border-b border-white/10 px-5 py-3.5">
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="ml-3 text-[11px] text-[var(--on-night-2)]">studio.ts</span>
        </div>
        <pre className="overflow-hidden px-5 py-5 font-mono text-[12.5px] leading-[1.8] md:text-[13px]">
          <code>
            <span className="text-[#c792ea]">const</span> studio = {"{"}
            {"\n"}  name: <span className="text-[#ffb37c]">&quot;Voquarn Code&quot;</span>,
            {"\n"}  based: <span className="text-[#ffb37c]">&quot;Bahawalnagar, PK&quot;</span>,
            {"\n"}  builds: [<span className="text-[#ffb37c]">&quot;web&quot;</span>, <span className="text-[#ffb37c]">&quot;apps&quot;</span>,
            {"\n"}           <span className="text-[#ffb37c]">&quot;games&quot;</span>, <span className="text-[#ffb37c]">&quot;ai&quot;</span>],
            {"\n"}  handoffs: <span className="text-[#ff7a4d]">0</span>,
            {"\n"}  ships: <span className="text-[#c792ea]">true</span>,
            {"\n"}{"}"}
            <span aria-hidden="true" className="ml-0.5 inline-block h-[1.05em] w-[0.55em] translate-y-[0.18em] bg-[var(--accent-from)] motion-safe:animate-pulse" />
          </code>
        </pre>
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[var(--night-2)] to-transparent" />
      </Reveal>

      {/* Accent card with live numbers. */}
      <Reveal className={`${card} text-white md:col-span-3`} delay={0.16}>
        <div aria-hidden="true" className="absolute inset-0" style={{ background: "linear-gradient(155deg, #ff5400 0%, #c2508a 55%, #7b3fe4 100%)" }} />
        <div aria-hidden="true" className="absolute -right-16 -top-16 size-56 rounded-full border border-white/25 transition-transform duration-[1.2s] group-hover:scale-110" />
        <div aria-hidden="true" className="absolute -right-6 -top-6 size-32 rounded-full border border-white/20" />
        <div className="relative flex h-full flex-col justify-end gap-6 p-6">
          {shown.length ? (
            shown.map((stat) => (
              <div key={stat.label} className="border-t border-white/30 pt-3">
                <p className="text-[clamp(2.2rem,3.6vw,3rem)] font-medium leading-none tracking-[-0.05em]">
                  <CountUp value={stat.value} suffix={stat.suffix} />
                </p>
                <p className="mt-1.5 text-[13px] text-white/80">{stat.label}</p>
              </div>
            ))
          ) : (
            <p className="text-[clamp(1.6rem,2.4vw,2rem)] font-medium leading-tight tracking-[-0.035em]">One team, from idea to launch.</p>
          )}
        </div>
      </Reveal>
    </div>
  );
}
