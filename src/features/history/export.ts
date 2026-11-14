"use client";

import { format } from "date-fns";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import Papa from "papaparse";
import type { MedicalRecord } from "./api";

const COLUMNS = [
  "Date",
  "Patient",
  "Patient ID",
  "Disease",
  "City",
  "State",
  "Doctor",
  "Prescription",
] as const;

const toRow = (r: MedicalRecord): string[] => [
  r.date,
  r.patientName,
  r.patientId,
  r.disease,
  r.city,
  r.state,
  r.doctor,
  r.prescription,
];

function stamp(): string {
  return format(new Date(), "yyyy-MM-dd");
}

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportRecordsCsv(rows: MedicalRecord[]) {
  const csv = Papa.unparse({ fields: [...COLUMNS], data: rows.map(toRow) });
  download(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
    `health-beyond-records-${stamp()}.csv`
  );
}

export function exportRecordsPdf(rows: MedicalRecord[], scopeLabel = "All patients") {
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
  doc.setFontSize(16);
  doc.text("Health & Beyond", 40, 46);
  doc.setFontSize(10);
  doc.setTextColor(110);
  doc.text(
    `Patient record history · ${scopeLabel} · generated ${new Date().toLocaleString()} · ${rows.length} records`,
    40,
    62
  );
  autoTable(doc, {
    startY: 78,
    head: [COLUMNS as unknown as string[]],
    body: rows.map(toRow),
    styles: { fontSize: 8, cellPadding: 6 },
    headStyles: { fillColor: [25, 118, 210] },
  });
  doc.save(`health-beyond-records-${stamp()}.pdf`);
}
