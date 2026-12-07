"use client";

import { useActionState, useState } from "react";
import { unlockStudio, type GateState } from "@/app/studio/actions";
import { Logo } from "@/components/ui/Logo";
import { SketchOutline } from "@/components/ui/SketchOutline";

/** The studio's front cover: a ruled index card asking for the password. */
export function StudioGate({ locked = false }: { locked?: boolean }) {
  const [state, action, pending] = useActionState<GateState, FormData>(unlockStudio, {});
  const [show, setShow] = useState(false);
  return (
    <main className="grid min-h-screen place-items-center px-5 py-16">
      <div className="ruled-page relative w-full max-w-[460px] rounded-[6px] px-8 pb-10 pt-8 shadow-lift">
        <span aria-hidden className="absolute inset-y-0 left-6 w-px bg-margin" />
        <div className="pl-4">
          <Logo />
          <h1 className="mt-8 text-[34px] font-semibold leading-tight">Post studio</h1>
          {locked ? (
            <p className="mt-4 text-[17px] font-medium leading-8 text-ink-graphite">
              The studio is locked until a password is set. Add <code className="font-bold text-ink">STUDIO_PASSWORD</code> to the
              environment (Vercel → Settings → Environment Variables, or <code className="font-bold text-ink">.env.local</code> on your
              computer), then reload this page.
            </p>
          ) : (
            <form action={action} className="mt-6">
              <label htmlFor="studio-password" className="label-mono">
                Password
              </label>
              <div className="relative mt-2">
                <input
                  id="studio-password"
                  name="password"
                  type={show ? "text" : "password"}
                  autoComplete="current-password"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  required
                  autoFocus
                  className="block h-12 w-full rounded-[12px] border-[1.5px] border-rule-strong bg-paper-card pl-4 pr-20 text-[17px] font-semibold text-ink outline-none focus:border-accent"
                />
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  aria-pressed={show}
                  className="absolute inset-y-0 right-2 my-auto h-9 rounded-[8px] px-3 text-[14px] font-bold text-accent hover:bg-accent-soft"
                >
                  {show ? "Hide" : "Show"}
                </button>
              </div>
              {state.error && (
                <div role="alert" className="mt-3 text-[15px] font-bold text-crimson">
                  <p>{state.error}</p>
                  <p className="mt-1 font-semibold text-ink-graphite">
                    It must match STUDIO_PASSWORD in Vercel exactly, capital letters included. Tap Show to check what you typed. Changed it in Vercel? Redeploy first.
                  </p>
                </div>
              )}
              <button
                type="submit"
                disabled={pending}
                className="group relative mt-6 inline-flex h-12 items-center rounded-[14px] bg-accent px-6 font-display text-[17px] font-semibold text-paper-card shadow-[0_3px_0_theme(colors.accent.ink)] transition-[transform,box-shadow] duration-200 ease-editorial hover:bg-accent-ink active:translate-y-[2px] active:shadow-[0_1px_0_theme(colors.accent.ink)] disabled:opacity-60"
              >
                <SketchOutline seed="studio-open" />
                {pending ? "Opening…" : "Open the studio"}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
