import {expect, test} from '@playwright/test';

test('the footer links to the directory and its resource suggestion form', async ({page}) => {
  await page.goto('./');

  const footer = page.getByRole('contentinfo');
  const repositoryUrl = 'https://github.com/mghtymse/digital-forensics-resource-directory';

  await expect(footer.getByRole('link', {name: 'GitHub Repository'})).toHaveAttribute(
    'href', repositoryUrl
  );
  await expect(footer.getByRole('link', {name: 'Suggest a Resource (no login)'})).toHaveAttribute(
    'href', 'https://tally.so/r/bZlpX7'
  );
  // Docusaurus may move navbar items into a responsive hidden menu.
  // Inspect the configured DOM link rather than requiring it to be visible.
  await expect(page.locator('.navbar a[href="https://tally.so/r/bZlpX7"]').first()).toHaveAttribute(
    'href', 'https://tally.so/r/bZlpX7'
  );
  await expect(footer.getByRole('link')).toHaveCount(2);
  await expect(footer).not.toContainText('My Project, Inc.');
});

test('the domain browsing link leads to the full catalogue domain filter', async ({page}) => {
  await page.goto('./');

  const domains = page.getByRole('region', {name: 'Explore by Forensic Domain'});
  await expect(domains.getByText('Use the Forensic Domain filter to choose any domain.')).toBeVisible();
  await expect(domains.getByRole('heading', {name: 'Memory Forensics', exact: true})).toHaveCount(0);
  await domains.getByRole('link', {name: 'Browse resources by domain'}).click();

  await page.getByRole('combobox', {name: 'Forensic Domain'}).selectOption('Memory Forensics');
  await expect(page).toHaveURL(/domain=Memory(?:\+|%20)Forensics/);
  await expect(page.getByRole('link', {name: 'Volatility 3', exact: true})).toBeVisible();
});

for (const [query, resource] of [['Autopsy', 'Autopsy'], ['Prefetch', 'PECmd']]) {
  test(`the persistent homepage search hint works with ${query}`, async ({page}) => {
    await page.goto('./');

    const search = page.getByRole('searchbox', {name: 'Search digital forensics resources'});
    await expect(search).toHaveAccessibleDescription('Try Autopsy or Prefetch.');
    await search.fill(query);
    await expect(page.getByText('Try Autopsy or Prefetch.', {exact: true})).toBeVisible();
    await search.press('Enter');

    await expect(page).toHaveURL(new RegExp(`/resources\\?q=${query}$`));
    await expect(page.getByRole('link', {name: resource, exact: true})).toBeVisible();
  });
}
