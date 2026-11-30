"use client";

import { useState } from "react";
import { ArrowLeft, Check, Clock, Copy, ExternalLink, MapPin } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/core/errors/api-error";
import { useI18n, useLocalNames } from "@/core/i18n";
import { useAppRouter } from "@/core/router";
import { formatDateLong } from "@/core/utils/format";
import { ErrorState } from "@/shared/components/ErrorState";
import { useEvent } from "../hooks";

export default function EventDetailPage() {
  const { params, navigate } = useAppRouter();
  const { t } = useI18n();
  const { city: cityName } = useLocalNames();
  const eventId = typeof params.id === "string" ? params.id : undefined;
  const { data: event, isLoading, isError, error } = useEvent(eventId);
  const [copied, setCopied] = useState(false);

  const copyAddress = async () => {
    if (!event) return;
    try {
      await navigator.clipboard.writeText(event.address);
      setCopied(true);
      toast.success(t("events.addressCopied"), { description: event.address });
      setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error(t("events.copyFailed"), { description: t("events.copyFailedDesc") });
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Button variant="ghost" size="sm" onClick={() => navigate("/notifications?tab=events")}>
          <ArrowLeft className="size-4 rtl:-scale-x-100" strokeWidth={1.5} aria-hidden /> {t("events.backToEvents")}
        </Button>
      </div>

      {isError ? (
        <ErrorState
          title={
            error instanceof ApiError && error.code === "EVENT_NOT_FOUND"
              ? t("events.notFoundTitle")
              : t("events.couldntLoad")
          }
          description={error instanceof ApiError ? error.message : undefined}
          onRetry={() => navigate("/notifications?tab=events")}
        />
      ) : isLoading || !event ? (
        <Card className="p-6">
          <Skeleton className="h-6 w-64" />
          <div className="mt-4 flex gap-2">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-6 w-24" />
          </div>
          <Skeleton className="mt-6 h-24 w-full" />
          <Skeleton className="mt-6 h-16 w-full" />
        </Card>
      ) : (
        <Card className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="secondary" className="font-normal">
              {event.organizer}
            </Badge>
            <span className="text-xs tabular-nums text-muted-foreground">{cityName(event.city)}</span>
          </div>
          <h1 className="mt-4 text-2xl font-medium leading-8">{event.title}</h1>

          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-body">
            <span className="inline-flex items-center gap-2 tabular-nums">
              <MapPin className="size-4" strokeWidth={1.5} aria-hidden /> {formatDateLong(event.date)}
            </span>
            <span className="inline-flex items-center gap-2 tabular-nums">
              <Clock className="size-4" strokeWidth={1.5} aria-hidden /> {event.time}
            </span>
          </div>

          <p className="mt-6 text-base leading-6 text-body">{event.description}</p>

          <div className="mt-6 rounded-card border bg-muted/40 p-4">
            <p className="text-xs leading-4 text-muted-foreground">{t("events.venue")}</p>
            <p className="mt-1 text-sm font-medium leading-5">{event.address}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={copyAddress}>
                {copied ? (
                  <Check className="size-4 text-success" strokeWidth={1.5} aria-hidden />
                ) : (
                  <Copy className="size-4" strokeWidth={1.5} aria-hidden />
                )}
                {t("events.copyAddress")}
              </Button>
              <Button variant="outline" size="sm" asChild>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.address)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLink className="size-4" strokeWidth={1.5} aria-hidden /> {t("events.openMaps")}
                </a>
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
