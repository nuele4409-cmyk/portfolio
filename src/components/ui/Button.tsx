import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cn, isExternal } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "accent";
type Size = "md" | "lg" | "sm";

const base =
  "group relative inline-flex select-none items-center justify-center gap-2 rounded-full font-display font-semibold tracking-[-0.01em] transition-[transform,background-color,box-shadow,color,border-color] duration-200 ease-editorial active:translate-y-[1px] focus-visible:outline-offset-4 disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary:
    "bg-ink text-paper shadow-[0_1px_0_rgba(255,255,255,0.12)_inset,0_2px_0_#000,0_10px_24px_-12px_rgba(20,20,19,0.6)] hover:bg-[#262624] active:shadow-[0_1px_0_#000]",
  secondary:
    "border border-ink/80 bg-paper-card text-ink shadow-[0_2px_0_#141413] hover:bg-white active:shadow-[0_1px_0_#141413]",
  accent:
    "bg-accent text-white shadow-[0_2px_0_#1D4ED8,0_10px_24px_-12px_rgba(37,99,235,0.6)] hover:bg-accent-ink active:shadow-[0_1px_0_#1D4ED8]",
  ghost: "text-ink underline-offset-4 hover:underline",
};

const sizes: Record<Size, string> = {
  sm: "h-10 px-4 text-sm",
  md: "h-12 px-6 text-[15px]",
  lg: "h-14 px-7 text-base",
};

type Props = {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  size?: Size;
  icon?: "arrow" | "external" | "none" | React.ReactNode;
  className?: string;
  download?: boolean;
  "aria-label"?: string;
};

export function ButtonLink({ href, children, variant = "primary", size = "md", icon = "arrow", className, download, ...rest }: Props) {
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

  if (external || download) {
    return (
      <a
        href={href}
        className={cls}
        {...(external && !href.startsWith("mailto:") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...(download ? { download: "" } : {})}
        {...rest}
      >
        {children}
        {iconNode}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...rest}>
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
        "group inline-flex items-center gap-2 font-display text-[15px] font-semibold text-ink",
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
