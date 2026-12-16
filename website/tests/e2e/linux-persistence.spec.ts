import {expect, test} from '@playwright/test';

test('Linux cron persistence is discoverable from the artefact index', async ({page}) => {
  await page.goto('artefacts');

  const search = page.getByRole('searchbox', {name: 'Search artefacts'});
  await search.fill('Cron Jobs');
  const cron = page.getByRole('link', {name: /^Cron Jobs/});
  await expect(cron).toBeVisible();
  await cron.click();

  await expect(page.getByRole('combobox', {name: 'Artefact', exact: true})).toHaveValue('Cron Jobs');
  for (const name of ['Velociraptor', 'UAC (Unix-like Artifacts Collector)', 'Linux Forensics Artefact Reference']) {
    await expect(page.getByRole('link', {name, exact: true})).toBeVisible();
  }
  await expect(page.getByRole('link', {name: 'pylast', exact: true})).toHaveCount(0);
});

test('Linux systemd unit discovery distinguishes host platform from evidence platform', async ({page}) => {
  await page.goto('resources');
  await page.getByRole('combobox', {name: 'Forensic Domain'}).selectOption('Linux Forensics');
  await page.getByRole('combobox', {name: 'Artefact', exact: true}).selectOption('Systemd Units');
  await page.getByRole('combobox', {name: 'Analyses'}).selectOption('Linux');

  for (const name of ['Velociraptor', 'UAC (Unix-like Artifacts Collector)', 'Linux Forensics Artefact Reference']) {
    await expect(page.getByRole('link', {name, exact: true})).toBeVisible();
  }

  await page.getByRole('combobox', {name: 'Runs On'}).selectOption('Linux');
  await expect(page.getByRole('link', {name: 'Velociraptor', exact: true})).toBeVisible();
  await expect(page.getByRole('link', {name: 'UAC (Unix-like Artifacts Collector)', exact: true})).toBeVisible();
  await expect(page.getByRole('link', {name: 'Linux Forensics Artefact Reference', exact: true})).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('combobox', {name: 'Artefact', exact: true})).toHaveValue('Systemd Units');
  await expect(page.getByRole('combobox', {name: 'Runs On'})).toHaveValue('Linux');
});

test('Linux cron and macOS launch agents remain distinct artefact categories', async ({page}) => {
  await page.goto('resources');
  await page.getByRole('combobox', {name: 'Artefact', exact: true}).selectOption('Cron Jobs');
  await expect(page.getByRole('link', {name: 'KnockKnock', exact: true})).toHaveCount(0);

  await page.getByRole('combobox', {name: 'Artefact', exact: true}).selectOption('Launch Agents / Daemons');
  await expect(page.getByRole('link', {name: 'KnockKnock', exact: true})).toBeVisible();
  await expect(page.getByRole('link', {name: 'Velociraptor', exact: true})).toHaveCount(0);
});
