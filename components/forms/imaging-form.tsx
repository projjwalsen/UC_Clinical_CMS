"use client";

import { useState } from "react";
import { FormSaveActions } from "@/components/forms/form-save-actions";
import {
  buildImagingFormState,
  imagingFormToRecord,
  imagingRecordToFormState,
  type ImagingFormState,
} from "@/lib/imaging-utils";
import { Field, Input, Select, Textarea } from "@/components/ui/core";
import type { ImagingRecord, Visit } from "@/types/clinical";

export function ImagingForm({
  patientId,
  visits,
  editingRecord,
  onCancel,
  onSave,
  onSaveAndContinue,
  continueHint,
}: {
  patientId: string;
  visits: Visit[];
  editingRecord?: ImagingRecord | null;
  onCancel: () => void;
  onSave: (record: ImagingRecord) => void;
  onSaveAndContinue?: (record: ImagingRecord) => void;
  continueHint?: string | null;
}) {
  const defaultVisitId = visits[0]?.id ?? "";
  const [recordId] = useState(
    () => editingRecord?.id ?? `IMG-${patientId}-${Date.now()}`,
  );
  const [form, setForm] = useState<ImagingFormState>(() =>
    editingRecord
      ? imagingRecordToFormState(editingRecord)
      : buildImagingFormState(defaultVisitId),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  const update = <K extends keyof ImagingFormState>(
    key: K,
    value: ImagingFormState[K],
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (!form.date) next.date = "Investigation date is required.";
    if (!form.visitId) next.visitId = "Linked visit is required.";
    if (!form.investigationType)
      next.investigationType = "Investigation type is required.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = (andContinue = false) => {
    if (!validate()) return;
    const record = imagingFormToRecord(form, patientId, recordId);
    if (andContinue && onSaveAndContinue) onSaveAndContinue(record);
    else onSave(record);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto p-6">
        <div className="mb-6 grid gap-4 md:grid-cols-2">
          <Field label="Investigation date" required error={errors.date}>
            <Input
              type="date"
              value={form.date}
              onChange={(e) => update("date", e.target.value)}
            />
          </Field>
          <Field label="Linked visit" required error={errors.visitId}>
            <Select
              className="w-full"
              value={form.visitId}
              onChange={(e) => update("visitId", e.target.value)}
            >
              <option value="">Select visit</option>
              {visits.map((visit) => (
                <option key={visit.id} value={visit.id}>
                  {visit.id} · {visit.type} · {visit.date}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            label="Investigation type"
            required
            error={errors.investigationType}
          >
            <Input
              type="text"
              value={form.investigationType}
              onChange={(e) => update("investigationType", e.target.value)}
              placeholder="e.g. Chest X-ray, USG abdomen, CT abdomen"
            />
          </Field>
        </div>

        <div className="space-y-4">
          <Field label="Findings">
            <Textarea
              value={form.findings}
              onChange={(e) => update("findings", e.target.value)}
              placeholder="Radiological findings"
            />
          </Field>
          <Field label="Impression">
            <Textarea
              value={form.impression}
              onChange={(e) => update("impression", e.target.value)}
              placeholder="Clinical impression"
            />
          </Field>
          <Field label="Remarks">
            <Textarea
              value={form.remarks}
              onChange={(e) => update("remarks", e.target.value)}
              placeholder="Optional notes"
            />
          </Field>
        </div>

        <div className="mt-4 rounded-lg bg-slate-50 px-4 py-3 text-xs text-slate-600">
          One row per imaging study. Chest X-ray, USG abdomen, CT abdomen, or
          other investigations as listed in the workbook.
        </div>
      </div>

      <FormSaveActions
        onCancel={onCancel}
        onSave={() => submit(false)}
        onSaveAndContinue={
          onSaveAndContinue ? () => submit(true) : undefined
        }
        saveLabel="Save imaging"
        continueHint={continueHint}
      />
    </div>
  );
}
