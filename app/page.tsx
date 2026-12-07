
"use client";

import {
  getProgress,
  getStatus,
  getStanding,
  getHighestLevel,
  getPoints,
  getRemaining,
} from "../lib/grading";

import {
  useResults,
  getStudentCompetencies,
  useActiveDataset,
} from "../lib/results";

export default function Home() {
  const { student, assessments } = useActiveDataset();
  const results = useResults();

  const competencies = getStudentCompetencies(
    student.id,
    results
  );

  const progress = getProgress(competencies);
  const standing = getStanding(competencies);

  const nextOpportunity = competencies
    .filter((c) => getRemaining(c) > 0)
    .flatMap((c) =>
      assessments
        .filter((a) =>
          a.allocations.some(
            (allocation) =>
              allocation.competencyId === c.id &&
              allocation.points.A > 0 &&
              !results.some(
                (result) =>
                  result.studentId === student.id &&
                  result.assessmentId === a.id &&
                  result.competencyId === c.id &&
                  result.level === "A"
              )
          )
        )
        .map((a) => ({
          competency: c,
          assessment: a,
          remaining: getRemaining(c),
        }))
    )
    .sort((a, b) => a.remaining - b.remaining)[0];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <h1 className="logo">DCTS.</h1>

        <p className="sidebar-label">STUDENT WORKSPACE</p>

        <nav aria-label="Main navigation">
          <a href="#overview" className="nav-active">
            Overview
          </a>
          <a href="/competencies">Competencies</a>
          <a href="/assessments">Assessments</a>
          <a href="/professor">
            Switch to professor view
          </a>
        </nav>

        <div className="course-info">
          <p className="sidebar-label">YOUR COURSE</p>
          <strong>DIGT 4103</strong>
          <p>User Interface Development</p>
        </div>
      </aside>

      <main className="main-content" id="overview">
        <header className="topbar">
          <span>DIGT 4103 / Overview</span>
          <span>{student.name} · Student view · Demo data</span>
        </header>

        <h2 className="page-title">
          Your progress, at a glance.
        </h2>

        <p className="subtitle">
          See where you stand, what is left, and which
          assessments can help.
        </p>

        <section className="summary-grid" aria-label="Progress summary">
          <div className="card">
            <p>Current standing</p>
            <strong className="metric">{standing}</strong>
            <small>Based on mock grading rules</small>
          </div>

          <div className="card">
            <p>Standards at A level</p>
            <strong className="metric">
              {progress.completedStandards} / {progress.totalStandards}
            </strong>
            <small>
              {progress.totalStandards - progress.completedStandards}
              {" "}standards still below A
            </small>
          </div>

          <div className="card">
            <p>A-level requirements</p>
            <strong className="metric">{progress.remaining}</strong>
            <small>Demonstrations remaining</small>
          </div>

          <div className="card">
            <p>Upcoming assessments</p>
            <strong className="metric">{assessments.length}</strong>
            <small>Opportunities to progress</small>
          </div>
        </section>

        <section className="highlight-grid" aria-label="Progress and next steps">
          <div className="progress-card">
            <small>YOUR A-LEVEL TARGET</small>

            <h2>{progress.percentage}% of demonstrations complete</h2>

            <p>
              {progress.completed} of {progress.required}
              {" "}A-level demonstrations recorded
            </p>

            <progress
              value={progress.completed}
              max={progress.required}
              aria-label="A-level demonstration progress"
            />

            <p>
              {progress.remaining} more demonstrations
              to reach your target.
            </p>
          </div>

          <div className="next-step-card">
            <small>YOUR NEXT STEP</small>

            {progress.remaining === 0 ? (
              <>
                <h3>A-level target complete</h3>
                <p>
                  All A-level competency requirements
                  have been achieved.
                </p>
              </>
            ) : nextOpportunity ? (
              <>
                <h3>
                  {nextOpportunity.remaining === 1
                    ? "One more"
                    : `${nextOpportunity.remaining} more`}
                  {" "}for {nextOpportunity.competency.name}
                </h3>

                <p>
                  {nextOpportunity.assessment.name} is an
                  opportunity to demonstrate this standard.
                </p>
              </>
            ) : (
              <>
                <h3>Review remaining requirements</h3>
                <p>
                  No unrecorded A-level assessment
                  opportunities remain. Contact your
                  professor for guidance.
                </p>
              </>
            )}

            <a className="action-button" href="#assessments">
              View assessments →
            </a>
          </div>
        </section>

        <section id="competencies">
          <h2 className="section-title">Your competencies</h2>

          <div className="competency-grid">
            {competencies.map((competency) => (
              <article className="card" key={competency.id}>
                <small className="status">
                  {competency.id} · {getStatus(competency)}
                </small>

                <h3>{competency.name}</h3>

                <p>
                  Level {getHighestLevel(competency)} ·
                  {" "}{Math.min(
                    getPoints(competency, "A"),
                    competency.required
                  )} /
                  {" "}{competency.required} A-level demos
                </p>
              </article>
            ))}
          </div>
        </section>

        <section id="assessments" className="card assessment-card">
          <h2 className="section-title">
            Upcoming assessment opportunities
          </h2>

          {assessments.map((assessment) => (
            <div className="assessment-row" key={assessment.id}>
              <strong>{assessment.name}</strong>

              <span>
                {assessment.standards
                  .map((id) =>
                    competencies.find((c) => c.id === id)?.name
                  )
                  .join(" · ")}
              </span>
            </div>
          ))}
        </section>

        <footer>
          Illustrative data only. Course grading thresholds
          must be confirmed.
        </footer>
      </main>
    </div>
  );
}
