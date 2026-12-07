
export type CompetencyLevel = "A" | "B" | "C";

export type Level =
  | CompetencyLevel
  | "Not demonstrated";

export interface CompetencyPoints {
  A: number;
  B: number;
  C: number;
}

export interface Competency {
  id: string;
  name: string;
  level: Level;
  demonstrations: number;
  required: number;
  points: CompetencyPoints;
}

// Fictional competency standards

export const competencies: Competency[] = [
  {
    id: "S01",
    name: "Interface design",
    level: "A",
    demonstrations: 3,
    required: 3,
    points: { A: 3, B: 3, C: 3 },
  },
  {
    id: "S02",
    name: "Prototyping",
    level: "B",
    demonstrations: 2,
    required: 3,
    points: { A: 2, B: 3, C: 3 },
  },
  {
    id: "S03",
    name: "Accessibility",
    level: "C",
    demonstrations: 1,
    required: 3,
    points: { A: 1, B: 2, C: 3 },
  },
  {
    id: "S04",
    name: "Usability evaluation",
    level: "B",
    demonstrations: 2,
    required: 3,
    points: { A: 2, B: 3, C: 3 },
  },
  {
    id: "S05",
    name: "Interaction design",
    level: "B",
    demonstrations: 1,
    required: 3,
    points: { A: 1, B: 3, C: 3 },
  },
  {
    id: "S06",
    name: "Design rationale",
    level: "A",
    demonstrations: 3,
    required: 3,
    points: { A: 3, B: 3, C: 3 },
  },
];

// Assessments and available competency points

export interface AssessmentAllocation {
  competencyId: string;
  points: CompetencyPoints;
}

export interface Assessment {
  id: string;
  name: string;
  standards: string[];
  allocations: AssessmentAllocation[];
}

export const assessments: Assessment[] = [
  {
    id: "A04",
    name: "Assignment 4",
    standards: ["S02", "S05"],
    allocations: [
      {
        competencyId: "S02",
        points: { A: 1, B: 1, C: 1 },
      },
      {
        competencyId: "S05",
        points: { A: 2, B: 1, C: 1 },
      },
    ],
  },
  {
    id: "FP",
    name: "Final project",
    standards: ["S03", "S04"],
    allocations: [
      {
        competencyId: "S03",
        points: { A: 2, B: 1, C: 1 },
      },
      {
        competencyId: "S04",
        points: { A: 1, B: 1, C: 1 },
      },
    ],
  },
];

// Student workspace

export const student = {
  id: "ST001",
  name: "Demo Student 1",
  course: "DIGT 4103",
  standing: "B",
};

// Fictional class roster

export const classStudents = [
  {
    id: "ST001",
    name: "Demo Student 1",
    standing: "B",
    completed: 12,
    required: 18,
  },
  {
    id: "ST002",
    name: "Demo Student 2",
    standing: "A",
    completed: 18,
    required: 18,
  },
  {
    id: "ST003",
    name: "Demo Student 3",
    standing: "C",
    completed: 8,
    required: 18,
  },
  {
    id: "ST004",
    name: "Demo Student 4",
    standing: "B",
    completed: 14,
    required: 18,
  },
];

// Assessment results
// Existing format retained temporarily
// for compatibility with the professor page.

export type AssessmentResult = {
  studentId: string;
  assessmentId: string;
  competencyId: string;
  level: Level;
};

export const initialResults: AssessmentResult[] = [
  {
    studentId: "ST003",
    assessmentId: "A04",
    competencyId: "S02",
    level: "B",
  },
  {
    studentId: "ST003",
    assessmentId: "A04",
    competencyId: "S05",
    level: "C",
  },
];

// Simulated competency grading thresholds.
// Adapted from DIGT 3107 for six standards.
// These are not official DIGT 4103 grading rules.

export const gradingThresholds = [
  { grade: "A+", A: 6, B: 6, C: 6 },
  { grade: "A", A: 5, B: 6, C: 5 },
  { grade: "B+", A: 0, B: 6, C: 6 },
  { grade: "B", A: 0, B: 5, C: 6 },
  { grade: "C", A: 0, B: 0, C: 6 },
  { grade: "D", A: 0, B: 0, C: 5 },
] as const;

export const datasetBStudent = {
  id: "ST005",
  name: "Demo Student 5",
  course: "DIGT 4103",
  standing: "B+",
};

export const datasetBClassStudents = [
  {
    id: "ST005",
    name: "Demo Student 5",
    standing: "B+",
    completed: 14,
    required: 18,
  },
  {
    id: "ST006",
    name: "Demo Student 6",
    standing: "A",
    completed: 18,
    required: 18,
  },
  {
    id: "ST007",
    name: "Demo Student 7",
    standing: "C",
    completed: 8,
    required: 18,
  },
  {
    id: "ST008",
    name: "Demo Student 8",
    standing: "B",
    completed: 12,
    required: 18,
  },
];

export const datasetBAssessments: Assessment[] = [
  {
    id: "A03",
    name: "Assignment 3",
    standards: ["S02", "S05"],
    allocations: [
      {
        competencyId: "S02",
        points: { A: 1, B: 1, C: 1 },
      },
      {
        competencyId: "S05",
        points: { A: 2, B: 1, C: 1 },
      },
    ],
  },
  {
    id: "PORT",
    name: "Final portfolio",
    standards: ["S03", "S04"],
    allocations: [
      {
        competencyId: "S03",
        points: { A: 2, B: 1, C: 1 },
      },
      {
        competencyId: "S04",
        points: { A: 1, B: 1, C: 1 },
      },
    ],
  },
];
