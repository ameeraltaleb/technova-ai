'use client';

import { usePathname } from 'next/navigation';
import Script from 'next/script';
import { useEffect } from 'react';

const GA_MEASUREMENT_ID = 'G-V5W0JJZGPF';
const GA_STREAM_ID = '16553035067';

export default function AnalyticsScripts() {
  const pathname = usePathname();
  const isAdmin = Boolean(pathname?.startsWith('/admin'));

  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Officially disable Google Analytics tracking on admin pages
      (window as unknown as Record<string, boolean>)[`ga-disable-${GA_MEASUREMENT_ID}`] = isAdmin;
    }
  }, [isAdmin]);

  // Completely omit analytics scripts on admin dashboard & login
  if (isAdmin) {
    return null;
  }

  return (
    <>
      {/* Google AdSense Auto Ads & Verification (excluded from /admin) */}
      <Script
        id="google-adsense"
        async
        src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8381284855782594"
        crossOrigin="anonymous"
        strategy="afterInteractive"
      />

      {/* Google Analytics 4 (Stream ID: 16553035067) */}
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
        data-stream-id={GA_STREAM_ID}
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('consent', 'default', {
            'ad_storage': 'granted',
            'ad_user_data': 'granted',
            'ad_personalization': 'granted',
            'analytics_storage': 'granted'
          });
          gtag('js', new Date());
          gtag('config', '${GA_MEASUREMENT_ID}');
        `}
      </Script>
    </>
  );
}

