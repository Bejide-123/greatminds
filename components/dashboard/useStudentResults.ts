"use client";

import { useEffect, useState } from "react";
import {
  isStudentResultsPayload,
  type StudentResultsPayload,
} from "@/lib/student-results";

function responseError(value: unknown) {
  if (
    typeof value === "object" &&
    value !== null &&
    "error" in value &&
    typeof value.error === "string"
  ) {
    return value.error;
  }
  return "Unable to load your results.";
}

export function useStudentResults() {
  const [data, setData] = useState<StudentResultsPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadResults() {
      try {
        const response = await fetch("/api/student/results", {
          cache: "no-store",
          signal: controller.signal,
        });
        const payload: unknown = await response.json();
        if (!response.ok) throw new Error(responseError(payload));
        if (!isStudentResultsPayload(payload)) {
          throw new Error("The results service returned an invalid response.");
        }
        setData(payload);
      } catch (loadError) {
        if (!controller.signal.aborted) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load your results.",
          );
        }
      }
    }

    void loadResults();
    return () => controller.abort();
  }, []);

  return { data, error };
}
