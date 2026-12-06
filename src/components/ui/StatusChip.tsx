import { cn } from "@/lib/utils";

/** Project status ("Public beta", "Live prototype"…), in the same chip style as the work-page filters. */
export function StatusChip({ status, className }: { status?: string; className?: string }) {
  if (!status) return null;
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-2 rounded-[12px] border-[1.5px] border-accent/25 bg-paper-card px-3 py-1.5 text-[13px] font-bold leading-none text-accent",
        className,
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-gold ring-2 ring-gold/30" />
      <span className="sr-only">Status: </span>
      {status}
    </span>
  );
}
