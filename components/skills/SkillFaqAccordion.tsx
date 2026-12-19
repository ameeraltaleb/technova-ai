'use client';

import { useState } from 'react';
import { SkillFaq } from '@/lib/skills-data';

interface SkillFaqAccordionProps {
  faqs: SkillFaq[];
  skillTitle: string;
}

export default function SkillFaqAccordion({ faqs, skillTitle }: SkillFaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  if (!faqs || faqs.length === 0) {
    return null;
  }

  const toggleIndex = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <section className="skill-faq" aria-labelledby="skill-faq-heading">
      <h2 id="skill-faq-heading" className="skill-section-heading">
        Frequently Asked Questions
      </h2>
      <p className="skill-faq__lead">
        Quick answers on customizing and running {skillTitle} across modern AI assistants.
      </p>

      <div className="skill-faq__list">
        {faqs.map((faq, idx) => {
          const isOpen = openIndex === idx;
          const panelId = `skill-faq-panel-${idx}`;
          const buttonId = `skill-faq-btn-${idx}`;

          return (
            <div key={faq.question} className="skill-faq__item">
              <h3 className="skill-faq__q-wrap">
                <button
                  id={buttonId}
                  type="button"
                  onClick={() => toggleIndex(idx)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="skill-faq__trigger"
                >
                  <span>{faq.question}</span>
                  <svg
                    className={`skill-faq__chevron ${isOpen ? 'skill-faq__chevron--open' : ''}`}
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>
              </h3>
              {/* Keep all FAQ answers present in DOM for full SSR crawlability */}
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className={`skill-faq__panel ${isOpen ? 'skill-faq__panel--open' : ''}`}
                hidden={!isOpen}
              >
                <p className="skill-faq__answer">{faq.answer}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
