import Image from "next/image";
import type { Project, ProjectVisual as Visual } from "@/data/portfolio";
import { cn } from "@/lib/utils";
import { BrowserFrame, PhoneFrame } from "./Frames";
import {
  BrowserWireframe,
  DashboardScreen,
  EditorialScreen,
  FinanceScreen,
  FitnessScreen,
  LandingScreen,
  PhoneWireframe,
  TokensScreen,
} from "./Screens";

function Screen({ visual }: { visual: Visual }) {
  const p = visual.palette;
  if (visual.image) {
    return <Image src={visual.image} alt="" fill sizes="(min-width: 1024px) 40vw, 90vw" className="object-cover object-top" />;
  }
  switch (visual.screen) {
    case "finance":
      return <FinanceScreen p={p} />;
    case "fitness":
      return <FitnessScreen p={p} />;
    case "landing":
      return <LandingScreen p={p} />;
    case "editorial":
      return <EditorialScreen p={p} />;
    case "dashboard":
      return <DashboardScreen p={p} />;
    case "tokens":
      return <TokensScreen p={p} />;
  }
}

const isDark = (hex: string) => {
  const h = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b < 128;
};

/** Just the device + screen */
export function Device(props: { project: Project; className?: string; wireframe?: boolean }) {
  const { project, wireframe = false } = props;
  // The coded mockup is artwork: expose it as one labelled image, hide its inner UI text.
  return (
    <div role="img" aria-label={`${project.title} ${wireframe ? "wireframe" : "interface"} mockup`} className={props.className}>
      <div aria-hidden className="h-full w-full">
        <DeviceInner {...props} className="w-full" />
      </div>
    </div>
  );
}

function DeviceInner({ project, className, wireframe = false }: { project: Project; className?: string; wireframe?: boolean }) {
  const v = project.visual;
  if (v.kind === "phone") {
    return (
      <PhoneFrame className={className} bg={wireframe ? "#FBFAF7" : v.palette.bg} dark={!wireframe && isDark(v.palette.bg)}>
        {wireframe ? <PhoneWireframe /> : <Screen visual={v} />}
      </PhoneFrame>
    );
  }
  const url = `${project.slug.replace(/-.*/, "")}.${v.kind === "system" ? "design" : "com"}`;
  return (
    <BrowserFrame className={className} url={url} bg={wireframe ? "#FBFAF7" : v.palette.bg}>
      {wireframe ? <BrowserWireframe /> : <Screen visual={v} />}
    </BrowserFrame>
  );
}

/**
 * Portfolio centerpiece: the device sitting on a dot-grid mat with a couple of
 * floating "spec" chips. Hover zooms the device subtly inside the clipped mat.
 */
export function ProjectStage({ project, className, priority = false }: { project: Project; className?: string; priority?: boolean }) {
  const v = project.visual;
  const isPhone = v.kind === "phone";
  void priority;
  return (
    <div className={cn("grid-mat relative overflow-hidden rounded-[22px] border border-rule", className)}>
      {/* soft brand glow */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-60"
        style={{ background: `radial-gradient(60% 55% at 55% 45%, color-mix(in srgb, ${isDark(v.palette.soft) ? v.palette.brand : v.palette.soft} ${isDark(v.palette.soft) ? 22 : 80}%, transparent), transparent 70%)` }}
      />
      {/* corner crop marks */}
      {["left-3 top-3 border-l border-t", "right-3 top-3 border-r border-t", "bottom-3 left-3 border-b border-l", "bottom-3 right-3 border-b border-r"].map((c) => (
        <span key={c} aria-hidden className={cn("absolute size-3 border-ink/30", c)} />
      ))}
      <span aria-hidden className="label-mono absolute left-6 top-5 text-[10px] text-ink-pencil">
        FIG. {project.slug.toUpperCase()} — {project.year}
      </span>

      <div
        className={cn(
          "relative flex h-full w-full items-center justify-center transition-transform duration-700 ease-editorial group-hover:scale-[1.03]",
          isPhone ? "px-6 pb-0 pt-14 sm:pt-16" : "px-5 py-14 sm:px-10",
        )}
      >
        {isPhone ? (
          <div className="relative w-[58%] max-w-[300px] -translate-x-[14%] translate-y-[12%] sm:w-[44%]">
            {/* a second phone peeking behind for depth — sized relative to the front phone */}
            <div aria-hidden className="absolute left-[58%] top-[-7%] w-[92%] rotate-[8deg] opacity-95">
              <PhoneFrame bg={v.palette.bg} dark={isDark(v.palette.bg)}>
                <Screen visual={v} />
              </PhoneFrame>
            </div>
            <Device project={project} className="relative w-full" />
          </div>
        ) : (
          <Device project={project} className="w-full max-w-[680px]" />
        )}
      </div>

      {/* floating metric chip */}
      {project.metrics[0] && (
        <div className="absolute bottom-5 left-5 rotate-[-2deg] rounded-xl border border-rule bg-paper-card/95 px-3.5 py-2.5 shadow-paper backdrop-blur transition-transform duration-500 ease-editorial group-hover:-translate-y-1 group-hover:rotate-0">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">Result</p>
          <p className="font-display text-base font-semibold tracking-tight text-ink">{project.metrics[0]}</p>
        </div>
      )}
    </div>
  );
}
