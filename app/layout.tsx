import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { Inter, Space_Grotesk, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import LayoutShell from '@/components/LayoutShell';
import AnalyticsScripts from '@/components/AnalyticsScripts';
import CookieConsent from '@/components/CookieConsent';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-space-grotesk',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-jetbrains-mono',
});

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#0C0D12' },
    { media: '(prefers-color-scheme: light)', color: '#FFFFFF' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL('https://www.technova-ai.online'),
  title: {
    default: 'TechNova AI — Discover & Compare The Best AI Tools',
    template: '%s — TechNova AI',
  },
  description: 'Your go-to source for in-depth reviews, comparisons, and guides on the latest AI tools, software, and digital productivity solutions.',
  keywords: ['AI tools', 'tech reviews', 'software comparisons', 'developer tools', 'productivity apps', 'cybersecurity', 'cloud SaaS'],
  authors: [{ name: 'Daniel Mercer', url: 'https://www.technova-ai.online/author/daniel-mercer' }],
  creator: 'Daniel Mercer',
  publisher: 'TechNova AI',
  alternates: {
    types: {
      'application/rss+xml': 'https://www.technova-ai.online/feed.xml',
    },
  },
  verification: {
    google: 'pz9GEGv-Bv4P9R1DSaF51xHj0bW2cBos1PNYkLTLtYQ',
  },
  other: {
    'google-adsense-account': 'ca-pub-8381284855782594',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://www.technova-ai.online',
    siteName: 'TechNova AI',
    title: 'TechNova AI — Discover & Compare The Best AI Tools',
    description: 'Your go-to source for in-depth reviews, comparisons, and guides on the latest AI tools, software, and digital productivity solutions.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'TechNova AI',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@TechNova__AI',
    creator: '@TechNova__AI',
    title: 'TechNova AI — Discover, Compare & Master the Best AI & Tech Tools',
    description: 'Your go-to source for in-depth reviews, comparisons, and guides on the latest AI tools, software, and digital productivity solutions.',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/logo.png',
    shortcut: '/logo.png',
    apple: '/logo.png',
  },
};

const jsonLdWebSite = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'TechNova AI',
  url: 'https://www.technova-ai.online',
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: 'https://www.technova-ai.online/category?search={search_term_string}',
    },
    'query-input': 'required name=search_term_string',
  },
};

const jsonLdOrganization = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'TechNova AI',
  description: 'Independent AI tools analysis, software guides, and technology reporting edited by Daniel Mercer.',
  url: 'https://www.technova-ai.online',
  logo: 'https://www.technova-ai.online/og-image.png',
  email: 'contact@technova-ai.online',
  founder: {
    '@type': 'Person',
    name: 'Daniel Mercer',
    jobTitle: 'Founder & Managing Editor',
    url: 'https://www.technova-ai.online/author/daniel-mercer',
  },
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'editorial and general support',
    email: 'contact@technova-ai.online',
    url: 'https://www.technova-ai.online/contact',
  },
  sameAs: [
    'https://x.com/TechNova__AI',
    'https://www.facebook.com/profile.php?id=61596020852355',
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="dark" data-scroll-behavior="smooth" className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}>
      <head>
        <link rel="preconnect" href="https://images.unsplash.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
        {/* 1. Google Consent Mode v2 defaults (executes FIRST, synchronously before CMP, GA4, and AdSense) */}
        <Script id="google-consent-default" strategy="beforeInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            window.gtag = window.gtag || gtag;
            gtag('consent', 'default', {
              'ad_storage': 'denied',
              'ad_user_data': 'denied',
              'ad_personalization': 'denied',
              'analytics_storage': 'denied',
              'wait_for_update': 500
            });
            try {
              if (localStorage.getItem('technova_cookie_consent_v1') === 'granted') {
                gtag('consent', 'update', {
                  'ad_storage': 'granted',
                  'ad_user_data': 'granted',
                  'ad_personalization': 'granted',
                  'analytics_storage': 'granted'
                });
              }
            } catch (e) {}
          `}
        </Script>
        {/* 2. Official Google Privacy & Messaging GDPR / IAB TCF v2.2 Certified CMP */}
        <Script
          id="google-funding-choices-cmp"
          src="https://fundingchoicesmessages.google.com/i/pub-8381284855782594?ers=1"
          strategy="beforeInteractive"
        />
        <Script id="google-fc-present" strategy="beforeInteractive">
          {`
            (function() {
              function signalGooglefcPresent() {
                if (!window.frames['googlefcPresent']) {
                  if (document.body) {
                    const iframe = document.createElement('iframe');
                    iframe.style = 'width: 0; height: 0; border: none; z-index: -1000; left: -1000px; top: -1000px;';
                    iframe.style.display = 'none';
                    iframe.name = 'googlefcPresent';
                    document.body.appendChild(iframe);
                  } else {
                    setTimeout(signalGooglefcPresent, 0);
                  }
                }
              }
              signalGooglefcPresent();
            })();
          `}
        </Script>
        <script
          defer
          src="https://cloud.umami.is/script.js"
          data-website-id="d2454f4d-079d-4b33-ae1f-73afe5f2c954"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdWebSite) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdOrganization) }}
        />
      </head>
      <body>
        {/* Dynamic Google Analytics & Route-Scoped AdSense (excluded from /admin & non-editorial paths) */}
        <AnalyticsScripts />

        <LayoutShell>{children}</LayoutShell>
        <CookieConsent />
      </body>
    </html>
  );
}
