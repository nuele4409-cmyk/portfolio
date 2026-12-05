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
 * Portfolio centerpiece: the device(s) on a kraft-paper mat.
 * `bare` drops the mat so devices can sit directly on (and break out of) a project sheet.
 */
export function ProjectStage({
  project,
  className,
  bare = false,
}: {
  project: Project;
  className?: string;
  priority?: boolean;
  bare?: boolean;
}) {
  const v = project.visual;
  const isPhone = v.kind === "phone";
  return (
    <div className={cn("relative", bare ? "overflow-visible" : "grid-mat overflow-hidden rounded-[22px]", className)}>
      <div
        className={cn(
          "relative flex h-full w-full items-center justify-center transition-transform duration-700 ease-editorial group-hover:scale-[1.03]",
          !bare && (isPhone ? "px-6 pt-14 sm:pt-16" : "px-5 py-12 sm:px-10"),
        )}
      >
        {isPhone ? (
          <div
            className={cn(
              "relative w-[58%] max-w-[300px] -translate-x-[14%] sm:w-[44%]",
              bare ? "w-[52%] max-w-[330px] sm:w-[48%]" : "translate-y-[12%]",
            )}
          >
            {/* a second phone peeking behind for depth — sized relative to the front phone */}
            <div aria-hidden className="absolute left-[56%] top-[4%] w-[92%] rotate-[9deg]">
              <PhoneFrame bg={v.palette.bg} dark={isDark(v.palette.bg)}>
                <Screen visual={v} />
              </PhoneFrame>
            </div>
            <Device project={project} className="relative w-full" />
          </div>
        ) : (
          <Device project={project} className={cn("w-full max-w-[680px]", bare && "rotate-[-1.5deg]")} />
        )}
      </div>
    </div>
  );
}
