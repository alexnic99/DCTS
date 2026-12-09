
import { test, expect, type Page } from '@playwright/test';

type Dataset = 'A' | 'B';

async function openDataset(page: Page, dataset: Dataset = 'A') {
  await page.goto('/');

  await page.evaluate((id) => {
    localStorage.removeItem('dcts-point-results-v1');
    localStorage.removeItem('dcts-point-results-b-v1');
    localStorage.setItem('dcts-active-dataset-v1', id);
  }, dataset);

  await page.reload();

  await expect(page.locator('.topbar')).toContainText(
    dataset === 'A' ? 'Demo Student 1' : 'Demo Student 5'
  );
}

async function checkProgress(
  page: Page,
  completed: number,
  percentage: number
) {
  await expect(
    page.getByLabel('A-level demonstration progress')
  ).toHaveAttribute('value', String(completed));

  await expect(
    page.getByLabel('A-level demonstration progress')
  ).toHaveAttribute('max', '18');

  await expect(
    page.getByRole('heading', {
      name: `${percentage}% of demonstrations complete`,
    })
  ).toBeVisible();
}

async function openProfessor(page: Page) {
  await page.goto('/professor');

  await page.getByLabel('Assessment', {
    exact: true,
  }).selectOption('A04');

  await page.getByLabel('Search students').fill('ST001');

  await expect(
    page.getByText('Showing 1 of 4 students')
  ).toBeVisible();
}

function prototypingPoints(page: Page) {
  return page.getByLabel(
    'Demo Student 1, Prototyping, A-level points, maximum 1',
    { exact: true }
  );
}

function interactionPoints(page: Page) {
  return page.getByLabel(
    'Demo Student 1, Interaction design, A-level points, maximum 2',
    { exact: true }
  );
}

async function saveStudentResults(page: Page) {
  await openProfessor(page);

  await prototypingPoints(page).selectOption('1');
  await interactionPoints(page).selectOption('0');

  await page.getByRole('button', {
    name: 'Save results',
    exact: true,
  }).click();

  await expect(
    page.getByText('2 results saved for Assignment 4.')
  ).toBeVisible();
}

test('FV-01: Dataset A dashboard calculates correct progress', async ({ page }) => {
  await openDataset(page);

  await checkProgress(page, 12, 67);

  const summary = page.getByRole('region', {
    name: 'Progress summary',
  });

  await expect(
    summary.locator('.card').filter({
      hasText: 'Current standing',
    }).locator('.metric')
  ).toHaveText('B');

  await expect(
    summary.locator('.card').filter({
      hasText: 'Standards at A level',
    }).locator('.metric')
  ).toHaveText('2 / 6');

  await expect(
    summary.locator('.card').filter({
      hasText: 'A-level requirements',
    }).locator('.metric')
  ).toHaveText('6');

  await expect(
    page.locator('.competency-grid article')
  ).toHaveCount(6);
});

test('FV-02: Student navigation and competency records', async ({ page }) => {
  await openDataset(page);

  await page.getByRole('link', {
    name: 'Competencies',
    exact: true,
  }).click();

  await expect(page).toHaveURL(/\/competencies/);

  await expect(
    page.getByRole('heading', {
      name: 'Competency records',
      exact: true,
    })
  ).toBeVisible();

  await expect(
    page.getByRole('row').filter({
      hasText: 'Prototyping',
    })
  ).toBeVisible();

  await page.getByRole('link', {
    name: 'Assessments',
    exact: true,
  }).click();

  await expect(page).toHaveURL(/\/assessments/);

  await expect(
    page.getByRole('heading', {
      name: 'Upcoming assessments',
      exact: true,
    })
  ).toBeVisible();

  await expect(
    page.getByText('Assignment 4', { exact: true }).first()
  ).toBeVisible();
});

test('FV-03: Dashboard identifies remaining requirements and opportunities', async ({ page }) => {
  await openDataset(page);

  await expect(
    page.getByRole('heading', {
      name: 'One more for Prototyping',
    })
  ).toBeVisible();

  await expect(
    page.locator('.next-step-card')
  ).toContainText('Assignment 4');

  await expect(
    page.locator('.competency-grid article').filter({
      hasText: 'Prototyping',
    })
  ).toContainText('2 / 3 A-level demos');

  await expect(
    page.locator('.progress-card')
  ).toContainText('6 more demonstrations');
});

test('FV-04: Professor point controls enforce allocation limits', async ({ page }) => {
  await openDataset(page);
  await openProfessor(page);

  await expect(
    page.getByRole('button', {
      name: 'Save results',
      exact: true,
    })
  ).toBeDisabled();

  await expect(
    prototypingPoints(page)
  ).toHaveValue('');

  await expect(
    prototypingPoints(page).locator('option')
  ).toHaveText(['Not entered', '0', '1']);

  await expect(
    interactionPoints(page).locator('option')
  ).toHaveText(['Not entered', '0', '1', '2']);

  await prototypingPoints(page).selectOption('1');

  await expect(
    page.getByText('1 unsaved change', { exact: true })
  ).toBeVisible();

  await expect(
    page.getByRole('button', {
      name: 'Save results',
      exact: true,
    })
  ).toBeEnabled();
});

test('FV-05: Saved professor results update student progress', async ({ page }) => {
  await openDataset(page);
  await saveStudentResults(page);

  await page.getByRole('link', {
    name: 'Switch to student view',
  }).click();

  await checkProgress(page, 13, 72);

  await expect(
    page.locator('.competency-grid article').filter({
      hasText: 'Prototyping',
    })
  ).toContainText('Level A');

  await expect(
    page.locator('.progress-card')
  ).toContainText('5 more demonstrations');
});

test('FV-06: Existing results require overwrite confirmation', async ({ page }) => {
  await openDataset(page);
  await saveStudentResults(page);

  await prototypingPoints(page).selectOption('0');

  await page.getByRole('button', {
    name: 'Save results',
    exact: true,
  }).click();

  await expect(
    page.getByRole('heading', {
      name: 'Replace existing results?',
    })
  ).toBeVisible();

  await page.getByRole('button', {
    name: 'Keep editing',
  }).click();

  await expect(
    prototypingPoints(page)
  ).toHaveValue('0');

  await page.getByRole('button', {
    name: 'Save results',
    exact: true,
  }).click();

  await page.getByRole('button', {
    name: 'Confirm and save',
  }).click();

  await expect(
    page.getByText('1 result saved for Assignment 4.')
  ).toBeVisible();

  await page.getByRole('link', {
    name: 'Switch to student view',
  }).click();

  await checkProgress(page, 12, 67);
});

test('FV-07: Undo restores previous saved results', async ({ page }) => {
  await openDataset(page);
  await saveStudentResults(page);

  await page.getByRole('button', {
    name: 'Undo last save',
  }).click();

  await expect(
    page.getByText(
      'Last save undone. Previous results restored.'
    )
  ).toBeVisible();

  await expect(
    prototypingPoints(page)
  ).toHaveValue('');

  await expect(
    interactionPoints(page)
  ).toHaveValue('');

  await page.getByRole('link', {
    name: 'Switch to student view',
  }).click();

  await checkProgress(page, 12, 67);
});

test('FV-08: Saved results persist after refreshing', async ({ page }) => {
  await openDataset(page);
  await saveStudentResults(page);

  await page.reload();

  await page.getByLabel('Assessment', {
    exact: true,
  }).selectOption('A04');

  await page.getByLabel('Search students').fill('ST001');

  await expect(
    prototypingPoints(page)
  ).toHaveValue('1');

  await expect(
    interactionPoints(page)
  ).toHaveValue('0');

  await page.goto('/');

  await checkProgress(page, 13, 72);

  await page.reload();

  await checkProgress(page, 13, 72);
});

test('FV-09: Unsaved changes can be retained or discarded', async ({ page }) => {
  await openDataset(page);
  await openProfessor(page);

  await prototypingPoints(page).selectOption('1');

  await page.getByRole('button', {
    name: 'Discard changes',
    exact: true,
  }).click();

  await expect(
    page.getByRole('heading', {
      name: 'Discard unsaved changes?',
    })
  ).toBeVisible();

  await page.getByRole('button', {
    name: 'Keep editing',
  }).click();

  await expect(
    prototypingPoints(page)
  ).toHaveValue('1');

  await page.getByRole('button', {
    name: 'Discard changes',
    exact: true,
  }).click();

  await page.getByRole('button', {
    name: 'Confirm discard',
  }).click();

  await expect(
    prototypingPoints(page)
  ).toHaveValue('');

  await expect(
    page.getByText('Unsaved changes discarded.')
  ).toBeVisible();
});

test('FV-10: Dataset B displays correct baseline progress', async ({ page }) => {
  await openDataset(page, 'B');

  await checkProgress(page, 14, 78);

  await expect(
    page.locator('.summary-grid .card').filter({
      hasText: 'Current standing',
    }).locator('.metric')
  ).toHaveText('B+');

  await expect(
    page.locator('.next-step-card')
  ).toContainText('Assignment 3');

  await page.goto('/professor');

  await expect(
    page.getByRole('rowheader', {
      name: 'Demo Student 5',
      exact: true,
    })
  ).toBeVisible();

  await expect(
    page.getByRole('rowheader', {
      name: 'Demo Student 1',
      exact: true,
    })
  ).toHaveCount(0);
});

test('FV-11: Dataset A and B results remain independent', async ({ page }) => {
  await openDataset(page);
  await saveStudentResults(page);

  await page.evaluate(() => {
    localStorage.setItem('dcts-active-dataset-v1', 'B');
  });

  await page.goto('/');

  await expect(
    page.locator('.topbar')
  ).toContainText('Demo Student 5');

  await checkProgress(page, 14, 78);

  await page.evaluate(() => {
    localStorage.setItem('dcts-active-dataset-v1', 'A');
  });

  await page.reload();

  await expect(
    page.locator('.topbar')
  ).toContainText('Demo Student 1');

  await checkProgress(page, 13, 72);
});
