
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import {
  competencies,
  type CompetencyLevel,
} from "../../data/mockData";

import {
  getProgress,
  getStanding,
} from "../../lib/grading";

import {
  useResults,
  getStudentCompetencies,
  getAvailablePoints,
  validateResult,
  getResultKey,
  saveResults as persistResults,
  useActiveDataset,
  type PointResult,
} from "../../lib/results";

type DraftResults = Record<string, string>;

const levels: CompetencyLevel[] = ["A", "B", "C"];

export default function ProfessorPage() {
  const [search, setSearch] = useState("");

  const [selectedAssessment, setSelectedAssessment] =
    useState("");

  const { classStudents, assessments } = useActiveDataset();
  const savedResults = useResults();

  const [draft, setDraft] = useState<DraftResults>({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [invalidKey, setInvalidKey] = useState("");

  const [saveFailed, setSaveFailed] =
    useState(false);

  const [confirmation, setConfirmation] =
    useState<"review" | "discard" | null>(null);

  const [previousResults, setPreviousResults] =
    useState<PointResult[] | null>(null);

  const [pendingAssessment, setPendingAssessment] =
    useState<string | null>(null);

  const [pendingNavigation, setPendingNavigation] =
    useState<string | null>(null);

  const confirmationRef = useRef<HTMLDivElement>(null);

  const assessment = assessments.find(
    (a) => a.id === selectedAssessment
  );

  const linkedStandards = competencies.filter(
    (c) => assessment?.standards.includes(c.id)
  );

  // Calculate current student standings and progress.

  const studentRecords = classStudents.map((s) => {
    const records = getStudentCompetencies(
      s.id,
      savedResults
    );

    const progress = getProgress(records);

    return {
      ...s,
      standing: getStanding(records),
      completed: progress.completed,
      required: progress.required,
      percentage: progress.percentage,
    };
  });

  const filtered = studentRecords.filter((s) =>
    `${s.id} ${s.name}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const completedStudents = studentRecords.filter(
    (s) => s.completed >= s.required
  ).length;

  const totalCompleted = studentRecords.reduce(
    (sum, s) => sum + s.completed,
    0
  );

  const totalRequired = studentRecords.reduce(
    (sum, s) => sum + s.required,
    0
  );

  const classProgress =
    totalRequired === 0
      ? 0
      : Math.round(
          (totalCompleted / totalRequired) * 100
        );

  function getKey(
    studentId: string,
    competencyId: string,
    level: CompetencyLevel
  ) {
    return `${studentId}:${selectedAssessment}:${competencyId}:${level}`;
  }

  function getSavedPoints(
    studentId: string,
    competencyId: string,
    level: CompetencyLevel
  ): string {
    const result = savedResults.find(
      (r) =>
        r.studentId === studentId &&
        r.assessmentId === selectedAssessment &&
        r.competencyId === competencyId &&
        r.level === level
    );

    return result === undefined
      ? ""
      : String(result.points);
  }

  function getPoints(
    studentId: string,
    competencyId: string,
    level: CompetencyLevel
  ): string {
    const key = getKey(
      studentId,
      competencyId,
      level
    );

    return (
      draft[key] ??
      getSavedPoints(
        studentId,
        competencyId,
        level
      )
    );
  }

  // Identify modified point entries.

  const changes = studentRecords.flatMap((s) =>
    linkedStandards.flatMap((c) =>
      levels
        .filter(
          (level) =>
            getAvailablePoints(
              selectedAssessment,
              c.id,
              level
            ) > 0
        )
        .filter(
          (level) =>
            getPoints(s.id, c.id, level) !==
            getSavedPoints(s.id, c.id, level)
        )
        .map((level) => ({
          studentId: s.id,
          studentName: s.name,
          competencyId: c.id,
          competencyName: c.name,
          level,
          oldPoints: getSavedPoints(
            s.id,
            c.id,
            level
          ),
          newPoints: getPoints(
            s.id,
            c.id,
            level
          ),
        }))
    )
  );

  const hasChanges = changes.length > 0;

  // Protect unsaved entries when refreshing
  // or closing the browser.

  useEffect(() => {
    if (!hasChanges) return;

    function handleBeforeUnload(
      event: BeforeUnloadEvent
    ) {
      event.preventDefault();
      event.returnValue = "";
    }

    window.addEventListener(
      "beforeunload",
      handleBeforeUnload
    );

    return () => {
      window.removeEventListener(
        "beforeunload",
        handleBeforeUnload
      );
    };
  }, [hasChanges]);

  // Move focus to the confirmation panel.

  useEffect(() => {
    if (confirmation) {
      confirmationRef.current?.focus();
      confirmationRef.current?.scrollIntoView({
        block: "nearest",
      });
    }
  }, [confirmation]);

  function updatePoints(
    studentId: string,
    competencyId: string,
    level: CompetencyLevel,
    value: string
  ) {
    setDraft((current) => ({
      ...current,
      [getKey(studentId, competencyId, level)]:
        value,
    }));

    setError("");
    setInvalidKey("");
    setMessage("");
    setSaveFailed(false);
  }

  function changeAssessment(value: string) {
    if (hasChanges) {
      setPendingAssessment(value);
      setPendingNavigation(null);
      setConfirmation("discard");
      return;
    }

    setSelectedAssessment(value);
    setDraft({});
    setError("");
    setInvalidKey("");
    setMessage("");
    setSaveFailed(false);
  }

  function requestNavigation(
    event: React.MouseEvent<HTMLAnchorElement>,
    destination: string
  ) {
    if (!hasChanges) return;

    event.preventDefault();

    setPendingNavigation(destination);
    setPendingAssessment(null);
    setConfirmation("discard");
  }

  function discardChanges() {
    setDraft({});
    setError("");
    setInvalidKey("");
    setMessage("Unsaved changes discarded.");
    setConfirmation(null);
    setSaveFailed(false);

    if (pendingAssessment !== null) {
      setSelectedAssessment(pendingAssessment);
      setPendingAssessment(null);
    }

    if (pendingNavigation !== null) {
      const destination = pendingNavigation;

      setPendingNavigation(null);

      window.setTimeout(() => {
        window.location.href = destination;
      }, 0);
    }
  }

  function cancelConfirmation() {
    setConfirmation(null);
    setPendingAssessment(null);
    setPendingNavigation(null);
  }

  // Blank entries are permitted.
  // Zero means a result was recorded but
  // no point was earned.

  function validateChanges(): boolean {
    for (const change of changes) {
      if (change.newPoints === "") continue;

      const result: PointResult = {
        studentId: change.studentId,
        assessmentId: selectedAssessment,
        competencyId: change.competencyId,
        level: change.level,
        points: Number(change.newPoints),
      };

      if (!validateResult(result)) {
        const maximum = getAvailablePoints(
          selectedAssessment,
          change.competencyId,
          change.level
        );

        const key = getKey(
          change.studentId,
          change.competencyId,
          change.level
        );

        setError(
          `${change.studentName}, ${change.competencyName}, level ${change.level}: enter a whole number between 0 and ${maximum}.`
        );

        setSaveFailed(false);
        setInvalidKey(key);
        setSearch("");

        requestAnimationFrame(() => {
          document
            .getElementById(`grade-${key}`)
            ?.focus();
        });

        return false;
      }
    }

    return true;
  }

  function requestSave() {
    if (!hasChanges) {
      return;
    }

    if (!validateChanges()) {
      return;
    }

    setConfirmation("review");
  }

  function handleBulkUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const files = event.target.files;

    if (!files || files.length === 0) {
      return;
    }

    if (!assessment) {
      return;
    }

    const file = files[0];
    const reader = new FileReader();

    reader.onload = function () {
      const text = String(reader.result);
      const lines = text.split("\n");
      const nextDraft = { ...draft };
      let count = 0;

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();

        if (line === "") {
          continue;
        }

        const parts = line.split(",");

        if (parts.length < 4) {
          continue;
        }

        const studentId = parts[0].trim();
        const competencyId = parts[1].trim();
        const level = parts[2]
          .trim()
          .toUpperCase() as CompetencyLevel;
        const points = Number(parts[3].trim());

        if (studentId.toLowerCase() === "studentid") {
          continue;
        }

        const result: PointResult = {
          studentId: studentId,
          assessmentId: selectedAssessment,
          competencyId: competencyId,
          level: level,
          points: points,
        };

        if (!validateResult(result)) {
          continue;
        }

        const key = getKey(
          studentId,
          competencyId,
          level
        );
        nextDraft[key] = String(points);
        count = count + 1;
      }

      setDraft(nextDraft);

      if (count === 0) {
        setError("No valid rows found in the CSV.");
        setMessage("");
      } else {
        setError("");
        setMessage(count + " results loaded from CSV.");
      }

      event.target.value = "";
    };

    reader.readAsText(file);
  }

  function saveResults() {
    if (!validateChanges()) {
      setConfirmation(null);
      return;
    }

    const updated = new Map<string, PointResult>();

    savedResults.forEach((result) => {
      updated.set(getResultKey(result), result);
    });

    for (const change of changes) {
      const key = getKey(
        change.studentId,
        change.competencyId,
        change.level
      );

      // Clearing a recorded entry removes it.
      // Existing entries require confirmation.

      if (change.newPoints === "") {
        updated.delete(key);
        continue;
      }

      const result: PointResult = {
        studentId: change.studentId,
        assessmentId: selectedAssessment,
        competencyId: change.competencyId,
        level: change.level,
        points: Number(change.newPoints),
      };

      updated.set(key, result);
    }

    try {
      persistResults(
        Array.from(updated.values())
      );

      setPreviousResults([...savedResults]);
      setDraft({});
      setConfirmation(null);
      setError("");
      setInvalidKey("");
      setSaveFailed(false);

      setMessage(
        `${changes.length} ${
          changes.length === 1
            ? "result"
            : "results"
        } saved for ${assessment?.name}.`
      );
    } catch {
      setConfirmation(null);
      setSaveFailed(true);
      setMessage("");

      setError(
        "Results could not be saved. Your entries have been preserved. Select Retry save to try again."
      );
    }
  }

  function undoSave() {
    if (!previousResults || hasChanges) return;

    try {
      persistResults(previousResults);

      setPreviousResults(null);
      setDraft({});
      setError("");
      setInvalidKey("");
      setSaveFailed(false);

      setMessage(
        "Last save undone. Previous results restored."
      );
    } catch {
      setError(
        "Unable to undo the last save. Previously saved results have not been changed."
      );
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <h1 className="logo">DCTS.</h1>

        <p className="sidebar-label">
          PROFESSOR WORKSPACE
        </p>

        <nav aria-label="Main navigation">
          <Link
            href="/professor"
            className="nav-active"
            aria-current="page"
            onClick={(e) =>
              requestNavigation(e, "/professor")
            }
          >
            Class overview
          </Link>

          <a href="#assessment-selection">
            Record results
          </a>

          <Link
            href="/"
            onClick={(e) =>
              requestNavigation(e, "/")
            }
          >
            Switch to student view
          </Link>
        </nav>

        <div className="course-info">
          <p className="sidebar-label">
            YOUR COURSE
          </p>
          <strong>DIGT 4103</strong>
          <p>User Interface Development</p>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <span>DIGT 4103 / Class overview</span>
          <span>Professor view · Demo data</span>
        </header>

        <h2 className="page-title">
          Class overview
        </h2>

        <p className="subtitle">
          Monitor student competency progress and
          record assessment results.
        </p>

        <section
          className="record-summary"
          aria-label="Class progress summary"
        >
          <div className="summary-blue">
            <small>ENROLLED STUDENTS</small>
            <strong>{studentRecords.length}</strong>
          </div>

          <div className="summary-cyan">
            <small>CLASS PROGRESS</small>
            <strong>{classProgress}%</strong>
          </div>

          <div className="summary-lime">
            <small>ALL REQUIREMENTS COMPLETE</small>
            <strong>
              {completedStudents} /{" "}
              {studentRecords.length}
            </strong>
          </div>
        </section>

        <section
          className="card professor-selection"
          id="assessment-selection"
        >
          <h2 className="section-title">
            Record assessment results
          </h2>

          <p>
            Select an assessment to record results
            for its linked competency standards.
          </p>

          <label htmlFor="assessment">
            Assessment
          </label>

          <select
            id="assessment"
            value={selectedAssessment}
            disabled={confirmation !== null}
            onChange={(e) =>
              changeAssessment(e.target.value)
            }
          >
            <option value="">
              Select an assessment
            </option>

            {assessments.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>

          {assessment && (
            <div className="inline-details">
              <strong>{assessment.name}</strong>

              <p>
                Linked standards:{" "}
                {assessment.standards.join(", ")}
              </p>

              <p>
                Enter independent A, B and C points.
                Leave an entry blank if no result
                has been recorded. Enter 0 if no
                point was earned.
              </p>

              <p>
                Upload a CSV file with
                studentId,competencyId,level,points
              </p>
              <input
                type="file"
                accept=".csv"
                disabled={confirmation !== null}
                onChange={handleBulkUpload}
              />
            </div>
          )}
        </section>

        <section className="card professor-roster">
          <h2 className="section-title">
            {assessment
              ? `${assessment.name} — Results`
              : "Student competency progress"}
          </h2>

          <div className="filters">
            <label>
              Search students
              <input
                type="search"
                placeholder="Search by name or ID..."
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
              />
            </label>

            <button
              className="text-button"
              onClick={() => setSearch("")}
            >
              Clear search
            </button>
          </div>

          <p role="status">
            Showing {filtered.length} of{" "}
            {studentRecords.length} students
          </p>

          {error && (
            <div
              className="error-message"
              role="alert"
            >
              <strong>Unable to save results</strong>
              <p>{error}</p>
            </div>
          )}

          {filtered.length === 0 ? (
            <div className="empty-state">
              <h3>No matching students</h3>

              <p>Try another name or student ID.</p>

              <button onClick={() => setSearch("")}>
                Clear search
              </button>
            </div>
          ) : (
            <div
              className="table-wrapper"
              tabIndex={0}
              role="region"
              aria-label={
                assessment
                  ? "Assessment results table"
                  : "Student progress table"
              }
            >
              <table className="records-table">
                <caption className="sr-only">
                  {assessment
                    ? `${assessment.name} results`
                    : "Student competency progress"}
                </caption>

                <thead>
                  <tr>
                    <th scope="col">Student ID</th>
                    <th scope="col">Student</th>

                    {assessment ? (
                      <>
                        {linkedStandards.map((c) => (
                          <th scope="col" key={c.id}>
                            {c.id}

                            <span className="standard-name">
                              {c.name}
                            </span>
                          </th>
                        ))}

                        <th scope="col">Standing</th>
                      </>
                    ) : (
                      <>
                        <th scope="col">Standing</th>
                        <th scope="col">
                          A-level demos
                        </th>
                        <th scope="col">Progress</th>
                        <th scope="col">Status</th>
                      </>
                    )}
                  </tr>
                </thead>

                <tbody>
                  {filtered.map((s) => (
                    <tr key={s.id}>
                      <td>{s.id}</td>

                      <th scope="row">{s.name}</th>

                      {assessment ? (
                        <>
                          {linkedStandards.map((c) => (
                            <td key={c.id}>
                              <div className="point-entry-group">
                                {levels.map((level) => {
                                  const maximum =
                                    getAvailablePoints(
                                      selectedAssessment,
                                      c.id,
                                      level
                                    );

                                  if (maximum === 0) {
                                    return null;
                                  }

                                  const key = getKey(
                                    s.id,
                                    c.id,
                                    level
                                  );

                                  const value = getPoints(
                                    s.id,
                                    c.id,
                                    level
                                  );

                                  const original =
                                    getSavedPoints(
                                      s.id,
                                      c.id,
                                      level
                                    );

                                  const modified =
                                    value !== original;

                                  const invalid =
                                    invalidKey === key;

                                  return (
                                    <div
                                      className="point-entry"
                                      key={level}
                                    >
                                      <label
                                        htmlFor={`grade-${key}`}
                                      >
                                        {level} level
                                        {" "}(max {maximum})
                                      </label>

                                      <select
                                        id={`grade-${key}`}
                                        className={`grade-select ${
                                          modified
                                            ? "grade-modified"
                                            : ""
                                        }`}
                                        aria-label={`${s.name}, ${c.name}, ${level}-level points, maximum ${maximum}`}
                                        aria-invalid={invalid}
                                        aria-describedby={
                                          invalid
                                            ? `error-${key}`
                                            : undefined
                                        }
                                        value={value}
                                        disabled={
                                          confirmation !== null
                                        }
                                        onChange={(e) =>
                                          updatePoints(
                                            s.id,
                                            c.id,
                                            level,
                                            e.target.value
                                          )
                                        }
                                      >
                                        <option value="">
                                          Not entered
                                        </option>

                                        {Array.from(
                                          {
                                            length:
                                              maximum + 1,
                                          },
                                          (_, i) => i
                                        ).map((point) => (
                                          <option
                                            key={point}
                                            value={String(point)}
                                          >
                                            {point}
                                          </option>
                                        ))}
                                      </select>

                                      {modified ? (
                                        <span className="modified-label">
                                          Modified
                                        </span>
                                      ) : original !== "" ? (
                                        <span className="saved-label">
                                          Recorded
                                        </span>
                                      ) : null}

                                      {invalid && (
                                        <span
                                          id={`error-${key}`}
                                          className="point-error"
                                        >
                                          Enter 0 to {maximum}.
                                        </span>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </td>
                          ))}

                          <td>{s.standing}</td>
                        </>
                      ) : (
                        <>
                          <td>{s.standing}</td>

                          <td>
                            {s.completed} / {s.required}
                          </td>

                          <td>
                            <div className="student-progress">
                              <progress
                                value={s.completed}
                                max={s.required}
                                aria-label={`Progress for ${s.name}`}
                              />

                              <span>
                                {s.percentage}%
                              </span>
                            </div>
                          </td>

                          <td>
                            {s.completed >= s.required
                              ? "Complete"
                              : "In progress"}
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {assessment && (
            <div className="grading-actions">
              <p
                role="status"
                className={
                  hasChanges ? "unsaved-status" : ""
                }
              >
                {hasChanges
                  ? `${changes.length} unsaved ${
                      changes.length === 1
                        ? "change"
                        : "changes"
                    }`
                  : "No unsaved changes"}
              </p>

              <div className="action-buttons">
                <button
                  className="secondary-button"
                  disabled={
                    !hasChanges ||
                    confirmation !== null
                  }
                  onClick={() =>
                    setConfirmation("discard")
                  }
                >
                  Discard changes
                </button>

                <button
                  className="primary-button"
                  disabled={
                    !hasChanges ||
                    confirmation !== null
                  }
                  onClick={requestSave}
                >
                  {saveFailed
                    ? "Retry save"
                    : "Save results"}
                </button>
              </div>
            </div>
          )}

          {message && (
            <div
              className="success-message"
              role="status"
            >
              <strong>{message}</strong>

              {previousResults && (
                <button
                  className="text-button"
                  disabled={
                    hasChanges ||
                    confirmation !== null
                  }
                  onClick={undoSave}
                >
                  Undo last save
                </button>
              )}
            </div>
          )}
        </section>

        {confirmation && (
          <div
            ref={confirmationRef}
            tabIndex={-1}
            className="confirmation-panel card"
            role="region"
            aria-labelledby="confirmation-title"
          >
            <h2 id="confirmation-title">
              {confirmation === "review"
                ? "Review changes before saving"
                : "Discard unsaved changes?"}
            </h2>

            {confirmation === "review" ? (
              <div>
                <p>
                  These are the changes that will be
                  saved:
                </p>
                <ul>
                  {changes.map((c) => {
                    let oldValue = c.oldPoints;
                    let newValue = c.newPoints;

                    if (oldValue === "") {
                      oldValue = "Not entered";
                    }

                    if (newValue === "") {
                      newValue = "Not entered";
                    }

                    return (
                      <li
                        key={getKey(
                          c.studentId,
                          c.competencyId,
                          c.level
                        )}
                      >
                        {c.studentName} -{" "}
                        {c.competencyId}, level{" "}
                        {c.level}: {oldValue} to{" "}
                        {newValue}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : (
              <p>
                Your {changes.length} unsaved{" "}
                {changes.length === 1
                  ? "change will"
                  : "changes will"}{" "}
                be lost. Previously saved results
                will not be affected.
              </p>
            )}

            <div className="action-buttons">
              <button
                className="secondary-button"
                onClick={cancelConfirmation}
              >
                Keep editing
              </button>

              <button
                className="primary-button"
                onClick={
                  confirmation === "review"
                    ? saveResults
                    : discardChanges
                }
              >
                {confirmation === "review"
                  ? "Confirm and save"
                  : "Confirm discard"}
              </button>
            </div>
          </div>
        )}

        <footer>
          Fictional student records and illustrative
          grading rules. Results are stored locally
          in this browser for demonstration purposes.
        </footer>
      </main>
    </div>
  );
}
