import type { Metadata } from 'next';
import Link from 'next/link';
import { getLiveArticles, isIndexableArticle, PRIMARY_EDITOR } from '@/lib/public-data';
import { getArticleImage, SITE_URL } from '@/lib/utils';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: `${PRIMARY_EDITOR.name} — ${PRIMARY_EDITOR.role}`,
  description: PRIMARY_EDITOR.bio,
  alternates: {
    canonical: PRIMARY_EDITOR.url,
  },
  openGraph: {
    type: 'profile',
    url: PRIMARY_EDITOR.url,
    title: `${PRIMARY_EDITOR.name} — ${PRIMARY_EDITOR.role} | TechNova AI`,
    description: PRIMARY_EDITOR.bio,
    siteName: 'TechNova AI',
    images: [{ url: `${SITE_URL}/og-image.png`, width: 1200, height: 630, alt: PRIMARY_EDITOR.name }],
  },
};

export default async function AuthorPage() {
  const allArticles = await getLiveArticles();
  const publishedArticles = allArticles.filter(isIndexableArticle);
  const recentArticles = publishedArticles.slice(0, 12);

  const profileJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        '@id': `${PRIMARY_EDITOR.url}#profile`,
        url: PRIMARY_EDITOR.url,
        name: `${PRIMARY_EDITOR.name} — ${PRIMARY_EDITOR.role}`,
        dateModified: '2026-12-31',
        mainEntity: {
          '@id': `${PRIMARY_EDITOR.url}#person`,
        },
      },
      {
        '@type': 'Person',
        '@id': `${PRIMARY_EDITOR.url}#person`,
        name: PRIMARY_EDITOR.name,
        jobTitle: PRIMARY_EDITOR.role,
        description: PRIMARY_EDITOR.bio,
        url: PRIMARY_EDITOR.url,
        image: `${SITE_URL}${PRIMARY_EDITOR.avatar}`,
        email: `mailto:${PRIMARY_EDITOR.email}`,
        worksFor: {
          '@type': 'Organization',
          name: 'TechNova AI',
          url: SITE_URL,
        },
        knowsAbout: [
          'Artificial Intelligence',
          'Large Language Models',
          'Developer Tools',
          'Software Architecture',
          'Cybersecurity',
          'Cloud Infrastructure',
        ],
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'About', item: `${SITE_URL}/about` },
          { '@type': 'ListItem', position: 3, name: PRIMARY_EDITOR.name, item: PRIMARY_EDITOR.url },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profileJsonLd) }}
      />

      <section className="category-hero">
        <div className="container">
          <div className="article__breadcrumb">
            <Link href="/">Home</Link> <span>/</span>
            <Link href="/about">About</Link> <span>/</span>
            <span>{PRIMARY_EDITOR.name}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-5)', flexWrap: 'wrap', marginTop: 'var(--space-4)' }}>
            <img
              src={PRIMARY_EDITOR.avatar}
              alt={PRIMARY_EDITOR.name}
              width={72}
              height={72}
              style={{
                width: '72px',
                height: '72px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '2px solid var(--border-card)',
              }}
            />
            <div>
              <div className="section__label" style={{ marginBottom: '4px' }}>{`// ${PRIMARY_EDITOR.role}`}</div>
              <h1 className="category-hero__title" style={{ marginBottom: '6px' }}>{PRIMARY_EDITOR.name}</h1>
              <p className="category-hero__description" style={{ margin: 0, maxWidth: '680px' }}>
                {PRIMARY_EDITOR.bio}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 'var(--space-8)' }}>
        <div className="container container--narrow">
          <div style={{ display: 'grid', gap: 'var(--space-8)' }}>
            <div
              style={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-card)',
                borderRadius: 'var(--radius-xl)',
                padding: 'var(--space-6)',
                display: 'grid',
                gap: 'var(--space-4)',
              }}
            >
              <h2 style={{ fontSize: 'var(--fs-xl)', margin: 0 }}>Editorial Standards &amp; Verification</h2>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75, margin: 0 }}>
                Every report and technical guide published on TechNova AI is edited and verified against primary sources,
                including official vendor documentation, release changelogs, regulatory filings, pricing pages, and
                publicly reproducible benchmarks. When AI tools are used to assist with research organization or drafting,
                all facts, numbers, and recommendations are reviewed and edited by {PRIMARY_EDITOR.name} before publication.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)', alignItems: 'center', fontSize: '0.9rem' }}>
                <span style={{ color: 'var(--text-tertiary)' }}>
                  Published long-form guides: <strong style={{ color: 'var(--text-primary)' }}>{publishedArticles.length}</strong>
                </span>
                <span style={{ color: 'var(--text-tertiary)' }}>•</span>
                <a
                  href={`mailto:${PRIMARY_EDITOR.email}`}
                  style={{ color: 'var(--color-primary-light)', fontWeight: 600, textDecoration: 'underline' }}
                >
                  {PRIMARY_EDITOR.email}
                </a>
                <span style={{ color: 'var(--text-tertiary)' }}>•</span>
                <Link href="/about" style={{ color: 'var(--color-primary-light)', textDecoration: 'underline' }}>
                  Editorial Policy →
                </Link>
              </div>
            </div>

            <div>
              <div className="section__label">{'// Latest Published Guides'}</div>
              <h2 className="section__title" style={{ marginBottom: 'var(--space-6)' }}>
                Recent Articles by {PRIMARY_EDITOR.name}
              </h2>
              <div className="cards-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
                {recentArticles.map((article) => (
                  <Link key={article.id} href={`/article/${article.id}`} className="article-card">
                    <div className="article-card__image-container">
                      <img src={getArticleImage(article)} alt={article.title} className="article-card__image" loading="lazy" />
                      <div className="article-card__category">{article.category}</div>
                    </div>
                    <div className="article-card__content">
                      <div className="article-card__meta">
                        <span>{article.date}</span>
                        <span>{article.readTime}</span>
                      </div>
                      <h3 className="article-card__title">{article.title}</h3>
                      <p className="article-card__excerpt">{article.excerpt}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
