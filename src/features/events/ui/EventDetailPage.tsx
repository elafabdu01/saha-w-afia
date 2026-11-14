"use client";

import { useState } from "react";
import { ArrowLeft, Check, Clock, Copy, ExternalLink, MapPin } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/core/errors/api-error";
import { useAppRouter } from "@/core/router";
import { formatDateLong } from "@/core/utils/format";
import { ErrorState } from "@/shared/components/ErrorState";
import { useEvent } from "../hooks";

export default function EventDetailPage() {
  const { params, navigate } = useAppRouter();
  const eventId = typeof params.id === "string" ? params.id : undefined;
  const { data: event, isLoading, isError, error } = useEvent(eventId);
  const [copied, setCopied] = useState(false);

  const copyAddress = async () => {
    if (!event) return;
    try {
      await navigator.clipboard.writeText(event.address);
      setCopied(true);
      toast.success("Address copied", { description: event.address });
      setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("Copy failed", { description: "Your browser blocked clipboard access." });
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Button variant="ghost" size="sm" onClick={() => navigate("/notifications?tab=events")}>
          <ArrowLeft className="size-4" aria-hidden /> Back to events
        </Button>
      </div>

      {isError ? (
        <ErrorState
          title={
            error instanceof ApiError && error.code === "EVENT_NOT_FOUND"
              ? "This event no longer exists"
              : "Couldn't load this event"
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
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="font-normal">
              {event.organizer}
            </Badge>
            <Badge variant="outline" className="font-normal tabular-nums">
              {event.city}
            </Badge>
          </div>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight">{event.title}</h1>

          <div className="mt-4 flex flex-wrap gap-2">
            <Badge variant="outline" className="gap-1.5 font-normal">
              <MapPin className="size-3.5" aria-hidden /> {formatDateLong(event.date)}
            </Badge>
            <Badge variant="outline" className="gap-1.5 font-normal tabular-nums">
              <Clock className="size-3.5" aria-hidden /> {event.time}
            </Badge>
          </div>

          <p className="mt-6 leading-relaxed text-muted-foreground">{event.description}</p>

          <div className="mt-6 rounded-xl border bg-muted/40 p-4">
            <p className="text-xs font-medium text-muted-foreground">Venue</p>
            <p className="mt-1 text-sm font-medium">{event.address}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={copyAddress}>
                {copied ? (
                  <Check className="size-4 text-emerald-600" aria-hidden />
                ) : (
                  <Copy className="size-4" aria-hidden />
                )}
                Copy address
              </Button>
              <Button variant="outline" size="sm" asChild>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.address)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLink className="size-4" aria-hidden /> Open in Maps
                </a>
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
