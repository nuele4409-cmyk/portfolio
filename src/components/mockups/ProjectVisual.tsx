import Image from "next/image";
import type { Project, ProjectVisual as Visual } from "@/data/portfolio";
import { cn } from "@/lib/utils";
import { BrowserFrame, PhoneFrame } from "./Frames";
import { StageMotion } from "./StageMotion";
import {
  BrowserWireframe,
  CampusScreen,
  ExamScreen,
  LedgerScreen,
  SupportScreen,
  VotingScreen,
  DashboardScreen,
  EditorialScreen,
  FinanceScreen,
  FitnessScreen,
  LandingScreen,
  PhoneWireframe,
  TokensScreen,
} from "./Screens";

function Screen({ visual, priority = false }: { visual: Visual; priority?: boolean }) {
  const p = visual.palette;
  if (visual.image) {
    // phones never render wider than ~360px; browser windows cap at 680px
    const sizes = visual.kind === "phone" ? "(min-width: 640px) 360px, 50vw" : "(min-width: 768px) 680px, 92vw";
    return <Image src={visual.image} alt="" fill sizes={sizes} priority={priority} className="object-cover object-top" />;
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
    case "campus":
      return <CampusScreen p={p} />;
    case "exam":
      return <ExamScreen p={p} />;
    case "ledger":
      return <LedgerScreen p={p} />;
    case "voting":
      return <VotingScreen p={p} />;
    case "support":
      return <SupportScreen p={p} />;
    case "sketch":
      return visual.kind === "phone" ? <PhoneWireframe /> : <BrowserWireframe />;
  }
}

export const isDarkHex = (hex: string) => {
  const h = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b < 128;
};

/** Just the device + screen */
export function Device(props: { project: Project; className?: string; wireframe?: boolean; priority?: boolean }) {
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

function DeviceInner({ project, className, wireframe = false, priority = false }: { project: Project; className?: string; wireframe?: boolean; priority?: boolean }) {
  const v = project.visual;
  if (v.kind === "phone") {
    return (
      <PhoneFrame className={className} bg={wireframe ? "#FBFAF7" : v.palette.bg} dark={!wireframe && isDarkHex(v.palette.bg)} bare={!wireframe && Boolean(v.image)}>
        {wireframe ? <PhoneWireframe /> : <Screen visual={v} priority={priority} />}
      </PhoneFrame>
    );
  }
  // show the project's real address when it has one (a code link isn't the product's address)
  const live = project.platforms.find((x) => x.kind === "web")?.href;
  let url = "";
  try {
    if (live) url = new URL(live).host.replace(/^www\./, "");
  } catch {}
  if (url === "github.com") url = "";
  return (
    <BrowserFrame className={className} url={url} bg={wireframe ? "#FBFAF7" : v.palette.bg}>
      {wireframe ? <BrowserWireframe /> : <Screen visual={v} priority={priority} />}
    </BrowserFrame>
  );
}

/**
 * Ruled index card with the screen's pencil wireframe: the "before" that slides out from behind.
 * Shared with the post studio (before/after), so the sketch looks the same everywhere.
 */
export function SketchCard({ title, kind, className }: { title: string; kind: "phone" | "browser"; className?: string }) {
  const isPhone = kind === "phone";
  const gap = isPhone ? 7 : 4.2;
  return (
    <div
      className={cn(
        "relative overflow-hidden bg-paper-card shadow-[0_18px_36px_-18px_rgba(27,35,51,0.45),0_2px_4px_rgba(27,35,51,0.08)] [container-type:inline-size]",
        isPhone ? "aspect-[9/19.5] rounded-[7%/3.2%]" : "aspect-[16/11] rounded-[1.6cqw]",
        className,
      )}
      style={{
        backgroundImage: `repeating-linear-gradient(to bottom, transparent 0, transparent calc(${gap}cqw - 1px), var(--rule) calc(${gap}cqw - 1px), var(--rule) ${gap}cqw)`,
      }}
    >
      <span className={cn("absolute inset-y-0 w-px bg-margin", isPhone ? "left-[11%]" : "left-[7%]")} />
      <p
        className={cn("absolute font-hand font-semibold leading-none text-accent", isPhone ? "right-[7%] top-[3.5%] text-right text-[9cqw]" : "left-[10%] top-[5%] text-[4.4cqw]")}
      >
        {title} — sketch v0.1
      </p>
      {isPhone ? (
        <div className="absolute inset-x-[9%] bottom-[3%] top-[10%] [container-type:inline-size]">
          <PhoneWireframe paper />
        </div>
      ) : (
        <div className="absolute inset-x-[4%] bottom-[2%] top-[11%] [container-type:inline-size]">
          <BrowserWireframe paper />
        </div>
      )}
    </div>
  );
}

/**
 * Portfolio centerpiece: the shipped device, with its pencil sketch pulled out from behind.
 * `bare` drops the kraft mat so the pair can sit directly on (and break out of) a project sheet.
 */
export function ProjectStage({
  project,
  className,
  bare = false,
  whole = false,
  priority = false,
}: {
  project: Project;
  className?: string;
  /** above the fold (case-study hero): load the screenshot first */
  priority?: boolean;
  bare?: boolean;
  /** show the whole phone, top to bottom, instead of letting it rise out of the mat's bottom edge */
  whole?: boolean;
}) {
  const v = project.visual;
  const isPhone = v.kind === "phone";
  const full = whole && isPhone && !bare;
  return (
    <div className={cn("relative", bare ? "overflow-visible" : "grid-mat overflow-hidden rounded-[22px]", className)}>
      <div
        className={cn(
          "relative flex h-full w-full items-center justify-center",
          !bare && (full ? "px-6 py-8 sm:py-10" : isPhone ? "px-6 pt-14 sm:pt-16" : "px-5 pb-10 pt-16 sm:px-14 sm:pt-20"),
        )}
      >
        {isPhone ? (
          <StageMotion
            kind="phone"
            className={cn(
              "w-[50%] max-w-[290px] -translate-x-[16%] sm:w-[42%]",
              bare ? "w-[50%] max-w-[320px] sm:w-[46%]" : full ? "aspect-[78/163.4] h-full w-auto max-w-none sm:w-auto" : "translate-y-[12%]",
            )}
            front={<Device project={project} className="w-full" priority={priority} />}
            back={<SketchCard title={project.title} kind={isPhone ? "phone" : "browser"} />}
          />
        ) : (
          <StageMotion
            kind="browser"
            tilt={bare}
            className="w-full max-w-[680px]"
            front={<Device project={project} className="w-full" priority={priority} />}
            back={<SketchCard title={project.title} kind={isPhone ? "phone" : "browser"} />}
          />
        )}
      </div>
    </div>
  );
}
