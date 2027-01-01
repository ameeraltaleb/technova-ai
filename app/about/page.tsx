import type { Metadata } from 'next';
import Link from 'next/link';
import { PRIMARY_EDITOR } from '@/lib/public-data';

export const metadata: Metadata = {
  title: 'About Us & Editorial Policy',
  description: 'Learn about TechNova AI, founder Daniel Mercer, our research-driven editorial standards, and how we review AI tools and software.',
  alternates: {
    canonical: 'https://www.technova-ai.online/about',
  },
};

export default function AboutPage() {
  return (
    <>
      <section className="category-hero">
        <div className="container">
          <div className="article__breadcrumb">
            <Link href="/">Home</Link> <span>/</span>
            <span>About</span>
          </div>
          <div className="category-hero__icon" style={{ background: 'rgba(108, 92, 231, 0.15)', color: 'var(--color-primary-light)' }}>🚀</div>
          <h1 className="category-hero__title">About TechNova AI</h1>
          <p className="category-hero__description">Independent technology coverage, structured software analysis, and practical guides for AI tools and engineering workflows.</p>
        </div>
      </section>

      <section className="section">
        <div className="container container--narrow">
          <div style={{ display: 'grid', gap: 'var(--space-12)' }}>

            {/* Mission */}
            <div>
              <div className="section__label">{'// Our Mission'}</div>
              <h2 className="section__title" style={{ marginBottom: 'var(--space-6)' }}>Clarity Over Hype</h2>
              <div style={{ color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: 'var(--fs-md)', display: 'grid', gap: 'var(--space-4)' }}>
                <p>
                  <strong style={{ color: 'var(--text-primary)' }}>TechNova AI</strong> is an independent digital technology publication founded and edited by{' '}
                  <Link href={`/author/${PRIMARY_EDITOR.slug}`} style={{ color: 'var(--color-primary-light)', fontWeight: 600, textDecoration: 'underline' }}>
                    {PRIMARY_EDITOR.name}
                  </Link>
                  . We publish structured guides, release breakdowns, pricing comparisons, and developer tooling analysis to help engineers, founders, and everyday users make grounded software choices.
                </p>
                <p>
                  Every guide we publish synthesizes official vendor documentation, published benchmarks, security advisories, pricing terms, and documented trade-offs. Whenever a paid platform has clear limitations or an open-source alternative fits most workflows better, we state that plainly.
                </p>
                <p>
                  TechNova AI is reader-focused and editorially independent. Sponsored partnerships or affiliate links—when present—are explicitly labeled and never determine our technical conclusions.
                </p>
              </div>
            </div>

            {/* Founder & Editor */}
            <div>
              <div className="section__label">{'// Editorial Leadership'}</div>
              <h2 className="section__title" style={{ marginBottom: 'var(--space-6)' }}>Founder &amp; Editor</h2>
              <div style={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-card)',
                borderRadius: 'var(--radius-xl)',
                padding: 'var(--space-6)',
                display: 'flex',
                gap: 'var(--space-5)',
                alignItems: 'flex-start',
                flexWrap: 'wrap',
              }}>
                <img
                  src={PRIMARY_EDITOR.avatar}
                  alt={PRIMARY_EDITOR.name}
                  width={64}
                  height={64}
                  style={{ width: '64px', height: '64px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border-card)' }}
                />
                <div style={{ flex: 1, minWidth: '240px' }}>
                  <h3 style={{ fontSize: 'var(--fs-lg)', margin: '0 0 4px 0' }}>{PRIMARY_EDITOR.name}</h3>
                  <div style={{ fontSize: '0.85rem', color: 'var(--color-primary-light)', fontWeight: 600, marginBottom: 'var(--space-3)' }}>
                    {PRIMARY_EDITOR.role}
                  </div>
                  <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, margin: '0 0 var(--space-3) 0' }}>
                    {PRIMARY_EDITOR.bio}
                  </p>
                  <Link href={`/author/${PRIMARY_EDITOR.slug}`} style={{ color: 'var(--color-primary-light)', fontWeight: 600, textDecoration: 'underline', fontSize: '0.9rem' }}>
                    Read full editor profile &amp; published articles →
                  </Link>
                </div>
              </div>
            </div>

            {/* What We Cover */}
            <div>
              <div className="section__label">{'// Coverage'}</div>
              <h2 className="section__title" style={{ marginBottom: 'var(--space-6)' }}>What We Cover</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 'var(--space-4)' }}>
                {[
                  { icon: '🤖', title: 'AI Models & Tools', desc: 'Release analysis, API pricing breakdowns, context limits, and practical workflow fit across frontier and open-weight models.' },
                  { icon: '💻', title: 'Dev Tools', desc: 'Code editors, frameworks, CI/CD pipelines, and developer infrastructure.' },
                  { icon: '⚡', title: 'Productivity', desc: 'Project management, note-taking, automation, and collaboration tools.' },
                  { icon: '🎨', title: 'Design & Media', desc: 'UI/UX platforms, image and video generators, prototyping, and creative software.' },
                  { icon: '🛡️', title: 'Security & Privacy', desc: 'VPNs, security advisories, enterprise SOC tooling, and privacy compliance.' },
                  { icon: '☁️', title: 'Cloud & SaaS', desc: 'Cloud platforms, hosting, serverless architectures, and business SaaS tools.' },
                ].map((item) => (
                  <div key={item.title} style={{
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-card)',
                    borderRadius: 'var(--radius-lg)',
                    padding: 'var(--space-6)',
                  }}>
                    <div style={{ fontSize: '2rem', marginBottom: 'var(--space-3)' }}>{item.icon}</div>
                    <h3 style={{ fontSize: 'var(--fs-lg)', marginBottom: 'var(--space-2)' }}>{item.title}</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--fs-sm)', lineHeight: 1.6 }}>{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Editorial Policy & AI Disclosure */}
            <div>
              <div className="section__label">{'// Editorial Policy'}</div>
              <h2 className="section__title" style={{ marginBottom: 'var(--space-6)' }}>How We Research &amp; Fact-Check</h2>
              <div style={{ display: 'grid', gap: 'var(--space-4)' }}>
                {[
                  { step: '01', title: 'Primary-Source Research', desc: 'We base every analysis on official vendor documentation, changelogs, regulatory announcements, licensing terms, and published technical benchmarks.' },
                  { step: '02', title: 'Structured Comparisons', desc: 'We evaluate tools using consistent criteria—capabilities, pricing tiers, deployment constraints, privacy terms, and practical limitations.' },
                  { step: '03', title: 'Editorial Review & AI Transparency', desc: 'Modern AI tools may assist our workflow with research organization, formatting, or translation, but every published article is reviewed, fact-checked, and edited by our human editor before going live.' },
                  { step: '04', title: 'Corrections & Updates', desc: 'Software pricing and model specs change quickly. If you spot an outdated metric or factual error, email us and we verify and update the article promptly.' },
                ].map((item) => (
                  <div key={item.step} style={{
                    display: 'flex',
                    gap: 'var(--space-5)',
                    alignItems: 'flex-start',
                    padding: 'var(--space-5)',
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-card)',
                    borderRadius: 'var(--radius-lg)',
                  }}>
                    <div style={{
                      fontSize: 'var(--fs-2xl)',
                      fontWeight: 800,
                      color: 'var(--color-primary)',
                      fontFamily: 'var(--font-mono)',
                      minWidth: '3rem',
                    }}>{item.step}</div>
                    <div>
                      <h3 style={{ fontSize: 'var(--fs-lg)', marginBottom: 'var(--space-1)' }}>{item.title}</h3>
                      <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <p style={{ color: 'var(--text-tertiary)', fontSize: '0.85rem', marginTop: 'var(--space-4)' }}>
                Editorial policy last updated: December 31, 2026
              </p>
            </div>

            {/* Contact CTA */}
            <div id="contactForm">
              <div className="section__label">{'// Get in Touch'}</div>
              <h2 className="section__title" style={{ marginBottom: 'var(--space-6)' }}>Contact &amp; Corrections</h2>
              <div style={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-card)',
                borderRadius: 'var(--radius-xl)',
                padding: 'var(--space-8)',
                display: 'grid',
                gap: 'var(--space-6)',
              }}>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: 'var(--fs-md)', margin: 0 }}>
                  Have an editorial question, factual correction, privacy request, or partnership inquiry? Reach our desk directly at our unified email address or via the contact form.
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 'var(--space-4)' }}>
                  <div style={{ padding: 'var(--space-4)', background: 'var(--bg-input)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-card)' }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Official Editorial &amp; General Desk</div>
                    <a href={`mailto:${PRIMARY_EDITOR.email}`} style={{ color: 'var(--color-primary-light)', fontWeight: 600, wordBreak: 'break-all' }}>
                      {PRIMARY_EDITOR.email}
                    </a>
                  </div>
                </div>

                <div>
                  <Link
                    href="/contact"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: 'var(--space-3) var(--space-8)',
                      background: 'var(--gradient-primary)',
                      color: '#fff',
                      borderRadius: 'var(--radius-full)',
                      fontWeight: 600,
                      fontSize: 'var(--fs-md)',
                      textDecoration: 'none',
                    }}
                  >
                    Open Contact &amp; Inquiry Desk →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
