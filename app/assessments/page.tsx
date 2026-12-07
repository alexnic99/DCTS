
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  getRemaining,
  getHighestLevel,
  getPoints,
} from "../../lib/grading";

import {
  useResults,
  getStudentCompetencies,
  getAvailablePoints,
  useActiveDataset,
} from "../../lib/results";

export default function AssessmentsPage() {
  const [selectedAssessment, setSelectedAssessment] = useState("");

  const { student, assessments } = useActiveDataset();
  const results = useResults();

  const competencies = getStudentCompetencies(
    student.id,
    results
  );

  useEffect(() => {
    function updateSelection() {
      setSelectedAssessment(window.location.hash.slice(1));
    }

    updateSelection();

    window.addEventListener("hashchange", updateSelection);

    return () => {
      window.removeEventListener("hashchange", updateSelection);
    };
  }, []);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <h1 className="logo">DCTS.</h1>

        <p className="sidebar-label">STUDENT WORKSPACE</p>

        <nav aria-label="Main navigation">
          <Link href="/">Overview</Link>
          <Link href="/competencies">Competencies</Link>
          <Link
            href="/assessments"
            className="nav-active"
            aria-current="page"
          >
            Assessments
          </Link>
        </nav>

        <div className="course-info">
          <p className="sidebar-label">YOUR COURSE</p>
          <strong>DIGT 4103</strong>
          <p>User Interface Development</p>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <span>DIGT 4103 / Assessments</span>
          <span>{student.name} · Student view · Demo data</span>
        </header>

        <h2 className="page-title">Upcoming assessments</h2>

        <p className="subtitle">
          Discover which assessments can help you
          complete your remaining competency requirements.
        </p>

        <div className="assessment-grid">
          {assessments.map((assessment) => {
            const linkedStandards = competencies.filter(
              (c) => assessment.standards.includes(c.id)
            );

            const allAResultsRecorded =
              linkedStandards.length > 0 &&
              linkedStandards.every((c) =>
                results.some(
                  (result) =>
                    result.studentId === student.id &&
                    result.assessmentId === assessment.id &&
                    result.competencyId === c.id &&
                    result.level === "A"
                )
              );

            return (
              <article
                className={`card ${
                  selectedAssessment === assessment.id
                    ? "assessment-selected"
                    : ""
                }`}
                key={assessment.id}
                id={assessment.id}
              >
                <small className="status">
                  {allAResultsRecorded
                    ? "A-LEVEL RESULTS RECORDED"
                    : "UPCOMING ASSESSMENT"}
                </small>

                <h2>{assessment.name}</h2>

                <p>
                  {linkedStandards.length} linked standards
                </p>

                <h3>Competency opportunities</h3>

                {linkedStandards.map((c) => {
                  const remaining = getRemaining(c);

                  const recordedResult = results.find(
                    (result) =>
                      result.studentId === student.id &&
                      result.assessmentId === assessment.id &&
                      result.competencyId === c.id &&
                      result.level === "A"
                  );

                  const availablePoints = getAvailablePoints(
                    assessment.id,
                    c.id,
                    "A"
                  );

                  const usablePoints = Math.min(
                    availablePoints,
                    remaining
                  );

                  return (
                    <div
                      className="opportunity"
                      key={c.id}
                    >
                      <strong>
                        {c.id} · {c.name}
                      </strong>

                      <p>
                        Current level: {getHighestLevel(c)}
                      </p>

                      <p>
                        {Math.min(
                          getPoints(c, "A"),
                          c.required
                        )} of {c.required}
                        {" "}A-level demonstrations recorded
                      </p>

                      <p className="opportunity-status">
                        {remaining === 0
                          ? "Complete"
                          : `${remaining} more ${
                              remaining === 1
                                ? "demonstration"
                                : "demonstrations"
                            } required`}
                      </p>

                      {recordedResult !== undefined ? (
                        <p>
                          Assessment result recorded:{" "}
                          {recordedResult.points} of{" "}
                          {availablePoints} available
                          A-level points earned.
                        </p>
                      ) : remaining > 0 ? (
                        <p>
                          {usablePoints} of your remaining
                          A-level{" "}
                          {usablePoints === 1
                            ? "demonstration"
                            : "demonstrations"}{" "}
                          can be completed through this
                          assessment.
                        </p>
                      ) : null}
                    </div>
                  );
                })}

                <Link
                  href="/competencies"
                  className="text-button"
                >
                  Review competency records →
                </Link>
              </article>
            );
          })}
        </div>

        <footer>
          Illustrative assessment opportunities only.
          Course grading thresholds must be confirmed.
        </footer>
      </main>
    </div>
  );
}
