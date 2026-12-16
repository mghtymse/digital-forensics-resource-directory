import {expect, test} from '@playwright/test';

test('macOS persistence artefact discovery finds offline and live tools', async ({page}) => {
  await page.goto('artefacts');
  const search = page.getByRole('searchbox', {name: 'Search artefacts'});
  await search.fill('Launch Agents');
  await expect(page.getByRole('link', {name: /^Launch Agents \/ Daemons/})).toBeVisible();
  await page.getByRole('link', {name: /^Launch Agents \/ Daemons/}).click();

  await expect(page.getByRole('combobox', {name: 'Artefact', exact: true})).toHaveValue('Launch Agents / Daemons');
  for (const name of ['mac_apt', 'KnockKnock']) {
    await expect(page.getByRole('link', {name, exact: true})).toBeVisible();
  }
});

test('macOS persistence tools can be narrowed to supported evidence operating system', async ({page}) => {
  await page.goto('resources');
  await page.getByRole('combobox', {name: 'Forensic Domain'}).selectOption('macOS Forensics');
  await page.getByRole('combobox', {name: 'Artefact', exact: true}).selectOption('Launch Agents / Daemons');
  await page.getByRole('combobox', {name: 'Analyses'}).selectOption('macOS');
  await expect(page.getByRole('link', {name: 'mac_apt', exact: true})).toBeVisible();
  await expect(page.getByRole('link', {name: 'KnockKnock', exact: true})).toBeVisible();

  await page.getByRole('combobox', {name: 'Runs On'}).selectOption('Windows');
  await expect(page.getByRole('link', {name: 'mac_apt', exact: true})).toBeVisible();
  await expect(page.getByRole('link', {name: 'KnockKnock', exact: true})).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('combobox', {name: 'Runs On'})).toHaveValue('Windows');
});

test('macOS Unified Logs discovery does not misidentify mac_apt as a current parser', async ({page}) => {
  await page.goto('resources');
  await page.getByRole('combobox', {name: 'Artefact', exact: true}).selectOption('Unified Logs');
  await expect(page.getByRole('link', {name: 'macOS UnifiedLogs', exact: true})).toBeVisible();
  await expect(page.getByRole('link', {name: 'mac_apt', exact: true})).toHaveCount(0);
});
