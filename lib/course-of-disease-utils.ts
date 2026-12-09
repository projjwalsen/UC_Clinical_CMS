import type { CourseOfDiseaseRecord } from "@/types/clinical";

export type CourseOfDiseaseFormState = {
  singleEpisodeProlongedRemission: string;
  chronicContinuousActive: string;
  relapsingRemitting: string;
  severityIncreaseAfterLowActivity: string;
  fulminantEarlyColectomy: string;
  colectomyAtFirstRelapse: string;
};

export function courseOptionChecked(value?: string) {
  const text = value?.trim() ?? "";
  if (!text || /^no$/i.test(text)) return false;
  return true;
}

export function courseOptionLabel(value?: string) {
  if (value === undefined || value === null || value.trim() === "") return "—";
  return courseOptionChecked(value) ? "Yes" : "No";
}

export function courseRecordToFormState(
  record?: CourseOfDiseaseRecord | null,
): CourseOfDiseaseFormState {
  const flag = (value?: string) => (courseOptionChecked(value) ? "Yes" : "No");
  return {
    singleEpisodeProlongedRemission: flag(
      record?.singleEpisodeProlongedRemission,
    ),
    chronicContinuousActive: flag(record?.chronicContinuousActive),
    relapsingRemitting: flag(record?.relapsingRemitting),
    severityIncreaseAfterLowActivity: flag(
      record?.severityIncreaseAfterLowActivity,
    ),
    fulminantEarlyColectomy: flag(record?.fulminantEarlyColectomy),
    colectomyAtFirstRelapse: flag(record?.colectomyAtFirstRelapse),
  };
}

export function courseFormToRecord(
  form: CourseOfDiseaseFormState,
  patientId: string,
  id: string,
): CourseOfDiseaseRecord {
  const flag = (value: string) => (value === "Yes" ? "Yes" : "No");
  return {
    id,
    patientId,
    singleEpisodeProlongedRemission: flag(form.singleEpisodeProlongedRemission),
    chronicContinuousActive: flag(form.chronicContinuousActive),
    relapsingRemitting: flag(form.relapsingRemitting),
    severityIncreaseAfterLowActivity: flag(
      form.severityIncreaseAfterLowActivity,
    ),
    fulminantEarlyColectomy: flag(form.fulminantEarlyColectomy),
    colectomyAtFirstRelapse: flag(form.colectomyAtFirstRelapse),
  };
}
