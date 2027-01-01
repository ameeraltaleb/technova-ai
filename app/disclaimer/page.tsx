import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Disclaimer',
  description:
    'Editorial, advertising, affiliate, and general information disclaimer for TechNova AI.',
  alternates: {
    canonical: 'https://www.technova-ai.online/disclaimer',
  },
};

export default function DisclaimerPage() {
  return (
    <div className="container" style={{ maxWidth: '860px', padding: 'var(--space-12) var(--space-4)' }}>
      <header style={{ marginBottom: 'var(--space-8)' }}>
        <h1 className="section-title" style={{ fontSize: '2.25rem', marginBottom: 'var(--space-3)' }}>
          Disclaimer
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
          Last updated: December 31, 2026
        </p>
      </header>

      <div className="glass-card" style={{ padding: 'var(--space-8)', display: 'flex', flexDirection: 'column', gap: 'var(--space-6)', lineHeight: 1.75 }}>
        <section>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: 'var(--space-2)' }}>
            1. General Information
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            The information provided by <strong>TechNova AI</strong> (&ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;) on{' '}
            <Link href="/" style={{ color: 'var(--accent-primary)', textDecoration: 'underline' }}>
              https://www.technova-ai.online
            </Link>{' '}
            is for general informational and educational purposes only. All content—including AI tool reviews,
            model benchmarks, tutorials, and industry commentary—is published in good faith, however we make no
            representation or warranty of any kind, express or implied, regarding the accuracy, adequacy, validity,
            reliability, availability, or completeness of any information on the site.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: 'var(--space-2)' }}>
            2. No Professional Advice
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            The site does not contain legal, financial, investment, medical, or certified engineering advice.
            Software pricing, API limits, model capabilities, and terms of service change frequently. Before making
            purchasing, architectural, or business decisions based on any content published here, you should verify
            details directly with the respective software vendor or consult a qualified professional.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: 'var(--space-2)' }}>
            3. Advertising &amp; Google AdSense Disclosure
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            TechNova AI displays third-party advertisements served by <strong>Google AdSense</strong> and other
            advertising partners. These third-party ad servers or ad networks use cookies and web beacons to serve
            ads based on your prior visits to this website or other websites. We do not directly endorse the products
            or services advertised in automated ad units. For more details on how data is handled, please review our{' '}
            <Link href="/privacy" style={{ color: 'var(--accent-primary)', textDecoration: 'underline' }}>
              Privacy Policy
            </Link>
            .
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: 'var(--space-2)' }}>
            4. Affiliate &amp; External Links Disclaimer
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            Some articles and tool directory listings may contain links to external websites or affiliate links.
            If you click an affiliate link and make a purchase, we may earn a small commission at no additional cost
            to you. External links are provided for convenience and reference only; we do not monitor, investigate,
            or guarantee the accuracy or privacy practices of third-party websites.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: 'var(--space-2)' }}>
            5. Contact Us
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            If you have any questions about this Disclaimer or wish to report an inaccuracy, please email{' '}
            <a href="mailto:contact@technova-ai.online" style={{ color: 'var(--accent-primary)', textDecoration: 'underline' }}>
              contact@technova-ai.online
            </a>{' '}
            or reach out via our{' '}
            <Link href="/contact" style={{ color: 'var(--accent-primary)', textDecoration: 'underline' }}>
              Contact page
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
