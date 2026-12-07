"use client";

import {
  resetResults,
  setActiveDataset,
} from "../../lib/results";

export default function SetupPage() {
  return (
    <main>
      <button onClick={() => setActiveDataset("A")}>
        Use Dataset A
      </button>
      <button onClick={() => setActiveDataset("B")}>
        Use Dataset B
      </button>
      <button onClick={() => resetResults()}>
        Reset current dataset
      </button>
    </main>
  );
}
