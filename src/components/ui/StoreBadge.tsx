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
      className="group inline-flex h-[52px] items-center gap-2.5 rounded-[12px] border-[1.5px] border-ink bg-white px-4 text-ink shadow-[0_2px_0_#1B2333] transition-[transform,box-shadow] duration-200 ease-editorial hover:-translate-y-0.5 hover:shadow-[0_4px_0_#1B2333]"
    >
      {platform.kind === "appstore" || platform.kind === "playstore" ? (
        <BrandIcon name={platform.kind} />
      ) : platform.kind === "figma" ? (
        <Figma className="size-5" />
      ) : (
        <Globe className="size-5" />
      )}
      <span className="flex flex-col leading-none">
        <span className="font-ui text-[10px] font-medium text-ink-graphite">{top}</span>
        <span className="mt-0.5 font-ui text-[17px] font-semibold leading-none tracking-tight">{platform.label}</span>
      </span>
    </a>
  );
}
