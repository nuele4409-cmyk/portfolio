import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cn, isExternal } from "@/lib/utils";
import { SketchOutline } from "./SketchOutline";

type Variant = "primary" | "secondary" | "ghost" | "accent" | "gold" | "light";
type Size = "md" | "lg" | "sm";

const base =
  "group relative inline-flex select-none items-center justify-center gap-2.5 rounded-[14px] font-display font-semibold tracking-[-0.005em] transition-[transform,background-color,box-shadow,color,border-color] duration-200 ease-editorial active:translate-y-[2px] focus-visible:outline-offset-4 disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary: "bg-accent text-paper-card shadow-[0_3px_0_#14275E] hover:bg-accent-ink active:shadow-[0_1px_0_#14275E]",
  secondary:
    "border-[1.5px] border-accent bg-transparent text-accent hover:bg-accent/[0.06] shadow-[0_3px_0_rgba(31,58,138,0.85)] active:shadow-[0_1px_0_rgba(31,58,138,0.85)]",
  accent: "bg-accent text-paper-card shadow-[0_3px_0_#14275E] hover:bg-accent-ink active:shadow-[0_1px_0_#14275E]",
  ghost: "text-accent underline-offset-4 hover:underline",
  /** for dark cloth surfaces */
  gold: "bg-gold text-accent-ink shadow-[0_3px_0_rgba(0,0,0,0.45)] hover:bg-[#F8D267] active:shadow-[0_1px_0_rgba(0,0,0,0.45)]",
  light:
    "border-[1.5px] border-[#F1F4FA]/70 bg-transparent text-[#FBFAF6] shadow-[0_3px_0_rgba(0,0,0,0.35)] hover:border-gold hover:text-gold active:shadow-[0_1px_0_rgba(0,0,0,0.35)]",
};

const sizes: Record<Size, string> = {
  sm: "h-10 px-4 text-[15px]",
  md: "h-12 px-6 text-[17px]",
  lg: "h-14 px-7 text-[19px]",
};

type Props = {
  href: string;
  /** Hand-drawn pencil outline around the button ("light" on dark cloth) */
  sketched?: boolean | "light";
  children: React.ReactNode;
  variant?: Variant;
  size?: Size;
  icon?: "arrow" | "external" | "none" | React.ReactNode;
  className?: string;
  download?: boolean;
  "aria-label"?: string;
};

export function ButtonLink({ href, children, variant = "primary", size = "md", icon = "arrow", className, download, sketched, ...rest }: Props) {
  const external = isExternal(href);
  const iconNode =
    icon === "arrow" ? (
      <ArrowRight aria-hidden strokeWidth={1.75} className="size-4 transition-transform duration-200 ease-editorial group-hover:translate-x-0.5" />
    ) : icon === "external" ? (
      <ArrowUpRight
        aria-hidden
        strokeWidth={1.75}
        className="size-4 transition-transform duration-200 ease-editorial group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      />
    ) : icon === "none" ? null : (
      icon
    );

  const cls = cn(base, variants[variant], sizes[size], className);
  // same seed every render: the button's words (or its link)
  const outline = sketched ? <SketchOutline seed={typeof children === "string" ? children : href} tone={sketched === "light" ? "light" : "ink"} /> : null;

  if (external || download) {
    return (
      <a
        href={href}
        className={cls}
        {...(external && !href.startsWith("mailto:") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...(download ? { download: "" } : {})}
        {...rest}
      >
        {outline}
        {children}
        {iconNode}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...rest}>
      {outline}
      {children}
      {iconNode}
    </Link>
  );
}

/** Inline editorial text link with animated arrow:  View case study → */
export function ArrowLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-2 font-display text-[17px] font-semibold text-accent",
        className,
      )}
    >
      <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1.5px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-300 ease-editorial group-hover:bg-[length:100%_1.5px]">
        {children}
      </span>
      <ArrowRight aria-hidden strokeWidth={1.75} className="size-4 transition-transform duration-200 ease-editorial group-hover:translate-x-1" />
    </Link>
  );
}
