# DIGT Competency Tracking System (DCTS)

## Project Overview

The DIGT Competency Tracking System (DCTS) is a web-based application designed to simplify competency-based assessment tracking. It allows students to monitor their academic standing, track competency progress, identify remaining requirements and explore upcoming assessment opportunities. Professors can monitor class progress, record assessment results and manage student competency records through a centralized interface.

## Project Team

- Toby Carter
- Caitlin Chee-Kirkpatrick
- Suhaib Irfan
- Alicia Loi
- Alexandra Nicholaides
- Samuel Humphries

## Prototype Version

Final Interactive Prototype — December 2026

## Features

### Student Workspace

- Dashboard displaying current academic standing.
- A-level competency progress and remaining requirements.
- Individual competency records.
- Search and filtering by status and competency level.
- Expandable competency details.
- Independent A, B and C competency points.
- Assessment opportunities linked to competency standards.

### Professor Workspace

- Class progress overview.
- Individual student standings.
- Assessment selection.
- Student search.
- Independent A, B and C point entry.
- Point allocation constraints and validation.
- Confirmation before replacing existing results.
- Unsaved change protection.
- Save confirmation and undo functionality.
- Save error handling and recovery.

### Shared Functionality

- Automatic competency and standing calculations.
- Synchronization between student and professor views.
- Local browser storage.
- Two independent fictional demonstration datasets.

## Technology Stack

- Next.js
- React
- TypeScript
- CSS
- Browser localStorage
- ESLint
- Playwright

## Installation and Setup

### Prerequisites

- Node.js 20.9 or later
- npm

### Clone the Repository

Open a terminal and run:

    git clone https://github.com/alexnic99/DCTS.git
    cd DCTS

### Install Dependencies

From the project root, run:

    npm ci

### Development Mode

    npm run dev

Open http://localhost:3000 in your browser.

### Production Mode

    npm run build
    npm run start

Open http://localhost:3000 in your browser.

## Application Routes

| Route | Description |
|---|---|
| / | Student dashboard |
| /competencies | Student competency records |
| /assessments | Student assessment opportunities |
| /professor | Professor workspace |

## Project Structure

    dcts/
    ├── app/
    │   ├── assessments/
    │   ├── competencies/
    │   ├── professor/
    │   ├── globals.css
    │   ├── layout.tsx
    │   └── page.tsx
    ├── data/
    │   └── mockData.ts
    ├── lib/
    │   ├── grading.ts
    │   └── results.ts
    ├── tests/
    │   └── dcts.spec.ts
    ├── playwright.config.ts
    ├── package.json
    ├── package-lock.json
    └── README.md

## Demonstration Datasets

The prototype contains two independent fictional datasets.

| Dataset | Student | Initial A-level Progress |
|---|---|---|
| A | Demo Student 1 (ST001) | 12/18 (67%) |
| B | Demo Student 5 (ST005) | 14/18 (78%) |

Dataset A is the default dataset. Saved results are stored independently for each dataset.

### Selecting and Resetting Datasets

To select and reset Dataset A, enter the following commands in the browser developer console:

```javascript
localStorage.setItem("dcts-active-dataset-v1", "A");
localStorage.removeItem("dcts-point-results-v1");
location.reload();
```

To select and reset Dataset B, enter:

```javascript
localStorage.setItem("dcts-active-dataset-v1", "B");
localStorage.removeItem("dcts-point-results-b-v1");
location.reload();
```

## Demonstration Scenario

With Dataset A selected and reset, the student workspace displays Demo Student 1 (ST001).

The initial demonstration state contains:

- Current standing: B
- Six competency standards
- Two standards achieved at the A level
- 12 of 18 A-level demonstrations completed
- 67% A-level progress
- Six remaining A-level demonstrations
- Two upcoming assessments

## Functional Verification

Automated functional verification was conducted using Playwright across Chromium and Firefox.

### Reproducing the Tests

From the project root, install the required dependencies and browsers:

    npm ci
    npx playwright install chromium firefox

Run the automated tests:

    npx playwright test --project=chromium --project=firefox

View the generated HTML report:

    npx playwright show-report

The automated tests are located in `tests/dcts.spec.ts`, with configuration in `playwright.config.ts`.

### Verification Evidence

The submitted verification folder contains the interactive Playwright HTML report, including individual test results, execution steps, durations and supporting screenshots.