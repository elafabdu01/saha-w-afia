"use client";

import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * The signature: a clinic file number set in mono inside a ruled field.
 * Used on the QR card, record rows, the record dialog and the scan result only.
 * Always LTR and bidi-isolated so it renders correctly inside Arabic text.
 */
export function FileNumber({
  value,
  label,
  onCopy,
  copied,
  copyLabel,
  className,
}: {
  value: string;
  label?: string;
  onCopy?: () => void;
  copied?: boolean;
  copyLabel?: string;
  className?: string;
}) {
  const number = (
    <span
      dir="ltr"
      className={cn(
        "inline-flex w-fit items-center gap-2 border-b border-border font-mono text-[13px] leading-5 tabular-nums text-foreground [unicode-bidi:isolate]",
        className
      )}
    >
      {value}
      {onCopy ? (
        <button
          type="button"
          onClick={onCopy}
          aria-label={copyLabel}
          className="-mb-0.5 inline-flex size-6 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
        >
          {copied ? <Check className="size-4 text-success" aria-hidden /> : <Copy className="size-4" aria-hidden />}
        </button>
      ) : null}
    </span>
  );

  if (!label) return number;
  return (
    <span className="inline-flex flex-col gap-1">
      <span className="text-xs leading-4 text-muted-foreground">{label}</span>
      {number}
    </span>
  );
}
