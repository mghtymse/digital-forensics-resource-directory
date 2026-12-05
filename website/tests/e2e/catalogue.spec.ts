
import {test, expect} from '@playwright/test';
import resourceData from '../../src/data/resources.json';

test('resource catalogue loads correctly', async ({page}) => {
  // Open the resource catalogue.
  await page.goto('resources');

  // Confirm the catalogue heading appears.
  await expect(
    page.getByRole('heading', {name: 'Browse Resources', level: 1})
  ).toBeVisible();

  // Confirm all generated resources are displayed.
  const cards = page.locator('.dfir-resource-card');

  await expect(cards).toHaveCount(resourceData.length);

  // Confirm the resource count is correct.
  await expect(
    page.locator('strong').filter({
      hasText: `Showing ${resourceData.length} of ${resourceData.length} resources`,
    })
  ).toBeVisible();

  // Confirm a known resource is present.
  await expect(
    page.getByRole('link', {name: 'Autopsy', exact: true})
  ).toBeVisible();
});

test('resource cards fit the catalogue at a 337 pixel viewport', async ({page}) => {
  await page.setViewportSize({width: 337, height: 800});
  await page.goto('resources');

  const card = page.getByRole('article').filter({
    has: page.getByRole('heading', {name: 'AppCompatCacheParser', exact: true}),
  });
  await expect(card.getByRole('link', {name: 'AppCompatCacheParser', exact: true})).toBeVisible();
  await expect(card.getByText('Free', {exact: true})).toBeVisible();

  const layout = await card.evaluate((element) => {
    const cardBounds = element.getBoundingClientRect();
    const header = element.querySelector('.dfir-card-top')!;
    const badge = element.querySelector('.dfir-card-pricing')!;
    return {
      headerFits: header.scrollWidth <= header.clientWidth,
      badgeFits: badge.getBoundingClientRect().right <= cardBounds.right,
      pageFits: document.documentElement.scrollWidth === document.documentElement.clientWidth,
    };
  });

  expect(layout).toEqual({headerFits: true, badgeFits: true, pageFits: true});
});

test('resource cards distinguish host platforms from analysis platforms', async ({page}) => {
  await page.goto('resources');

  const pecmd = page.getByRole('article').filter({
    has: page.getByRole('link', {name: 'PECmd', exact: true}),
  });
  await expect(pecmd.getByText('Runs on: Windows · Linux · macOS', {exact: true})).toBeVisible();
  await expect(pecmd.getByText('Analyses: Windows', {exact: true})).toBeVisible();

  const dftt = page.getByRole('article').filter({
    has: page.getByRole('link', {name: 'Digital Forensics Tool Testing Images (DFTT)', exact: true}),
  });
  await expect(dftt.getByText('Analyses: Windows · Linux', {exact: true})).toBeVisible();
  await expect(dftt.getByText('Runs on:', {exact: true})).toHaveCount(0);

  const report = page.getByRole('article').filter({
    has: page.getByRole('link', {name: 'The DFIR Report', exact: true}),
  });
  await expect(report.getByText('Creator: The DFIR Report', {exact: true})).toBeVisible();
  await expect(report.getByText('Analyses:', {exact: true})).toHaveCount(0);
});

test('resource search works and persists after refresh', async ({page}) => {
  // Open the resource catalogue.
  await page.goto('resources');

  // Search for Autopsy.
  const searchBox = page.getByRole('searchbox', {
    name: 'Search resources',
  });

  await searchBox.fill('Autopsy');

  // Confirm the search is reflected in the URL.
  await expect(page).toHaveURL(/q=Autopsy/);

  // Confirm Autopsy appears in the results.
  await expect(
    page.getByRole('link', {name: 'Autopsy', exact: true})
  ).toBeVisible();

  // Refresh the page.
  await page.reload();

  // Confirm the search term is preserved.
  await expect(searchBox).toHaveValue('Autopsy');

  // Confirm the matching resource is still displayed.
  await expect(
    page.getByRole('link', {name: 'Autopsy', exact: true})
  ).toBeVisible();
});

test('search and domain filters work together and persist', async ({page}) => {
  await page.goto('resources');

  // Select a forensic domain.
  const domainFilter = page.getByRole('combobox', {
    name: 'Forensic Domain',
  });

  await domainFilter.selectOption('Disk Forensics');

  // Search for Autopsy within that domain.
  const searchBox = page.getByRole('searchbox', {
    name: 'Search resources',
  });

  await searchBox.fill('Autopsy');

  // Confirm both selections appear in the URL.
  await expect(page).toHaveURL(/domain=Disk(?:\+|%20)Forensics/);
  await expect(page).toHaveURL(/q=Autopsy/);

  // Confirm the matching resource appears.
  await expect(
    page.getByRole('link', {name: 'Autopsy', exact: true})
  ).toBeVisible();

  // Refresh and confirm both selections persist.
  await page.reload();

  await expect(domainFilter).toHaveValue('Disk Forensics');
  await expect(searchBox).toHaveValue('Autopsy');

  await expect(
    page.getByRole('link', {name: 'Autopsy', exact: true})
  ).toBeVisible();
});

test('resource detail page navigation works', async ({page}) => {
  // Open the resource catalogue.
  await page.goto('resources');

  // Find and click the Autopsy resource.
  await page.getByRole('link', {
    name: 'Autopsy',
    exact: true,
  }).click();

  // Confirm navigation to the correct resource page.
  await expect(page).toHaveURL(
    /\/digital-forensics-resource-directory\/resource\/autopsy\/?$/
  );

  // Confirm the resource detail page loads.
  await expect(
    page.getByRole('heading', {
      name: 'Autopsy',
      exact: true,
    })
  ).toBeVisible();

  // Confirm browser Back navigation works.
  await page.goBack();

  await expect(
    page.getByRole('heading', {
      name: 'Browse Resources',
      level: 1,
    })
  ).toBeVisible();
});
test('multi-term search works regardless of word order and case', async ({page}) => {
  await page.goto('resources');

  const searchBox = page.getByRole('searchbox', {
    name: 'Search resources',
  });

  const cards = page.locator('.dfir-resource-card');

  // Search using two terms.
  await searchBox.fill('memory forensics');

  await expect(page).toHaveURL(/q=memory(?:\+|%20)forensics/);

  const firstResults = await cards.allTextContents();

  // The search should return at least one matching resource.
  expect(firstResults.length).toBeGreaterThan(0);

  // Reverse the word order.
  await searchBox.fill('forensics memory');

  await expect(page).toHaveURL(/q=forensics(?:\+|%20)memory/);

  const reversedResults = await cards.allTextContents();

  // The same resources should be returned.
  expect(reversedResults).toEqual(firstResults);

  // Repeat using uppercase.
  await searchBox.fill('MEMORY FORENSICS');

  await expect(page).toHaveURL(/q=MEMORY(?:\+|%20)FORENSICS/);

  const uppercaseResults = await cards.allTextContents();

  expect(uppercaseResults).toEqual(firstResults);
});
test('search defaults to relevance and supports alphabetical sorting', async ({page}) => {
  await page.goto('resources');

  const searchBox = page.getByRole('searchbox', {
    name: 'Search resources',
  });

  const sortSelect = page.getByRole('combobox', {
    name: 'Sort resources by',
  });

  // Browsing without a search defaults to alphabetical sorting.
  await expect(sortSelect).toHaveValue('name-asc');

  // Entering a search automatically selects relevance sorting.
  await searchBox.fill('forensics');

  await expect(sortSelect).toHaveValue('relevance');

  // An explicit sorting choice overrides relevance.
  await sortSelect.selectOption('name-desc');

  await expect(sortSelect).toHaveValue('name-desc');
  await expect(page).toHaveURL(/sort=name-desc/);

  // Confirm the search results are in reverse alphabetical order.
  const names = await page
    .locator('.dfir-resource-card')
    .evaluateAll((cards) =>
      cards.map((card) => {
        const link = card.querySelector('a[href*="/resource/"]');
        return link?.textContent?.trim() ?? '';
      })
    );

  expect(names.length).toBeGreaterThan(1);

  expect(names).toEqual(
    [...names].sort((a, b) => b.localeCompare(a))
  );

  // Clearing filters restores the default alphabetical sort.
  await page.getByRole('button', {name: 'Clear Filters'}).click();

  await expect(searchBox).toHaveValue('');
  await expect(sortSelect).toHaveValue('name-asc');
});
test('verification date sorts show the dates in order and match resource details', async ({page}) => {
  await page.goto('resources');

  const cards = page.locator('.dfir-resource-card');
  const labels = cards.getByText('Last verified:', {exact: true});
  const dates = cards.locator('time');
  const sort = page.getByRole('combobox', {name: 'Sort resources by'});
  await expect(labels).toHaveCount(0);

  await sort.selectOption({label: 'Last verified (newest first)'});
  await expect(labels).toHaveCount(resourceData.length);
  const newestFirst = await dates.allTextContents();
  expect(newestFirst.length).toBeGreaterThan(1);
  expect(newestFirst).toEqual([...newestFirst].sort().reverse());

  await sort.selectOption({label: 'Last verified (oldest first)'});
  await expect(page).toHaveURL(/sort=verified-oldest/);
  const oldestFirst = await dates.allTextContents();
  expect(oldestFirst).toEqual([...newestFirst].reverse());

  for (const name of ['Autopsy', 'PECmd']) {
    const link = page.getByRole('link', {name, exact: true});
    const card = cards.filter({has: link});
    const date = card.locator('time');
    await expect(date).toBeVisible();
    const displayedDate = await date.innerText();
    await link.click();
    const verificationRow = page.getByRole('row').filter({
      has: page.getByRole('rowheader', {name: 'Last Verified', exact: true}),
    });
    await expect(verificationRow.getByRole('cell')).toHaveText(displayedDate);
    await page.getByRole('link', {name: /Back to Browse Resources/}).click();
    await expect(sort).toHaveValue('verified-oldest');
  }

  await sort.selectOption('name-asc');
  await expect(labels).toHaveCount(0);
});

test('resource details show access pricing and recorded usage terms near the top', async ({page}) => {
  const heading = page.getByRole('heading', {level: 2}).first();
  const terms = page.getByRole('region', {name: 'Pricing and usage terms'});

  for (const {id, licence, commercialUse} of [
    {id: 'autopsy', licence: 'Apache-2.0', commercialUse: 'Yes'},
    {id: 'forensically', licence: 'Not recorded', commercialUse: 'Not recorded'},
    {id: 'm57-patents-scenario', licence: 'Not recorded', commercialUse: 'Not recorded'},
  ]) {
    await page.goto(`resource/${id}`);
    await expect(heading).toHaveText('Pricing and usage terms');
    await expect(terms.getByText('Pricing describes the cost of access.', {exact: false})).toBeVisible();

    for (const [label, value] of [['Pricing', 'Free'], ['Licence', licence], ['Commercial Use', commercialUse]]) {
      const rowHeader = page.getByRole('rowheader', {name: label, exact: true});
      await expect(rowHeader).toHaveCount(1);
      await expect(terms.getByRole('row').filter({has: rowHeader}).getByRole('cell')).toHaveText(value);
    }
  }

  await expect(page.getByRole('rowheader', {name: 'Open Source', exact: true})).toHaveCount(0);
});

test('resource details distinguish maintenance status from the directory review date', async ({page}) => {
  for (const [id, status] of [
    ['dftt-images', 'Maintenance Uncertain'],
    ['autopsy', 'Active'],
  ]) {
    await page.goto(`resource/${id}`);
    const details = page.getByRole('main');
    await expect(details.getByText(
      'Maintenance status describes whether the resource is still maintained. Last verified is the date the directory last reviewed this listing.',
      {exact: true},
    )).toBeVisible();

    const maintenance = details.getByRole('row').filter({
      has: page.getByRole('rowheader', {name: 'Maintenance Status', exact: true}),
    });
    const verification = details.getByRole('row').filter({
      has: page.getByRole('rowheader', {name: 'Last Verified', exact: true}),
    });
    await expect(maintenance.getByRole('cell')).toHaveText(status);
    await expect(verification.getByRole('cell')).toHaveText(/^\d{4}-\d{2}-\d{2}$/);
  }
});

test('resource detail pages display valid related resources', async ({page}) => {
  await page.goto('resource/autopsy');

  // Find the Related Resources section.
  const relatedSection = page.getByRole('region', {
    name: 'Related Resources',
  });

  await expect(relatedSection).toBeVisible();

  // Confirm recommendations are displayed.
  const relatedLinks = relatedSection.locator('h3 a');

  const count = await relatedLinks.count();

  expect(count).toBeGreaterThan(0);
  expect(count).toBeLessThanOrEqual(5);

  // The current resource must not recommend itself.
  await expect(
    relatedLinks.filter({hasText: /^Autopsy$/})
  ).toHaveCount(0);

  // Follow a recommendation.
  const firstResourceName = await relatedLinks.first().textContent();

  await relatedLinks.first().click();

  // Confirm the recommended resource page opens.
  await expect(
    page.getByRole('heading', {
      name: firstResourceName?.trim(),
      exact: true,
      level: 1,
    })
  ).toBeVisible();
});
test('related resources name a shared artefact or forensic domain', async ({page}) => {
  const related = page.getByRole('region', {name: 'Related Resources'});

  for (const {id, name, reason} of [
    {id: 'volatility-3', name: 'MemProcFS', reason: 'Shared artefact · Memory Dumps'},
    {
      id: 'volatility-3',
      name: 'Digital Forensics Tool Testing Images (DFTT)',
      reason: 'Shared artefact · Memory Dumps',
    },
    {id: 'dftt-images', name: 'TestDisk', reason: 'Shared artefact · Partition Tables'},
    {id: 'amcacheparser', name: 'JLECmd', reason: 'Shared forensic domain · Windows Forensics'},
  ]) {
    await page.goto(`resource/${id}`);
    const card = related.locator('.card').filter({
      has: page.getByRole('heading', {name, exact: true}),
    });
    await expect(card.getByText(reason, {exact: true})).toBeVisible();
  }
});

test('resources can be selected and compared', async ({page}) => {
  await page.goto('resources');

  await page.getByRole('checkbox', {name: 'Compare Autopsy', exact: true}).press('Space');
  await page.getByRole('checkbox', {name: 'Compare Volatility 3', exact: true}).press('Space');

  await page.getByRole('link', {
    name: 'Compare Selected Resources',
  }).press('Enter');

  await expect(page).toHaveURL(/compare\?ids=/);

  await expect(
    page.getByRole('heading', {
      name: 'Compare Resources',
      level: 1,
    })
  ).toBeVisible();

  await expect(
    page.getByRole('columnheader', {name: 'Autopsy', exact: true})
  ).toBeVisible();

  await expect(
    page.getByRole('columnheader', {name: 'Volatility 3', exact: true})
  ).toBeVisible();

  await page.reload();

  await expect(
    page.getByRole('columnheader', {name: 'Autopsy', exact: true})
  ).toBeVisible();

  await expect(
    page.getByRole('columnheader', {name: 'Volatility 3', exact: true})
  ).toBeVisible();
});
test('keyboard users can scroll a three-resource comparison at 337 pixels', async ({page}) => {
  await page.setViewportSize({width: 337, height: 800});
  await page.goto('compare?ids=db-browser-for-sqlite,fqlite,aleapp');

  const scrollArea = page.getByRole('region', {name: 'Resource comparison table'});
  const hint = page.getByText('Scroll horizontally to see all columns.', {exact: false});
  await expect(hint).toBeVisible();
  await expect(scrollArea).toHaveAccessibleDescription(/Use the Left and Right arrow keys/);

  const table = scrollArea.getByRole('table');
  for (const column of ['Feature', 'DB Browser for SQLite', 'FQLite', 'ALEAPP']) {
    await expect(table.getByRole('columnheader', {name: column, exact: true})).toBeVisible();
  }
  await expect(table.getByRole('rowheader', {name: 'Description', exact: true})).toBeVisible();

  const backLink = page.getByRole('link', {name: /Back to Browse Resources/});
  await backLink.focus();
  await page.keyboard.press('Tab');
  await expect(scrollArea).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => scrollArea.evaluate((area) => area.scrollLeft)).toBeGreaterThan(0);
  await page.keyboard.press('ArrowLeft');
  await expect.poll(() => scrollArea.evaluate((area) => area.scrollLeft)).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(337);

  await page.keyboard.press('Shift+Tab');
  await expect(backLink).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(scrollArea).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(table.getByRole('link', {name: 'DB Browser for SQLite', exact: true})).toBeFocused();

  await page.setViewportSize({width: 1440, height: 900});
  await expect(hint).toHaveCount(0);
  await expect(scrollArea).not.toHaveAttribute('tabindex', '0');
});

test('returning from resource details restores the catalogue query, filters and sort', async ({page, context}) => {
  await page.goto('resources?q=Autopsy&domain=Disk+Forensics&runsOn=Windows&sort=name-desc');
  const catalogueUrl = page.url();

  const autopsyCard = page.locator('.dfir-resource-card').filter({
    has: page.getByRole('link', {name: 'Autopsy', exact: true}),
  });
  await autopsyCard.getByRole('link', {name: 'View Details', exact: true}).click();
  await expect(page).toHaveURL(/resource\/autopsy\/?$/);
  const detailUrl = page.url();

  await page.reload();
  await page.getByRole('link', {name: 'Back to Browse Resources'}).click();
  await expect(page).toHaveURL(catalogueUrl);
  await expect(page.getByRole('searchbox', {name: 'Search resources'})).toHaveValue('Autopsy');
  await expect(page.getByRole('combobox', {name: 'Forensic Domain'})).toHaveValue('Disk Forensics');
  await expect(page.getByRole('combobox', {name: 'Sort resources by'})).toHaveValue('name-desc');

  const directPage = await context.newPage();
  await directPage.goto(detailUrl);
  await directPage.getByRole('link', {name: 'Back to Browse Resources'}).click();
  await expect(directPage).toHaveURL(/\/resources\/?$/);
  await expect(directPage.getByRole('searchbox', {name: 'Search resources'})).toHaveValue('');
});

for (const names of [
  ['DB Browser for SQLite', 'FQLite'],
  ['DB Browser for SQLite', 'FQLite', 'ALEAPP'],
]) {
  test(`returning from comparison restores the catalogue with ${names.length} selected resources`, async ({page, context}) => {
    await page.goto('resources?q=sqlite&artefact=SQLite+Databases&type=Tool&sort=name-desc');
    const catalogueUrl = page.url();

    for (const name of names) {
      await page.getByRole('checkbox', {name: `Compare ${name}`, exact: true}).press('Space');
    }

    await page.getByRole('link', {name: 'Compare Selected Resources'}).press('Enter');
    await expect(page).toHaveURL(/\/compare\?ids=[^&]+$/);
    const comparisonUrl = page.url();

    await page.reload();
    await page.getByRole('link', {name: 'Back to Browse Resources'}).click();
    await expect(page).toHaveURL(catalogueUrl);
    await expect(page.getByRole('searchbox', {name: 'Search resources'})).toHaveValue('sqlite');
    await expect(page.getByRole('combobox', {name: 'Artefact', exact: true})).toHaveValue('SQLite Databases');
    await expect(page.getByRole('combobox', {name: 'Resource Type'})).toHaveValue('Tool');
    await expect(page.getByRole('combobox', {name: 'Sort resources by'})).toHaveValue('name-desc');
    for (const name of names) {
      await expect(page.getByRole('checkbox', {name: `Compare ${name}`, exact: true})).toBeChecked();
    }

    const directPage = await context.newPage();
    await directPage.goto(comparisonUrl);
    await directPage.getByRole('link', {name: 'Back to Browse Resources'}).click();
    await expect(directPage).toHaveURL(/\/resources\/?$/);
    await expect(directPage.getByRole('checkbox', {checked: true})).toHaveCount(0);
  });
}

test('browser Back restores the artefact search and its results', async ({page}) => {
  await page.goto('artefacts');

  const search = page.getByRole('searchbox', {name: 'Search artefacts'});
  const artefactHeadings = page.getByRole('main').getByRole('heading', {level: 3});
  await search.fill('sqlite');
  await expect(page).toHaveURL(/\/artefacts\?q=sqlite$/);

  const databases = page.getByRole('link', {name: /^SQLite Databases/});
  await expect(databases).toBeVisible();
  const matchingArtefacts = await artefactHeadings.allTextContents();

  await databases.click();
  await expect(page).toHaveURL(/\/resources\?artefact=SQLite(?:%20|\+)Databases/);
  await expect(page.getByRole('combobox', {name: 'Artefact', exact: true})).toHaveValue('SQLite Databases');
  await expect(page.locator('.dfir-resource-card').first()).toBeVisible();

  await page.goBack();
  await expect(search).toHaveValue('sqlite');
  await expect(artefactHeadings).toHaveText(matchingArtefacts);
  expect(matchingArtefacts).toEqual(expect.arrayContaining([
    'SQLite Databases',
    'SQLite Rollback Journals',
    'SQLite Write-Ahead Logs (WAL)',
  ]));

  await search.fill('');
  await expect(page).toHaveURL(/\/artefacts$/);
  await expect(page.getByRole('heading', {name: 'Prefetch', exact: true})).toBeVisible();
});

test('saved searches persist and restore filters', async ({page}) => {
  await page.goto('resources');

  const domainFilter = page.getByRole('combobox', {
    name: 'Forensic Domain',
  });

  const typeFilter = page.getByRole('combobox', {
    name: 'Resource Type',
  });

  await domainFilter.selectOption('Memory Forensics');
  await typeFilter.selectOption('Tool');

  await page.getByRole('textbox', {
    name: 'Saved search name',
  }).fill('Memory Analysis Tools');

  await page.getByRole('button', {
    name: 'Save Search',
    exact: true,
  }).click();

  const savedSearch = page.getByRole('button', {
    name: 'Memory Analysis Tools',
    exact: true,
  });

  await expect(savedSearch).toBeVisible();

  await page.reload();

  await expect(savedSearch).toBeVisible();

  await page.getByRole('button', {
    name: 'Clear Filters',
  }).click();

  await expect(domainFilter).toHaveValue('');
  await expect(typeFilter).toHaveValue('');

  await savedSearch.click();

  await expect(domainFilter).toHaveValue('Memory Forensics');
  await expect(typeFilter).toHaveValue('Tool');

  await page.getByRole('button', {
    name: 'Delete saved search Memory Analysis Tools',
  }).click();

  await expect(savedSearch).toHaveCount(0);

  await page.reload();

  await expect(savedSearch).toHaveCount(0);
});
test('equivalent saved searches are rejected and an existing search can be renamed', async ({page}) => {
  await page.goto('resources?q=memory+forensics&domain=Memory+Forensics&type=Tool');

  const saved = page.getByRole('region', {name: 'Saved searches'});
  const nameField = saved.getByRole('textbox', {name: 'Saved search name'});
  const save = saved.getByRole('button', {name: 'Save Search', exact: true});

  await expect(saved.getByText(
    'Named searches are saved in this browser. Use Copy Filter Link to share the current criteria.'
  )).toBeVisible();
  await nameField.fill('Memory tools');
  await save.click();
  await expect(saved.getByRole('button', {name: 'Memory tools', exact: true})).toBeVisible();

  await page.goto('resources?sort=relevance&type=Tool&q=FORENSICS%20%20memory&domain=Memory%20Forensics');
  await expect(saved.getByRole('button', {name: 'Memory tools', exact: true})).toBeVisible();
  await nameField.fill('Duplicate');
  await save.click();
  await expect(saved.getByRole('status')).toHaveText('These criteria are already saved as “Memory tools”.');
  await expect(saved.getByRole('button', {name: 'Duplicate', exact: true})).toHaveCount(0);

  await page.getByRole('combobox', {name: 'Sort resources by'}).selectOption('name-desc');
  await nameField.fill('Memory tools by name');
  await save.click();
  await expect(saved.getByRole('button', {name: 'Memory tools by name', exact: true})).toBeVisible();

  await page.getByRole('button', {name: 'Clear Filters'}).click();
  await saved.getByRole('button', {name: 'Rename saved search Memory tools', exact: true}).click();
  const rename = saved.getByRole('textbox', {name: 'New saved search name'});
  await expect(rename).toHaveValue('Memory tools');
  await rename.fill('Memory examination');
  await rename.press('Enter');

  await expect(saved.getByRole('status')).toHaveText('Saved search renamed to “Memory examination”.');
  await page.reload();
  await expect(saved.getByRole('button', {name: 'Memory tools', exact: true})).toHaveCount(0);
  await saved.getByRole('button', {name: 'Memory examination', exact: true}).click();
  await expect(page).toHaveURL(/q=memory\+forensics/);
  expect(Object.fromEntries(new URL(page.url()).searchParams)).toEqual({
    q: 'memory forensics',
    domain: 'Memory Forensics',
    type: 'Tool',
  });
  await expect(page.getByRole('combobox', {name: 'Sort resources by'})).toHaveValue('relevance');
});

test('a card domain link changes only the domain filter', async ({page}) => {
  await page.goto('resources?q=Prefetch&domain=Application+Forensics&runsOn=Windows&artefact=Prefetch');
  const sort = page.getByRole('combobox', {name: 'Sort resources by'});
  await sort.selectOption('name-asc');
  await expect(sort).toHaveValue('name-asc');

  await page.getByRole('link', {name: 'Windows Forensics', exact: true}).click();

  await expect(page).toHaveURL(/domain=Windows\+Forensics/);
  const params = new URL(page.url()).searchParams;
  expect(Object.fromEntries(params)).toEqual({
    q: 'Prefetch',
    domain: 'Windows Forensics',
    runsOn: 'Windows',
    artefact: 'Prefetch',
    sort: 'name-asc',
  });
  await expect(page.getByRole('button', {name: 'Remove Domain: Windows Forensics'})).toBeVisible();
  await expect(page.getByRole('button', {name: 'Remove Search: Prefetch'})).toBeVisible();
  await expect(page.getByRole('button', {name: 'Remove Runs On: Windows'})).toBeVisible();
  await expect(page.getByRole('link', {name: 'PECmd', exact: true})).toBeVisible();
  await expect(page.locator('.dfir-resource-card')).toHaveCount(1);
});

test('removing a filter by keyboard restores focus and exposes the result count', async ({page}) => {
  await page.goto('resources?artefact=Prefetch&runsOn=Windows');

  const count = page.getByText(`Showing 1 of ${resourceData.length} resources`, {exact: true}).first();
  const savedSearches = page.getByRole('region', {name: 'Saved searches'});
  const platformChip = page.getByRole('button', {name: 'Remove Runs On: Windows'});
  await expect(count).toBeVisible();
  await expect(platformChip).toBeVisible();
  await expect(savedSearches).toBeVisible();
  expect((await count.boundingBox())!.y).toBeLessThan((await savedSearches.boundingBox())!.y);
  expect((await platformChip.boundingBox())!.y).toBeLessThan((await savedSearches.boundingBox())!.y);

  const results = page.getByRole('status').filter({hasText: 'Showing'});
  await expect(results).toHaveText(`Showing 1 of ${resourceData.length} resources`);

  const search = page.getByRole('searchbox', {name: 'Search resources'});
  await search.fill('no-match-audit-query');
  await expect(results).toHaveText(`Showing 0 of ${resourceData.length} resources`);
  await expect(search).toBeFocused();

  const chip = page.getByRole('button', {name: 'Remove Artefact: Prefetch'});
  await chip.press('Enter');
  await expect(chip).toHaveCount(0);
  await expect(page.getByRole('combobox', {name: 'Artefact', exact: true})).toBeFocused();
  await expect(search).toHaveValue('no-match-audit-query');
  await expect(platformChip).toBeVisible();
  await expect(page.getByRole('combobox', {name: 'Runs On'})).toHaveValue('Windows');
});
