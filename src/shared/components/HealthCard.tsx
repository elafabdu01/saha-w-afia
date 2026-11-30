"use client";

import { useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { BrandGlyph } from "./Brand";
import { FileNumber } from "./FileNumber";

export interface HealthCardProps {
  appName: string;
  name: string;
  roleLabel: string;
  fileNumber: string;
  fileLabel: string;
  copyLabel?: string;
  bloodGroup?: string | null;
  bloodGroupLabel?: string;
  qrValue: string;
  cardIssued: boolean;
  pendingLabel: string;
  hint: string;
  /** When set, renders a "download card" button that saves the whole card as PNG. */
  downloadLabel?: string;
  downloadedTitle?: string;
  /** Landing hero: a soft neutral shadow because the card floats over paper. */
  floating?: boolean;
  className?: string;
}

/**
 * The QR health card — the product's one designed object. Paper-tinted surface,
 * hairline border, no shadow (unless floating), file number in a ruled field.
 * The download renders the *whole card*, not only the QR.
 */
export function HealthCard({
  appName,
  name,
  roleLabel,
  fileNumber,
  fileLabel,
  copyLabel,
  bloodGroup,
  bloodGroupLabel,
  qrValue,
  cardIssued,
  pendingLabel,
  hint,
  downloadLabel,
  downloadedTitle,
  floating,
  className,
}: HealthCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(fileNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked: nothing to do */
    }
  };

  const download = async () => {
    if (!ref.current) return;
    try {
      // Loaded on demand: the landing page never pays for the exporter.
      const { toPng } = await import("html-to-image");
      const url = await toPng(ref.current, { pixelRatio: 2, cacheBust: true });
      const a = document.createElement("a");
      a.href = url;
      a.download = `saha-w-afia-card-${fileNumber}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast.success(downloadedTitle ?? downloadLabel ?? "PNG");
    } catch {
      toast.error("PNG export failed");
    }
  };

  return (
    <div
      ref={ref}
      dir={undefined}
      className={cn(
        "rounded-panel border border-border bg-card p-5 text-foreground",
        floating && "shadow-[0_16px_40px_-20px_rgb(24_24_27/0.35)]",
        className
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 text-xs font-medium leading-4">
          <BrandGlyph className="size-4" />
          {appName}
        </span>
        <span className="text-xs leading-4 text-muted-foreground">{roleLabel}</span>
      </div>

      <p className="mt-4 text-xl font-medium leading-7">{name}</p>
      <div className="mt-3">
        <FileNumber value={fileNumber} label={fileLabel} onCopy={copyLabel ? copy : undefined} copied={copied} copyLabel={copyLabel} />
      </div>
      {bloodGroup ? (
        <p className="mt-3 text-sm leading-5 text-body">
          <span className="text-muted-foreground">{bloodGroupLabel}</span> · <span className="font-medium text-foreground">{bloodGroup}</span>
        </p>
      ) : null}

      <div className="mt-4 flex justify-center">
        <span className="inline-flex rounded-lg border border-border bg-white p-3">
          <QRCodeSVG value={qrValue} size={152} level="M" title={fileLabel} />
        </span>
      </div>

      <p className="mt-3 text-center text-xs leading-4 text-muted-foreground">{cardIssued ? hint : pendingLabel}</p>

      {downloadLabel ? (
        <button
          type="button"
          onClick={download}
          className="mt-4 inline-flex h-9 w-full items-center justify-center gap-2 rounded-control border border-input bg-background text-sm font-medium text-foreground transition-colors hover:bg-accent active:scale-[0.98]"
        >
          <Download className="size-4" aria-hidden />
          {downloadLabel}
        </button>
      ) : null}
    </div>
  );
}
