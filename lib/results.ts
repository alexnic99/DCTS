
"use client";

import { useSyncExternalStore } from "react";

import {
  competencies,
  assessments,
  type Competency,
  type CompetencyLevel,
} from "../data/mockData";

export type PointResult = {
  studentId: string;
  assessmentId: string;
  competencyId: string;
  level: CompetencyLevel;
  points: number;
};

const STORAGE_KEY = "dcts-point-results-v1";

const levels: CompetencyLevel[] = ["A", "B", "C"];

export const initialPointResults: PointResult[] = [
  {
    studentId: "ST003",
    assessmentId: "A04",
    competencyId: "S02",
    level: "B",
    points: 1,
  },
  {
    studentId: "ST003",
    assessmentId: "A04",
    competencyId: "S05",
    level: "C",
    points: 1,
  },
];

// Historical points earned before the editable
// assessments represented in this prototype.

const historicalPoints = {
  ST001: {
    A: [3, 2, 1, 2, 1, 3],
    B: [3, 3, 2, 3, 3, 3],
    C: [3, 3, 3, 3, 3, 3],
  },
  ST002: {
    A: [3, 3, 3, 3, 3, 3],
    B: [3, 3, 3, 3, 3, 3],
    C: [3, 3, 3, 3, 3, 2],
  },
  ST003: {
    A: [2, 1, 1, 1, 1, 2],
    B: [2, 1, 2, 2, 2, 2],
    C: [3, 3, 3, 3, 2, 3],
  },
  ST004: {
    A: [3, 2, 2, 2, 2, 3],
    B: [3, 3, 2, 3, 3, 3],
    C: [3, 3, 3, 3, 3, 3],
  },
};

export function getAvailablePoints(
  assessmentId: string,
  competencyId: string,
  level: CompetencyLevel
): number {
  const assessment = assessments.find(
    (a) => a.id === assessmentId
  );

  const allocation = assessment?.allocations.find(
    (a) => a.competencyId === competencyId
  );

  return allocation?.points[level] ?? 0;
}

export function getResultKey(
  result: PointResult
): string {
  return [
    result.studentId,
    result.assessmentId,
    result.competencyId,
    result.level,
  ].join(":");
}

export function validateResult(
  result: PointResult
): boolean {
  const maximum = getAvailablePoints(
    result.assessmentId,
    result.competencyId,
    result.level
  );

  return (
    Object.prototype.hasOwnProperty.call(
      historicalPoints,
      result.studentId
    ) &&
    levels.includes(result.level) &&
    maximum > 0 &&
    Number.isInteger(result.points) &&
    result.points >= 0 &&
    result.points <= maximum
  );
}

// Shared result storage

let cachedResults = initialPointResults;
let cachedStorage: string | null | undefined;

const listeners = new Set<() => void>();

function getSnapshot(): PointResult[] {
  if (typeof window === "undefined") {
    return initialPointResults;
  }

  try {
    const stored = window.localStorage.getItem(
      STORAGE_KEY
    );

    if (stored !== cachedStorage) {
      cachedStorage = stored;

      if (stored === null) {
        cachedResults = initialPointResults;
      } else {
        const parsed = JSON.parse(stored);

        if (
          Array.isArray(parsed) &&
          parsed.every(
            (item) =>
              item &&
              typeof item === "object" &&
              validateResult(item)
          ) &&
          new Set(
            parsed.map(getResultKey)
          ).size === parsed.length
        ) {
          cachedResults = parsed;
        } else {
          cachedResults = initialPointResults;
        }
      }
    }
  } catch {
    cachedResults = initialPointResults;
  }

  return cachedResults;
}

function getServerSnapshot(): PointResult[] {
  return initialPointResults;
}

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  function handleStorage(event: StorageEvent) {
    if (
      event.key === STORAGE_KEY ||
      event.key === null
    ) {
      listener();
    }
  }

  window.addEventListener(
    "storage",
    handleStorage
  );

  return () => {
    listeners.delete(listener);

    window.removeEventListener(
      "storage",
      handleStorage
    );
  };
}

export function useResults(): PointResult[] {
  return useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );
}

// Replace the complete saved result collection.
// Used for saving and undoing changes.

export function saveResults(
  results: PointResult[]
): void {
  if (!results.every(validateResult)) {
    throw new Error(
      "One or more results contain invalid points."
    );
  }

  const keys = results.map(getResultKey);

  if (new Set(keys).size !== keys.length) {
    throw new Error(
      "Duplicate competency results detected."
    );
  }

  const serialized = JSON.stringify(results);

  window.localStorage.setItem(
    STORAGE_KEY,
    serialized
  );

  cachedStorage = serialized;
  cachedResults = results;

  notifyListeners();
}

// Merge new entries with previously saved results.
// Existing entries are replaced, not counted twice.

export function mergeResults(
  existing: PointResult[],
  changes: PointResult[]
): PointResult[] {
  const merged = new Map<string, PointResult>();

  existing.forEach((result) => {
    merged.set(getResultKey(result), result);
  });

  changes.forEach((result) => {
    merged.set(getResultKey(result), result);
  });

  return Array.from(merged.values());
}

// Calculate a student's competency records using
// historical points and saved assessment results.

export function getStudentCompetencies(
  studentId: string,
  results: PointResult[]
): Competency[] {
  const history =
    historicalPoints[
      studentId as keyof typeof historicalPoints
    ];

  return competencies.map((competency, index) => {
    const points = {
      A: history?.A[index] ?? 0,
      B: history?.B[index] ?? 0,
      C: history?.C[index] ?? 0,
    };

    results
      .filter(
        (result) =>
          result.studentId === studentId &&
          result.competencyId === competency.id
      )
      .forEach((result) => {
        points[result.level] += result.points;
      });

    const level =
      levels.find(
        (item) =>
          points[item] >= competency.required
      ) ?? "Not demonstrated";

    return {
      ...competency,
      points,
      level,
      demonstrations: points.A,
    };
  });
}

// Restore the original fictional evaluation data.

export function resetResults(): void {
  saveResults([...initialPointResults]);
}
