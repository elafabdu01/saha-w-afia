"use client";

import { useMemo, useState } from "react";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FilePlus2,
  FileSearch,
  FileSpreadsheet,
  FileText,
  Search,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ApiError } from "@/core/errors/api-error";
import { useI18n, useLocalNames } from "@/core/i18n";
import { useAppRouter } from "@/core/router";
import { useAuthStore } from "@/core/store/auth";
import { formatDate } from "@/core/utils/format";
import { patientIdErrorKey } from "@/core/utils/validate";
import { EmptyState } from "@/shared/components/EmptyState";
import { ErrorState } from "@/shared/components/ErrorState";
import { FileNumber } from "@/shared/components/FileNumber";
import { PageHeader } from "@/shared/components/PageHeader";
import { StatusDot } from "@/shared/components/StatusDot";
import type { MedicalRecord } from "../api";
import { exportRecordsCsv, exportRecordsPdf } from "../export";
import { usePatient, useRecords } from "../hooks";
import { RecordDetailDialog } from "./RecordDetailDialog";

const PAGE_SIZE = 8;

interface ColMeta {
  cellClass?: string;
  headClass?: string;
}

function PatientSummaryCard({ patientId }: { patientId: string }) {
  const { t } = useI18n();
  const { city: cityName, state: stateName } = useLocalNames();
  const { data: patient, isLoading, isError, error } = usePatient(patientId);
  const { navigate } = useAppRouter();

  if (isLoading) {
    return (
      <Card className="p-5">
        <div className="flex items-center gap-4">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-3 w-64" />
        </div>
      </Card>
    );
  }
  if (isError || !patient) {
    const notFound = error instanceof ApiError && error.code === "PATIENT_NOT_FOUND";
    return (
      <ErrorState
        title={notFound ? t("records.notFoundTitle", { id: patientId }) : t("records.couldntOpen")}
        description={notFound ? t("records.notFoundDesc") : error?.message}
        onRetry={() => navigate("/records")}
      />
    );
  }
  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-lg font-medium leading-7">{patient.name}</h2>
            {patient.bloodGroup ? (
              <span className="text-sm leading-5 text-body">{t("records.bloodGroupLabel", { g: patient.bloodGroup })}</span>
            ) : null}
            <StatusDot
              tone={patient.cardIssued ? "success" : "neutral"}
              label={patient.cardIssued ? t("records.cardIssued") : t("records.cardPending")}
            />
          </div>
          <div className="mt-3 flex flex-wrap items-end gap-x-4 gap-y-2">
            <FileNumber value={patient.patientId} label={t("records.patientIdLabel")} />
            <p className="text-xs leading-4 tabular-nums text-muted-foreground">
              {t("records.recordCount", { n: patient.recordCount })} · {cityName(patient.city)}, {stateName(patient.state)}
            </p>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={() => navigate("/records")}>
          <X className="size-4" strokeWidth={1.5} aria-hidden /> {t("common.clearFilter")}
        </Button>
      </div>
    </Card>
  );
}

function LookupBar({ onLookup }: { onLookup: (id: string) => void }) {
  const { t } = useI18n();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const submit = () => {
    const err = patientIdErrorKey(value);
    if (err) setError(t(`records.lookupErr.${err}`));
    else onLookup(value.trim());
  };
  return (
    <div className="space-y-1">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search
            className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            strokeWidth={1.5}
            aria-hidden
          />
          <Input
            value={value}
            onChange={(e) => {
              setValue(e.target.value.replace(/\D/g, "").slice(0, 12));
              setError(null);
            }}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            inputMode="numeric"
            placeholder={t("records.lookupPh")}
            className="ps-9"
            aria-label={t("records.lookupTitle")}
            aria-invalid={Boolean(error)}
          />
        </div>
        <Button onClick={submit}>{t("records.lookupBtn")}</Button>
      </div>
      {error ? (
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export default function RecordsPage() {
  const { t } = useI18n();
  const { city: cityName, state: stateName } = useLocalNames();
  const { params, navigate } = useAppRouter();
  const user = useAuthStore((s) => s.user);
  const isDoctor = user?.role === "DOCTOR";

  const filteredPatientId = typeof params.patientId === "string" ? params.patientId : undefined;

  const recordsQuery = useRecords(filteredPatientId);
  const records = recordsQuery.data?.items;

  const [search, setSearch] = useState("");
  const [sorting, setSorting] = useState<SortingState>([{ id: "date", desc: true }]);
  const [selected, setSelected] = useState<MedicalRecord | null>(null);

  const columns = useMemo<ColumnDef<MedicalRecord, ColMeta>[]>(() => {
    const cols: ColumnDef<MedicalRecord, ColMeta>[] = [];
    if (isDoctor) {
      cols.push({
        accessorKey: "patientName",
        header: t("records.patient"),
        cell: ({ row }) => (
          <div className="min-w-0">
            <p className="truncate text-sm font-medium leading-5">{row.original.patientName}</p>
            <FileNumber value={row.original.patientId} />
          </div>
        ),
      });
    }
    cols.push(
      {
        accessorKey: "disease",
        header: t("records.disease"),
        cell: ({ row }) => (
          <Badge variant="secondary" className="font-normal">
            {row.original.disease}
          </Badge>
        ),
      },
      {
        accessorKey: "doctor",
        header: t("records.doctor"),
        meta: { cellClass: "hidden md:table-cell", headClass: "hidden md:table-cell" },
        cell: ({ row }) => <span className="text-body">{row.original.doctor}</span>,
      },
      {
        accessorKey: "city",
        header: t("records.cityState"),
        meta: { cellClass: "hidden lg:table-cell", headClass: "hidden lg:table-cell" },
        cell: ({ row }) => (
          <span className="text-body">
            {cityName(row.original.city)}, {stateName(row.original.state)}
          </span>
        ),
      },
      {
        accessorKey: "date",
        header: t("records.date"),
        cell: ({ row }) => (
          <span className="tabular-nums text-body">{formatDate(row.original.date)}</span>
        ),
      },
      {
        id: "actions",
        enableSorting: false,
        header: "",
        meta: { headClass: "w-12", cellClass: "w-12" },
        cell: ({ row }) => (
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("records.viewRecord", { id: row.original.id })}
            onClick={(e) => {
              e.stopPropagation();
              setSelected(row.original);
            }}
          >
            <Eye className="size-4" strokeWidth={1.5} aria-hidden />
          </Button>
        ),
      }
    );
    return cols;
  }, [isDoctor, t, cityName, stateName]);

  const table = useReactTable({
    data: records ?? [],
    columns,
    state: { sorting, globalFilter: search },
    onSortingChange: setSorting,
    onGlobalFilterChange: setSearch,
    globalFilterFn: (row, _id, filterValue) => {
      const q = String(filterValue).toLowerCase();
      const r = row.original;
      return [r.patientName, r.patientId, r.disease, r.doctor, r.city, r.state, r.prescription, r.description]
        .join(" ")
        .toLowerCase()
        .includes(q);
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: PAGE_SIZE } },
  });

  const rows = table.getRowModel().rows;
  const filteredCount = table.getFilteredRowModel().rows.length;
  const exportRows = table.getFilteredRowModel().rows.map((r) => r.original);
  const scopeLabel = filteredPatientId
    ? t("records.scopePatient", { id: filteredPatientId })
    : isDoctor
      ? t("records.scopeAll")
      : t("records.scopeMine");
  const hasAnyRecords = Boolean(records?.length);
  const pageSummary = t("common.pageOf", {
    a: table.getState().pagination.pageIndex + 1,
    b: table.getPageCount() || 1,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title={isDoctor ? t("records.titleDoctor") : t("records.titlePatient")}
        description={isDoctor ? t("records.descDoctor") : t("records.descPatient")}
        actions={
          isDoctor ? (
            <Button asChild>
              <a href="#/records/new">
                <FilePlus2 className="size-4" strokeWidth={1.5} aria-hidden /> {t("records.addRecord")}
              </a>
            </Button>
          ) : undefined
        }
      />

      {filteredPatientId && isDoctor ? <PatientSummaryCard patientId={filteredPatientId} /> : null}
      {filteredPatientId && !isDoctor ? (
        <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div className="flex flex-wrap items-end gap-x-4 gap-y-2">
            <p className="text-sm leading-5">{t("records.showingOwn")}</p>
            <FileNumber value={filteredPatientId} label={t("records.idLabel")} />
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate("/records")}>
            <X className="size-4" strokeWidth={1.5} aria-hidden /> {t("common.clearFilter")}
          </Button>
        </Card>
      ) : null}

      {isDoctor && !filteredPatientId ? (
        <Card className="p-5">
          <p className="mb-3 text-sm font-medium leading-5">{t("records.lookupTitle")}</p>
          <LookupBar onLookup={(id) => navigate(`/records/${id}`)} />
        </Card>
      ) : null}

      <Card className="overflow-hidden p-0">
        <div className="flex flex-wrap items-center gap-3 border-b px-4 py-3">
          <div className="relative min-w-0 flex-1 sm:max-w-xs">
            <Search
              className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              strokeWidth={1.5}
              aria-hidden
            />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("records.filterPh")}
              className="ps-9"
              aria-label={t("records.filterAria")}
            />
          </div>
          <span className="text-xs tabular-nums text-muted-foreground">
            {t("records.recordCount", { n: filteredCount })}
          </span>
          <div className="ms-auto">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" disabled={!exportRows.length}>
                  <Download className="size-4" strokeWidth={1.5} aria-hidden /> {t("common.export")}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => {
                    exportRecordsPdf(exportRows, scopeLabel);
                    toast.success(t("records.exportStarted"), {
                      description: t("records.exportStartedDesc", { n: exportRows.length, scope: scopeLabel }),
                    });
                  }}
                >
                  <FileText className="size-4" strokeWidth={1.5} aria-hidden /> {t("common.exportPdf")}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    exportRecordsCsv(exportRows);
                    toast.success(t("records.exportCsvStarted"), {
                      description: t("records.exportStartedDesc", { n: exportRows.length, scope: scopeLabel }),
                    });
                  }}
                >
                  <FileSpreadsheet className="size-4" strokeWidth={1.5} aria-hidden /> {t("common.exportCsv")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {recordsQuery.isError ? (
          <div className="p-6">
            <ErrorState
              title={t("records.couldntLoad")}
              description={recordsQuery.error instanceof ApiError ? recordsQuery.error.message : undefined}
              onRetry={() => recordsQuery.refetch()}
            />
          </div>
        ) : recordsQuery.isLoading ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="h-4 flex-1" />
                <Skeleton className="hidden h-4 w-28 md:block" />
                <Skeleton className="hidden h-4 w-36 lg:block" />
                <Skeleton className="h-4 w-24" />
              </div>
            ))}
          </div>
        ) : !hasAnyRecords ? (
          <div className="p-6">
            <EmptyState
              icon={FileSearch}
              title={t("records.noRecordsTitle")}
              description={isDoctor ? t("records.noRecordsDoctor") : t("records.noRecordsPatient")}
              action={
                isDoctor ? (
                  <Button asChild size="sm">
                    <a href="#/records/new">
                      <FilePlus2 className="size-4" strokeWidth={1.5} aria-hidden /> {t("records.addFirst")}
                    </a>
                  </Button>
                ) : undefined
              }
            />
          </div>
        ) : filteredCount === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={FileSearch}
              title={t("records.noMatchTitle")}
              description={t("records.noMatchDesc")}
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  {table.getHeaderGroups().map((hg) => (
                    <TableRow key={hg.id}>
                      {hg.headers.map((header) => {
                        const meta = header.column.columnDef.meta as ColMeta | undefined;
                        const canSort = header.column.getCanSort();
                        const label = header.isPlaceholder
                          ? ""
                          : String(flexRender(header.column.columnDef.header, header.getContext()));
                        return (
                          <TableHead key={header.id} className={meta?.headClass}>
                            {!header.isPlaceholder && canSort ? (
                              <button
                                type="button"
                                onClick={header.column.getToggleSortingHandler()}
                                className="inline-flex items-center gap-2 rounded-control text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                aria-label={t("records.sortCol", { col: label })}
                              >
                                {label}
                                <ArrowUpDown className="size-4" strokeWidth={1.5} aria-hidden />
                              </button>
                            ) : (
                              flexRender(header.column.columnDef.header, header.getContext())
                            )}
                          </TableHead>
                        );
                      })}
                    </TableRow>
                  ))}
                </TableHeader>
                <TableBody>
                  {rows.map((row) => (
                    <TableRow
                      key={row.id}
                      tabIndex={0}
                      onClick={() => setSelected(row.original)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelected(row.original);
                        }
                      }}
                      className="cursor-pointer"
                    >
                      {row.getVisibleCells().map((cell) => {
                        const meta = cell.column.columnDef.meta as ColMeta | undefined;
                        return (
                          <TableCell key={cell.id} className={meta?.cellClass}>
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3">
              <p className="text-xs tabular-nums text-muted-foreground">
                {pageSummary} · {t("records.recordCount", { n: filteredCount })} · {scopeLabel}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => table.previousPage()}
                  disabled={!table.getCanPreviousPage()}
                  aria-label={t("records.prevPageAria")}
                >
                  <ChevronLeft className="size-4 rtl:-scale-x-100" strokeWidth={1.5} aria-hidden /> {t("common.prev")}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => table.nextPage()}
                  disabled={!table.getCanNextPage()}
                  aria-label={t("records.nextPageAria")}
                >
                  {t("common.next")} <ChevronRight className="size-4 rtl:-scale-x-100" strokeWidth={1.5} aria-hidden />
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>

      <RecordDetailDialog record={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
