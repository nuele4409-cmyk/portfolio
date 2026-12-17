import { Figma, Globe } from "./icons";
import type { Platform } from "@/data/portfolio";
import { BrandIcon } from "./BrandIcon";

const TOP: Record<Exclude<Platform["kind"], "web">, string> = {
  appstore: "Download on the",
  playstore: "Get it on",
  figma: "Explore the",
};

const isGitHub = (href: string) => /^https?:\/\/(www\.)?github\.com\//i.test(href);

/**
 * A web link reads as one plain line, never split across two:
 *   GitHub → "View code on GitHub"; "Inside OAU!, the flagship (beta)" → "Visit Inside OAU! (beta)";
 *   "Live demo" → "Try the live demo".
 */
function webLabel(platform: Platform) {
  if (isGitHub(platform.href)) return "View code on GitHub";
  const label = platform.label.replace(/,\s*the [^(),]+/i, "").replace(/\s*\(/, " (").trim();
  return /^live /i.test(label) ? `Try the ${label.charAt(0).toLowerCase()}${label.slice(1)}` : `Visit ${label}`;
}

/**
 * Screen-reader name: short and plain, with the project in it.
 * e.g. "Visit Inside OAU! (beta)", "Visit PayProof (code on GitHub)",
 *      "Download UTME PrepGrid on the App Store", "Get UTME PrepGrid on Google Play".
 */
function ariaFor(platform: Platform, project?: string) {
  const name = project?.trim() || platform.label;
  if (platform.kind === "appstore") return `Download ${name} on the App Store`;
  if (platform.kind === "playstore") return `Get ${name} on Google Play`;
  // drop a descriptive aside like ", the flagship" so the name reads cleanly
  const label = platform.label.replace(/,\s*the [^(),]+/i, "").replace(/\s*\(/, " (").trim();
  const first = project?.replace(/[^\p{L}\p{N} ]/gu, "").split(" ")[0]?.toLowerCase();
  const named = !project || (first && label.toLowerCase().includes(first));
  const verb = platform.kind === "figma" ? "Open" : "Visit";
  return named ? `${verb} ${label}` : `${verb} ${name} (${label.charAt(0).toLowerCase()}${label.slice(1)})`;
}

export function StoreBadge({ platform, project }: { platform: Platform; project?: string }) {
  if (platform.kind === "web") {
    return (
      <a
        href={platform.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={isGitHub(platform.href) ? `View the ${project ?? platform.label} code on GitHub` : ariaFor(platform, project)}
        className="group inline-flex h-[52px] items-center gap-2.5 rounded-[12px] border-[1.5px] border-ink bg-white px-4 font-ui text-[16px] font-semibold tracking-tight text-ink shadow-[0_2px_0_#1B2333] transition-[transform,box-shadow] duration-200 ease-editorial hover:-translate-y-0.5 hover:shadow-[0_4px_0_#1B2333]"
      >
        {isGitHub(platform.href) ? <BrandIcon name="github" className="size-5" /> : <Globe aria-hidden className="size-5" />}
        <span aria-hidden>{webLabel(platform)}</span>
      </a>
    );
  }
  return (
    <a
      href={platform.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaFor(platform, project)}
      className="group inline-flex h-[52px] items-center gap-2.5 rounded-[12px] border-[1.5px] border-ink bg-white px-4 text-ink shadow-[0_2px_0_#1B2333] transition-[transform,box-shadow] duration-200 ease-editorial hover:-translate-y-0.5 hover:shadow-[0_4px_0_#1B2333]"
    >
      {platform.kind === "appstore" || platform.kind === "playstore" ? (
        <BrandIcon name={platform.kind} />
      ) : (
        <Figma aria-hidden className="size-5" />
      )}
      <span aria-hidden className="flex flex-col leading-none">
        <span className="font-ui text-[10px] font-medium text-ink-graphite">{TOP[platform.kind]}</span>
        <span className="mt-0.5 font-ui text-[17px] font-semibold leading-none tracking-tight">{platform.label}</span>
      </span>
    </a>
  );
}

/**
 * App Store / Google Play badges (drawn SVG icon + text, no copied badge artwork).
 * Renders nothing until the project has a store link.
 */
export function StoreBadges({ appStoreUrl, playStoreUrl, project }: { appStoreUrl?: string; playStoreUrl?: string; project?: string }) {
  if (!appStoreUrl && !playStoreUrl) return null;
  return (
    <>
      {appStoreUrl && <StoreBadge platform={{ kind: "appstore", label: "App Store", href: appStoreUrl }} project={project} />}
      {playStoreUrl && <StoreBadge platform={{ kind: "playstore", label: "Google Play", href: playStoreUrl }} project={project} />}
    </>
  );
}

/** Every link a project has: its store badges first, then its other links. */
export function projectLinks(p: { platforms: Platform[]; appStoreUrl?: string; playStoreUrl?: string }) {
  return p.platforms.length > 0 || Boolean(p.appStoreUrl) || Boolean(p.playStoreUrl);
}
