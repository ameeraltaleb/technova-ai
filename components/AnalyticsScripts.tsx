'use client';

import { usePathname } from 'next/navigation';
import Script from 'next/script';
import { useEffect } from 'react';

const GA_MEASUREMENT_ID = 'G-V5W0JJZGPF';
const GA_STREAM_ID = '16553035067';
const ADSENSE_CLIENT_ID = 'ca-pub-8381284855782594';

const NON_AD_PREFIXES = ['/admin', '/privacy', '/terms', '/disclaimer', '/contact'];
const EDITORIAL_EXACT_PATHS = ['/', '/skills', '/tools', '/models', '/about'];
const EDITORIAL_AD_PREFIXES = ['/article/', '/category/', '/author/'];

function isEligibleForAdSense(pathname: string | null): boolean {
  if (!pathname) return false;
  if (NON_AD_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
    return false;
  }
  if (EDITORIAL_EXACT_PATHS.includes(pathname)) return true;
  return EDITORIAL_AD_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

export default function AnalyticsScripts() {
  const pathname = usePathname();
  const isAdmin = Boolean(pathname?.startsWith('/admin'));
  const shouldLoadAdSense = isEligibleForAdSense(pathname);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Officially disable Google Analytics tracking on admin pages
      (window as unknown as Record<string, boolean>)[`ga-disable-${GA_MEASUREMENT_ID}`] = isAdmin;
    }
  }, [isAdmin]);

  // Completely omit analytics & ad scripts on admin dashboard & login
  if (isAdmin) {
    return null;
  }

  return (
    <>
      {/* Google Analytics 4 (Stream ID: 16553035067) — respects Consent Mode v2 & Google TCF v2.2 CMP */}
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
        data-stream-id={GA_STREAM_ID}
      />
      <Script id="google-analytics-config" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = window.gtag || gtag;
          gtag('js', new Date());
          gtag('config', '${GA_MEASUREMENT_ID}');
        `}
      </Script>

      {/* Route-scoped Google AdSense loader — excluded from /admin, legal/policy pages, /contact, /skills/*, and 404s */}
      {shouldLoadAdSense && (
        <Script
          id="google-adsense-script"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`}
          strategy="afterInteractive"
          crossOrigin="anonymous"
        />
      )}
    </>
  );
}

