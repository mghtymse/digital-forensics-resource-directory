import {expect, test} from '@playwright/test';

test('examiner can discover browser sessions from the artefact index', async ({page}) => {
  await page.goto('artefacts');

  const search = page.getByRole('searchbox', {name: 'Search artefacts'});
  await search.fill('Browser Sessions');
  await expect(page.getByRole('link', {name: /^Browser Sessions/})).toBeVisible();
  await page.getByRole('link', {name: /^Browser Sessions/}).click();

  await expect(page.getByRole('combobox', {name: 'Artefact', exact: true})).toHaveValue('Browser Sessions');
  await expect(page.getByRole('link', {name: 'mac_apt', exact: true})).toBeVisible();
  await expect(page.getByRole('link', {name: 'Browser Reviewer', exact: true})).toBeVisible();
  await expect(page.getByRole('link', {name: 'BrowsingHistoryView', exact: true})).toHaveCount(0);
});

test('examiner can find Firefox browser tools by domain and host operating system', async ({page}) => {
  await page.goto('resources');

  await page.getByRole('combobox', {name: 'Forensic Domain'}).selectOption('Browser Forensics');
  await page.getByRole('searchbox', {name: 'Search resources'}).fill('Firefox');
  await page.getByRole('combobox', {name: 'Runs On'}).selectOption('Windows');

  for (const name of ['Hindsight', 'Browser Reviewer', 'mac_apt', 'BrowsingHistoryView']) {
    await expect(page.getByRole('link', {name, exact: true})).toBeVisible();
  }
  await expect(page).toHaveURL(/domain=Browser(?:\+|%20)Forensics/);
  await expect(page).toHaveURL(/runsOn=Windows/);

  await page.reload();
  await expect(page.getByRole('searchbox', {name: 'Search resources'})).toHaveValue('Firefox');
  await expect(page.getByRole('combobox', {name: 'Forensic Domain'})).toHaveValue('Browser Forensics');
  await expect(page.getByRole('combobox', {name: 'Runs On'})).toHaveValue('Windows');
});

test('examiner can narrow Safari artefact parsing to macOS evidence', async ({page}) => {
  await page.goto('resources');

  await page.getByRole('searchbox', {name: 'Search resources'}).fill('Safari');
  await page.getByRole('combobox', {name: 'Forensic Domain'}).selectOption('Browser Forensics');
  await page.getByRole('combobox', {name: 'Analyses'}).selectOption('macOS');

  await expect(page.getByRole('link', {name: 'mac_apt', exact: true})).toBeVisible();
  await expect(page.getByRole('link', {name: 'iBackup Viewer', exact: true})).toHaveCount(0);
});

test('saved credentials filter includes tools documenting saved-login artefacts', async ({page}) => {
  await page.goto('resources');

  await page.getByRole('combobox', {name: 'Artefact', exact: true}).selectOption('Saved Credentials');
  await expect(page.getByRole('link', {name: 'Hindsight', exact: true})).toBeVisible();
  await expect(page.getByRole('link', {name: 'Browser Reviewer', exact: true})).toBeVisible();

  await page.getByRole('link', {name: 'Hindsight', exact: true}).click();
  await expect(page.getByRole('heading', {name: 'Hindsight', exact: true, level: 1})).toBeVisible();
  await expect(page.getByText('Saved Credentials', {exact: true}).first()).toBeVisible();
});
