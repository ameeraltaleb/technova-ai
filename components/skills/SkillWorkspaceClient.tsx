'use client';

import { useState, useMemo, Fragment } from 'react';
import { SkillItem } from '@/lib/skills-data';
import { buildCopyReadyPrompt } from '@/lib/skills-service';
import CopySkillButton from './CopySkillButton';

interface SkillWorkspaceClientProps {
  skill: SkillItem;
}

function formatPlaceholderLabel(token: string): string {
  return token
    .replace(/^\[|\]$/g, '')
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

/**
 * Splits plain text into safe React nodes (zero raw HTML) while highlighting
 * unfilled [PLACEHOLDER] tokens and user-substituted values cleanly.
 */
function renderSafeHighlightedPrompt(
  text: string,
  placeholders: string[],
  values: Record<string, string>
) {
  const placeholderSet = new Set(placeholders);
  // Match known placeholders plus any uppercase bracketed [TOKEN_NAME] pattern
  const tokenRegex = /(\[[A-Z0-9][A-Z0-9_ -]{1,60}\])/g;
  const segments = text.split(tokenRegex);

  return segments.map((segment, index) => {
    if (!segment) return null;

    const isPlaceholderToken =
      placeholderSet.has(segment) || /^\[[A-Z0-9][A-Z0-9_ -]{1,60}\]$/.test(segment);

    if (isPlaceholderToken) {
      const customValue = values[segment]?.trim();
      if (customValue) {
        return (
          <span key={`filled-${index}`} className="skill-token skill-token--filled" title={`Customized ${segment}`}>
            {customValue}
          </span>
        );
      }
      return (
        <span key={`unfilled-${index}`} className="skill-token skill-token--unfilled" title="Customizable placeholder">
          {segment}
        </span>
      );
    }

    return <Fragment key={`text-${index}`}>{segment}</Fragment>;
  });
}

export default function SkillWorkspaceClient({ skill }: SkillWorkspaceClientProps) {
  const [placeholderValues, setPlaceholderValues] = useState<Record<string, string>>({});
  const [copyCount, setCopyCount] = useState<number>(skill.copies_count);
  const [showCustomizer, setShowCustomizer] = useState<boolean>(skill.placeholders.length > 0);

  const filledCount = useMemo(() => {
    return skill.placeholders.filter((token) => (placeholderValues[token] || '').trim().length > 0)
      .length;
  }, [skill.placeholders, placeholderValues]);

  const readyPromptText = useMemo(
    () => buildCopyReadyPrompt(skill.activation_intro, skill.skill_content_md, placeholderValues),
    [skill.activation_intro, skill.skill_content_md, placeholderValues]
  );

  const rawPromptText = useMemo(
    () => buildCopyReadyPrompt(skill.activation_intro, skill.skill_content_md),
    [skill.activation_intro, skill.skill_content_md]
  );

  const handleFieldChange = (token: string, value: string) => {
    setPlaceholderValues((prev) => ({ ...prev, [token]: value }));
  };

  const handleResetFields = () => {
    setPlaceholderValues({});
  };

  const handleCopySuccess = (incremented: boolean) => {
    if (incremented) {
      setCopyCount((prev) => prev + 1);
    }
  };

  return (
    <div className="skill-workspace">
      {/* Unboxed Metadata Row + Primary Copy Action */}
      <div className="skill-meta-action-bar">
        <div className="skill-meta-list" aria-label="Skill metadata">
          <span>
            <strong className="skills-tabular">{skill.placeholders.length}</strong> Customizable{' '}
            {skill.placeholders.length === 1 ? 'Field' : 'Fields'}
          </span>
          <span aria-hidden="true">·</span>
          <span>Works with {skill.target_tools.join(', ')}</span>
          <span aria-hidden="true">·</span>
          {copyCount > 0 ? (
            <span>
              <strong className="skills-tabular">{copyCount.toLocaleString()}</strong>{' '}
              {copyCount === 1 ? 'Copy' : 'Copies'}
            </span>
          ) : (
            <span className="skill-ready-badge">
              <span className="skill-ready-badge__dot" aria-hidden="true" />
              Ready to copy
            </span>
          )}
        </div>

        <div className="skill-action-group">
          <CopySkillButton
            slug={skill.slug}
            promptText={readyPromptText}
            label={filledCount > 0 ? `Copy Customized Prompt (${filledCount}/${skill.placeholders.length})` : 'Copy Ready Prompt'}
            onCopySuccess={handleCopySuccess}
          />
          {filledCount > 0 && (
            <CopySkillButton
              slug={skill.slug}
              promptText={rawPromptText}
              label="Copy Raw Template"
              copiedLabel="Raw Template Copied"
              variant="secondary"
              onCopySuccess={handleCopySuccess}
            />
          )}
        </div>
      </div>

      {/* How to Use (3 Steps) */}
      <section className="skill-steps" aria-labelledby="how-to-use-heading">
        <h2 id="how-to-use-heading" className="skill-section-heading">
          How to Use This Skill in 3 Steps
        </h2>
        <ol className="skill-steps__grid">
          <li className="skill-step-item">
            <span className="skill-step-item__num skills-tabular">01</span>
            <div>
              <h3 className="skill-step-item__title">Copy Ready Prompt</h3>
              <p className="skill-step-item__text">
                Click Copy Ready Prompt to grab both the AI activation instruction and the full structured skill.
              </p>
            </div>
          </li>
          <li className="skill-step-item">
            <span className="skill-step-item__num skills-tabular">02</span>
            <div>
              <h3 className="skill-step-item__title">Edit [PLACEHOLDERS]</h3>
              <p className="skill-step-item__text">
                Fill in the optional quick-fill fields below or replace highlighted bracketed placeholders directly in your AI chat.
              </p>
            </div>
          </li>
          <li className="skill-step-item">
            <span className="skill-step-item__num skills-tabular">03</span>
            <div>
              <h3 className="skill-step-item__title">Paste into Your AI</h3>
              <p className="skill-step-item__text">
                Paste directly into {skill.target_tools.join(', ')} to run the workflow immediately with zero file downloads.
              </p>
            </div>
          </li>
        </ol>
      </section>

      {/* Optional Inline Placeholder Quick-Fill Customizer */}
      {skill.placeholders.length > 0 && (
        <section className="skill-customizer" aria-labelledby="customizer-heading">
          <div className="skill-customizer__header">
            <div>
              <h2 id="customizer-heading" className="skill-section-heading" style={{ marginBottom: '4px' }}>
                Optional Quick-Fill Placeholders
              </h2>
              <p className="skill-customizer__sub">
                Leave blank to copy the raw template, or fill in any fields below to personalize the prompt live.
              </p>
            </div>
            <div className="skill-customizer__controls">
              <span className="skill-customizer__counter skills-tabular">
                {filledCount} / {skill.placeholders.length} filled
              </span>
              {filledCount > 0 && (
                <button
                  type="button"
                  onClick={handleResetFields}
                  className="skills-reset-link"
                >
                  Reset fields
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowCustomizer((prev) => !prev)}
                className="skill-toggle-btn"
                aria-expanded={showCustomizer}
              >
                {showCustomizer ? 'Hide fields' : 'Customize inline'}
              </button>
            </div>
          </div>

          {showCustomizer && (
            <div className="skill-customizer__body">
              <div className="skill-customizer__grid">
                {skill.placeholders.map((token) => {
                  const isLongField =
                    token.includes('PASTE') ||
                    token.includes('CODE') ||
                    token.includes('NOTES') ||
                    token.includes('DRAFT') ||
                    token.includes('CSV') ||
                    token.includes('SCHEMA') ||
                    token.includes('COPY');
                  const fieldId = `placeholder-${token.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase()}`;

                  return (
                    <div
                      key={token}
                      className={`skill-field ${isLongField ? 'skill-field--full' : ''}`}
                    >
                      <label htmlFor={fieldId} className="skill-field__label">
                        <span>{formatPlaceholderLabel(token)}</span>
                        <code className="skill-field__token">{token}</code>
                      </label>
                      {isLongField ? (
                        <textarea
                          id={fieldId}
                          rows={3}
                          value={placeholderValues[token] || ''}
                          onChange={(e) => handleFieldChange(token, e.target.value)}
                          placeholder={`Enter value for ${token} (optional)`}
                          className="skill-field__input skill-field__textarea"
                        />
                      ) : (
                        <input
                          id={fieldId}
                          type="text"
                          value={placeholderValues[token] || ''}
                          onChange={(e) => handleFieldChange(token, e.target.value)}
                          placeholder={`Enter value for ${token} (optional)`}
                          className="skill-field__input"
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Immediately reachable action row directly below inputs */}
              <div className="skill-customizer__footer">
                <CopySkillButton
                  slug={skill.slug}
                  promptText={readyPromptText}
                  label={filledCount > 0 ? 'Copy Customized Prompt' : 'Copy Ready Prompt'}
                  onCopySuccess={handleCopySuccess}
                />
                {filledCount > 0 && (
                  <CopySkillButton
                    slug={skill.slug}
                    promptText={rawPromptText}
                    label="Copy Raw Template"
                    copiedLabel="Raw Template Copied"
                    variant="secondary"
                    onCopySuccess={handleCopySuccess}
                  />
                )}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Full Prompt Code Preview (<pre><code>) — 100% XSS-Safe Plain Text + React Spans */}
      <section className="skill-code-section" aria-labelledby="skill-prompt-heading">
        <div className="skill-code-header">
          <div>
            <h2 id="skill-prompt-heading" className="skill-code-header__title">
              Ready-to-Use AI Skill Prompt
            </h2>
            <p className="skill-code-header__hint">
              Includes activation intro + full structured skill markdown. Highlighted tokens indicate customizable placeholders.
            </p>
          </div>
          <CopySkillButton
            slug={skill.slug}
            promptText={readyPromptText}
            label="Copy Ready Prompt"
            onCopySuccess={handleCopySuccess}
          />
        </div>

        <div className="skill-code-frame">
          <div className="skill-code-section-label">Activation Intro</div>
          <pre className="skill-code-pre skill-code-pre--intro">
            <code>{skill.activation_intro}</code>
          </pre>

          <div className="skill-code-divider" role="separator" aria-label="Skill instructions divider">
            <span>---</span>
          </div>

          <div className="skill-code-section-label">Structured Skill Instructions</div>
          <pre className="skill-code-pre">
            <code>
              {renderSafeHighlightedPrompt(
                skill.skill_content_md,
                skill.placeholders,
                placeholderValues
              )}
            </code>
          </pre>
        </div>
      </section>

      {/* Compact Sticky Mobile Action Bar (<= 60px tall, easy reach after filling placeholders) */}
      <div className="skill-mobile-sticky-bar" role="region" aria-label="Quick copy prompt">
        <CopySkillButton
          slug={skill.slug}
          promptText={readyPromptText}
          label={filledCount > 0 ? `Copy Customized (${filledCount}/${skill.placeholders.length})` : 'Copy Ready Prompt'}
          fullWidth
          onCopySuccess={handleCopySuccess}
        />
      </div>
    </div>
  );
}
