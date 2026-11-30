import { cn } from "@/lib/utils";

export type StatusTone = "success" | "warning" | "danger" | "primary" | "neutral";

const DOT: Record<StatusTone, string> = {
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  primary: "bg-primary",
  neutral: "bg-muted-foreground",
};

/** Status as a 6 px dot + label — colour is never the only signal. */
export function StatusDot({
  tone,
  label,
  className,
}: {
  tone: StatusTone;
  label: string;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-sm leading-5 text-body", className)}>
      <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", DOT[tone])} />
      <span>{label}</span>
    </span>
  );
}
