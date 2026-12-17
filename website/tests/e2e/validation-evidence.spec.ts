import {expect, test} from '@playwright/test';

test('examiner distinguishes validation test images from a scenario with restricted answers', async ({page}) => {
  await page.goto('resources');
  await page.getByRole('combobox', {name: 'Resource Type'}).selectOption('Sample Evidence');

  for (const name of ['Digital Forensics Tool Testing Images (DFTT)', 'M57-Patents Scenario (2009)']) {
    await expect(page.getByRole('link', {name, exact: true})).toBeVisible();
  }

  await page.getByRole('link', {name: 'M57-Patents Scenario (2009)', exact: true}).click();
  await expect(page.getByRole('heading', {name: 'M57-Patents Scenario (2009)', level: 1})).toBeVisible();
  await expect(page.getByText(/answer keys are encrypted/)).toBeVisible();
});

test('forensic validation discovery distinguishes benchmark software and reference datasets', async ({page}) => {
  await page.goto('resources');

  await page.getByRole('combobox', {name: 'Forensic Domain'}).selectOption('Forensic Tool Validation');
  for (const name of ['AutoDFBench', 'Digital Forensics Tool Testing Images (DFTT)']) {
    await expect(page.getByRole('link', {name, exact: true})).toBeVisible();
  }

  await page.getByRole('combobox', {name: 'Resource Type'}).selectOption('Library / Framework');
  await expect(page.getByRole('link', {name: 'AutoDFBench', exact: true})).toBeVisible();
  await expect(page.getByRole('link', {name: 'Digital Forensics Tool Testing Images (DFTT)', exact: true})).toHaveCount(0);
});

test('NIST CFReDS explains that ground truth differs by dataset', async ({page}) => {
  await page.goto('resource/nist-cfreds');
  await expect(page.getByRole('heading', {name: 'NIST CFReDS', level: 1})).toBeVisible();
  await expect(page.getByText(/Documentation and expected results vary by individual dataset/)).toBeVisible();
});
