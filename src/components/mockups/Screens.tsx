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
