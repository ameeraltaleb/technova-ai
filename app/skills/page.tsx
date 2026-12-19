import type { Metadata } from 'next';
import Link from 'next/link';
import { getPublishedSkills } from '@/lib/skills-service';
import { SKILL_CATEGORIES } from '@/lib/skills-data';
import { buildAlternates, SITE_URL } from '@/lib/utils';
import SkillsCatalogClient from '@/components/skills/SkillsCatalogClient';

export const revalidate = 3600; // ISR: protect Firebase Spark free tier (revalidate hourly)

const COVER_IMAGE_PATH = '/images/ai-skill-cover.jpg';
const COVER_IMAGE_URL = `${SITE_URL}${COVER_IMAGE_PATH}`;

export const metadata: Metadata = {
  title: 'Free AI Skills Library — Copy & Paste Ready Prompts',
  description:
    'Discover free, copy-paste AI Skills with customizable placeholders for Gemini, Claude, ChatGPT, and Antigravity. Zero downloads required.',
  keywords: [
    'free AI skills',
    'copy paste AI prompts',
    'Gemini system prompts',
    'Claude skills library',
    'Antigravity AI skills',
    'ChatGPT prompt templates',
    'coding AI prompts',
    'SEO AI prompts',
  ],
  alternates: buildAlternates('/skills'),
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/skills`,
    siteName: 'TechNova AI',
    title: 'Free AI Skills Library — Copy & Paste Ready Prompts | TechNova AI',
    description:
      'Browse structured, ready-to-paste AI Skills with customizable placeholders for Gemini, Claude, ChatGPT, and Antigravity.',
    images: [
      {
        url: COVER_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: 'TechNova AI Skills Library Cover',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free AI Skills Library — Copy & Paste Ready Prompts | TechNova AI',
    description:
      'Copy structured AI Skills with customizable placeholders for Gemini, Claude, ChatGPT, and Antigravity—free with zero downloads.',
    images: [COVER_IMAGE_URL],
  },
};

export default async function SkillsCatalogPage() {
  const skills = await getPublishedSkills();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${SITE_URL}/skills#collection`,
        url: `${SITE_URL}/skills`,
        name: 'TechNova AI Skills Library',
        description:
          'A curated library of free, structured, copy-and-paste AI Skills with customizable placeholders for Gemini, Claude, ChatGPT, and Antigravity.',
        isPartOf: {
          '@type': 'WebSite',
          '@id': `${SITE_URL}/#website`,
          name: 'TechNova AI',
          url: SITE_URL,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: SITE_URL,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'AI Skills',
            item: `${SITE_URL}/skills`,
          },
        ],
      },
      {
        '@type': 'ItemList',
        name: 'Published AI Skills',
        numberOfItems: skills.length,
        itemListElement: skills.map((skill, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: skill.title,
          url: `${SITE_URL}/skills/${skill.slug}`,
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="skills-hero">
        <div className="container">
          <nav className="skills-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">AI Skills</span>
          </nav>

          <div className="skills-hero__content">
            <h1 className="skills-hero__title">AI Skills Library</h1>
            <p className="skills-hero__desc">
              Structured, ready-to-use AI instruction templates you can customize inline and copy in one click. Paste directly into Gemini, Claude, ChatGPT, or Antigravity—zero file downloads required.
            </p>
            <div className="skills-hero__meta">
              <span>
                <strong className="skills-tabular">{skills.length}</strong> Published Skills
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong className="skills-tabular">{SKILL_CATEGORIES.length}</strong> Categories
              </span>
              <span aria-hidden="true">·</span>
              <span>100% Free &amp; Copy-Paste Ready</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section skills-main-section">
        <div className="container">
          <SkillsCatalogClient initialSkills={skills} />
        </div>
      </section>
    </>
  );
}
