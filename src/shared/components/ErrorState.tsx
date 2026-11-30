"use client";

import { AlertTriangle, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useI18n } from "@/core/i18n";

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({ title, description, onRetry, className }: ErrorStateProps) {
  const { t } = useI18n();
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-card border border-destructive/30 bg-destructive/5 px-6 py-12 text-center",
        className
      )}
    >
      <AlertTriangle className="size-[18px] text-destructive" strokeWidth={1.5} aria-hidden />
      <div>
        <p className="text-sm font-medium leading-5 text-destructive">{title ?? t("errors.UNKNOWN")}</p>
        {description ? (
          <p className="mt-1 max-w-md text-sm leading-5 text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {onRetry ? (
        <Button variant="outline" size="sm" onClick={onRetry} className="mt-1">
          <RotateCw className="size-4" strokeWidth={1.5} aria-hidden /> {t("common.retry")}
        </Button>
      ) : null}
    </div>
  );
}
