"use client";

import Link from "next/link";
import {
  ShieldCheck,
  Award,
  Quote,
  BadgeCheck,
  Clock3,
  FileText,
} from "lucide-react";
import { useUser } from "@/components/auth/UserProvider";
import { computeGrade } from "@/lib/gradebook-data";
import { formatOrdinal } from "@/lib/results/format";
import {
  preferredStudentResult,
  studentResultIsApproved,
  termDisplayName,
  type StudentResultRecord,
} from "@/lib/student-results";
import { useStudentResults } from "@/components/dashboard/useStudentResults";

const BAR_COLORS = [
  "bg-primary",
  "bg-secondary-container",
  "bg-tertiary-container",
  "bg-primary-container",
];
const TAG_COLORS = [
  "text-secondary",
  "text-primary",
  "text-tertiary",
  "text-on-surface-variant",
];

function termNumberLabel(name: StudentResultRecord["term"]["name"]) {
  if (name === "FIRST") return "Term 1";
  if (name === "SECOND") return "Term 2";
  return "Term 3";
}

function TerminalLedger({
  result,
  pupilName,
}: {
  result: StudentResultRecord;
  pupilName: string;
}) {
  const subjects = [...result.subjects].sort(
    (a, b) => b.totalScore - a.totalScore,
  );
  const topSubjects = subjects.slice(0, 4);
  const aggregate = subjects.reduce((sum, subject) => sum + subject.totalScore, 0);
  const average =
    result.overallAverage ??
    (subjects.length > 0 ? aggregate / subjects.length : null);
  const averageGrade =
    average === null ? "—" : computeGrade(average).grade;
  const firstName = pupilName.split(/\s+/)[0] || "This pupil";

  const metrics = [
    {
      label: "Term Average",
      value: average === null ? "—" : `${average.toFixed(1)}%`,
      suffix: averageGrade,
      sub:
        result.classAverage != null
          ? `Class average: ${result.classAverage.toFixed(1)}%`
          : "Overall subject average",
      valueClass: "text-primary",
      suffixClass: "text-secondary-container",
    },
    {
      label: "Total Aggregate",
      value: subjects.length === 0 ? "—" : String(Math.round(aggregate)),
      suffix: subjects.length === 0 ? "" : `/ ${subjects.length * 100} Pts`,
      sub:
        subjects.length === 0
          ? "No subjects on this report"
          : `Across ${subjects.length} Subjects`,
      valueClass: "text-on-surface",
      suffixClass: "text-outline",
      subClass: "text-tertiary font-bold",
    },
    {
      label: "Class Standing",
      value:
        result.classPosition == null
          ? "—"
          : formatOrdinal(result.classPosition),
      suffix:
        result.classPosition == null || result.classSize == null
          ? "Pending"
          : `of ${result.classSize} Pupils`,
      sub:
        result.classPosition == null
          ? "Assigned when the class is published"
          : computeGrade(average ?? 0).label,
      valueClass: "text-secondary-container",
      suffixClass: "text-on-surface-variant",
      subClass: "text-on-tertiary-container font-semibold",
    },
  ];

  return (
    <>
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-space-xs mb-space-sm">
            <span className="bg-tertiary-container text-on-tertiary-container font-label-sm text-label-sm px-space-sm py-1 rounded-full flex items-center gap-1.5 uppercase font-bold tracking-wide">
              <span className="w-2 h-2 rounded-full bg-tertiary-fixed" />
              Official {result.schoolClass} Terminal Ledger
            </span>
            <span className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1 font-medium">
              <ShieldCheck className="w-4 h-4 text-secondary-container" />
              Released to pupil portal
            </span>
          </div>
          <h2 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
            {termDisplayName(result.term)} Examination &amp; CA Summary
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant mt-space-xs">
            Continuous assessments and terminal exams for {result.schoolClass}{" "}
            have been recorded
            {result.teacherName ? ` by ${result.teacherName}` : ""} and released
            for this term.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-md mt-space-lg">
            {metrics.map((m) => (
              <div
                key={m.label}
                className="bg-surface-container-low p-space-md rounded-lg flex flex-col border border-surface-container-high"
              >
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">
                  {m.label}
                </span>
                <div className="flex items-baseline gap-space-xs mt-1">
                  <span
                    className={`font-headline-xl text-headline-xl font-bold ${m.valueClass}`}
                  >
                    {m.value}
                  </span>
                  <span
                    className={`font-label-md text-label-md font-bold ${m.suffixClass}`}
                  >
                    {m.suffix}
                  </span>
                </div>
                <span
                  className={`font-body-sm text-body-sm mt-1 ${
                    m.subClass ?? "text-on-surface-variant"
                  }`}
                >
                  {m.sub}
                </span>
              </div>
            ))}
          </div>
        </div>

        {result.teacherRemark ? (
          <div className="mt-space-lg p-space-md rounded-lg bg-surface-container-low border-l-4 border-secondary-container flex items-start gap-space-sm">
            <Quote className="text-secondary-container w-6 h-6 shrink-0 fill-current" />
            <div>
              <p className="font-body-sm text-body-sm text-on-surface italic">
                {result.teacherRemark}
              </p>
              <span className="font-label-sm text-[11px] font-bold text-primary mt-1 block">
                — {result.teacherName || "Class teacher"}
                {result.schoolClass
                  ? ` (${result.schoolClass} Homeroom Teacher)`
                  : ""}
              </span>
            </div>
          </div>
        ) : null}
      </div>

      <div className="lg:w-84 bg-surface-container-low rounded-xl p-space-lg flex flex-col justify-between border border-surface-container-high">
        <div>
          <div className="flex items-center justify-between pb-space-xs mb-space-md border-b border-surface-container-high">
            <span className="font-title-md text-title-md text-on-surface font-bold flex items-center gap-1.5">
              <BadgeCheck className="text-secondary-container w-5 h-5" />
              Best Performing Subjects
            </span>
            <span className="font-label-sm text-label-sm bg-primary text-surface-container-lowest px-2 py-0.5 rounded-full font-bold">
              {termNumberLabel(result.term.name)}
            </span>
          </div>

          {topSubjects.length === 0 ? (
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Subject scores will appear here on the released report.
            </p>
          ) : (
            <div className="space-y-space-md">
              {topSubjects.map((s, index) => (
                <div key={s.id} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <span className="font-body-md text-body-sm font-semibold text-on-surface">
                      {s.subjectName}
                    </span>
                    <span className="font-headline-sm text-body-md font-bold text-primary">
                      {s.totalScore}%
                    </span>
                  </div>
                  <div className="w-full bg-surface-container-high rounded-full h-2 overflow-hidden">
                    <div
                      className={`${BAR_COLORS[index % BAR_COLORS.length]} h-2 rounded-full`}
                      style={{
                        width: `${Math.min(Math.max(s.totalScore, 0), 100)}%`,
                      }}
                    />
                  </div>
                  <div className="flex justify-between font-label-sm text-[11px] text-on-surface-variant">
                    <span
                      className={`${TAG_COLORS[index % TAG_COLORS.length]} font-bold`}
                    >
                      {s.subjectPosition != null
                        ? `${formatOrdinal(s.subjectPosition)} in Class`
                        : "Subject total"}
                    </span>
                    <span>
                      {s.grade ? `Grade ${s.grade}` : computeGrade(s.totalScore).grade}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <Link
          href="/dashboard/pupil/results"
          className="mt-space-md pt-space-sm bg-surface-container-lowest p-space-sm rounded-lg flex items-center gap-space-sm border border-surface-container-high hover:bg-surface-container-high/40 transition-colors"
        >
          <Award className="text-secondary-container w-[22px] h-[22px]" />
          <span className="font-body-sm text-[12px] text-on-surface font-medium">
            Open {firstName}&apos;s full terminal report sheet.
          </span>
        </Link>
      </div>
    </>
  );
}

function PendingLedger({ className }: { className?: string | null }) {
  return (
    <>
      <div className="flex-1 flex flex-col justify-center">
        <div className="flex flex-wrap items-center justify-between gap-space-xs mb-space-sm">
          <span className="bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm px-space-sm py-1 rounded-full flex items-center gap-1.5 uppercase font-bold tracking-wide">
            <Clock3 className="w-3.5 h-3.5" />
            Terminal ledger pending
          </span>
        </div>
        <h2 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
          Your report is being prepared
        </h2>
        <p className="font-body-md text-body-md text-on-surface-variant mt-space-xs max-w-xl">
          Term average, class standing, and best subjects will appear here once
          {className ? ` the ${className}` : " your"} terminal result has been
          released.
        </p>
        <Link
          href="/dashboard/pupil/results"
          className="mt-space-lg inline-flex items-center gap-space-xs self-start bg-primary text-on-primary px-space-lg py-2 rounded-lg font-title-md text-body-md font-bold shadow-sm hover:opacity-90 transition-opacity"
        >
          <FileText className="w-[18px] h-[18px]" />
          Check terminal report sheet
        </Link>
      </div>

      <div className="lg:w-84 bg-surface-container-low rounded-xl p-space-lg flex flex-col justify-center border border-dashed border-surface-container-high">
        <span className="font-title-md text-title-md text-on-surface font-bold flex items-center gap-1.5">
          <BadgeCheck className="text-outline w-5 h-5" />
          Best Performing Subjects
        </span>
        <p className="mt-space-sm font-body-sm text-body-sm text-on-surface-variant">
          Ranked subjects will list here after the school releases the report.
        </p>
      </div>
    </>
  );
}

export default function TerminalSpotlight() {
  const { user } = useUser();
  const { data, error } = useStudentResults();
  const result = data ? preferredStudentResult(data.results) : null;
  const released = result !== null && studentResultIsApproved(result);

  return (
    <section className="mb-space-xl">
      <div className="rounded-xl bg-surface-container-lowest shadow-sm border border-surface-container-high overflow-hidden">
        <div className="h-2 w-full bg-gradient-to-r from-secondary-container via-primary-container to-secondary-container" />

        <div className="p-space-lg md:p-space-xl flex flex-col lg:flex-row gap-space-xl">
          {!data && !error ? (
            <p className="font-body-md text-on-surface-variant" role="status">
              Loading terminal summary...
            </p>
          ) : error ? (
            <p
              className="rounded-lg bg-error-container px-space-md py-space-sm text-sm text-on-error-container"
              role="alert"
            >
              {error}
            </p>
          ) : released && result ? (
            <TerminalLedger
              result={result}
              pupilName={data?.student.name ?? user?.displayName ?? "this pupil"}
            />
          ) : (
            <PendingLedger className={data?.student.className ?? user?.className} />
          )}
        </div>
      </div>
    </section>
  );
}
