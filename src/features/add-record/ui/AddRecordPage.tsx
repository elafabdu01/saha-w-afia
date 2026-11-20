"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, ChevronsUpDown, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { ApiError } from "@/core/errors/api-error";
import { useI18n } from "@/core/i18n";
import { useAppRouter } from "@/core/router";
import { PageHeader } from "@/shared/components/PageHeader";
import { makeAddRecordSchema, CITIES, CITY_TO_STATE, DISEASES, STATES, type AddRecordInput } from "../api";
import { useCreateRecord } from "../hooks";

function DiseaseCombobox({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn("w-full justify-between font-normal", !value && "text-muted-foreground")}
        >
          {value || "Search diagnoses…"}
          <ChevronsUpDown className="size-4 opacity-50" aria-hidden />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
        <Command>
          <CommandInput placeholder="Type to filter diagnoses…" />
          <CommandList className="max-h-64">
            <CommandEmpty>No match — pick the closest diagnosis.</CommandEmpty>
            <CommandGroup>
              {DISEASES.map((d) => (
                <CommandItem
                  key={d}
                  value={d}
                  onSelect={(current) => {
                    onChange(current);
                    setOpen(false);
                  }}
                >
                  <Check className={cn("size-4", value === d ? "opacity-100" : "opacity-0")} aria-hidden />
                  {d}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

function CharCounter({ value, max }: { value: string; max: number }) {
  const over = value.length > max;
  return (
    <span className={cn("tabular-nums", over ? "font-medium text-destructive" : "text-muted-foreground")}>
      {value.length}/{max}
    </span>
  );
}

export default function AddRecordPage() {
  const { navigate } = useAppRouter();
  const { t } = useI18n();
  const createMutation = useCreateRecord();

  const schema = useMemo(() => makeAddRecordSchema(t), [t]);
  const form = useForm<AddRecordInput>({
    resolver: zodResolver(schema),
    defaultValues: { patientName: "", disease: "", description: "", prescription: "", city: "", state: "" },
  });
  const errors = form.formState.errors;
  const disease = form.watch("disease");
  const description = form.watch("description") ?? "";
  const prescription = form.watch("prescription") ?? "";

  const onSubmit = form.handleSubmit((values) => {
    createMutation.mutate(values, {
      onSuccess: (data) => {
        toast.success("Record added", {
          description: data.isNewPatient
            ? `${values.patientName} registered as a new patient · ID ${data.patientId}`
            : `${values.patientName} · ${values.disease}`,
        });
        navigate("/records");
      },
      onError: (err) => {
        toast.error(
          err instanceof ApiError ? err.message : "Could not save the record. Please try again."
        );
      },
    });
  });

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="Add Patient Record"
        description="Doctor only · records are timestamped today and appear instantly in patient history."
      />

      <Card className="p-6">
        <form onSubmit={onSubmit} className="space-y-5" noValidate>
          <div className="space-y-2">
            <Label htmlFor="patient-name">Patient name</Label>
            <Input
              id="patient-name"
              placeholder="Existing patient or a new name to register"
              aria-invalid={Boolean(errors.patientName)}
              {...form.register("patientName")}
            />
            {errors.patientName ? (
              <p className="text-xs text-destructive" role="alert">
                {errors.patientName.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="disease-combo">Disease</Label>
            <DiseaseCombobox
              value={disease}
              onChange={(v) => form.setValue("disease", v, { shouldValidate: true })}
            />
            {errors.disease ? (
              <p className="text-xs text-destructive" role="alert">
                {errors.disease.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="description">Description</Label>
              <CharCounter value={description} max={150} />
            </div>
            <Textarea
              id="description"
              rows={3}
              placeholder="Symptoms, vitals and findings from this visit…"
              aria-invalid={Boolean(errors.description)}
              {...form.register("description")}
            />
            {errors.description ? (
              <p className="text-xs text-destructive" role="alert">
                {errors.description.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="prescription">Prescription</Label>
              <CharCounter value={prescription} max={150} />
            </div>
            <Textarea
              id="prescription"
              rows={3}
              placeholder="Medication, dosage and follow-up advice…"
              aria-invalid={Boolean(errors.prescription)}
              {...form.register("prescription")}
            />
            {errors.prescription ? (
              <p className="text-xs text-destructive" role="alert">
                {errors.prescription.message}
              </p>
            ) : null}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>City</Label>
              <Select
                value={form.watch("city")}
                onValueChange={(v) => {
                  form.setValue("city", v, { shouldValidate: true });
                  // keep the state consistent with the chosen city
                  const st = CITY_TO_STATE[v];
                  if (st) form.setValue("state", st, { shouldValidate: true });
                }}
              >
                <SelectTrigger className="w-full" aria-label="Treatment city">
                  <SelectValue placeholder="Select city" />
                </SelectTrigger>
                <SelectContent>
                  {CITIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.city ? (
                <p className="text-xs text-destructive" role="alert">
                  {errors.city.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label>State</Label>
              <Select
                value={form.watch("state")}
                onValueChange={(v) => form.setValue("state", v, { shouldValidate: true })}
              >
                <SelectTrigger className="w-full" aria-label="State">
                  <SelectValue placeholder="Select state" />
                </SelectTrigger>
                <SelectContent>
                  {STATES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.state ? (
                <p className="text-xs text-destructive" role="alert">
                  {errors.state.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => navigate("/records")}>
              Cancel
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden /> Saving…
                </>
              ) : (
                "Save record"
              )}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
