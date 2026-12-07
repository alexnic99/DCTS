
"use client";

import { Fragment, useState } from "react";
import Link from "next/link";

import {
  getProgress,
  getRemaining,
  getStatus,
  getStanding,
  getHighestLevel,
  getPoints,
} from "../../lib/grading";

import {
  useResults,
  getStudentCompetencies,
  useActiveDataset,
} from "../../lib/results";

export default function CompetenciesPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [level, setLevel] = useState("All");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { student, assessments } = useActiveDataset();
  const results = useResults();

  const competencies = getStudentCompetencies(
    student.id,
    results
  );

  const progress = getProgress(competencies);
  const standing = getStanding(competencies);

  const filtered = competencies.filter((c) => {
    const matchesSearch = `${c.id} ${c.name}`
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      status === "All" || getStatus(c) === status;

    const matchesLevel =
      level === "All" || getHighestLevel(c) === level;

    return matchesSearch && matchesStatus && matchesLevel;
  });

  function clearFilters() {
    setSearch("");
    setStatus("All");
    setLevel("All");
    setSelectedId(null);
  }

  function getAvailableAssessments(id: string) {
    return assessments.filter((a) =>
      a.allocations.some(
        (allocation) =>
          allocation.competencyId === id &&
          allocation.points.A > 0 &&
          !results.some(
            (result) =>
              result.studentId === student.id &&
              result.assessmentId === a.id &&
              result.competencyId === id &&
              result.level === "A"
          )
      )
    );
  }

  function getOpportunities(id: string) {
    return getAvailableAssessments(id)
      .map((a) => a.name)
      .join(", ");
  }

  function getAssessmentLinks(id: string) {
    return getAvailableAssessments(id)
      .map((a) => (
        <Link
          key={a.id}
          href={`/assessments#${a.id}`}
          className="assessment-link"
        >
          {a.name} →
        </Link>
      ));
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <h1 className="logo">DCTS.</h1>

        <p className="sidebar-label">STUDENT WORKSPACE</p>

        <nav aria-label="Main navigation">
          <Link href="/">Overview</Link>

          <Link
            href="/competencies"
            className="nav-active"
            aria-current="page"
          >
            Competencies
          </Link>

          <Link href="/assessments">Assessments</Link>
        </nav>

        <div className="course-info">
          <p className="sidebar-label">YOUR COURSE</p>
          <strong>DIGT 4103</strong>
          <p>User Interface Development</p>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <span>DIGT 4103 / Competencies</span>
          <span>{student.name} · Student view · Demo data</span>          
        </header>

        <h2 className="page-title">Competency records</h2>

        <p className="subtitle">
          Compare your standards, remaining requirements
          and assessment opportunities in one place.
        </p>

        {/* Progress summary */}

        <section
          className="record-summary"
          aria-label="Progress summary"
        >
          <div className="summary-blue">
            <small>CURRENT STANDING</small>
            <strong>{standing}</strong>
          </div>

          <div className="summary-cyan">
            <small>A-LEVEL DEMONSTRATIONS</small>
            <strong>
              {progress.completed} / {progress.required}
              {" · "}
              {progress.percentage}%
            </strong>
          </div>

          <div className="summary-lime">
            <small>REMAINING A-LEVEL DEMOS</small>
            <strong>
              {progress.remaining} across{" "}
              {progress.totalStandards -
                progress.completedStandards}{" "}
              standards
            </strong>
          </div>
        </section>

        {/* Search and filters */}

        <section
          className="filters"
          aria-label="Filter competencies"
        >
          <label>
            Search standards
            <input
              type="search"
              placeholder="Search standards..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>

          <label>
            Status
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option>All</option>
              <option>Complete</option>
              <option>In progress</option>
            </select>
          </label>

          <label>
            Level
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
            >
              <option>All</option>
              <option>A</option>
              <option>B</option>
              <option>C</option>
            </select>
          </label>

          <button
            className="text-button"
            onClick={clearFilters}
          >
            Clear filters
          </button>
        </section>

        {/* Competency records table */}

        <section className="card">
          <h2 className="section-title table-title">
            All competency records
          </h2>

          <p role="status">
            Showing {filtered.length} of{" "}
            {competencies.length} standards
          </p>

          {filtered.length === 0 ? (
            <div className="empty-state">
              <h3>No matching standards</h3>

              <p>Try changing your search or filters.</p>

              <button onClick={clearFilters}>
                Clear filters
              </button>
            </div>
          ) : (
            <div
              className="table-wrapper"
              tabIndex={0}
              role="region"
              aria-label="Competency records table"
            >
              <table className="records-table">
                <caption className="sr-only">
                  Competency levels, remaining demonstrations
                  and assessment opportunities
                </caption>

                <thead>
                  <tr>
                    <th scope="col">Standard</th>
                    <th scope="col">Level</th>
                    <th scope="col">A-level demos</th>
                    <th scope="col">Remaining</th>
                    <th scope="col">Status</th>
                    <th scope="col">
                      Assessment opportunity
                    </th>
                    <th scope="col">Details</th>
                  </tr>
                </thead>

                <tbody>
                  {filtered.map((c) => (
                    <Fragment key={c.id}>
                      <tr>
                        <th scope="row">
                          {c.id} · {c.name}
                        </th>

                        <td>{getHighestLevel(c)}</td>

                        <td>
                          {Math.min(
                            getPoints(c, "A"),
                            c.required
                          )} / {c.required}
                        </td>

                        <td>{getRemaining(c)}</td>

                        <td>{getStatus(c)}</td>

                        <td>
                          {getRemaining(c) === 0
                            ? "Not required"
                            : getOpportunities(c.id) ||
                              "None available"}
                        </td>

                        <td>
                          <button
                            className="text-button"
                            aria-label={`${
                              selectedId === c.id
                                ? "Hide"
                                : "View"
                            } details for ${c.name}`}
                            aria-expanded={selectedId === c.id}
                            aria-controls={
                              selectedId === c.id
                                ? `details-${c.id}`
                                : undefined
                            }
                            onClick={() =>
                              setSelectedId(
                                selectedId === c.id
                                  ? null
                                  : c.id
                              )
                            }
                          >
                            {selectedId === c.id
                              ? "Hide details ↑"
                              : "View details ↓"}
                          </button>
                        </td>
                      </tr>

                      {/* Expandable details row */}

                      {selectedId === c.id && (
                        <tr className="expanded-row">
                          <td colSpan={7}>
                            <section
                              className="inline-details"
                              id={`details-${c.id}`}
                              aria-label={`Details for ${c.name}`}
                            >
                              <h3>
                                {c.id} · {c.name}
                              </h3>

                              <p>
                                Current level: {getHighestLevel(c)}
                              </p>

                              <p>
                                A-level demonstrations:{" "}
                                {getPoints(c, "A")} of{" "}
                                {c.required}
                              </p>

                              <p>
                                B-level demonstrations:{" "}
                                {getPoints(c, "B")} of{" "}
                                {c.required}
                              </p>

                              <p>
                                C-level demonstrations:{" "}
                                {getPoints(c, "C")} of{" "}
                                {c.required}
                              </p>

                              <p>
                                <strong>
                                  {getRemaining(c)} more{" "}
                                  A-level{" "}
                                  {getRemaining(c) === 1
                                    ? "demonstration"
                                    : "demonstrations"}{" "}
                                  required
                                </strong>
                              </p>

                              {getRemaining(c) === 0 ? (
                                <p>
                                  This standard is complete
                                  at the A level.
                                </p>
                              ) : getOpportunities(c.id) ? (
                                <div>
                                  <p>
                                    Assessment opportunities:
                                  </p>

                                  <div className="assessment-links">
                                    {getAssessmentLinks(c.id)}
                                  </div>
                                </div>
                              ) : (
                                <p>
                                  No unrecorded A-level
                                  assessment opportunities
                                  remain for this standard.
                                  Contact your professor
                                  for guidance.
                                </p>
                              )}
                            </section>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer>
          Illustrative data only. Course grading thresholds
          must be confirmed.
        </footer>
      </main>
    </div>
  );
}
