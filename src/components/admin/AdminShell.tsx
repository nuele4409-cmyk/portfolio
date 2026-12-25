"use client";

import { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { BarChart3, ExternalLink, FolderOpen, Gift, ImageIcon, LogOut, Palette } from "lucide-react";
import { supabase } from "@/lib/supabase/browser";
import { cmsEnabled } from "@/lib/supabase/config";
import { site } from "@/data/portfolio";
import { NO_TRACK_KEY } from "@/components/analytics/VisitTracker";
import { cn } from "@/lib/utils";
import { Btn, TextInput } from "./ui";

type Ctx = { sb: SupabaseClient; session: Session };
const AdminCtx = createContext<Ctx | null>(null);
export const useAdmin = () => {
  const c = useContext(AdminCtx);
  if (!c) throw new Error("useAdmin outside AdminShell");
  return c;
};

const NAV = [
  { href: "/admin", label: "Visitors", icon: BarChart3 },
  { href: "/admin/projects", label: "Projects", icon: FolderOpen },
  { href: "/admin/design", label: "Design work", icon: Palette },
  { href: "/admin/site", label: "Photos & files", icon: ImageIcon },
  // Holiday Drop: remove with the rest of src/holiday
  { href: "/admin/holiday", label: "Holiday Drop", icon: Gift },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [recovering, setRecovering] = useState(false);
  const sb = supabase();

  useEffect(() => {
    if (!sb) return;
    sb.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = sb.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === "PASSWORD_RECOVERY") setRecovering(true);
      // never count your own visits on a device you've signed in on
      if (s)
        try {
          localStorage.setItem(NO_TRACK_KEY, "1");
        } catch {}
    });
    return () => data.subscription.unsubscribe();
  }, [sb]);

  if (!cmsEnabled || !sb) return <Centered><SetupNotice /></Centered>;
  if (session === undefined) return <Centered><p className="font-hand text-2xl text-ink-muted">Opening the notebook…</p></Centered>;
  if (!session) return <Centered><Login sb={sb} /></Centered>;
  if (recovering) return <Centered><NewPassword sb={sb} onDone={() => setRecovering(false)} /></Centered>;

  return (
    <AdminCtx.Provider value={{ sb, session }}>
      <div className="relative z-10 min-h-screen">
        <header className="sticky top-0 z-30 border-b border-rule bg-paper/95 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-4 px-4 sm:px-6">
            <Link href="/admin" className="shrink-0 rounded-[6px] bg-accent px-3 py-1.5 font-display text-[15px] font-semibold text-paper-card">
              {site.nickname}
            </Link>
            <nav aria-label="Admin" className="no-scrollbar flex flex-1 gap-1 overflow-x-auto">
              {NAV.map(({ href, label, icon: Icon }) => {
                const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn("flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-[14px] font-bold transition", active ? "bg-accent/10 text-accent" : "text-ink-graphite hover:bg-paper-tint")}
                  >
                    <Icon className="size-4" aria-hidden />
                    {label}
                  </Link>
                );
              })}
            </nav>
            <a href="/" target="_blank" rel="noreferrer" className="hidden items-center gap-1.5 text-[14px] font-bold text-ink-graphite hover:text-accent sm:flex">
              View site <ExternalLink className="size-3.5" aria-hidden />
            </a>
            <button type="button" onClick={() => sb.auth.signOut()} className="grid size-9 place-items-center rounded-full text-ink-muted hover:bg-paper-tint hover:text-ink" aria-label="Sign out" title="Sign out">
              <LogOut className="size-4" />
            </button>
          </div>
        </header>
        <main className="mx-auto max-w-[1240px] px-4 pb-24 pt-8 sm:px-6">{children}</main>
      </div>
    </AdminCtx.Provider>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return <div className="relative z-10 grid min-h-screen place-items-center px-4 py-16">{children}</div>;
}

function Login({ sb }: { sb: SupabaseClient }) {
  const [mode, setMode] = useState<"in" | "up" | "reset">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "error" | "ok"; text: string } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const mail = email.trim().toLowerCase();
    try {
      if (mode === "reset") {
        const { error } = await sb.auth.resetPasswordForEmail(mail, { redirectTo: `${location.origin}/admin` });
        if (error) throw error;
        setMsg({ tone: "ok", text: "If that email is an admin, a reset link is on its way." });
      } else if (mode === "up") {
        const { error } = await sb.auth.signUp({ email: mail, password });
        if (error) throw error;
        const { error: e2 } = await sb.auth.signInWithPassword({ email: mail, password });
        if (e2) throw e2;
      } else {
        const { error } = await sb.auth.signInWithPassword({ email: mail, password });
        if (error) throw error;
      }
    } catch (err) {
      const m = err instanceof Error ? err.message : String(err);
      setMsg({
        tone: "error",
        text: /saving new user|sign-ups are closed/i.test(m)
          ? "That email isn't on the admin list."
          : /already registered/i.test(m)
            ? "You already have a password: sign in instead."
            : /invalid login/i.test(m)
              ? "Wrong email or password."
              : m,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="w-full max-w-[420px] rounded-[24px] border border-rule bg-paper-card p-7 shadow-lift sm:p-9">
      <p className="font-hand text-[26px] font-semibold text-crimson">{site.nickname} · admin</p>
      <h1 className="mt-1 font-display text-[30px] font-semibold leading-tight">
        {mode === "up" ? "Set your admin password" : mode === "reset" ? "Reset your password" : "Admin sign in"}
      </h1>
      <div className="mt-6 space-y-4">
        <TextInput label="Email" type="email" autoComplete="email" required value={email} onChange={setEmail} />
        {mode !== "reset" && (
          <TextInput
            label="Password"
            type="password"
            autoComplete={mode === "up" ? "new-password" : "current-password"}
            minLength={8}
            required
            value={password}
            onChange={setPassword}
            hint={mode === "up" ? "At least 8 characters." : undefined}
          />
        )}
      </div>
      {msg && <p className={cn("mt-4 text-[14px] font-bold", msg.tone === "error" ? "text-crimson" : "text-[#2F6B3A]")}>{msg.text}</p>}
      <Btn type="submit" busy={busy} className="mt-6 h-11 w-full text-[15px]">
        {mode === "up" ? "Create password & sign in" : mode === "reset" ? "Send reset link" : "Sign in"}
      </Btn>
      <div className="mt-5 flex flex-wrap justify-between gap-2 text-[14px] font-bold">
        {mode === "in" ? (
          <>
            <button type="button" className="text-accent hover:underline" onClick={() => setMode("up")}>
              First time? Set your password
            </button>
            <button type="button" className="text-ink-muted hover:underline" onClick={() => setMode("reset")}>
              Forgot password
            </button>
          </>
        ) : (
          <button type="button" className="text-accent hover:underline" onClick={() => setMode("in")}>
            ← Back to sign in
          </button>
        )}
      </div>
    </form>
  );
}

function NewPassword({ sb, onDone }: { sb: SupabaseClient; onDone: () => void }) {
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        const { error } = await sb.auth.updateUser({ password });
        setBusy(false);
        if (error) setErr(error.message);
        else onDone();
      }}
      className="w-full max-w-[420px] rounded-[24px] border border-rule bg-paper-card p-7 shadow-lift sm:p-9"
    >
      <h1 className="font-display text-[28px] font-semibold">Choose a new password</h1>
      <TextInput className="mt-6" label="New password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={setPassword} />
      {err && <p className="mt-3 text-[14px] font-bold text-crimson">{err}</p>}
      <Btn type="submit" busy={busy} className="mt-6 h-11 w-full">
        Save password
      </Btn>
    </form>
  );
}

function SetupNotice() {
  return (
    <div className="max-w-[560px] rounded-[24px] border border-rule bg-paper-card p-8 shadow-lift">
      <p className="font-hand text-[26px] font-semibold text-crimson">Almost there</p>
      <h1 className="mt-1 font-display text-[30px] font-semibold leading-tight">The admin isn&apos;t connected to a database yet.</h1>
      <p className="mt-4 text-[16px] font-medium leading-relaxed text-ink-graphite">
        Create the Supabase project, run <code className="rounded bg-paper-deep px-1.5 py-0.5">supabase/schema.sql</code> and{" "}
        <code className="rounded bg-paper-deep px-1.5 py-0.5">supabase/seed.sql</code>, then set <code className="rounded bg-paper-deep px-1.5 py-0.5">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
        <code className="rounded bg-paper-deep px-1.5 py-0.5">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>. Until then the site keeps showing the built-in content.
      </p>
    </div>
  );
}
