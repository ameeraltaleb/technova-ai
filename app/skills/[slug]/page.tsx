import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  getPublishedSkillBySlug,
  getPublishedSkills,
  getRelatedSkills,
} from '@/lib/skills-service';
import { getLiveArticles, isIndexableArticle, PRIMARY_EDITOR } from '@/lib/public-data';
import {
  buildAlternates,
  formatMetaDescription,
  getArticleImage,
  getOptimizedImageUrl,
  SITE_URL,
  toIsoDate,
} from '@/lib/utils';
import { SkillCategory } from '@/lib/skills-data';
import SkillWorkspaceClient from '@/components/skills/SkillWorkspaceClient';
import SkillFaqAccordion from '@/components/skills/SkillFaqAccordion';

export const revalidate = 3600; // ISR: 1-hour cache to protect Firebase Spark free tier
export const dynamicParams = true;

const COVER_IMAGE_PATH = '/images/ai-skill-cover.jpg';
const COVER_IMAGE_URL = `${SITE_URL}${COVER_IMAGE_PATH}`;

const CATEGORY_TO_ARTICLE_CATS: Record<SkillCategory, string[]> = {
  'Coding & DevOps': ['programming', 'dev-tools', 'ai-tools'],
  'SEO & Marketing': ['ai-tools', 'productivity', 'industry'],
  'HR & Business': ['productivity', 'industry', 'ai-tools'],
  'Writing & Editorial': ['ai-tools', 'productivity', 'tutorials'],
  'Data Analysis & Spreadsheets': ['machine-learning', 'ai-tools', 'programming'],
  'AI Agents & Automation': ['ai-tools', 'machine-learning', 'programming'],
  'Meetings & Productivity': ['productivity', 'ai-tools', 'tutorials'],
  'E-Commerce & Sales': ['productivity', 'industry', 'ai-tools'],
  'Research & Fact-Checking': ['machine-learning', 'industry', 'ai-tools'],
  'Design, UX & Creative': ['ai-tools', 'dev-tools', 'tutorials'],
};

export async function generateStaticParams() {
  const skills = await getPublishedSkills();
  return skills.map((skill) => ({ slug: skill.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const skill = await getPublishedSkillBySlug(slug);

  if (!skill) {
    notFound();
  }

  const pageTitle = `Free AI Skill: ${skill.title} (Copy & Paste Prompt) | TechNova AI`;
  const toolsText = skill.target_tools.slice(0, 3).join(', ');
  const rawDescription = `Free, copy-paste ready ${skill.title} with ${skill.placeholders.length} customizable placeholders. Works with ${toolsText}. ${skill.short_description}`;
  const metaDescription = formatMetaDescription(rawDescription);
  const canonicalUrl = `${SITE_URL}/skills/${skill.slug}`;
  const publishedIso = toIsoDate(skill.created_at);

  return {
    title: {
      absolute: pageTitle,
    },
    description: metaDescription,
    keywords: [
      skill.title,
      skill.slug.replace(/-/g, ' '),
      `${skill.title} SKILL.md`,
      'SKILL.md template',
      'AI agent skill',
      `free ${skill.category.toLowerCase()} AI prompt`,
      'copy paste AI skill',
      ...skill.target_tools.map((t) => `${t} skill prompt`),
    ],
    alternates: buildAlternates(`/skills/${skill.slug}`),
    // Temporarily excluded from search index during Google AdSense review to keep indexed ratio focused on deep editorial content
    robots: {
      index: false,
      follow: true,
      googleBot: {
        index: false,
        follow: true,
      },
    },
    openGraph: {
      type: 'article',
      url: canonicalUrl,
      siteName: 'TechNova AI',
      title: pageTitle,
      description: metaDescription,
      publishedTime: publishedIso,
      section: skill.category,
      images: [
        {
          url: COVER_IMAGE_URL,
          width: 1200,
          height: 630,
          alt: `${skill.title} — TechNova AI Skill`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: pageTitle,
      description: metaDescription,
      images: [COVER_IMAGE_URL],
    },
  };
}

export default async function SkillDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const skill = await getPublishedSkillBySlug(slug);

  if (!skill) {
    notFound();
  }

  // Reuses warm 5-minute in-memory caches—no redundant Firestore queries
  const [allSkills, allArticles] = await Promise.all([
    getPublishedSkills(),
    getLiveArticles(),
  ]);

  const relatedSkills = getRelatedSkills(skill, allSkills, 3);

  const preferredArticleCats = CATEGORY_TO_ARTICLE_CATS[skill.category] || ['ai-tools'];
  const indexableArticles = allArticles.filter(isIndexableArticle);
  const relatedArticles = indexableArticles
    .filter((a) => preferredArticleCats.includes(a.category))
    .slice(0, 3);
  const displayArticles =
    relatedArticles.length >= 3 ? relatedArticles : indexableArticles.slice(0, 3);

  const canonicalUrl = `${SITE_URL}/skills/${skill.slug}`;
  const publishedIso = toIsoDate(skill.created_at) || '2026-11-01T00:00:00.000Z';

  // Structured Data (JSON-LD): BreadcrumbList + FAQPage + TechArticle + SoftwareSourceCode
  const jsonLdGraph: Record<string, unknown>[] = [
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
          name: 'Skills',
          item: `${SITE_URL}/skills`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: skill.category,
          item: `${SITE_URL}/skills`,
        },
        {
          '@type': 'ListItem',
          position: 4,
          name: skill.title,
          item: canonicalUrl,
        },
      ],
    },
    {
      '@type': 'TechArticle',
      headline: `Free AI Skill: ${skill.title}`,
      description: skill.short_description,
      image: {
        '@type': 'ImageObject',
        url: COVER_IMAGE_URL,
        width: 1200,
        height: 630,
      },
      datePublished: publishedIso,
      dateModified: publishedIso,
      articleSection: skill.category,
      isAccessibleForFree: true,
      author: {
        '@type': 'Person',
        name: PRIMARY_EDITOR.name,
        jobTitle: PRIMARY_EDITOR.role,
        url: PRIMARY_EDITOR.url,
      },
      publisher: {
        '@type': 'Organization',
        name: 'TechNova AI',
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_URL}/og-image.png`,
        },
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': canonicalUrl,
      },
    },
    {
      '@type': 'SoftwareSourceCode',
      name: skill.title,
      description: skill.short_description,
      programmingLanguage: 'Markdown',
      runtimePlatform: skill.target_tools.join(', '),
      codeSampleType: 'full (compile ready) solution',
      isAccessibleForFree: true,
      url: canonicalUrl,
      dateCreated: publishedIso,
      author: {
        '@type': 'Person',
        name: PRIMARY_EDITOR.name,
        url: PRIMARY_EDITOR.url,
      },
    },
  ];

  if (skill.faqs.length > 0) {
    jsonLdGraph.push({
      '@type': 'FAQPage',
      mainEntity: skill.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': jsonLdGraph,
  };

  return (
    <>
      {/* Strictly serialized Schema.org JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article className="skill-detail-page">
        <div className="container skill-detail-container">
          {/* Breadcrumbs: Home > Skills > Category > Skill Title */}
          <nav className="skills-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/skills">Skills</Link>
            <span aria-hidden="true">/</span>
            <span>{skill.category}</span>
            <span aria-hidden="true">/</span>
            <span aria-current="page" className="skills-breadcrumb__current">
              {skill.title}
            </span>
          </nav>

          {/* Shared Static Cover Banner (Zero dynamic image generation) */}
          <div className="skill-cover-wrap">
            <img
              src={COVER_IMAGE_PATH}
              alt={`${skill.title} — TechNova AI Skills Library`}
              width={1200}
              height={630}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              className="skill-cover-img"
            />
            <div className="skill-cover-scrim" aria-hidden="true" />
            <div className="skill-cover-caption">
              <span className="skill-cover-caption__cat">{skill.category}</span>
              <span className="skill-cover-caption__sep" aria-hidden="true">·</span>
              <span>Copy &amp; Paste AI Skill</span>
            </div>
          </div>

          {/* Primary Heading & Short Description */}
          <header className="skill-detail-header">
            <h1 className="skill-detail-title">{skill.title}</h1>
            <p className="skill-detail-desc">{skill.short_description}</p>
          </header>

          {/* Interactive Workspace: Metadata, Copy Button, Inline Placeholders, 3 Steps, Safe Code Preview */}
          <SkillWorkspaceClient skill={skill} />

          {/* Practical Example: Input -> Output (XSS-Safe Plain Text Rendering) */}
          {(skill.example_input || skill.example_output) && (
            <section className="skill-example-section" aria-labelledby="practical-example-heading">
              <h2 id="practical-example-heading" className="skill-section-heading">
                Practical Example: Input to Output
              </h2>
              <p className="skill-example-lead">
                See how replacing the placeholders produces structured, repeatable output in a single turn.
              </p>

              <div className="skill-example-grid">
                <div className="skill-example-panel">
                  <div className="skill-example-panel__header">
                    <span className="skill-example-panel__label">Sample Input</span>
                  </div>
                  <pre className="skill-example-pre">
                    <code>{skill.example_input}</code>
                  </pre>
                </div>

                <div className="skill-example-panel">
                  <div className="skill-example-panel__header">
                    <span className="skill-example-panel__label skill-example-panel__label--out">
                      Expected AI Output
                    </span>
                  </div>
                  <pre className="skill-example-pre">
                    <code>{skill.example_output}</code>
                  </pre>
                </div>
              </div>
            </section>
          )}

          {/* FAQ Accordion (Full SSR DOM for crawlability) */}
          <SkillFaqAccordion faqs={skill.faqs} skillTitle={skill.title} />

          {/* Internal Linking: 3 Related Skills from the Same Category */}
          {relatedSkills.length > 0 && (
            <section className="skill-related-section" aria-labelledby="related-skills-heading">
              <div className="skill-related-header">
                <h2 id="related-skills-heading" className="skill-section-heading" style={{ marginBottom: 0 }}>
                  Related AI Skills
                </h2>
                <Link href="/skills" className="skill-related-all-link">
                  Browse all skills →
                </Link>
              </div>

              <div className="skills-grid skills-grid--three">
                {relatedSkills.map((rel) => (
                  <Link key={rel.slug} href={`/skills/${rel.slug}`} className="skill-card">
                    <div className="skill-card__top">
                      <span className="skill-card__category">{rel.category}</span>
                      {rel.copies_count > 0 ? (
                        <span className="skill-card__copies skills-tabular">
                          {rel.copies_count.toLocaleString()} {rel.copies_count === 1 ? 'copy' : 'copies'}
                        </span>
                      ) : (
                        <span className="skill-ready-badge">
                          <span className="skill-ready-badge__dot" aria-hidden="true" />
                          Ready to copy
                        </span>
                      )}
                    </div>
                    <h3 className="skill-card__title">{rel.title}</h3>
                    <p className="skill-card__desc">{rel.short_description}</p>
                    <div className="skill-card__footer">
                      <span className="skill-card__meta">{rel.target_tools.join(' · ')}</span>
                      <span className="skill-card__cta">Open →</span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Internal Linking: Related TechNova AI Editorial Articles */}
          {displayArticles.length > 0 && (
            <section className="skill-related-section" aria-labelledby="related-articles-heading">
              <div className="skill-related-header">
                <h2 id="related-articles-heading" className="skill-section-heading" style={{ marginBottom: 0 }}>
                  Related TechNova AI Guides
                </h2>
                <Link href="/category" className="skill-related-all-link">
                  All articles →
                </Link>
              </div>

              <div className="skill-articles-grid">
                {displayArticles.map((article) => (
                  <Link
                    key={article.id}
                    href={`/article/${article.id}`}
                    className="skill-article-card"
                  >
                    <div className="skill-article-card__img-wrap">
                      <img
                        src={getOptimizedImageUrl(getArticleImage(article), 480, 270)}
                        alt={article.title}
                        width={480}
                        height={270}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="skill-article-card__img"
                      />
                    </div>
                    <div className="skill-article-card__body">
                      <div className="skill-article-card__meta">
                        <span>{article.date}</span>
                        <span aria-hidden="true">·</span>
                        <span>{article.readTime}</span>
                      </div>
                      <h3 className="skill-article-card__title">{article.title}</h3>
                      <p className="skill-article-card__excerpt">{article.excerpt}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    </>
  );
}
