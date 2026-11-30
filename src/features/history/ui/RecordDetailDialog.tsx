"use client";

import { formatDate } from "@/core/utils/format";
import { useI18n, useLocalNames } from "@/core/i18n";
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
import { FileNumber } from "@/shared/components/FileNumber";
import type { MedicalRecord } from "../api";

export function RecordDetailDialog({
  record,
  onClose,
}: {
  record: MedicalRecord | null;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const { city: cityName, state: stateName, disease: diseaseName } = useLocalNames();
  return (
    <Dialog open={Boolean(record)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        {record ? (
          <>
            <DialogHeader>
              <DialogTitle className="flex flex-wrap items-center gap-2 text-xl leading-7">
                {record.patientName}
                <Badge variant="secondary" className="font-normal">
                  {diseaseName(record.disease)}
                </Badge>
              </DialogTitle>
              <DialogDescription>
                {t("records.detail.title", { id: record.id })} · {t("records.detail.addedBy", { doctor: record.doctor })}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <section className="rounded-card border p-4">
                <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <FileText className="size-4" strokeWidth={1.5} aria-hidden /> {t("records.detail.description")}
                </p>
                <p className="mt-2 text-sm leading-6">{record.description}</p>
              </section>

              <section className="rounded-card border border-s border-primary bg-muted/40 p-4">
                <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <Pill className="size-4" strokeWidth={1.5} aria-hidden /> {t("records.detail.prescription")}
                </p>
                <p className="mt-2 text-sm leading-6">{record.prescription}</p>
              </section>

              <Separator />
              <dl className="grid grid-cols-2 gap-x-4 gap-y-4 text-sm sm:grid-cols-4">
                <div>
                  <dt className="text-xs leading-4 text-muted-foreground">{t("records.detail.date")}</dt>
                  <dd className="mt-1 font-medium leading-5 tabular-nums">{formatDate(record.date)}</dd>
                </div>
                <div>
                  <dt className="text-xs leading-4 text-muted-foreground">{t("records.detail.city")}</dt>
                  <dd className="mt-1 font-medium leading-5">{cityName(record.city)}</dd>
                </div>
                <div>
                  <dt className="text-xs leading-4 text-muted-foreground">{t("records.detail.state")}</dt>
                  <dd className="mt-1 font-medium leading-5">{stateName(record.state)}</dd>
                </div>
                <div>
                  <dt className="text-xs leading-4 text-muted-foreground">{t("records.detail.patientId")}</dt>
                  <dd className="mt-1">
                    <FileNumber value={record.patientId} />
                  </dd>
                </div>
              </dl>
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
