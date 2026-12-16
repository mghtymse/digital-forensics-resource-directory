import {expect, test} from '@playwright/test';

test('Linux systemd journal evidence is discoverable by artefact', async ({page}) => {
  await page.goto('artefacts');
  const search = page.getByRole('searchbox', {name: 'Search artefacts'});
  await search.fill('systemd');
  await expect(page.getByRole('link', {name: /^Systemd Journal/})).toBeVisible();
  await page.getByRole('link', {name: /^Systemd Journal/}).click();

  await expect(page.getByRole('combobox', {name: 'Artefact', exact: true})).toHaveValue('Systemd Journal');
  for (const name of ['Plaso', 'pylast', 'Linux Forensics Artefact Reference']) {
    await expect(page.getByRole('link', {name, exact: true})).toBeVisible();
  }
  await expect(page.getByRole('link', {name: 'FJTA (Forensic Journal Timeline Analyzer)', exact: true})).toHaveCount(0);
});

test('Linux shell history discovery separates a parser from documentation', async ({page}) => {
  await page.goto('resources');
  await page.getByRole('combobox', {name: 'Artefact', exact: true}).selectOption('Shell History');
  await page.getByRole('combobox', {name: 'Forensic Domain'}).selectOption('Linux Forensics');

  await expect(page.getByRole('link', {name: 'Plaso', exact: true})).toBeVisible();
  await expect(page.getByRole('link', {name: 'Linux Forensics Artefact Reference', exact: true})).toBeVisible();
  await expect(page.getByRole('link', {name: 'pylast', exact: true})).toHaveCount(0);

  await page.getByRole('combobox', {name: 'Resource Type'}).selectOption('Tool Suite');
  await expect(page.getByRole('link', {name: 'Plaso', exact: true})).toBeVisible();
  await expect(page.getByRole('link', {name: 'Linux Forensics Artefact Reference', exact: true})).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('combobox', {name: 'Artefact', exact: true})).toHaveValue('Shell History');
  await expect(page.getByRole('combobox', {name: 'Resource Type'})).toHaveValue('Tool Suite');
});

test('Linux filesystem journals stay distinct from systemd event journals', async ({page}) => {
  await page.goto('resources');
  await page.getByRole('combobox', {name: 'Forensic Domain'}).selectOption('Linux Forensics');
  await page.getByRole('combobox', {name: 'Artefact', exact: true}).selectOption('Filesystem Journals');

  await expect(page.getByRole('link', {name: 'FJTA (Forensic Journal Timeline Analyzer)', exact: true})).toBeVisible();
  await expect(page.getByRole('link', {name: 'pylast', exact: true})).toHaveCount(0);
  await expect(page.getByRole('link', {name: 'Plaso', exact: true})).toHaveCount(0);
});
