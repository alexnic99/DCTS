
import {
  gradingThresholds,
  type Competency,
  type CompetencyLevel,
} from "../data/mockData";

// Points earned toward a specific competency level.
export function getPoints(
  competency: Competency,
  level: CompetencyLevel = "A"
): number {
  return competency.points[level];
}

// Remaining points required for a competency level.
export function getRemaining(
  competency: Competency,
  level: CompetencyLevel = "A"
): number {
  return Math.max(
    0,
    competency.required - getPoints(competency, level)
  );
}

// Whether a specific competency level is achieved.
export function isAchieved(
  competency: Competency,
  level: CompetencyLevel
): boolean {
  return getPoints(competency, level) >= competency.required;
}

// Completion status for the selected level.
export function getStatus(
  competency: Competency,
  level: CompetencyLevel = "A"
): string {
  return isAchieved(competency, level)
    ? "Complete"
    : "In progress";
}

// Highest independently achieved competency level.
export function getHighestLevel(
  competency: Competency
): string {
  const levels: CompetencyLevel[] = ["A", "B", "C"];

  return (
    levels.find((level) =>
      isAchieved(competency, level)
    ) ?? "Not demonstrated"
  );
}

// Progress toward a selected competency level.
export function getProgress(
  competencies: Competency[],
  level: CompetencyLevel = "A"
) {
  const completed = competencies.reduce(
    (sum, competency) =>
      sum +
      Math.min(
        getPoints(competency, level),
        competency.required
      ),
    0
  );

  const required = competencies.reduce(
    (sum, competency) => sum + competency.required,
    0
  );

  const remaining = Math.max(0, required - completed);

  const percentage =
    required === 0
      ? 0
      : Math.round((completed / required) * 100);

  const completedStandards = competencies.filter(
    (competency) => isAchieved(competency, level)
  ).length;

  return {
    completed,
    required,
    remaining,
    percentage,
    completedStandards,
    totalStandards: competencies.length,
  };
}

// Count independently achieved A, B and C competencies.
export function getAchievedCounts(
  competencies: Competency[]
) {
  return {
    A: getProgress(competencies, "A").completedStandards,
    B: getProgress(competencies, "B").completedStandards,
    C: getProgress(competencies, "C").completedStandards,
  };
}

// Calculate standing using the simulated grading thresholds.
export function getStanding(
  competencies: Competency[]
): string {
  const achieved = getAchievedCounts(competencies);

  const matchingGrade = gradingThresholds.find(
    (threshold) =>
      achieved.A >= threshold.A &&
      achieved.B >= threshold.B &&
      achieved.C >= threshold.C
  );

  return matchingGrade?.grade ?? "Below D threshold";
}

// Calculate the requirements for a higher grade.
export function getGradeRequirements(
  competencies: Competency[],
  targetGrade: string
) {
  const achieved = getAchievedCounts(competencies);

  const threshold = gradingThresholds.find(
    (item) => item.grade === targetGrade
  );

  if (!threshold) {
    return null;
  }

  const remaining = {
    A: Math.max(0, threshold.A - achieved.A),
    B: Math.max(0, threshold.B - achieved.B),
    C: Math.max(0, threshold.C - achieved.C),
  };

  return {
    grade: targetGrade,
    remaining,
    achieved:
      remaining.A === 0 &&
      remaining.B === 0 &&
      remaining.C === 0,
  };
}
