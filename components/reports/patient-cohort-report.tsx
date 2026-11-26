"use client";

import { useMemo, useState } from "react";
import { Download, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { useDemoStore } from "@/lib/demo-store";
import { downloadPatientReportExcel } from "@/lib/patient-report-excel";
import {
  buildPatientReport,
  defaultPatientReportFilters,
  endoscopySummary,
  familyHistoryReportRows,
  firstLastLabs,
  formatMonthSpan,
  ibdRelativeToPregnancy,
  labResultText,
  labTestLabel,
  pregnancySummary,
  relapseSummary,
  showText,
  type PatientReportEntry,
  type PatientReportFilters,
} from "@/lib/patient-report";
import { formatDate } from "@/lib/utils";
import {
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  PageHeader,
  Select,
  StatusBadge,
} from "@/components/ui/core";

const REPORTS = [
  ["summary", "Patient summary"],
  ["family", "Family history of IBD"],
  ["labs", "Lab investigations"],
  ["pregnancy", "Pregnancy"],
  ["surgery", "Surgical details"],
  ["relapse", "Relapse details"],
] as const;

type ReportKind = (typeof REPORTS)[number][0];

export function PatientCohortReport() {
  const { patients, records } = useDemoStore();
  const [filters, setFilters] = useState<PatientReportFilters>(
    defaultPatientReportFilters,
  );
  const [exporting, setExporting] = useState(false);
  const [report, setReport] = useState<ReportKind>("summary");
  const cities = useMemo(
    () => Array.from(new Set(patients.map((patient) => patient.city))).sort(),
    [patients],
  );
  const results = useMemo(
    () => buildPatientReport(patients, records, filters),
    [patients, records, filters],
  );

  const set = <K extends keyof PatientReportFilters>(
    key: K,
    value: PatientReportFilters[K],
  ) => setFilters((current) => ({ ...current, [key]: value }));

  const exportExcel = async () => {
    if (!results.length) {
      toast.error("No patients match these filters");
      return;
    }
    setExporting(true);
    try {
      await downloadPatientReportExcel(results);
      toast.success(
        `Exported ${results.length} patient${results.length === 1 ? "" : "s"} to Excel`,
      );
    } catch {
      toast.error("Excel export failed");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Operator report"
        title="Patient report"
        description="Filter the cohort, open a report, and download every report as its own sheet in one Excel workbook."
        actions={
          <Button onClick={exportExcel} disabled={exporting || !results.length}>
            <Download className="size-4" />
            {exporting ? "Exporting…" : "Export Excel"}
          </Button>
        }
      />

      <Card className="mb-5 p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
            Filters
          </p>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setFilters(defaultPatientReportFilters())}
          >
            <RotateCcw className="size-3.5" />
            Clear
          </Button>
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <Field label="Search">
            <Input
              value={filters.query}
              placeholder="Name, UC ID, phone, address"
              onChange={(event) => set("query", event.target.value)}
            />
          </Field>
          <Field label="Gender">
            <Select
              className="w-full"
              value={filters.gender}
              onChange={(event) =>
                set("gender", event.target.value as PatientReportFilters["gender"])
              }
            >
              <option value="All">All</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </Select>
          </Field>
          <Field label="Age from">
            <Input
              type="number"
              min={0}
              value={filters.ageMin}
              placeholder="Any"
              onChange={(event) => set("ageMin", event.target.value)}
            />
          </Field>
          <Field label="Age to">
            <Input
              type="number"
              min={0}
              value={filters.ageMax}
              placeholder="Any"
              onChange={(event) => set("ageMax", event.target.value)}
            />
          </Field>
          <Field label="City">
            <Select
              className="w-full"
              value={filters.city}
              onChange={(event) => set("city", event.target.value)}
            >
              <option value="All">All</option>
              {cities.map((city) => (
                <option key={city}>{city}</option>
              ))}
            </Select>
          </Field>
          <Field label="Disease extent">
            <Select
              className="w-full"
              value={filters.extent}
              onChange={(event) => set("extent", event.target.value)}
            >
              <option value="All">All</option>
              <option>Proctitis</option>
              <option>Left-sided colitis</option>
              <option>Pancolitis</option>
            </Select>
          </Field>
          <Field label="Severity">
            <Select
              className="w-full"
              value={filters.severity}
              onChange={(event) => set("severity", event.target.value)}
            >
              <option value="All">All</option>
              <option>Mild</option>
              <option>Moderate</option>
              <option>Severe</option>
            </Select>
          </Field>
          <Field label="Clinical status">
            <Select
              className="w-full"
              value={filters.status}
              onChange={(event) => set("status", event.target.value)}
            >
              <option value="All">All</option>
              <option>Remission</option>
              <option>Active disease</option>
              <option>Relapse</option>
              <option>Post-surgery</option>
            </Select>
          </Field>
          <Field label="Follow-up status">
            <Select
              className="w-full"
              value={filters.followUp}
              onChange={(event) => set("followUp", event.target.value)}
            >
              <option value="All">All</option>
              <option>Complete</option>
              <option>Due soon</option>
              <option>Overdue</option>
            </Select>
          </Field>
          <Field label="Follow-up from">
            <Input
              type="date"
              value={filters.followUpFrom}
              onChange={(event) => set("followUpFrom", event.target.value)}
            />
          </Field>
          <Field label="Follow-up to">
            <Input
              type="date"
              value={filters.followUpTo}
              onChange={(event) => set("followUpTo", event.target.value)}
            />
          </Field>
          <PresenceField
            label="Colonoscopy"
            value={filters.colonoscopy}
            onChange={(value) => set("colonoscopy", value)}
          />
          <PresenceField
            label="Relapse"
            value={filters.relapse}
            onChange={(value) => set("relapse", value)}
          />
          <PresenceField
            label="Pregnancy"
            value={filters.pregnancy}
            onChange={(value) => set("pregnancy", value)}
          />
        </div>
      </Card>

      <p className="mb-3 text-sm text-slate-600">
        <span className="font-semibold text-slate-900">{results.length}</span> of{" "}
        {patients.filter((patient) => !patient.archived).length} patients
      </p>

      <div className="mb-4 flex flex-wrap gap-2">
        {REPORTS.map(([kind, label]) => (
          <Button
            key={kind}
            size="sm"
            variant={report === kind ? "primary" : "secondary"}
            onClick={() => setReport(kind)}
          >
            {label}
          </Button>
        ))}
      </div>

      {!results.length ? (
        <EmptyState
          title="No patients match"
          description="Clear a filter or widen the age and follow-up dates."
        />
      ) : report === "summary" ? (
        <div className="space-y-4">
          {results.map((entry) => (
            <PatientReportCard key={entry.patient.id} entry={entry} />
          ))}
        </div>
      ) : report === "family" ? (
        <FamilyHistoryReport entries={results} />
      ) : report === "labs" ? (
        <LabReport entries={results} />
      ) : report === "pregnancy" ? (
        <PregnancyReport entries={results} />
      ) : report === "surgery" ? (
        <SurgeryReport entries={results} />
      ) : (
        <RelapseReport entries={results} />
      )}
    </div>
  );
}

function PresenceField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: PatientReportFilters["colonoscopy"];
  onChange: (value: PatientReportFilters["colonoscopy"]) => void;
}) {
  return (
    <Field label={label}>
      <Select
        className="w-full"
        value={value}
        onChange={(event) =>
          onChange(event.target.value as PatientReportFilters["colonoscopy"])
        }
      >
        <option value="All">All</option>
        <option value="Recorded">Recorded</option>
        <option value="Not recorded">Not recorded</option>
      </Select>
    </Field>
  );
}

function PatientReportCard({ entry }: { entry: PatientReportEntry }) {
  const { patient, lastVisit, mother } = entry;
  const baseline: [string, string][] = [
    ["UC ID", patient.id],
    ["IBD code", showText(patient.ibdCode)],
    ["Name", patient.name],
    ["Gender", patient.gender],
    ["Age", String(patient.age)],
    ["Date of birth", formatDate(patient.dateOfBirth)],
    ["Phone", patient.phone],
    ["Alternate phone", showText(patient.alternatePhone)],
    ["Email", showText(patient.email)],
    ["Address", patient.address],
    ["City", patient.city],
    ["State", patient.state],
    ["PIN", patient.pinCode],
    ["Police station", showText(patient.policeStation)],
    ["Religion", patient.religion],
    ["Marital status", patient.maritalStatus],
    ["Children", String(patient.children)],
    ["Occupation", showText(patient.occupationText || patient.occupation)],
    ["Education", patient.education],
    ["Diet", patient.diet],
    ["Family income", showText(patient.monthlyFamilyIncome)],
    ["Socioeconomic category", patient.socioeconomicCategory],
    ["Diagnosis date", formatDate(patient.diagnosisDate)],
    ["Age at diagnosis", String(patient.ageAtDiagnosis)],
    ["Disease duration", `${patient.diseaseDurationYears} years`],
    ["Duration of illness", showText(formatMonthSpan(entry.illnessDurationMonths))],
    [
      "Duration of follow-up",
      showText(formatMonthSpan(entry.followUpDurationMonths)),
    ],
    ["Extent", patient.diseaseExtent],
    ["Severity", patient.severity],
    ["Clinical status", patient.status],
    ["Smoking", patient.smokingStatus],
    ["Family history", patient.familyHistory ? "Yes" : "No"],
    ["Comorbidities", patient.comorbidities.join(", ") || "None"],
    ["Follow-up status", patient.followUpStatus],
    ["Registered", formatDate(patient.registrationDate)],
    ["Notes", patient.notes],
  ];
  const followUp: [string, string][] = lastVisit
    ? [
        ["Date", formatDate(lastVisit.date)],
        ["Visit type", showText(lastVisit.type)],
        ["Clinical state", showText(lastVisit.clinicalState)],
        ["Disease status", showText(lastVisit.diseaseStatus)],
        ["Extent", showText(lastVisit.diseaseExtent)],
        ["Severity", showText(lastVisit.severity)],
        ["Partial Mayo", showText(lastVisit.partialMayoScore)],
        ["Complete Mayo", showText(lastVisit.completeMayoScore)],
        ["Height (m)", showText(lastVisit.heightM)],
        ["Weight (kg)", showText(lastVisit.weightKg)],
        ["BMI", showText(lastVisit.bmi)],
        ["Admission", showText(lastVisit.admission)],
        ["Smoking", showText(lastVisit.smokingStatus)],
        ["Notes", showText(lastVisit.clinicalNotes || lastVisit.specialComment)],
      ]
    : [["Last updated", formatDate(entry.followUpDate)]];

  return (
    <Card className="p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-teal-700">
            {patient.id}
          </p>
          <h2 className="text-lg font-bold text-slate-950">{patient.name}</h2>
          <p className="text-sm text-slate-500">
            {patient.gender} · {patient.age} years · {patient.address}, {patient.city}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <StatusBadge status={patient.status} />
          <StatusBadge status={patient.followUpStatus} />
        </div>
      </div>

      <Section title="Baseline">
        <Facts items={baseline} />
      </Section>
      <Section title="Last follow-up">
        <Facts items={followUp} />
      </Section>
      {patient.gender === "Female" && (
        <Section title="Pregnancy">
          {mother && (
            <Facts
              items={[
                ["Total offspring", showText(mother.totalOffspring)],
                [
                  "Children after disease onset",
                  showText(mother.offspringSinceIbdOnset),
                ],
                ["No. of pregnancy", showText(mother.numberOfPregnancies)],
              ]}
            />
          )}
          {!entry.pregnancies.length ? (
            <p className="mt-3 text-sm text-slate-500">No pregnancy recorded.</p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
                  <tr>
                    {["#", "Year", "Weeks", "Activity", "Course", "Outcome", "Infant", "Remarks"].map(
                      (label) => (
                        <th key={label} className="px-3 py-2 font-semibold">
                          {label}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {entry.pregnancies.map((record) => {
                    const item = pregnancySummary(record);
                    return (
                      <tr key={record.id} className="border-t border-slate-100">
                        <td className="px-3 py-2">{showText(item.number)}</td>
                        <td className="px-3 py-2">{showText(item.year)}</td>
                        <td className="px-3 py-2">{showText(item.durationWeeks)}</td>
                        <td className="px-3 py-2">{showText(item.activity)}</td>
                        <td className="px-3 py-2">{showText(item.course)}</td>
                        <td className="px-3 py-2">{showText(item.outcome)}</td>
                        <td className="px-3 py-2">
                          {item.infantWeight === undefined
                            ? "—"
                            : `${item.infantWeight} kg`}
                        </td>
                        <td className="px-3 py-2">{showText(item.remarks)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Section>
      )}
      <Section title="Colonoscopy">
        {!entry.firstColonoscopy ? (
          <p className="text-sm text-slate-500">No colonoscopy recorded.</p>
        ) : (
          <div className="grid gap-3 lg:grid-cols-2">
            <ColonoscopyBlock
              label={entry.lastColonoscopy ? "First" : "Only recorded"}
              record={entry.firstColonoscopy}
            />
            {entry.lastColonoscopy && (
              <ColonoscopyBlock label="Last" record={entry.lastColonoscopy} />
            )}
          </div>
        )}
      </Section>
      <Section title="Relapses">
        {!entry.relapses.length ? (
          <p className="text-sm text-slate-500">No relapse recorded.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
                <tr>
                  {["Date", "Cause", "Admission", "Steroid", "Infection", "Rescue", "Outcome", "Remarks"].map(
                    (label) => (
                      <th key={label} className="px-3 py-2 font-semibold">
                        {label}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {entry.relapses.map((record) => {
                  const item = relapseSummary(record);
                  return (
                    <tr key={record.id} className="border-t border-slate-100">
                      <td className="px-3 py-2">{formatDate(item.date)}</td>
                      <td className="px-3 py-2">{showText(item.cause)}</td>
                      <td className="px-3 py-2">
                        {showText(item.admission)}
                        {item.admissionDays
                          ? ` · ${item.admissionDays} days`
                          : ""}
                      </td>
                      <td className="px-3 py-2">{showText(item.steroid)}</td>
                      <td className="px-3 py-2">
                        {showText(item.infection)}
                        {item.infectionType ? ` · ${item.infectionType}` : ""}
                      </td>
                      <td className="px-3 py-2">
                        {showText(item.rescue)}
                        {item.rescueType ? ` · ${item.rescueType}` : ""}
                      </td>
                      <td className="px-3 py-2">{showText(item.outcome)}</td>
                      <td className="px-3 py-2">{showText(item.remarks)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Section>
    </Card>
  );
}

function FamilyHistoryReport({ entries }: { entries: PatientReportEntry[] }) {
  const rows = familyHistoryReportRows(entries);
  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-600">
        Family history of IBD, and whether the diagnosis year falls before or after each pregnancy.
      </p>
      <DataTable
        headers={[
          "UC ID",
          "Name",
          "Gender",
          "Family history of IBD",
          "Diagnosis date",
          "Pregnancy",
          "Year",
          "IBD relative to pregnancy",
          "Activity at conception",
          "Course during pregnancy",
          "Course after year 1",
          "Course after year 2",
        ]}
        rows={rows.map((row) => [
          row.id,
          row.name,
          row.gender,
          row.familyHistory,
          formatDate(row.diagnosisDate),
          showText(row.pregnancyNumber),
          showText(row.pregnancyYear),
          showText(row.ibdRelativeToPregnancy),
          showText(row.activity),
          showText(row.courseDuringPregnancy),
          showText(row.courseAfterYear1),
          showText(row.courseAfterYear2),
        ])}
        empty="No patients match."
      />
    </div>
  );
}

function LabReport({ entries }: { entries: PatientReportEntry[] }) {
  const rows = entries.flatMap((entry) =>
    firstLastLabs(entry.labs).map(({ which, record }) => [
      entry.patient.id,
      entry.patient.name,
      which,
      formatDate(record.date),
      showText(record.category),
      labTestLabel(record),
      showText(labResultText(record)),
      showText(record.unit),
      showText(record.cmvMethod),
      showText(record.remarks),
    ]),
  );
  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-600">
        First and last laboratory date for each patient. A single date is marked Only.
      </p>
      <DataTable
        headers={[
          "UC ID",
          "Name",
          "Which",
          "Date",
          "Category",
          "Test",
          "Result",
          "Unit",
          "CMV method",
          "Remarks",
        ]}
        rows={rows}
        empty="No laboratory results recorded for these patients."
      />
    </div>
  );
}

function PregnancyReport({ entries }: { entries: PatientReportEntry[] }) {
  const rows = entries.flatMap((entry) =>
    entry.pregnancies.map((record) => {
      const item = pregnancySummary(record);
      return [
        entry.patient.id,
        entry.patient.name,
        showText(item.number),
        showText(item.year),
        showText(
          ibdRelativeToPregnancy(entry.patient.diagnosisDate, item.year),
        ),
        showText(item.durationWeeks),
        showText(item.activity),
        showText(item.course),
        showText(item.outcome),
        showText(item.courseAfterYear1),
        showText(item.courseAfterYear2),
        showText(item.malformation),
        showText(item.malformationDetail),
        item.infantWeight === undefined ? "—" : `${item.infantWeight} kg`,
        showText(item.remarks),
      ];
    }),
  );
  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-600">
        One row for each recorded pregnancy.
      </p>
      <DataTable
        headers={[
          "UC ID",
          "Name",
          "Pregnancy",
          "Year",
          "IBD relative to pregnancy",
          "Weeks",
          "Activity",
          "Course",
          "Outcome",
          "Course after year 1",
          "Course after year 2",
          "Malformation",
          "Malformation detail",
          "Infant weight",
          "Remarks",
        ]}
        rows={rows}
        empty="No pregnancies recorded for these patients."
      />
    </div>
  );
}

function SurgeryReport({ entries }: { entries: PatientReportEntry[] }) {
  const operations = entries.flatMap((entry) =>
    entry.surgeries.map((record) => [
      entry.patient.id,
      entry.patient.name,
      formatDate(record.date),
      showText(record.stage),
      showText(record.indication),
      showText(record.hospitalStayDays),
      showText(record.surgicalComplications || record.outcome),
    ]),
  );
  const pouches = entries.flatMap((entry) =>
    entry.ipaa.map((record) => [
      entry.patient.id,
      entry.patient.name,
      formatDate(record.date),
      showText(record.pouchType),
      showText(record.daytimeContinence),
      showText(record.nighttimeContinence),
      showText(record.stoolFrequencyDay),
      showText(record.stoolFrequencyNight),
      showText(record.incontinence),
      showText(record.treatment),
      showText(record.remarks),
    ]),
  );
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h2 className="text-sm font-bold text-teal-800">Operations</h2>
        <DataTable
          headers={[
            "UC ID",
            "Name",
            "Date",
            "Stage",
            "Indication",
            "Hospital stay (days)",
            "Complications",
          ]}
          rows={operations}
          empty="No operations recorded for these patients."
        />
      </div>
      <div className="space-y-3">
        <h2 className="text-sm font-bold text-teal-800">IPAA</h2>
        <DataTable
          headers={[
            "UC ID",
            "Name",
            "Date",
            "Pouch type",
            "Daytime continence",
            "Nighttime continence",
            "Stools / day",
            "Stools / night",
            "Incontinence",
            "Treatment",
            "Remarks",
          ]}
          rows={pouches}
          empty="No IPAA records for these patients."
        />
      </div>
    </div>
  );
}

function RelapseReport({ entries }: { entries: PatientReportEntry[] }) {
  const rows = entries.flatMap((entry) =>
    entry.relapses.map((record) => {
      const item = relapseSummary(record);
      return [
        entry.patient.id,
        entry.patient.name,
        formatDate(item.date),
        showText(item.cause),
        item.admissionDays
          ? `${showText(item.admission)} · ${item.admissionDays} days`
          : showText(item.admission),
        showText(item.steroid),
        showText(item.oralSteroid),
        showText(item.ivSteroid),
        item.infectionType
          ? `${showText(item.infection)} · ${item.infectionType}`
          : showText(item.infection),
        item.rescueType
          ? `${showText(item.rescue)} · ${item.rescueType}`
          : showText(item.rescue),
        showText(item.outcome),
        showText(item.colectomy),
        showText(item.death),
        showText(item.remarks),
      ];
    }),
  );
  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-600">Every recorded relapse.</p>
      <DataTable
        headers={[
          "UC ID",
          "Name",
          "Date",
          "Cause",
          "Admission",
          "Steroid",
          "Oral steroid",
          "IV steroid",
          "Infection",
          "Rescue",
          "Outcome",
          "Colectomy",
          "Death",
          "Remarks",
        ]}
        rows={rows}
        empty="No relapses recorded for these patients."
      />
    </div>
  );
}

function DataTable({
  headers,
  rows,
  empty,
}: {
  headers: string[];
  rows: (string | number)[][];
  empty: string;
}) {
  if (!rows.length) {
    return <p className="text-sm text-slate-500">{empty}</p>;
  }
  return (
    <Card className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
          <tr>
            {headers.map((label) => (
              <th key={label} className="whitespace-nowrap px-3 py-2 font-semibold">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index} className="border-t border-slate-100">
              {row.map((value, cellIndex) => (
                <td key={headers[cellIndex]} className="px-3 py-2 align-top">
                  {value}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-4 border-t border-slate-100 pt-4 first:mt-0 first:border-0 first:pt-0">
      <h3 className="mb-3 text-sm font-bold text-teal-800">{title}</h3>
      {children}
    </section>
  );
}

function Facts({ items }: { items: [string, string][] }) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
            {label}
          </dt>
          <dd className="mt-1 text-sm font-semibold text-slate-800">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function ColonoscopyBlock({
  label,
  record,
}: {
  label: string;
  record: NonNullable<PatientReportEntry["firstColonoscopy"]>;
}) {
  const item = endoscopySummary(record);
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <Facts
        items={[
          ["Date", formatDate(item.date)],
          ["Findings", showText(item.findings)],
          ["Mayo", showText(item.mayo)],
          ["UCEIS", showText(item.uceis)],
          ["Baron", showText(item.baron)],
          ["Extent", showText(item.extent)],
          ["Remarks", showText(item.remarks)],
        ]}
      />
    </div>
  );
}
