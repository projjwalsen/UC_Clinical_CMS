"use client";

import { useState } from "react";
import { FormSaveActions } from "@/components/forms/form-save-actions";
import {
  courseFormToRecord,
  courseRecordToFormState,
  type CourseOfDiseaseFormState,
} from "@/lib/course-of-disease-utils";
import type { CourseOfDiseaseRecord } from "@/types/clinical";

const COURSE_OPTIONS: [keyof CourseOfDiseaseFormState, string][] = [
  [
    "singleEpisodeProlongedRemission",
    "Single episode of relapse followed by prolonged remission",
  ],
  ["chronicContinuousActive", "Chronic continuous active disease"],
  ["relapsingRemitting", "Relapsing and remitting disease"],
  [
    "severityIncreaseAfterLowActivity",
    "Increase in severity after initial low activity",
  ],
  ["fulminantEarlyColectomy", "Fulminant course (early colectomy)"],
  ["colectomyAtFirstRelapse", "Colectomy at first relapse"],
];

export function CourseOfDiseaseForm({
  patientId,
  editingRecord,
  onCancel,
  onSave,
  onSaveAndContinue,
  continueHint,
}: {
  patientId: string;
  editingRecord?: CourseOfDiseaseRecord | null;
  onCancel: () => void;
  onSave: (record: CourseOfDiseaseRecord) => void;
  onSaveAndContinue?: (record: CourseOfDiseaseRecord) => void;
  continueHint?: string | null;
}) {
  const [form, setForm] = useState<CourseOfDiseaseFormState>(() =>
    courseRecordToFormState(editingRecord),
  );
  const [recordId] = useState(
    () => editingRecord?.id ?? `COD-${patientId}-${Date.now()}`,
  );

  const update = (key: keyof CourseOfDiseaseFormState, checked: boolean) => {
    setForm((current) => ({ ...current, [key]: checked ? "Yes" : "No" }));
  };

  const submit = (andContinue = false) => {
    const record = courseFormToRecord(form, patientId, recordId);
    if (andContinue && onSaveAndContinue) onSaveAndContinue(record);
    else onSave(record);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto p-6">
        <div className="space-y-3">
          {COURSE_OPTIONS.map(([key, label]) => (
            <label
              key={key}
              className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 px-3 py-3 text-sm text-slate-800"
            >
              <input
                type="checkbox"
                className="mt-0.5 size-4 accent-teal-700"
                checked={form[key] === "Yes"}
                onChange={(event) => update(key, event.target.checked)}
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </div>
      <FormSaveActions
        onCancel={onCancel}
        onSave={() => submit(false)}
        onSaveAndContinue={onSaveAndContinue ? () => submit(true) : undefined}
        saveLabel="Save course of disease"
        continueHint={continueHint}
      />
    </div>
  );
}
