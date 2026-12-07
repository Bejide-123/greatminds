"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Users, CheckCircle2, ArrowRight } from "lucide-react";
import { useUser } from "@/components/auth/UserProvider";

type GenderStat = {
  count: number;
  percent: number;
};

type CohortData = {
  classId: string;
  className: string;
  total: number;
  girls: GenderStat;
  boys: GenderStat;
  ageRange: { min: number; max: number } | null;
};

function isGenderStat(value: unknown): value is GenderStat {
  return (
    typeof value === "object" &&
    value !== null &&
    "count" in value &&
    typeof value.count === "number" &&
    "percent" in value &&
    typeof value.percent === "number"
  );
}

function isCohortData(value: unknown): value is CohortData {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  const validAgeRange =
    v.ageRange === null ||
    (typeof v.ageRange === "object" &&
      v.ageRange !== null &&
      "min" in v.ageRange &&
      typeof v.ageRange.min === "number" &&
      "max" in v.ageRange &&
      typeof v.ageRange.max === "number");

  return (
    typeof v.classId === "string" &&
    typeof v.className === "string" &&
    typeof v.total === "number" &&
    isGenderStat(v.girls) &&
    isGenderStat(v.boys) &&
    validAgeRange
  );
}

export default function ClassCohortCard({
  className: containerClassName = "lg:col-span-4",
}: {
  className?: string;
}) {
  const { user } = useUser();
  const [cohort, setCohort] = useState<CohortData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCohort() {
      try {
        const response = await fetch("/api/teacher/cohort", {
          cache: "no-store",
          signal: controller.signal,
        });
        const payload: unknown = await response.json();
        if (!response.ok) {
          const message =
            typeof payload === "object" &&
            payload !== null &&
            "error" in payload &&
            typeof payload.error === "string"
              ? payload.error
              : "Unable to load cohort data.";
          throw new Error(message);
        }
        if (!isCohortData(payload)) {
          throw new Error("Cohort service returned an invalid response.");
        }
        setCohort(payload);
        setError(null);
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error ? err.message : "Unable to load cohort data."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadCohort();
    return () => controller.abort();
  }, []);

  const className = cohort?.className ?? user?.className ?? "Assigned Class";
  const total = cohort?.total ?? 0;
  const girls = cohort?.girls ?? { count: 0, percent: 0 };
  const boys = cohort?.boys ?? { count: 0, percent: 0 };

  const subtitle = cohort?.ageRange
    ? cohort.ageRange.min === cohort.ageRange.max
      ? `Age ${cohort.ageRange.min} Years • Homeroom Lead`
      : `Ages ${cohort.ageRange.min}–${cohort.ageRange.max} Years • Homeroom Lead`
    : "Active Class Roster • Homeroom Lead";

  return (
    <div
      className={`min-w-0 bg-surface-container-lowest rounded-xl p-space-md sm:p-space-lg shadow-sm flex flex-col justify-between ${containerClassName}`}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-space-xs pb-space-sm">
          <div className="flex items-center gap-space-xs">
            <Users className="text-primary w-[22px] h-[22px] shrink-0" />
            <span className="font-title-md text-title-md text-on-surface">
              Assigned Cohort
            </span>
          </div>
          <span className="font-label-sm text-label-sm uppercase bg-surface-container text-primary font-bold px-space-sm py-0.5 rounded-full">
            {cohort?.className ?? user?.className ?? "Staff"}
          </span>
        </div>

        <div className="mt-space-md flex flex-wrap items-baseline gap-x-space-xs gap-y-0.5">
          <span className="font-headline-xl text-headline-xl text-primary font-bold">
            {loading ? "—" : error ? "—" : total}
          </span>
          <span className="font-body-md text-body-sm text-on-surface-variant">
            {total === 1 ? "Pupil" : "Pupils"} Enrolled in {className}
          </span>
        </div>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
          {loading ? "Loading class roster..." : error ? error : subtitle}
        </p>
      </div>

      <div className="mt-space-lg pt-space-md bg-surface-container-low rounded-lg p-space-md">
        <div className="flex flex-wrap justify-between items-center gap-space-xs mb-space-xs">
          <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
            Demographic Breakdown
          </span>
          <span className="font-label-sm text-label-sm text-primary font-bold">
            {loading
              ? "Loading..."
              : total === 0
                ? "No Active Pupils"
                : `${total} Active ${total === 1 ? "Pupil" : "Pupils"}`}
          </span>
        </div>

        <div className="w-full h-3 rounded-full bg-surface-container overflow-hidden flex">
          {!loading && !error && total > 0 && (
            <>
              <div
                className="bg-secondary-container h-full transition-all duration-500"
                style={{ width: `${(girls.count / total) * 100}%` }}
                title={`Girls: ${girls.count} (${girls.percent}%)`}
              />
              <div
                className="bg-primary h-full transition-all duration-500"
                style={{ width: `${(boys.count / total) * 100}%` }}
                title={`Boys: ${boys.count} (${boys.percent}%)`}
              />
            </>
          )}
        </div>

        <div className="flex flex-wrap justify-between items-center gap-space-sm mt-space-sm text-body-sm font-label-md">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-secondary-container inline-block" />
            <span className="text-on-surface font-title-md">
              {loading || error
                ? "— Girls"
                : `${girls.count} ${girls.count === 1 ? "Girl" : "Girls"}`}
            </span>
            <span className="text-on-surface-variant font-body-sm">
              ({loading || error ? "—" : `${girls.percent}%`})
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-primary inline-block" />
            <span className="text-on-surface font-title-md">
              {loading || error
                ? "— Boys"
                : `${boys.count} ${boys.count === 1 ? "Boy" : "Boys"}`}
            </span>
            <span className="text-on-surface-variant font-body-sm">
              ({loading || error ? "—" : `${boys.percent}%`})
            </span>
          </div>
        </div>
      </div>

      <div className="mt-space-md flex flex-wrap items-center justify-between gap-space-xs text-body-sm text-on-surface-variant pt-space-xs">
        <span className="flex items-center gap-1 font-label-sm text-label-sm">
          <CheckCircle2 className="w-4 h-4 text-tertiary-container" />
          Live Class Roster
        </span>
        <Link
          href="/dashboard/gradebook"
          className="font-label-md text-label-sm text-primary hover:text-secondary-container transition-colors flex items-center gap-0.5"
        >
          View Pupil Profiles <ArrowRight className="w-[14px] h-[14px]" />
        </Link>
      </div>
    </div>
  );
}
