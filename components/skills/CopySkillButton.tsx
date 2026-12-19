'use client';

import { useState, useRef, useEffect } from 'react';
import { incrementSkillCopyCount } from '@/lib/skills-service';

interface CopySkillButtonProps {
  slug: string;
  promptText: string;
  label?: string;
  copiedLabel?: string;
  variant?: 'primary' | 'secondary';
  fullWidth?: boolean;
  onCopySuccess?: (incremented: boolean) => void;
}

/**
 * Reliable clipboard copy helper with automatic hidden <textarea> fallback
 * when navigator.clipboard is unavailable or blocked by iframe/permissions.
 */
async function copyTextWithFallback(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy textarea fallback
    }
  }

  if (typeof document === 'undefined') {
    return false;
  }

  let textarea: HTMLTextAreaElement | null = null;
  try {
    textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);
    const copied = document.execCommand('copy');
    return Boolean(copied);
  } catch {
    return false;
  } finally {
    if (textarea && textarea.parentNode) {
      textarea.parentNode.removeChild(textarea);
    }
  }
}

export default function CopySkillButton({
  slug,
  promptText,
  label = 'Copy Ready Prompt',
  copiedLabel = 'Copied! Ready to paste into AI',
  variant = 'primary',
  fullWidth = false,
  onCopySuccess,
}: CopySkillButtonProps) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    const ok = await copyTextWithFallback(promptText);

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    if (ok) {
      setStatus('copied');
      const incremented = await incrementSkillCopyCount(slug);
      onCopySuccess?.(incremented);
      timerRef.current = setTimeout(() => {
        setStatus('idle');
      }, 3200);
    } else {
      setStatus('error');
      timerRef.current = setTimeout(() => {
        setStatus('idle');
      }, 3500);
    }
  };

  const buttonClasses = [
    'skill-copy-btn',
    variant === 'primary' ? 'skill-copy-btn--primary' : 'skill-copy-btn--secondary',
    status === 'copied' ? 'skill-copy-btn--copied' : '',
    status === 'error' ? 'skill-copy-btn--error' : '',
    fullWidth ? 'skill-copy-btn--full' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={buttonClasses}
      aria-live="polite"
    >
      {status === 'copied' ? (
        <>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span>{copiedLabel}</span>
        </>
      ) : status === 'error' ? (
        <>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span>Copy blocked — select code below</span>
        </>
      ) : (
        <>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
