import { cn } from "@/lib/utils";
import type { VisualPalette } from "@/data/portfolio";

/**
 * Coded product screens — crisp at every size, zero image weight.
 * Root sets font-size in cqw; children use em so the whole UI scales.
 * Swap any of these for real screenshots via `visual.image` in portfolio.ts.
 */

type P = { p: VisualPalette };

/* ─────────────── Phone: Finance (Tally) ─────────────── */
export function FinanceScreen({ p }: P) {
  const rows = [
    { n: "Bisi's Salon", a: "₦ 84,000", s: "Paid", c: "#17603C", bg: "#DCF0E3" },
    { n: "Kola Repairs", a: "₦ 126,500", s: "Due in 2d", c: "#6E4700", bg: "#FBEFCF" },
    { n: "Ada Catering", a: "₦ 212,000", s: "Sent", c: "#2F3C85", bg: "#E1E6FB" },
    { n: "Femi Prints", a: "₦ 60,000", s: "Overdue", c: "#8A2614", bg: "#FBE1DA" },
  ];
  return (
    <div className="flex h-full flex-col pt-[14%]" style={{ fontSize: "4cqw", background: p.bg, color: p.ink }}>
      <div className="flex items-center justify-between px-[1.4em]">
        <div>
          <p className="text-[0.8em] opacity-80">Good morning,</p>
          <p className="text-[1.25em] font-semibold tracking-tight">Kemi&apos;s Kitchen</p>
        </div>
        <div className="grid size-[2.4em] place-items-center rounded-full text-[0.85em] font-semibold" style={{ background: p.soft }}>
          KK
        </div>
      </div>

      <div className="mx-[1.2em] mt-[1.2em] rounded-[1.2em] p-[1.2em] text-white" style={{ background: p.brand }}>
        <p className="text-[0.75em] opacity-75">You&apos;re owed this week</p>
        <p className="mt-[0.2em] text-[2.1em] font-semibold tracking-tight">₦482,500</p>
        <div className="mt-[0.8em] flex h-[2.6em] items-end gap-[0.35em]">
          {[30, 52, 40, 68, 46, 84, 60].map((h, i) => (
            <span key={i} className="flex-1 rounded-[0.25em]" style={{ height: `${h}%`, background: i === 5 ? "#C7F284" : "rgba(255,255,255,0.25)" }} />
          ))}
        </div>
        <div className="mt-[0.5em] flex justify-between text-[0.6em] opacity-80">
          {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
            <span key={i} className="flex-1 text-center">{d}</span>
          ))}
        </div>
      </div>

      <div className="mt-[1.2em] flex items-center justify-between px-[1.4em]">
        <p className="text-[0.95em] font-semibold">Recent invoices</p>
        <p className="text-[0.75em] opacity-80">See all</p>
      </div>
      <ul className="mt-[0.5em] flex flex-col gap-[0.45em] px-[1.2em]">
        {rows.map((r) => (
          <li key={r.n} className="flex items-center gap-[0.7em] rounded-[0.9em] px-[0.8em] py-[0.65em]" style={{ background: p.surface }}>
            <span className="grid size-[2.1em] place-items-center rounded-[0.6em] text-[0.8em] font-semibold" style={{ background: p.soft }}>
              {r.n[0]}
            </span>
            <span className="flex-1">
              <span className="block text-[0.82em] font-semibold">{r.n}</span>
              <span className="block text-[0.7em] opacity-80">{r.a}</span>
            </span>
            <span className="rounded-full px-[0.7em] py-[0.25em] text-[0.62em] font-semibold" style={{ color: r.c, background: r.bg }}>
              {r.s}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-auto px-[1.2em] pb-[2.2em]">
        <div className="flex h-[3.2em] items-center justify-center gap-[0.4em] rounded-full text-[0.95em] font-semibold text-white shadow-[0_0.4em_1em_-0.4em_rgba(0,0,0,0.5)]" style={{ background: p.brand }}>
          <span className="text-[1.3em] leading-none">+</span> New invoice
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Phone: Fitness (Orbit) ─────────────── */
export function FitnessScreen({ p }: P) {
  const days = [
    { d: "Mon", n: 21, done: true },
    { d: "Tue", n: 22, done: true },
    { d: "Wed", n: 23, today: true },
    { d: "Thu", n: 24 },
    { d: "Fri", n: 25 },
  ];
  return (
    <div className="flex h-full flex-col pt-[14%]" style={{ fontSize: "4cqw", background: p.bg, color: p.ink }}>
      <div className="px-[1.4em]">
        <p className="text-[0.75em] uppercase tracking-[0.18em] opacity-80">Week 23 · Strength</p>
        <p className="mt-[0.2em] text-[1.6em] font-semibold leading-[1.1] tracking-tight">
          Upper body,
          <br />
          your way.
        </p>
      </div>
      <div className="mt-[1em] flex gap-[0.45em] px-[1.2em]">
        {days.map((d) => (
          <div
            key={d.n}
            className="flex flex-1 flex-col items-center rounded-[0.9em] py-[0.6em]"
            style={{ background: d.today ? p.brand : p.surface, color: d.today ? "#111" : p.ink }}
          >
            <span className="text-[0.62em] opacity-80">{d.d}</span>
            <span className="text-[1em] font-semibold">{d.n}</span>
            <span className="mt-[0.2em] size-[0.35em] rounded-full" style={{ background: d.done ? p.brand : "transparent" }} />
          </div>
        ))}
      </div>

      <div className="mx-[1.2em] mt-[1em] flex items-center gap-[1em] rounded-[1.2em] p-[1.1em]" style={{ background: p.surface }}>
        <svg viewBox="0 0 40 40" className="size-[4.6em] -rotate-90">
          <circle cx="20" cy="20" r="16" stroke={p.soft} strokeWidth="5" fill="none" />
          <circle cx="20" cy="20" r="16" stroke={p.brand} strokeWidth="5" fill="none" strokeLinecap="round" strokeDasharray="100.5" strokeDashoffset="34" />
        </svg>
        <div>
          <p className="text-[1.6em] font-semibold leading-none">66%</p>
          <p className="mt-[0.3em] text-[0.72em] opacity-80">Weekly goal · 2 of 3 sessions</p>
        </div>
      </div>

      <p className="mt-[1.1em] px-[1.4em] text-[0.9em] font-semibold">Today · 45 min</p>
      <ul className="mt-[0.5em] flex flex-col gap-[0.45em] px-[1.2em]">
        {[
          ["Bench press", "4 × 8 · 60kg"],
          ["Pull-ups", "3 × 10"],
          ["Overhead press", "3 × 8 · 35kg"],
        ].map(([n, s], i) => (
          <li key={n} className="flex items-center justify-between rounded-[0.9em] px-[0.9em] py-[0.75em]" style={{ background: p.surface }}>
            <span className="flex items-center gap-[0.7em]">
              <span className="grid size-[1.9em] place-items-center rounded-full text-[0.7em] font-semibold" style={{ background: p.soft }}>
                {i + 1}
              </span>
              <span className="text-[0.82em] font-medium">{n}</span>
            </span>
            <span className="text-[0.7em] opacity-80">{s}</span>
          </li>
        ))}
      </ul>
      <div className="mt-auto px-[1.2em] pb-[2.2em]">
        <div className="flex h-[3.2em] items-center justify-center rounded-full text-[0.95em] font-semibold text-[#111]" style={{ background: p.brand }}>
          Start session
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Browser: Landing (Halcyon) ─────────────── */
export function LandingScreen({ p }: P) {
  return (
    <div className="absolute inset-0 flex flex-col" style={{ fontSize: "1.45cqw", background: p.bg, color: p.ink }}>
      <div className="flex items-center justify-between px-[3em] py-[1.6em]">
        <span className="flex items-center gap-[0.5em] font-semibold">
          <span className="size-[1.1em] rounded-full" style={{ background: p.brand }} /> Halcyon
        </span>
        <span className="flex gap-[2em] text-[0.85em] opacity-80">
          <span>Product</span>
          <span>Methodology</span>
          <span>Customers</span>
          <span>Pricing</span>
        </span>
        <span className="rounded-full px-[1em] py-[0.45em] text-[0.8em] font-semibold text-[#0F1B17]" style={{ background: p.brand }}>
          Book a demo
        </span>
      </div>
      <div className="grid flex-1 grid-cols-[1.1fr_1fr] gap-[3em] px-[3em] pt-[2em]">
        <div>
          <span className="inline-block rounded-full border px-[0.8em] py-[0.3em] text-[0.7em] opacity-80" style={{ borderColor: p.soft }}>
            ● Audit-ready since 2024
          </span>
          <p className="mt-[1em] font-serif text-[3.6em] leading-[1.02] tracking-[-0.02em]">
            Carbon accounting you can <em style={{ color: p.brand }}>actually</em> trust.
          </p>
          <p className="mt-[1.2em] max-w-[26em] text-[0.95em] leading-[1.6] opacity-80">
            Every number traced to its source. Every report ready for your auditor, your board and your customers.
          </p>
          <div className="mt-[1.8em] flex gap-[0.8em]">
            <span className="rounded-full px-[1.4em] py-[0.8em] text-[0.85em] font-semibold text-[#0F1B17]" style={{ background: p.brand }}>
              Book a demo →
            </span>
            <span className="rounded-full border px-[1.4em] py-[0.8em] text-[0.85em]" style={{ borderColor: p.soft }}>
              See methodology
            </span>
          </div>
        </div>
        <div className="relative">
          <div className="rounded-[1em] p-[1.4em]" style={{ background: p.surface, border: `1px solid ${p.soft}` }}>
            <div className="flex items-center justify-between text-[0.75em] opacity-80">
              <span>Scope 2 · Q3 2026</span>
              <span>Verified ✓</span>
            </div>
            <p className="mt-[0.6em] text-[2.4em] font-semibold tracking-tight">
              1,284 <span className="text-[0.4em] opacity-80">tCO₂e</span>
            </p>
            <svg viewBox="0 0 200 60" className="mt-[0.6em] w-full">
              <path d="M0 50 C 30 46, 40 30, 70 34 S 120 18, 150 22 S 185 8, 200 10" fill="none" stroke={p.brand} strokeWidth="2" />
              <path d="M0 50 C 30 46, 40 30, 70 34 S 120 18, 150 22 S 185 8, 200 10 V60 H0Z" fill={p.brand} opacity="0.12" />
            </svg>
            <ul className="mt-[1em] flex flex-col gap-[0.5em] text-[0.75em]">
              {[
                ["Lagos HQ · electricity", "412"],
                ["Data centers", "538"],
                ["Fleet charging", "334"],
              ].map(([a, b]) => (
                <li key={a} className="flex justify-between border-t pt-[0.5em]" style={{ borderColor: p.soft }}>
                  <span className="opacity-80">{a}</span>
                  <span className="font-mono">{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-[3em] border-t px-[3em] py-[1.4em] text-[0.85em] font-semibold opacity-80" style={{ borderColor: p.soft }}>
        <span>NORTHWIND</span>
        <span className="font-serif italic">Lumen&amp;Co</span>
        <span>ORBIT</span>
        <span className="font-mono">meridian</span>
      </div>
    </div>
  );
}

/* ─────────────── Browser: Editorial (Fieldwork) ─────────────── */
export function EditorialScreen({ p }: P) {
  return (
    <div className="absolute inset-0 flex flex-col" style={{ fontSize: "1.45cqw", background: p.bg, color: p.ink }}>
      <div className="flex items-center justify-between border-b px-[3em] py-[1.2em]" style={{ borderColor: p.soft }}>
        <span className="font-serif text-[1.5em] italic">Fieldwork Journal</span>
        <span className="flex gap-[2em] font-mono text-[0.7em] uppercase tracking-[0.15em] opacity-80">
          <span>Essays</span>
          <span>Plates</span>
          <span>Archive</span>
        </span>
      </div>
      <div className="grid flex-1 grid-cols-[1fr_1.1fr] gap-[3em] px-[3em] pt-[2.5em]">
        <div>
          <p className="font-mono text-[0.7em] uppercase tracking-[0.15em]" style={{ color: p.brand }}>
            Essay No. 14 · 18 min read
          </p>
          <p className="mt-[0.8em] font-serif text-[3.4em] leading-[1.02] tracking-[-0.02em]">On building slowly in a fast city</p>
          <p className="mt-[1.2em] text-[0.95em] leading-[1.7] opacity-80">
            The best rooms in Lagos were not designed for air-conditioning. They were designed for wind, shade and the long afternoon.
          </p>
          <div className="mt-[1.4em] flex flex-col gap-[0.6em]">
            {[100, 94, 98, 70].map((w, i) => (
              <span key={i} className="h-[0.5em] rounded-full" style={{ width: `${w}%`, background: p.soft }} />
            ))}
          </div>
        </div>
        <div className="relative overflow-hidden rounded-[0.4em]" style={{ background: `linear-gradient(160deg, ${p.soft}, #C9B79C 55%, ${p.brand})` }}>
          <div className="absolute inset-x-[12%] bottom-0 top-[22%] rounded-t-full border-[0.5em] border-white/50" />
          <div className="absolute inset-x-[30%] bottom-0 top-[48%] rounded-t-full bg-white/30" />
          <span className="absolute bottom-[1em] left-[1em] font-mono text-[0.65em] uppercase tracking-[0.15em] text-white/90">Plate 03 — Courtyard</span>
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Browser: Dashboard (Northwind) ─────────────── */
export function DashboardScreen({ p }: P) {
  const rows = [
    ["NW-2048", "Lagos → Abuja", "On time", "#0B5E57", "#CCEAE6"],
    ["NW-2051", "Accra → Lomé", "Delayed 2h", "#92400E", "#FDECC8"],
    ["NW-2055", "Kano → Lagos", "On time", "#0B5E57", "#CCEAE6"],
    ["NW-2060", "Ibadan → Ilorin", "Needs action", "#991B1B", "#FDE0E0"],
    ["NW-2062", "Abuja → Jos", "On time", "#0B5E57", "#CCEAE6"],
  ];
  return (
    <div className="absolute inset-0 grid grid-cols-[14em_1fr]" style={{ fontSize: "1.3cqw", background: p.bg, color: p.ink }}>
      <aside className="flex flex-col gap-[0.4em] border-r p-[1.4em]" style={{ borderColor: "#E5E7EB", background: p.surface }}>
        <span className="mb-[1em] flex items-center gap-[0.5em] font-semibold">
          <span className="size-[1.2em] rounded-[0.3em]" style={{ background: p.brand }} /> Northwind
        </span>
        {["Overview", "Shipments", "Fleet", "Drivers", "Reports"].map((x, i) => (
          <span key={x} className="rounded-[0.5em] px-[0.8em] py-[0.55em] text-[0.85em]" style={i === 1 ? { background: p.soft, color: p.brand, fontWeight: 600 } : { opacity: 0.6 }}>
            {x}
          </span>
        ))}
      </aside>
      <main className="p-[1.8em]">
        <div className="flex items-center justify-between">
          <p className="text-[1.4em] font-semibold tracking-tight">Shipments</p>
          <span className="rounded-[0.5em] px-[0.9em] py-[0.45em] text-[0.8em] font-semibold text-white" style={{ background: p.brand }}>
            + New dispatch
          </span>
        </div>
        <div className="mt-[1.2em] grid grid-cols-4 gap-[0.8em]">
          {[
            ["In transit", "128"],
            ["On time", "94.2%"],
            ["Delayed", "7"],
            ["Needs action", "2"],
          ].map(([l, v], i) => (
            <div key={l} className="rounded-[0.8em] border p-[1em]" style={{ borderColor: "#E5E7EB", background: p.surface }}>
              <p className="text-[0.75em] opacity-80">{l}</p>
              <p className="mt-[0.3em] text-[1.6em] font-semibold tracking-tight" style={i === 3 ? { color: "#B91C1C" } : undefined}>
                {v}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-[1.2em] overflow-hidden rounded-[0.8em] border" style={{ borderColor: "#E5E7EB", background: p.surface }}>
          {rows.map(([id, route, s, c, bg], i) => (
            <div key={id} className="grid grid-cols-[1fr_1.6fr_1fr] items-center px-[1.2em] py-[0.75em] text-[0.82em]" style={{ borderTop: i ? "1px solid #F1F1EF" : undefined }}>
              <span className="font-mono opacity-80">{id}</span>
              <span>{route}</span>
              <span className="justify-self-end rounded-full px-[0.7em] py-[0.2em] text-[0.85em] font-semibold" style={{ color: c, background: bg }}>
                {s}
              </span>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

/* ─────────────── System: Tokens sheet (Granite) ─────────────── */
export function TokensScreen({ p }: P) {
  const swatches = ["#141413", "#3F3F3B", "#8E8D86", "#E5E4DF", p.brand, "#93B4F8", p.soft, "#16A34A", "#E14D2A"];
  return (
    <div className="absolute inset-0 grid grid-cols-[1.15fr_1fr] gap-[1.6em] p-[2.4em]" style={{ fontSize: "1.4cqw", background: p.bg, color: p.ink }}>
      <div className="flex flex-col gap-[1.4em]">
        <div>
          <p className="font-mono text-[0.7em] uppercase tracking-[0.18em] opacity-80">Granite / Foundations</p>
          <p className="mt-[0.3em] text-[2.2em] font-semibold tracking-tight">Color</p>
        </div>
        <div className="grid grid-cols-9 gap-[0.4em]">
          {swatches.map((c) => (
            <div key={c} className="flex flex-col gap-[0.3em]">
              <span className="aspect-[3/4] rounded-[0.5em] border border-black/5" style={{ background: c }} />
              <span className="font-mono text-[0.5em] opacity-80">{c.replace("#", "").slice(0, 6)}</span>
            </div>
          ))}
        </div>
        <div className="rounded-[0.9em] p-[1.2em]" style={{ background: p.surface }}>
          <p className="font-mono text-[0.65em] uppercase tracking-[0.18em] opacity-80">Type scale</p>
          <div className="mt-[0.6em] flex items-end gap-[1em]">
            <span className="text-[3.4em] font-semibold leading-none tracking-tight">Aa</span>
            <span className="text-[2.2em] font-semibold leading-none">Aa</span>
            <span className="text-[1.5em] font-medium leading-none">Aa</span>
            <span className="text-[1em] leading-none">Aa</span>
            <span className="text-[0.75em] leading-none opacity-80">Aa</span>
          </div>
        </div>
        <div className="flex items-end gap-[0.5em]">
          {[4, 8, 12, 16, 24, 32, 48].map((s) => (
            <div key={s} className="flex flex-col items-center gap-[0.3em]">
              <span className="rounded-[0.15em]" style={{ width: `${s / 10}em`, height: `${s / 10}em`, background: p.brand, opacity: 0.85 }} />
              <span className="font-mono text-[0.5em] opacity-80">{s}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-[0.9em] rounded-[1em] p-[1.4em]" style={{ background: p.surface }}>
        <p className="font-mono text-[0.65em] uppercase tracking-[0.18em] opacity-80">Components</p>
        <div className="flex flex-wrap gap-[0.5em]">
          <span className="rounded-[0.6em] px-[1em] py-[0.6em] text-[0.8em] font-semibold text-white" style={{ background: p.brand }}>Primary</span>
          <span className="rounded-[0.6em] border bg-white px-[1em] py-[0.6em] text-[0.8em] font-semibold" style={{ borderColor: "#D6D4CC" }}>Secondary</span>
          <span className="rounded-[0.6em] px-[1em] py-[0.6em] text-[0.8em] font-semibold" style={{ color: p.brand }}>Ghost</span>
        </div>
        <div className="rounded-[0.6em] border bg-white px-[0.9em] py-[0.65em] text-[0.8em]" style={{ borderColor: p.brand, boxShadow: `0 0 0 0.25em ${p.soft}` }}>
          <span className="opacity-80">you@company.com</span>
        </div>
        <div className="flex items-center justify-between rounded-[0.6em] bg-white px-[0.9em] py-[0.7em] text-[0.8em]">
          <span>Email updates</span>
          <span className="flex h-[1.3em] w-[2.3em] items-center justify-end rounded-full p-[0.15em]" style={{ background: p.brand }}>
            <span className="size-[1em] rounded-full bg-white" />
          </span>
        </div>
        <div className="flex items-center gap-[0.5em] rounded-[0.6em] bg-white px-[0.9em] py-[0.7em] text-[0.8em]">
          <span className="grid size-[1.2em] place-items-center rounded-[0.3em] text-[0.7em] text-white" style={{ background: p.brand }}>✓</span>
          Accept terms
        </div>
        <div className="flex gap-[0.4em]">
          {["Success", "Warning", "Error"].map((b, i) => (
            <span
              key={b}
              className="rounded-full px-[0.7em] py-[0.25em] text-[0.65em] font-semibold"
              style={{ color: ["#166534", "#854D0E", "#991B1B"][i], background: ["#DCFCE7", "#FEF9C3", "#FEE2E2"][i] }}
            >
              {b}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Wireframes (for before/after) ─────────────── */
/** `paper`: drawn straight onto a ruled sketch card (no screen background, no status-bar gap) */
export function PhoneWireframe({ paper = false }: { paper?: boolean }) {
  return (
    <div
      className={cn("relative flex h-full flex-col gap-[0.8em] px-[1.2em]", paper ? "bg-transparent pt-[2%]" : "bg-[#FBFAF7] pt-[14%]")}
      style={{ fontSize: "4cqw" }}
    >
      <div className="flex items-center justify-between">
        <span className="h-[1.2em] w-[45%] rounded border-[0.12em] border-dashed border-ink/30" />
        <span className="size-[2.2em] rounded-full border-[0.12em] border-dashed border-ink/30" />
      </div>
      <div className="h-[9em] rounded-[1em] border-[0.12em] border-dashed border-ink/30 p-[1em]">
        <span className="block h-[0.8em] w-[40%] rounded bg-ink/10" />
        <span className="mt-[0.6em] block h-[1.6em] w-[65%] rounded bg-ink/15" />
      </div>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-[0.7em] rounded-[0.8em] border-[0.12em] border-dashed border-ink/25 p-[0.7em]">
          <span className="size-[1.8em] rounded-[0.5em] bg-ink/10" />
          <span className="flex-1">
            <span className="block h-[0.6em] w-[60%] rounded bg-ink/15" />
            <span className="mt-[0.4em] block h-[0.5em] w-[35%] rounded bg-ink/10" />
          </span>
        </div>
      ))}
      <span className="mb-[2.2em] mt-auto block h-[3em] rounded-full border-[0.12em] border-dashed border-ink/40" />
      <span className="pointer-events-none absolute right-[8%] top-[30%] rotate-[-8deg] font-hand text-[1.2em] text-accent">CTA bigger?</span>
    </div>
  );
}

export function BrowserWireframe({ paper = false }: { paper?: boolean }) {
  return (
    <div className={cn("absolute inset-0 flex flex-col gap-[1.4em] p-[3em]", paper ? "bg-transparent" : "bg-[#FBFAF7]")} style={{ fontSize: "1.45cqw" }}>
      <div className="flex items-center justify-between">
        <span className="h-[1em] w-[8em] rounded bg-ink/15" />
        <span className="flex gap-[1.2em]">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="h-[0.6em] w-[4em] rounded bg-ink/10" />
          ))}
        </span>
        <span className="h-[2em] w-[7em] rounded-full border-[0.12em] border-dashed border-ink/40" />
      </div>
      <div className="grid flex-1 grid-cols-2 gap-[3em]">
        <div className="flex flex-col gap-[0.8em] pt-[2em]">
          <span className="h-[2.2em] w-[90%] rounded bg-ink/15" />
          <span className="h-[2.2em] w-[70%] rounded bg-ink/15" />
          <span className="mt-[0.6em] h-[0.7em] w-[80%] rounded bg-ink/10" />
          <span className="h-[0.7em] w-[60%] rounded bg-ink/10" />
          <span className="mt-[1em] flex gap-[0.8em]">
            <span className="h-[2.6em] w-[9em] rounded-full border-[0.12em] border-dashed border-ink/40" />
            <span className="h-[2.6em] w-[9em] rounded-full border-[0.12em] border-dashed border-ink/25" />
          </span>
        </div>
        <div className="relative rounded-[1em] border-[0.12em] border-dashed border-ink/30">
          <span className="absolute inset-0 m-auto h-px w-full rotate-[32deg] bg-ink/15" />
          <span className="absolute inset-0 m-auto h-px w-full -rotate-[32deg] bg-ink/15" />
          <span className="absolute bottom-[1em] right-[1em] -rotate-6 font-hand text-[1.6em] text-accent">proof goes here</span>
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Phone: Campus super-app (INSIDE!) ─────────────── */
export function CampusScreen({ p }: P) {
  const posts = [
    { n: "Inside OAU!", h: "@insideoau", t: "2m", body: "Exam timetable for Rain semester is out. Check the Library tab for your faculty’s PDF.", tag: "Academics", likes: "1.2k" },
    { n: "Tobi A.", h: "@tobi_builds", t: "18m", body: "Who’s going to the NACOS tech week? Tickets are ₦50 on INSIDE!", tag: "Events", likes: "248" },
    { n: "Delphi AI", h: "@delphi", t: "1h", body: "Stuck on CSC 201? Ask me to explain recursion with an example.", tag: "AI tutor", likes: "96" },
    { n: "Market", h: "@insidemarket", t: "2h", body: "Fairly used HP laptop, 8GB RAM. Pickup at Moremi Hall. ₦145k, slightly negotiable.", tag: "Marketplace", likes: "61" },
    { n: "Ada O.", h: "@ada_writes", t: "3h", body: "Just used the CGPA calculator. I need a 4.5 this semester to make first class. We move.", tag: "CGPA", likes: "312" },
  ];
  return (
    <div className="flex h-full flex-col pt-[14%]" style={{ fontSize: "4cqw", background: p.bg, color: p.ink }}>
      <div className="flex items-center justify-between px-[1.3em]">
        <p className="text-[1.45em] font-black tracking-[-0.03em]">INSIDE!</p>
        <span className="rounded-full px-[0.8em] py-[0.3em] text-[0.62em] font-semibold" style={{ background: p.soft }}>
          OAU · Ile-Ife
        </span>
      </div>
      <div className="mt-[0.9em] flex gap-[1.1em] border-b px-[1.3em] text-[0.78em] font-semibold" style={{ borderColor: p.soft }}>
        {["For you", "Campus", "Library", "Market"].map((t, i) => (
          <span key={t} className={cn("pb-[0.55em]", i === 0 ? "border-b-2" : "opacity-55")} style={{ borderColor: p.brand }}>
            {t}
          </span>
        ))}
      </div>
      <ul className="flex-1 overflow-hidden">
        {posts.map((q) => (
          <li key={q.h} className="flex gap-[0.7em] border-b px-[1.3em] py-[0.85em]" style={{ borderColor: p.soft }}>
            <span className="grid size-[2.2em] shrink-0 place-items-center rounded-full text-[0.8em] font-bold" style={{ background: p.soft }}>
              {q.n[0]}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[0.72em]">
                <b>{q.n}</b> <span className="opacity-55">{q.h} · {q.t}</span>
              </span>
              <span className="mt-[0.2em] block text-[0.78em] leading-[1.35]">{q.body}</span>
              <span className="mt-[0.5em] flex items-center gap-[1em] text-[0.62em] opacity-60">
                <span className="rounded-full border px-[0.6em] py-[0.1em]" style={{ borderColor: p.soft }}>
                  {q.tag}
                </span>
                <span>♥ {q.likes}</span>
              </span>
            </span>
          </li>
        ))}
      </ul>
      <div className="mx-[1.1em] mb-[0.8em] flex items-center gap-[0.7em] rounded-[1em] p-[0.8em]" style={{ background: p.surface, border: `1px solid ${p.soft}` }}>
        <span className="grid size-[2.4em] place-items-center rounded-[0.5em] text-[0.7em] font-black" style={{ background: p.brand, color: p.bg }}>
          QR
        </span>
        <span className="flex-1 text-[0.72em] leading-tight">
          <b className="block">Tech Week 2026</b>
          <span className="opacity-60">Your ticket · Hall B, 10am</span>
        </span>
        <span className="text-[0.7em] font-bold">₦50</span>
      </div>
      <div className="flex justify-around border-t px-[1em] pb-[2em] pt-[0.7em] text-[0.58em] font-semibold" style={{ borderColor: p.soft }}>
        {["Feed", "Library", "CGPA", "Delphi", "Tickets"].map((t, i) => (
          <span key={t} className={i === 0 ? "" : "opacity-50"}>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ─────────────── Phone: CBT exam (UTME PrepGrid) ─────────────── */
export function ExamScreen({ p }: P) {
  const options = ["Mitochondria", "Ribosome", "Golgi apparatus", "Nucleus"];
  return (
    <div className="flex h-full flex-col pt-[14%]" style={{ fontSize: "4cqw", background: p.bg, color: p.ink }}>
      <div className="flex items-center justify-between px-[1.3em]">
        <span className="text-[0.75em] font-semibold opacity-70">UTME mock · Biology</span>
        <span className="rounded-full px-[0.8em] py-[0.3em] font-mono text-[0.75em] font-bold" style={{ background: p.brand, color: p.bg }}>
          ⏱ 01:42:18
        </span>
      </div>
      <div className="mx-[1.3em] mt-[0.8em] h-[0.35em] overflow-hidden rounded-full" style={{ background: p.soft }}>
        <div className="h-full w-[46%] rounded-full" style={{ background: p.brand }} />
      </div>
      <p className="mt-[1.1em] px-[1.3em] text-[0.7em] font-bold uppercase tracking-[0.12em] opacity-60">Question 23 of 50</p>
      <p className="mt-[0.4em] px-[1.3em] text-[1.05em] font-semibold leading-[1.35]">Which organelle is known as the powerhouse of the cell?</p>
      <ul className="mt-[1em] flex flex-col gap-[0.5em] px-[1.2em]">
        {options.map((o, i) => (
          <li
            key={o}
            className="flex items-center gap-[0.7em] rounded-[0.8em] border px-[0.8em] py-[0.7em] text-[0.82em]"
            style={i === 0 ? { background: p.brand, color: p.bg, borderColor: p.brand } : { background: p.surface, borderColor: p.soft }}
          >
            <span className="grid size-[1.7em] place-items-center rounded-full border text-[0.8em] font-bold" style={{ borderColor: i === 0 ? p.bg : p.soft }}>
              {"ABCD"[i]}
            </span>
            {o}
          </li>
        ))}
      </ul>
      <div className="mt-[1em] grid grid-cols-10 gap-[0.3em] px-[1.3em]">
        {Array.from({ length: 30 }, (_, i) => (
          <span
            key={i}
            className="grid aspect-square place-items-center rounded-[0.25em] text-[0.45em] font-semibold"
            style={i < 22 ? { background: p.brand, color: p.bg } : i === 22 ? { border: `1.5px solid ${p.brand}` } : { background: p.soft }}
          >
            {i + 1}
          </span>
        ))}
      </div>
      <div className="mt-auto flex items-center justify-between gap-[0.6em] px-[1.2em] pb-[2.2em]">
        <span className="flex-1 rounded-full border py-[0.8em] text-center text-[0.8em] font-semibold" style={{ borderColor: p.soft }}>
          ← Previous
        </span>
        <span className="flex-1 rounded-full py-[0.8em] text-center text-[0.8em] font-semibold" style={{ background: p.brand, color: p.bg }}>
          Next →
        </span>
      </div>
      <p className="-mt-[1.7em] pb-[0.6em] text-center text-[0.55em] opacity-50">Saved offline · syncs when you&apos;re back online</p>
    </div>
  );
}

/* ─────────────── Browser: Onchain IOUs (Squared) ─────────────── */
export function LedgerScreen({ p }: P) {
  const rows = [
    { who: "0x4f…a91c", what: "Lunch at Ife Grill", amt: "12.5 MON", s: "Owes you", c: "#3DDC97" },
    { who: "0x9b…22e0", what: "Hackathon cab split", amt: "4.0 MON", s: "You owe", c: "#FF8A65" },
    { who: "0x17…c3d4", what: "Shared hosting", amt: "20.0 MON", s: "Settled ✓", c: "#9AA0A6" },
  ];
  return (
    <div className="absolute inset-0 flex flex-col" style={{ fontSize: "1.45cqw", background: p.bg, color: p.ink }}>
      <div className="flex items-center justify-between border-b px-[3em] py-[1.3em]" style={{ borderColor: p.soft }}>
        <span className="flex items-center gap-[0.5em] text-[1.25em] font-black tracking-tight">
          <span className="grid size-[1.2em] place-items-center rounded-[0.25em] text-[0.7em]" style={{ background: p.brand, color: p.bg }}>
            ²
          </span>
          Squared
        </span>
        <span className="flex items-center gap-[1.4em] text-[0.8em]">
          <span className="opacity-60">Monad Testnet</span>
          <span className="rounded-full border px-[1em] py-[0.4em] font-mono font-semibold" style={{ borderColor: p.soft }}>
            ● 0x8c…7f12
          </span>
        </span>
      </div>
      <div className="grid flex-1 grid-cols-[1fr_1.5fr] gap-[2.4em] px-[3em] py-[2em]">
        <div className="flex flex-col gap-[1em]">
          <div className="rounded-[1em] p-[1.4em]" style={{ background: p.surface, border: `1px solid ${p.soft}` }}>
            <p className="text-[0.75em] opacity-60">Net balance</p>
            <p className="mt-[0.3em] text-[2.6em] font-semibold tracking-tight">+8.5 <span className="text-[0.4em] opacity-60">MON</span></p>
            <p className="mt-[0.3em] text-[0.75em] opacity-60">2 open IOUs · 1 settled</p>
          </div>
          <div className="rounded-[1em] p-[1.4em]" style={{ background: p.surface, border: `1px solid ${p.soft}` }}>
            <p className="text-[0.9em] font-semibold">New IOU</p>
            <div className="mt-[0.8em] rounded-[0.5em] border px-[0.8em] py-[0.6em] text-[0.75em] opacity-70" style={{ borderColor: p.soft }}>
              Friend&apos;s wallet or ENS
            </div>
            <div className="mt-[0.5em] rounded-[0.5em] border px-[0.8em] py-[0.6em] text-[0.75em] opacity-70" style={{ borderColor: p.soft }}>
              What&apos;s it for?
            </div>
            <div className="mt-[0.8em] rounded-full py-[0.7em] text-center text-[0.8em] font-semibold" style={{ background: p.brand, color: p.bg }}>
              Record on-chain
            </div>
          </div>
        </div>
        <div className="rounded-[1em] p-[1.4em]" style={{ background: p.surface, border: `1px solid ${p.soft}` }}>
          <div className="flex items-center justify-between">
            <p className="text-[0.95em] font-semibold">Your IOUs</p>
            <p className="text-[0.7em] opacity-60">Confirmed in under a second</p>
          </div>
          <ul className="mt-[1em] flex flex-col">
            {rows.map((r) => (
              <li key={r.who} className="flex items-center gap-[1em] border-t py-[0.9em] text-[0.8em]" style={{ borderColor: p.soft }}>
                <span className="grid size-[2.2em] place-items-center rounded-full font-mono text-[0.75em]" style={{ background: p.soft }}>
                  {r.who.slice(2, 4)}
                </span>
                <span className="flex-1">
                  <b className="block">{r.what}</b>
                  <span className="font-mono text-[0.85em] opacity-60">{r.who}</span>
                </span>
                <span className="text-right">
                  <b className="block font-mono">{r.amt}</b>
                  <span className="text-[0.85em]" style={{ color: r.c }}>
                    {r.s}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Browser: Fashion show voting (Crème de la Style) ─────────────── */
export function VotingScreen({ p }: P) {
  const people = [
    { n: "Adaeze O.", d: "Pharmacy", v: 1284, w: 92 },
    { n: "Tolu B.", d: "Law", v: 1105, w: 79 },
    { n: "Ifeoluwa K.", d: "Fine Arts", v: 968, w: 69 },
    { n: "Chidi E.", d: "Engineering", v: 742, w: 53 },
  ];
  return (
    <div className="absolute inset-0 flex flex-col" style={{ fontSize: "1.45cqw", background: p.bg, color: p.ink }}>
      <div className="flex items-center justify-between border-b px-[3em] py-[1.3em]" style={{ borderColor: p.soft }}>
        <span className="font-serif text-[1.35em] italic tracking-tight">Crème de la Style</span>
        <span className="flex items-center gap-[2em] text-[0.8em] opacity-70">
          <span>Contestants</span>
          <span>Vote</span>
          <span>Schedule</span>
        </span>
        <span className="rounded-full px-[1.2em] py-[0.5em] text-[0.8em] font-semibold" style={{ background: p.brand, color: p.bg }}>
          Buy ticket
        </span>
      </div>
      <div className="grid flex-1 grid-cols-[1.4fr_1fr] gap-[2.4em] px-[3em] py-[2em]">
        <div>
          <div className="flex items-baseline justify-between">
            <p className="font-serif text-[2em] leading-none">Live leaderboard</p>
            <span className="flex items-center gap-[0.4em] text-[0.75em] font-semibold">
              <span className="size-[0.6em] rounded-full bg-[#E5484D]" /> Voting closes in 02:14:09
            </span>
          </div>
          <ul className="mt-[1.4em] flex flex-col gap-[0.9em]">
            {people.map((x, i) => (
              <li key={x.n} className="flex items-center gap-[1em]">
                <span className="w-[1.4em] font-serif text-[1.2em] italic opacity-60">{i + 1}</span>
                <span className="size-[2.6em] shrink-0 rounded-full" style={{ background: `linear-gradient(135deg, ${p.soft}, ${p.surface})`, border: `1px solid ${p.soft}` }} />
                <span className="flex-1">
                  <span className="flex justify-between text-[0.85em]">
                    <b>
                      {x.n} <span className="font-normal opacity-60">· {x.d}</span>
                    </b>
                    <span className="font-mono">{x.v.toLocaleString()} votes</span>
                  </span>
                  <span className="mt-[0.4em] block h-[0.5em] overflow-hidden rounded-full" style={{ background: p.soft }}>
                    <span className="block h-full rounded-full" style={{ width: `${x.w}%`, background: p.brand }} />
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-[1em] p-[1.4em]" style={{ background: p.surface, border: `1px solid ${p.soft}` }}>
          <p className="text-[0.95em] font-semibold">Vote for Adaeze</p>
          <div className="mt-[1em] grid grid-cols-3 gap-[0.5em] text-center text-[0.8em]">
            {["5 votes", "20 votes", "50 votes"].map((v, i) => (
              <span key={v} className="rounded-[0.5em] border py-[0.6em]" style={i === 1 ? { background: p.brand, color: p.bg, borderColor: p.brand } : { borderColor: p.soft }}>
                {v}
              </span>
            ))}
          </div>
          <p className="mt-[1em] text-[0.75em] opacity-60">Pay with card, transfer or USSD</p>
          <div className="mt-[1em] rounded-full py-[0.75em] text-center text-[0.85em] font-semibold" style={{ background: p.brand, color: p.bg }}>
            Pay ₦2,000 with Paystack
          </div>
          <p className="mt-[0.8em] text-center text-[0.7em] opacity-60">Votes count the moment payment clears</p>
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Browser: Student support (OSCESS) ─────────────── */
export function SupportScreen({ p }: P) {
  return (
    <div className="absolute inset-0 flex flex-col" style={{ fontSize: "1.45cqw", background: p.bg, color: p.ink }}>
      <div className="flex items-center justify-between px-[3em] py-[1.3em]">
        <span className="text-[1.2em] font-bold tracking-tight">OSCESS</span>
        <span className="flex gap-[2em] text-[0.8em] opacity-70">
          <span>Get help</span>
          <span>Peer support</span>
          <span>Resources</span>
        </span>
        <span className="rounded-full bg-[#C2362F] px-[1.2em] py-[0.5em] text-[0.8em] font-semibold text-white">Emergency</span>
      </div>
      <div className="px-[3em] pt-[1.2em]">
        <p className="text-[2.7em] font-semibold leading-[1.08] tracking-[-0.02em]">
          You don&apos;t have to
          <br />
          handle this alone.
        </p>
        <p className="mt-[0.8em] max-w-[30em] text-[0.95em] leading-[1.6] opacity-70">Pick what you need right now. Everything here is free and confidential for students.</p>
      </div>
      <div className="mt-[1.8em] grid grid-cols-3 gap-[1.2em] px-[3em]">
        {[
          { t: "I need help now", d: "Campus security, clinic and helplines, one tap to call.", strong: true },
          { t: "Talk to someone", d: "Join a moderated peer-support room, anonymously.", strong: false },
          { t: "Find guidance", d: "Step-by-step help for exams, health and money stress.", strong: false },
        ].map((c) => (
          <div
            key={c.t}
            className="rounded-[1em] p-[1.3em]"
            style={c.strong ? { background: p.brand, color: p.bg } : { background: p.surface, border: `1px solid ${p.soft}` }}
          >
            <p className="text-[1.05em] font-semibold">{c.t}</p>
            <p className="mt-[0.5em] text-[0.78em] leading-[1.5] opacity-75">{c.d}</p>
            <p className="mt-[1em] text-[0.8em] font-semibold">Open →</p>
          </div>
        ))}
      </div>
      <div className="mx-[3em] mt-auto mb-[1.6em] flex items-center justify-between rounded-[0.8em] px-[1.3em] py-[0.9em] text-[0.8em]" style={{ background: p.soft }}>
        <span>
          <b>Health Centre</b> <span className="opacity-60">· open 24 hours</span>
        </span>
        <span className="font-mono font-semibold">Call · Directions</span>
      </div>
    </div>
  );
}
