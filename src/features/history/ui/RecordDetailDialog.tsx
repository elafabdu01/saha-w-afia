"use client";

import { formatDate } from "@/core/utils/format";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { FileText, Pill } from "lucide-react";
import type { MedicalRecord } from "../api";

export function RecordDetailDialog({
  record,
  onClose,
}: {
  record: MedicalRecord | null;
  onClose: () => void;
}) {
  return (
    <Dialog open={Boolean(record)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        {record ? (
          <>
            <DialogHeader>
              <DialogTitle className="flex flex-wrap items-center gap-2">
                {record.patientName}
                <Badge variant="secondary" className="font-normal">
                  {record.disease}
                </Badge>
              </DialogTitle>
              <DialogDescription>
                Record #{record.id} · added by {record.doctor}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <section className="rounded-xl border p-4">
                <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <FileText className="size-3.5" aria-hidden /> Description
                </p>
                <p className="mt-1.5 text-sm leading-relaxed">{record.description}</p>
              </section>

              <section className="rounded-xl border border-primary/25 bg-primary/5 p-4">
                <p className="flex items-center gap-2 text-xs font-medium text-primary">
                  <Pill className="size-3.5" aria-hidden /> Prescription
                </p>
                <p className="mt-1.5 text-sm leading-relaxed">{record.prescription}</p>
              </section>

            <Separator />
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm sm:grid-cols-4">
                <div>
                  <dt className="text-xs text-muted-foreground">Date</dt>
                  <dd className="mt-0.5 font-medium">{formatDate(record.date)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">City</dt>
                  <dd className="mt-0.5 font-medium">{record.city}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">State</dt>
                  <dd className="mt-0.5 font-medium">{record.state}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Patient ID</dt>
                  <dd className="mt-0.5 font-mono text-xs">{record.patientId}</dd>
                </div>
              </dl>
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
