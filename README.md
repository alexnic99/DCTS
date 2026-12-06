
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

v0.1.0 — Checkpoint 2 Interactive Prototype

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
- Fictional demonstration data.

## Technology Stack

- Next.js
- React
- TypeScript
- CSS
- Browser localStorage
- ESLint

## Installation and Setup

### Prerequisites

- Node.js 20.9 or later
- npm

### Clone the Repository

Open a terminal and run:

    git clone https://github.com/alexnic99/DCTS.git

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
    ├── package.json
    ├── package-lock.json
    └── README.md

## Demonstration Scenario

The student workspace displays Demo Student 1 (ST001).

The initial demonstration state contains:

- Current standing: B
- Six competency standards
- Two standards achieved at the A level
- 12 of 18 A-level demonstrations completed
- 67% A-level progress
- Six remaining A-level demonstrations
- Two upcoming assessments

### Recording Assessment Results

1. Open the professor workspace.
2. Select Assignment 4.
3. Search for Demo Student 1 (ST001).
4. Enter 1 A-level point for S02 Prototyping.
5. Enter 0 A-level points for S05 Interaction design.
6. Leave the remaining entries unchanged.
7. Select Save results.
8. Return to the student workspace.

The expected updated A-level progress is 13 of 18
demonstrations (72%), with S02 Prototyping achieved
at the A level.
