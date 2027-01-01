'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

const CONSENT_KEY = 'technova_cookie_consent_v1';

interface TcfData {
  gdprApplies?: boolean;
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
    __tcfapi?: (
      command: string,
      version: number,
      callback: (tcData: TcfData, success: boolean) => void
    ) => void;
  }
}

function pushConsentUpdate(choice: 'granted' | 'denied') {
  const payload = {
    ad_storage: choice,
    ad_user_data: choice,
    ad_personalization: choice,
    analytics_storage: choice,
  };
  if (typeof window.gtag === 'function') {
    window.gtag('consent', 'update', payload);
  } else {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(['consent', 'update', payload]);
  }
}

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let suppressedByGoogleCmp = false;

    const handleManualOpen = () => {
      setVisible(true);
    };
    window.addEventListener('technova:open-cookie-consent', handleManualOpen);

    // If Google's certified TCF v2.2 CMP applies (EEA / UK / Switzerland), suppress this fallback banner
    // to prevent duplicate popups and let Google's CMP manage TCF + Consent Mode v2 signals.
    try {
      if (typeof window.__tcfapi === 'function') {
        window.__tcfapi('addEventListener', 2, (tcData, success) => {
          if (success && tcData?.gdprApplies) {
            suppressedByGoogleCmp = true;
            setVisible(false);
          }
        });
      }
    } catch {
      // Ignore TCF API check failures if CMP script is blocked
    }

    try {
      const saved = localStorage.getItem(CONSENT_KEY);
      if (!saved) {
        // Brief delay allows Google's Funding Choices CMP to declare gdprApplies first
        timer = setTimeout(() => {
          if (!suppressedByGoogleCmp) {
            setVisible(true);
          }
        }, 700);
      } else if (saved === 'granted' || saved === 'denied') {
        pushConsentUpdate(saved);
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener('technova:open-cookie-consent', handleManualOpen);
    };
  }, []);

  const handleChoice = (choice: 'granted' | 'denied') => {
    try {
      localStorage.setItem(CONSENT_KEY, choice);
      pushConsentUpdate(choice);
    } catch {
      // Ignore
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <aside
      role="dialog"
      aria-label="Cookie Consent"
      style={{
        position: 'fixed',
        bottom: '16px',
        left: '16px',
        right: '16px',
        maxWidth: '560px',
        margin: '0 auto',
        zIndex: 9999,
        background: 'var(--bg-card, #14161f)',
        border: '1px solid var(--border-card, rgba(255,255,255,0.12))',
        borderRadius: '14px',
        padding: '16px 20px',
        boxShadow: '0 16px 40px rgba(0, 0, 0, 0.45)',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}
    >
      <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.55, color: 'var(--text-secondary, #b8bcc8)' }}>
        We use cookies to analyze traffic and personalize ads via Google AdSense. By clicking &ldquo;Accept All&rdquo;,
        you consent to our use of cookies. Read our{' '}
        <Link href="/privacy" style={{ color: 'var(--accent-primary, #6366f1)', textDecoration: 'underline' }}>
          Privacy Policy
        </Link>
        .
      </p>
      <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => handleChoice('denied')}
          style={{
            padding: '8px 14px',
            borderRadius: '8px',
            border: '1px solid var(--border-card, rgba(255,255,255,0.16))',
            background: 'transparent',
            color: 'var(--text-secondary, #b8bcc8)',
            fontSize: '0.85rem',
            cursor: 'pointer',
          }}
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={() => handleChoice('granted')}
          style={{
            padding: '8px 16px',
            borderRadius: '8px',
            border: 'none',
            background: 'var(--accent-primary, #6366f1)',
            color: '#ffffff',
            fontSize: '0.85rem',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Accept All
        </button>
      </div>
    </aside>
  );
}
