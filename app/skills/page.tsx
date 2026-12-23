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
  title: '350+ Free AI Skills & SKILL.md Library — Claude Code, Cursor & Gemini',
  description:
    'Browse 350+ free, copy-ready AI Skills & SKILL.md workflows for Claude Code, Cursor, Codex, Gemini, ChatGPT, and Antigravity—zero downloads required.',
  keywords: [
    'free AI skills',
    'SKILL.md library',
    'Claude Code skills',
    'Cursor skills rules',
    'Codex CLI skills',
    'most downloaded AI agent skills',
    'copy paste AI prompts',
    'Gemini system prompts',
    'ChatGPT prompt templates',
    'Antigravity AI skills',
    'coding AI skills',
    'SEO AI skills',
  ],
  alternates: buildAlternates('/skills'),
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/skills`,
    siteName: 'TechNova AI',
    title: '350+ Free AI Skills & SKILL.md Library | TechNova AI',
    description:
      'Copy 350+ vetted AI Skills & SKILL.md templates with customizable placeholders for Claude Code, Cursor, Codex, Gemini, ChatGPT, and Antigravity.',
    images: [
      {
        url: COVER_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: 'TechNova AI 350+ Skills Library Cover',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: '350+ Free AI Skills & SKILL.md Library | TechNova AI',
    description:
      'Copy 350+ structured AI Skills & SKILL.md prompts for Claude Code, Cursor, Codex, Gemini, ChatGPT, and Antigravity—free with zero installs.',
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
        name: 'TechNova AI Skills & SKILL.md Library (350+ Free Workflows)',
        description:
          'A curated library of 350+ free, structured, copy-and-paste AI Skills and SKILL.md workflows with customizable placeholders for Claude Code, Cursor, Codex, Gemini, ChatGPT, and Antigravity.',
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
