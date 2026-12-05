import { Globe as LucideGlobe } from "lucide-react";
import { cn } from "@/lib/utils";

export const Globe = ({ className }: { className?: string }) => <LucideGlobe aria-hidden strokeWidth={1.5} className={className} />;

export const Figma = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth={1.5} className={cn("size-5", className)}>
    <path d="M9 3h3v6H9a3 3 0 1 1 0-6zM12 3h3a3 3 0 1 1 0 6h-3zM9 9h3v6H9a3 3 0 1 1 0-6zM15 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM9 15h3v3a3 3 0 1 1-3-3z" />
  </svg>
);
