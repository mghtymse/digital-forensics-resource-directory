import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

const repositoryUrl = 'https://github.com/mghtymse/digital-forensics-resource-directory';
// GitHub Issues always requires sign-in. Replace null with the verified public\n// URL of the anonymous suggestion form once it has been created and tested.\n// Until then we continue to label the GitHub route honestly.\nconst anonymousSuggestionFormUrl: string | null = null;\nconst githubSuggestionUrl = `${repositoryUrl}/issues/new?template=resource-suggestion.yml`;\nconst suggestResourceUrl = anonymousSuggestionFormUrl ?? githubSuggestionUrl;\nconst suggestResourceLabel = anonymousSuggestionFormUrl\n  ? 'Suggest a Resource (no login)'\n  : 'Suggest a Resource (GitHub login)';

const config: Config = {
  title: 'Digital Forensics Resource Directory',
  tagline: 'Explore the DFIR Universe',
  favicon: 'img/favicon.ico',
  plugins: ['./plugins/resource-pages'],

  // Future flags, see https://docusaurus.io/docs/api/docusaurus-config#future
  future: {
    v4: true, // Improve compatibility with the upcoming Docusaurus v4
  },

  // Set the production url of your site here
  
url: 'https://mghtymse.github.io',
baseUrl: '/digital-forensics-resource-directory/',

organizationName: 'mghtymse',
projectName: 'digital-forensics-resource-directory',

trailingSlash: false,


  onBrokenLinks: 'throw',

  // Even if you don't use internationalization, you can use this field to set
  // useful metadata like html lang. For example, if your site is Chinese, you
  // may want to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          // Please change this to your repo.
          // Remove this to remove the "edit this page" links.
          editUrl:
            'https://github.com/facebook/docusaurus/tree/main/packages/create-docusaurus/templates/shared/',
        },
        blog: {
          showReadingTime: true,
          feedOptions: {
            type: ['rss', 'atom'],
            xslt: true,
          },
          // Please change this to your repo.
          // Remove this to remove the "edit this page" links.
          editUrl:
            'https://github.com/facebook/docusaurus/tree/main/packages/create-docusaurus/templates/shared/',
          // Useful options to enforce blogging best practices
          onInlineTags: 'warn',
          onInlineAuthors: 'warn',
          onUntruncatedBlogPosts: 'warn',
        },
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    // Replace with your project's social card
    image: 'img/docusaurus-social-card.jpg',
    colorMode: {
      respectPrefersColorScheme: true,
    },
    

navbar: {
  title: 'DFIR Directory',
  items: [
    {
      to: '/',
      label: 'Home',
      position: 'left',
    },

{
  label: 'Suggest a Resource',
  href: suggestResourceUrl,
  position: 'right',
  target: '_blank',
  rel: 'noopener noreferrer',
},

    {
      to: '/resources',
      label: 'Browse Resources',
      position: 'left',
    },
    {
  to: '/artefacts',
  label: 'Browse Artefacts',
  position: 'left',
},
  ],
},
    footer: {
      style: 'dark',
      links: [
        {label: 'GitHub Repository', href: repositoryUrl},
        {label: suggestResourceLabel, href: suggestResourceUrl},
      ],
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
