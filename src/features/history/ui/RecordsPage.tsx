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
import { useI18n } from "@/core/i18n";
import { useAppRouter } from "@/core/router";
import { useAuthStore } from "@/core/store/auth";
import { formatDate } from "@/core/utils/format";
import { patientIdErrorKey } from "@/core/utils/validate";
import { EmptyState } from "@/shared/components/EmptyState";
import { ErrorState } from "@/shared/components/ErrorState";
import { PageHeader } from "@/shared/components/PageHeader";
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
  const { data: patient, isLoading, isError, error } = usePatient(patientId);
  const { navigate } = useAppRouter();

  if (isLoading) {
    return (
      <Card className="p-5">
        <div className="flex items-center gap-4">
          <Skeleton className="size-12 rounded-xl" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3 w-64" />
          </div>
        </div>
      </Card>
    );
  }
  if (isError || !patient) {
    const notFound = error instanceof ApiError && error.code === "PATIENT_NOT_FOUND";
    return (
      <ErrorState
        title={notFound ? `No patient found with ID ${patientId}` : "Couldn't open this profile"}
        description={
          notFound
            ? "Check the ID and try again, or add a record to register the patient."
            : error?.message
        }
        onRetry={() => navigate("/records")}
      />
    );
  }
  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-center gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold">{patient.name}</h2>
            <Badge variant="secondary" className="font-normal">
              {patient.bloodGroup ?? "—"} blood group
            </Badge>
            {patient.cardIssued ? (
              <Badge className="font-normal">Health card issued</Badge>
            ) : (
              <Badge variant="outline" className="font-normal text-muted-foreground">
                Card pending
              </Badge>
            )}
          </div>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            Patient ID {patient.patientId} · {patient.recordCount} record
            {patient.recordCount === 1 ? "" : "s"} · {patient.city ?? "—"}, {patient.state ?? "—"}
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => navigate("/records")}>
          <X className="size-4" aria-hidden /> Clear filter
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
    <div className="space-y-1.5">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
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
            placeholder="Look up by Patient ID — e.g. 249874672148"
            className="pl-9"
            aria-label="Patient ID lookup"
            aria-invalid={Boolean(error)}
          />
        </div>
        <Button onClick={submit}>Look up</Button>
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
        header: "Patient",
        cell: ({ row }) => (
          <div className="min-w-0">
            <p className="truncate font-medium">{row.original.patientName}</p>
            <p className="font-mono text-[11px] text-muted-foreground">{row.original.patientId}</p>
          </div>
        ),
      });
    }
    cols.push(
      {
        accessorKey: "disease",
        header: "Disease",
        cell: ({ row }) => (
          <Badge variant="secondary" className="font-normal">
            {row.original.disease}
          </Badge>
        ),
      },
      {
        accessorKey: "doctor",
        header: "Doctor",
        meta: { cellClass: "hidden md:table-cell", headClass: "hidden md:table-cell" },
        cell: ({ row }) => <span className="text-muted-foreground">{row.original.doctor}</span>,
      },
      {
        accessorKey: "city",
        header: "City / State",
        meta: { cellClass: "hidden lg:table-cell", headClass: "hidden lg:table-cell" },
        cell: ({ row }) => (
          <span className="text-muted-foreground">
            {row.original.city}, {row.original.state}
          </span>
        ),
      },
      {
        accessorKey: "date",
        header: "Date",
        cell: ({ row }) => (
          <span className="tabular-nums text-muted-foreground">{formatDate(row.original.date)}</span>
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
            aria-label={`View record ${row.original.id}`}
            onClick={(e) => {
              e.stopPropagation();
              setSelected(row.original);
            }}
          >
            <Eye className="size-4" aria-hidden />
          </Button>
        ),
      }
    );
    return cols;
  }, [isDoctor]);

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
    ? `Patient ${filteredPatientId}`
    : isDoctor
      ? "All patients"
      : "My records";
  const hasAnyRecords = Boolean(records?.length);

  return (
    <div className="space-y-6">
      <PageHeader
        title={isDoctor ? "Patient Records" : "My Records"}
        description={
          isDoctor
            ? "Search by patient ID, sort the table, or open a record for the full prescription."
            : "Every record your doctors have added, newest first."
        }
        actions={
          isDoctor ? (
            <Button asChild>
              <a href="#/records/new">
                <FilePlus2 className="size-4" aria-hidden /> Add record
              </a>
            </Button>
          ) : undefined
        }
      />

      {filteredPatientId && isDoctor ? <PatientSummaryCard patientId={filteredPatientId} /> : null}
      {filteredPatientId && !isDoctor ? (
        <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
          <p className="text-sm">
            Showing your own records
            <span className="ml-2 font-mono text-xs text-muted-foreground">ID {filteredPatientId}</span>
          </p>
          <Button variant="ghost" size="sm" onClick={() => navigate("/records")}>
            <X className="size-4" aria-hidden /> Clear filter
          </Button>
        </Card>
      ) : null}

      {isDoctor && !filteredPatientId ? (
        <Card className="p-5">
          <p className="mb-3 text-sm font-medium">Patient ID lookup</p>
          <LookupBar onLookup={(id) => navigate(`/records/${id}`)} />
        </Card>
      ) : null}

      <Card className="overflow-hidden p-0">
        <div className="flex flex-wrap items-center gap-3 border-b px-4 py-3">
          <div className="relative min-w-0 flex-1 sm:max-w-xs">
            <Search
              className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by patient, disease, doctor…"
              className="pl-9"
              aria-label="Filter records"
            />
          </div>
          <Badge variant="outline" className="font-normal tabular-nums text-muted-foreground">
            {filteredCount} record{filteredCount === 1 ? "" : "s"}
          </Badge>
          <div className="ml-auto">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" disabled={!exportRows.length}>
                  <Download className="size-4" aria-hidden /> Export
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => {
                    exportRecordsPdf(exportRows, scopeLabel);
                    toast.success("PDF export started", {
                      description: `${exportRows.length} records · ${scopeLabel}`,
                    });
                  }}
                >
                  <FileText className="size-4" aria-hidden /> Export as PDF
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    exportRecordsCsv(exportRows);
                    toast.success("CSV export started", {
                      description: `${exportRows.length} records · ${scopeLabel}`,
                    });
                  }}
                >
                  <FileSpreadsheet className="size-4" aria-hidden /> Export as CSV
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {recordsQuery.isError ? (
          <div className="p-6">
            <ErrorState
              title="Couldn't load records"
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
              title="No records yet"
              description={
                isDoctor
                  ? "Add the first patient record to get the table and charts going."
                  : "Records added by your doctor will appear here automatically."
              }
              action={
                isDoctor ? (
                  <Button asChild size="sm">
                    <a href="#/records/new">
                      <FilePlus2 className="size-4" aria-hidden /> Add the first record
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
              title="No matching records"
              description="Try a different search term or clear the patient filter."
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
                        return (
                          <TableHead key={header.id} className={meta?.headClass}>
                            {header.isPlaceholder ? null : canSort ? (
                              <button
                                type="button"
                                onClick={header.column.getToggleSortingHandler()}
                                className="inline-flex items-center gap-1.5 font-medium text-muted-foreground hover:text-foreground"
                                aria-label={`Sort by ${String(header.column.id)}`}
                              >
                                {flexRender(header.column.columnDef.header, header.getContext())}
                                <ArrowUpDown className="size-3.5" aria-hidden />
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
                      onClick={() => setSelected(row.original)}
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
                Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount() || 1} ·{" "}
                {filteredCount} record{filteredCount === 1 ? "" : "s"} · {scopeLabel}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => table.previousPage()}
                  disabled={!table.getCanPreviousPage()}
                  aria-label="Previous page"
                >
                  <ChevronLeft className="size-4" aria-hidden /> Prev
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => table.nextPage()}
                  disabled={!table.getCanNextPage()}
                  aria-label="Next page"
                >
                  Next <ChevronRight className="size-4" aria-hidden />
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
