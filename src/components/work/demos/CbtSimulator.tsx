"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, CloudOff, Info, RefreshCw, Wifi, X } from "lucide-react";
import { cn } from "@/lib/utils";

/** Three sample questions written for this demo (not from the real question bank). */
const QUESTIONS = [
  {
    subject: "Use of English",
    text: "Choose the option nearest in meaning to the word in capitals: The manager's explanation was LUCID.",
    options: ["confusing", "clear", "lengthy", "angry"],
    answer: 1,
  },
  {
    subject: "Mathematics",
    text: "If 2x + 3 = 11, what is the value of x?",
    options: ["3", "4", "5", "7"],
    answer: 1,
  },
  {
    subject: "Physics",
    text: "What is the SI unit of force?",
    options: ["Joule", "Watt", "Newton", "Pascal"],
    answer: 2,
  },
];

const SECONDS = 90;
const LETTERS = ["A", "B", "C", "D"];
const STORE = "cbt-demo-answers";

type Phase = "ready" | "running" | "done";
/** "online": saved; "offline": kept on this device; "syncing" → "synced" when the connection comes back */
type Net = "online" | "offline" | "syncing" | "synced";

const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

/**
 * A three-question mock in the style of UTME PrepGrid: a countdown that runs off a fixed end time
 * (so it can't drift or be paused by a slow phone), instant grading, and answers that queue on the
 * device while offline and sync when the connection returns. Nothing leaves the browser: "sync"
 * here only moves the queue into the saved answers. "Pretend I'm offline" lets you try it without
 * switching off your data.
 */
export function CbtSimulator() {
  const [phase, setPhase] = useState<Phase>("ready");
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() => QUESTIONS.map(() => null));
  const [left, setLeft] = useState(SECONDS);
  const [net, setNet] = useState<Net>("online");
  const [queued, setQueued] = useState(0);
  const [pretend, setPretend] = useState(false);
  const endsAt = useRef(0);
  const queue = useRef<{ q: number; a: number }[]>([]);

  const offline = useCallback(() => pretend || (typeof navigator !== "undefined" && !navigator.onLine), [pretend]);

  // flush the queue once we're back online
  const sync = useCallback(() => {
    if (!queue.current.length) return setNet("online");
    setNet("syncing");
    window.setTimeout(() => {
      try {
        localStorage.setItem(STORE, JSON.stringify(queue.current));
      } catch {
        /* storage full or blocked: the answers are still in memory */
      }
      setQueued(queue.current.length);
      queue.current = [];
      setNet("synced");
    }, 700);
  }, []);

  useEffect(() => {
    const goOff = () => setNet("offline");
    const goOn = () => !pretend && sync();
    window.addEventListener("offline", goOff);
    window.addEventListener("online", goOn);
    if (!navigator.onLine) goOff(); // already offline when the page opened
    return () => {
      window.removeEventListener("offline", goOff);
      window.removeEventListener("online", goOn);
    };
  }, [pretend, sync]);

  const submit = useCallback(() => setPhase("done"), []);

  // the countdown reads the clock each tick instead of counting ticks
  useEffect(() => {
    if (phase !== "running") return;
    const tick = () => {
      const s = Math.max(0, Math.ceil((endsAt.current - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) submit();
    };
    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [phase, submit]);

  const start = () => {
    endsAt.current = Date.now() + SECONDS * 1000;
    setLeft(SECONDS);
    setAnswers(QUESTIONS.map(() => null));
    setCurrent(0);
    queue.current = [];
    setQueued(0);
    setPhase("running");
  };

  const pick = (a: number) => {
    if (phase !== "running") return;
    setAnswers((prev) => prev.map((x, i) => (i === current ? a : x)));
    if (offline()) {
      // no connection: the answer joins the queue on this device
      queue.current = [...queue.current.filter((x) => x.q !== current), { q: current, a }];
      setNet("offline");
      setQueued(queue.current.length);
    } else {
      // online: saved straight away
      queue.current = [];
      setQueued(0);
      setNet("online");
    }
  };

  const togglePretend = () => {
    const next = !pretend;
    setPretend(next);
    if (next) setNet("offline");
    else if (navigator.onLine) sync();
  };

  const score = answers.reduce<number>((n, a, i) => n + (a === QUESTIONS[i].answer ? 1 : 0), 0);
  const q = QUESTIONS[current];
  const answered = answers.filter((a) => a !== null).length;
  const urgent = phase === "running" && left <= 15;

  return (
    <div className="overflow-hidden rounded-[22px] border border-rule-strong bg-[#F9FBFC] shadow-[0_18px_34px_-22px_rgba(27,35,51,0.55)]">
      {/* exam bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6EFFD] bg-white px-5 py-3.5 sm:px-6">
        <div>
          <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#3C82F5]">Mock CBT · demo</p>
          <p className="font-display text-[17px] font-semibold text-[#0F172A]">
            {phase === "done" ? "Results" : `${q.subject} · question ${current + 1} of ${QUESTIONS.length}`}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <NetBadge net={net} queued={queued} />
          <span
            role="timer"
            aria-label={`Time left ${clock(left)}`}
            className={cn(
              "rounded-[10px] px-3 py-1.5 font-mono text-[17px] font-bold tabular-nums transition-colors",
              urgent ? "bg-crimson text-white" : "bg-[#E6EFFD] text-[#0F172A]",
            )}
          >
            {clock(left)}
          </span>
        </div>
      </div>

      <div className="p-5 sm:p-7">
        {phase === "ready" && (
          <div className="flex flex-col items-start gap-4 py-4">
            <p className="max-w-xl text-[17px] leading-relaxed text-[#0F172A]">
              Three questions, {SECONDS} seconds. Answers are graded the moment you submit, and they keep saving on your device if your connection drops.
            </p>
            <button
              type="button"
              onClick={start}
              className="inline-flex h-12 items-center gap-2 rounded-[12px] bg-[#3C82F5] px-6 font-display text-[17px] font-semibold text-white shadow-[0_3px_0_#255DBA] transition-transform active:translate-y-[2px]"
            >
              Start the mock
            </button>
          </div>
        )}

        {phase === "running" && (
          <>
            <p className="max-w-2xl text-[18px] font-semibold leading-relaxed text-[#0F172A]">{q.text}</p>
            <div role="radiogroup" aria-label="Options" className="mt-5 grid gap-2.5 sm:grid-cols-2">
              {q.options.map((o, i) => {
                const on = answers[current] === i;
                return (
                  <button
                    key={o}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => pick(i)}
                    className={cn(
                      "flex items-center gap-3 rounded-[12px] border-[1.5px] bg-white px-4 py-3 text-left text-[16px] font-semibold text-[#0F172A] transition-colors",
                      on ? "border-[#3C82F5] bg-[#E6EFFD]" : "border-[#D7E2F3] hover:border-[#3C82F5]/60",
                    )}
                  >
                    <span className={cn("grid size-7 shrink-0 place-items-center rounded-full text-[14px] font-bold", on ? "bg-[#3C82F5] text-white" : "bg-[#E6EFFD] text-[#3C82F5]")}>
                      {LETTERS[i]}
                    </span>
                    {o}
                  </button>
                );
              })}
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2" aria-label="Questions">
                {QUESTIONS.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setCurrent(i)}
                    aria-label={`Question ${i + 1}${answers[i] !== null ? ", answered" : ""}`}
                    aria-current={i === current ? "step" : undefined}
                    className={cn(
                      "grid size-10 place-items-center rounded-[10px] border-[1.5px] font-mono text-[15px] font-bold tabular-nums transition-colors",
                      i === current ? "border-[#0F172A] text-[#0F172A]" : "border-[#D7E2F3] text-[#475569]",
                      answers[i] !== null && "bg-[#E6EFFD]",
                    )}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                {current < QUESTIONS.length - 1 ? (
                  <button type="button" onClick={() => setCurrent(current + 1)} className="h-11 rounded-[12px] border-[1.5px] border-[#3C82F5] px-5 font-display text-[16px] font-semibold text-[#3C82F5]">
                    Next
                  </button>
                ) : null}
                <button type="button" onClick={submit} className="h-11 rounded-[12px] bg-[#0F172A] px-5 font-display text-[16px] font-semibold text-white">
                  Submit ({answered}/{QUESTIONS.length})
                </button>
              </div>
            </div>
          </>
        )}

        {phase === "done" && (
          <div aria-live="polite">
            <p className="font-display text-[34px] font-semibold leading-none tabular-nums text-[#0F172A]">
              {score} / {QUESTIONS.length}
              <span className="ml-3 font-sans text-[15px] font-bold text-[#475569]">graded instantly{left === 0 ? " · time ran out" : ""}</span>
            </p>
            <ol className="mt-5 grid gap-2.5">
              {QUESTIONS.map((qq, i) => {
                const ok = answers[i] === qq.answer;
                return (
                  <li key={i} className="flex gap-3 rounded-[12px] border border-[#D7E2F3] bg-white px-4 py-3">
                    <span className={cn("mt-0.5 grid size-6 shrink-0 place-items-center rounded-full", ok ? "bg-[#16A34A] text-white" : "bg-crimson text-white")}>
                      {ok ? <Check aria-hidden className="size-3.5" strokeWidth={3} /> : <X aria-hidden className="size-3.5" strokeWidth={3} />}
                    </span>
                    <span className="text-[15px] leading-relaxed text-[#0F172A]">
                      <span className="font-bold">{qq.subject}:</span> {ok ? "correct" : answers[i] === null ? "not answered" : `you picked ${LETTERS[answers[i]!]}`}
                      {!ok && <> · answer: {LETTERS[qq.answer]} ({qq.options[qq.answer]})</>}
                    </span>
                  </li>
                );
              })}
            </ol>
            <button type="button" onClick={start} className="mt-5 inline-flex h-11 items-center gap-2 rounded-[12px] border-[1.5px] border-[#3C82F5] px-5 font-display text-[16px] font-semibold text-[#3C82F5]">
              <RefreshCw aria-hidden className="size-4" strokeWidth={2} />
              Try again
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E6EFFD] bg-white px-5 py-3 sm:px-6">
        <label className="flex cursor-pointer items-center gap-2.5 text-[14px] font-bold text-[#475569]">
          <input type="checkbox" checked={pretend} onChange={togglePretend} className="size-4 accent-[#3C82F5]" />
          Pretend I&apos;m offline
        </label>
        <p className="flex items-center gap-1.5 text-[13px] font-semibold text-[#64748B]">
          <Info aria-hidden className="size-3.5" strokeWidth={2} />
          Sample questions written for this demo. Nothing is sent anywhere.
        </p>
      </div>
    </div>
  );
}

function NetBadge({ net, queued }: { net: Net; queued: number }) {
  const map = {
    online: { icon: Wifi, text: "Online · saved", cls: "bg-[#E8F7EE] text-[#166534]" },
    offline: { icon: CloudOff, text: queued ? `Offline · ${queued} saved on this device` : "Offline · answers stay on this device", cls: "bg-[#FFF4C2] text-[#7A5B00]" },
    syncing: { icon: RefreshCw, text: "Back online · syncing…", cls: "bg-[#E6EFFD] text-[#1E40AF]" },
    synced: { icon: Check, text: `Synced ${queued} answer${queued === 1 ? "" : "s"}`, cls: "bg-[#E8F7EE] text-[#166534]" },
  }[net];
  const Icon = map.icon;
  return (
    <span aria-live="polite" className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-bold", map.cls)}>
      <Icon aria-hidden className={cn("size-3.5", net === "syncing" && "animate-spin motion-reduce:animate-none")} strokeWidth={2.25} />
      {map.text}
    </span>
  );
}
