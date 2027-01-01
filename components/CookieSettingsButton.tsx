'use client';

interface GoogleFcApi {
  callbackQueue?: Array<() => void>;
  showRevocationMessage?: () => void;
}

declare global {
  interface Window {
    googlefc?: GoogleFcApi;
  }
}

export default function CookieSettingsButton() {
  const handleOpenSettings = () => {
    try {
      // Trigger Google's certified TCF v2.2 CMP revocation UI when available (EEA/UK/CH)
      if (typeof window !== 'undefined' && window.googlefc) {
        if (typeof window.googlefc.showRevocationMessage === 'function') {
          window.googlefc.showRevocationMessage();
          return;
        }
        if (Array.isArray(window.googlefc.callbackQueue)) {
          window.googlefc.callbackQueue.push(() => {
            if (typeof window.googlefc?.showRevocationMessage === 'function') {
              window.googlefc.showRevocationMessage();
            } else {
              window.dispatchEvent(new CustomEvent('technova:open-cookie-consent'));
            }
          });
          return;
        }
      }
      // Fallback to TechNova's Consent Mode v2 banner for non-EEA regions
      window.dispatchEvent(new CustomEvent('technova:open-cookie-consent'));
    } catch {
      window.dispatchEvent(new CustomEvent('technova:open-cookie-consent'));
    }
  };

  return (
    <button
      type="button"
      onClick={handleOpenSettings}
      className="footer__bottom-link"
      style={{
        background: 'none',
        border: 'none',
        padding: 0,
        cursor: 'pointer',
        font: 'inherit',
      }}
    >
      Privacy &amp; Cookie Settings
    </button>
  );
}
