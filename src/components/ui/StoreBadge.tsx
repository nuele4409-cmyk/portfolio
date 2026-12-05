import { Figma, Globe } from "./icons";
import { BrandIcon } from "./BrandIcon";
import type { Platform } from "@/data/portfolio";

/** App Store / Play Store / Live site badges */
export function StoreBadge({ platform }: { platform: Platform }) {
  const top =
    platform.kind === "appstore" ? "Download on the" : platform.kind === "playstore" ? "Get it on" : platform.kind === "figma" ? "Explore the" : "Visit the";
  return (
    <a
      href={platform.href}
      target="_blank"
      rel="noopener noreferrer"
      className="group inline-flex h-12 items-center gap-2.5 rounded-xl border border-rule-strong bg-paper-card px-3.5 text-ink shadow-[0_1.5px_0_#D6D4CC] transition-[transform,border-color,box-shadow] duration-200 ease-editorial hover:-translate-y-0.5 hover:border-ink/60 hover:shadow-[0_3px_0_#141413]"
    >
      {platform.kind === "appstore" || platform.kind === "playstore" ? (
        <BrandIcon name={platform.kind} />
      ) : platform.kind === "figma" ? (
        <Figma className="size-5" />
      ) : (
        <Globe className="size-5" />
      )}
      <span className="flex flex-col leading-none">
        <span className="text-[10px] font-medium text-ink-muted">{top}</span>
        <span className="mt-0.5 font-display text-[15px] font-semibold tracking-tight">{platform.label}</span>
      </span>
    </a>
  );
}
