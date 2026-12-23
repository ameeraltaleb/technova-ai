'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

const CONSENT_KEY = 'technova_cookie_consent_v1';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const saved = localStorage.getItem(CONSENT_KEY);
      if (!saved) {
        timer = setTimeout(() => setVisible(true), 0);
      } else if (saved === 'granted' && typeof window.gtag === 'function') {
        window.gtag('consent', 'update', {
          ad_storage: 'granted',
          ad_user_data: 'granted',
          ad_personalization: 'granted',
          analytics_storage: 'granted',
        });
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, []);

  const handleChoice = (choice: 'granted' | 'denied') => {
    try {
      localStorage.setItem(CONSENT_KEY, choice);
      if (typeof window.gtag === 'function') {
        window.gtag('consent', 'update', {
          ad_storage: choice,
          ad_user_data: choice,
          ad_personalization: choice,
          analytics_storage: choice,
        });
      }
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
