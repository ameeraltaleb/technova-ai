import { getLiveNews } from '@/lib/public-data';
import { buildAlternates } from '@/lib/utils';
import Link from 'next/link';

export const revalidate = 3600;

export const metadata = {
  title: 'Tech News Bites & Daily AI Updates',
  description: 'Quick, bite-sized updates on the latest in tech and AI.',
  alternates: buildAlternates('/news'),
};

export default async function NewsPage() {
  const newsItems = await getLiveNews();
  return (
    <>
      <section className="category-hero">
        <div className="container">
          <div className="article__breadcrumb">
            <Link href="/">Home</Link> <span>/</span>
            <span>Tech News</span>
          </div>
          <div className="category-hero__icon" style={{ background: 'rgba(108, 92, 231, 0.15)', color: 'var(--color-primary-light)' }}>📰</div>
          <h1 className="category-hero__title">Tech News Bites</h1>
          <p className="category-hero__description">Quick, bite-sized updates on the latest in tech and AI.</p>
          <p className="category-hero__count">{newsItems.length} updates</p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 'var(--space-6)' }}>
        <div className="container">
          <div style={{ display: 'grid', gap: 'var(--space-4)', maxWidth: '800px', margin: '0 auto' }}>
            {newsItems.map(news => (
              <article key={news.id} className="news-card" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-card)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-6)', transition: 'transform 0.3s ease' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-2)', fontSize: 'var(--text-sm)', color: 'var(--text-tertiary)' }}>
                  <span style={{ fontWeight: 600, color: 'var(--color-primary-light)' }}>{news.source}</span>
                  <span>{news.date}</span>
                </div>
                <h2 style={{ fontSize: 'var(--text-xl)', marginBottom: 'var(--space-3)', lineHeight: 1.4 }}>{news.headline}</h2>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>{news.content}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
