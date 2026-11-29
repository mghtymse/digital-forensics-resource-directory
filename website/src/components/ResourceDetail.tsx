
import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import {BackToCatalogueLink} from './CatalogueLink';
import resources from '../data/resources.json';

type Resource = {
  id: string;
  name: string;
  description: string;
  website: string;
  repository?: string;
  author?: string;
  type?: string[];
  domains?: string[];
  runs_on?: string[];
  analyses?: string[];
  artefacts?: string[];
  keywords?: string[];
  pricing?: {
    model?: string;
    commercial_use?: boolean | null;
  };
  open_source?: boolean | null;
  licence?: string;
  status?: string;
  last_verified?: string;
};


function InformationSection({
  title,
  items,
  filterParam,
}: {
  title: string;
  items?: string[];
  filterParam?: string;
}) {
  if (!items?.length) return null;

  return (
    <section className="margin-bottom--lg">
      <h2>{title}</h2>

      <div className="dfir-detail-tags">
        {items.map((item) =>
          filterParam ? (
            <Link
              key={item}
              to={`/resources?${filterParam}=${encodeURIComponent(item)}`}
              className="dfir-resource-chip dfir-resource-chip--link"
              title={`Find resources matching ${item}`}
            >
              {item} ↗
            </Link>
          ) : (
            <span
              key={item}
              className="dfir-resource-chip"
            >
              {item}
            </span>
          )
        )}
      </div>
    </section>
  );
}

function yesNoUnknown(value?: boolean | null) {
  if (value === true) return 'Yes';
  if (value === false) return 'No';
  return 'Unknown';
}
// Use the same shared metadata for ranking and for the explanation.
function relatedResourceMatch(current: Resource, candidate: Resource) {
  const fields: {
    key: 'artefacts' | 'domains' | 'keywords' |
         'analyses' | 'runs_on' | 'type';
    weight: number;
    label: string;
  }[] = [
    {key: 'artefacts', weight: 5, label: 'Shared artefact'},
    {key: 'domains', weight: 4, label: 'Shared forensic domain'},
    {key: 'keywords', weight: 3, label: 'Shared keyword'},
    {key: 'analyses', weight: 2, label: 'Shared analysis platform'},
    {key: 'runs_on', weight: 1, label: 'Shared host platform'},
    {key: 'type', weight: 1, label: 'Shared resource type'},
  ];

  let score = 0;
  let reason = '';

  for (const {key, weight, label} of fields) {
    const currentValues = new Set(
      (current[key] ?? []).map((value) => value.toLowerCase())
    );

    const matches = (candidate[key] ?? []).filter(
      (value) => currentValues.has(value.toLowerCase())
    );

    score += matches.length * weight;
    if (!reason && matches.length > 0) {
      reason = `${label} · ${matches[0]}`;
    }
  }

  return {score, reason};
}

export default function ResourceDetail({
  resource,
}: {
  resource: Resource;
}) {
    // Find the five highest-scoring related resources.
  const relatedResources = resources
    .filter((candidate) => candidate.id !== resource.id)
    .map((candidate) => ({
      resource: candidate,
      ...relatedResourceMatch(resource, candidate),
    }))
    .filter(({score}) => score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.resource.name.localeCompare(b.resource.name)
    )
    .slice(0, 5);
  const softwareTypes = new Set([
    'Tool',
    'Tool Suite',
    'Forensic Suite',
    'Script',
    'Library / Framework',
    'Plugin / Extension',
  ]);

  const isSoftware = (resource.type ?? []).some(
    (type) => softwareTypes.has(type)
  );

  const showOpenSource =
    isSoftware || resource.open_source != null;

  const licence = resource.licence?.trim();
  const commercialUse = resource.pricing?.commercial_use;

  return (

    <Layout title={resource.name} description={resource.description}>
      <main className="container margin-vert--lg">
        <BackToCatalogueLink />

        <header className="margin-vert--lg">
          <h1>{resource.name}</h1>
          <p style={{fontSize: '1.2rem'}}>
            {resource.description}
          </p>
        </header>

        <div className="margin-bottom--lg">
          <a
            className="button button--primary margin-right--sm"
            href={resource.website}
            target="_blank"
            rel="noopener noreferrer"
          >
            Visit Website
          </a>

          {resource.repository && (
            <a
              className="button button--secondary"
              href={resource.repository}
              target="_blank"
              rel="noopener noreferrer"
            >
              View Repository
            </a>
          )}
        </div>

        <section className="margin-bottom--lg" aria-labelledby="pricing-usage-heading">
          <h2 id="pricing-usage-heading">Pricing and usage terms</h2>
          <p>Pricing describes the cost of access. Check the licence and commercial-use terms for permissions.</p>
          <table>
            <tbody>
              <tr>
                <th scope="row">Pricing</th>
                <td>{resource.pricing?.model || 'Unknown'}</td>
              </tr>
              <tr>
                <th scope="row">Licence</th>
                <td>{!licence || licence === 'Not specified' ? 'Not recorded' : licence}</td>
              </tr>
              <tr>
                <th scope="row">Commercial Use</th>
                <td>{commercialUse == null ? 'Not recorded' : yesNoUnknown(commercialUse)}</td>
              </tr>
            </tbody>
          </table>
        </section>

<InformationSection
  title="Resource Type"
  items={resource.type}
  filterParam="type"
/>

<InformationSection
  title="Forensic Domains"
  items={resource.domains}
  filterParam="domain"
/>

<InformationSection
  title="Runs On"
  items={resource.runs_on}
  filterParam="runsOn"
/>

<InformationSection
  title="Analyses"
  items={resource.analyses}
  filterParam="analyses"
/>

<InformationSection
  title="Artefacts"
  items={resource.artefacts}
  filterParam="artefact"
/>

<InformationSection
  title="Keywords"
  items={resource.keywords}
  filterParam="keyword"
/>

        <h2>Additional Information</h2>
        <p>
          Maintenance status describes whether the resource is still maintained.
          Last verified is the date the directory last reviewed this listing.
        </p>
      
<table>
  <tbody>
    <tr>
      <th scope="row">Author / Creator</th>
      <td>{resource.author || 'Unknown'}</td>
    </tr>

    {showOpenSource && (
      <tr>
        <th scope="row">Open Source</th>
        <td>{yesNoUnknown(resource.open_source)}</td>
      </tr>
    )}

    <tr>
      <th scope="row">Maintenance Status</th>
      <td>{resource.status || 'Unknown'}</td>
    </tr>

    <tr>
      <th scope="row">Last Verified</th>
      <td>{resource.last_verified || 'Not verified'}</td>
    </tr>
  </tbody>
</table>
        {relatedResources.length > 0 && (
          <section
            className="margin-top--lg margin-bottom--lg"
            aria-labelledby="related-resources-heading"
          >
            <h2 id="related-resources-heading">
              Related Resources
            </h2>

            <div className="row">
              {relatedResources.map(({resource: related, reason}) => (
                <div
                  key={related.id}
                  className="col col--6 margin-bottom--md"
                >
                  <div className="card">
                    <div className="card__body">
                      <h3>
                        <Link to={`/resource/${related.id}`}>
                          {related.name}
                        </Link>
                      </h3>

                      <p>{reason}</p>
                      <p>{related.description}</p>

                      <Link to={`/resource/${related.id}`}>
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </Layout>
  );
}
