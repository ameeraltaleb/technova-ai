import fs from 'node:fs';
import path from 'node:path';

const VALID_CATEGORIES = [
  'Coding & DevOps',
  'SEO & Marketing',
  'HR & Business',
  'Writing & Editorial',
  'Data Analysis & Spreadsheets',
  'AI Agents & Automation',
  'Meetings & Productivity',
  'E-Commerce & Sales',
  'Research & Fact-Checking',
  'Design, UX & Creative',
];

const STARTER_SLUGS = new Set([
  'nextjs-code-review-architect',
  'automated-unit-test-generator',
  'programmatic-seo-brief-builder',
  'saas-landing-page-conversion-auditor',
  'structured-interview-scorecard-designer',
  'executive-decision-memo-synthesizer',
  'technical-documentation-editor',
  'editorial-newsletter-distiller',
  'sql-query-optimizer-explainer',
  'csv-kpi-anomaly-narrator',
]);

const STARTER_TITLES = new Set([
  'next.js & typescript pull request reviewer',
  'edge-case unit & integration test generator',
  'programmatic seo content brief & schema architect',
  'saas landing page copy & conversion auditor',
  'structured hiring interview rubric & scorecard builder',
  'one-page executive decision memo (amazon 6-pager style)',
  'developer docs & api guide precision editor',
  'high-signal tech newsletter & article polisher',
  'sql query architect, optimizer & index advisor',
  'kpi dataset & csv anomaly executive analyst',
]);

const HTML_TAG_REGEX = /<\/?[a-z][a-z0-9]*(?:\s[^<>]*)?\/?>/i;
const PLACEHOLDER_REGEX = /^\[[A-Z0-9_]+\]$/;
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function countWords(text) {
  return String(text || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

const dataPath = path.resolve(process.cwd(), 'data/generated_skills_200.json');
const raw = fs.readFileSync(dataPath, 'utf8');
const skills = JSON.parse(raw);

if (!Array.isArray(skills)) {
  console.error('ERROR: generated_skills_200.json must be a JSON array.');
  process.exit(1);
}

const errors = [];
const seenSlugs = new Set();
const seenTitles = new Set();
const categoryCounts = Object.fromEntries(VALID_CATEGORIES.map((c) => [c, 0]));

skills.forEach((s, idx) => {
  const prefix = `Skill #${idx + 1} (${s?.slug || 'NO_SLUG'})`;

  if (!s.slug || !SLUG_REGEX.test(s.slug)) {
    errors.push(`${prefix}: invalid slug`);
  } else if (STARTER_SLUGS.has(s.slug)) {
    errors.push(`${prefix}: collides with existing starter slug`);
  } else if (seenSlugs.has(s.slug)) {
    errors.push(`${prefix}: duplicate slug`);
  } else {
    seenSlugs.add(s.slug);
  }

  const titleKey = String(s.title || '').trim().toLowerCase();
  if (!titleKey) {
    errors.push(`${prefix}: missing title`);
  } else if (STARTER_TITLES.has(titleKey)) {
    errors.push(`${prefix}: collides with existing starter title`);
  } else if (seenTitles.has(titleKey)) {
    errors.push(`${prefix}: duplicate title`);
  } else {
    seenTitles.add(titleKey);
  }

  if (typeof s.short_description !== 'string' || s.short_description.trim().length === 0) {
    errors.push(`${prefix}: missing short_description`);
  } else if (s.short_description.length >= 200) {
    errors.push(`${prefix}: short_description length ${s.short_description.length} >= 200`);
  }

  if (!VALID_CATEGORIES.includes(s.category)) {
    errors.push(`${prefix}: invalid category "${s.category}"`);
  } else {
    categoryCounts[s.category]++;
  }

  if (!Array.isArray(s.target_tools) || s.target_tools.length === 0) {
    errors.push(`${prefix}: missing target_tools`);
  }

  if (typeof s.activation_intro !== 'string' || s.activation_intro.trim().length < 20) {
    errors.push(`${prefix}: missing or too short activation_intro`);
  }

  const mdWords = countWords(s.skill_content_md);
  if (mdWords < 180) {
    errors.push(`${prefix}: skill_content_md only ${mdWords} words (min 180)`);
  }

  if (!Array.isArray(s.placeholders) || s.placeholders.length < 2 || s.placeholders.length > 6) {
    errors.push(`${prefix}: placeholders must have 2-6 items (got ${s.placeholders?.length})`);
  } else {
    for (const token of s.placeholders) {
      if (!PLACEHOLDER_REGEX.test(token)) {
        errors.push(`${prefix}: invalid placeholder format "${token}"`);
      }
      if (!String(s.skill_content_md || '').includes(token)) {
        errors.push(`${prefix}: placeholder "${token}" missing from skill_content_md`);
      }
    }
  }

  for (const field of ['skill_content_md', 'example_input', 'example_output']) {
    const val = String(s[field] || '');
    if (!val.trim()) {
      errors.push(`${prefix}: empty ${field}`);
    } else if (HTML_TAG_REGEX.test(val)) {
      const m = val.match(HTML_TAG_REGEX);
      errors.push(`${prefix}: raw HTML tag "${m?.[0]}" found in ${field}`);
    }
  }

  if (!Array.isArray(s.faqs) || s.faqs.length !== 3) {
    errors.push(`${prefix}: must have exactly 3 faqs (got ${s.faqs?.length})`);
  } else {
    s.faqs.forEach((f, fi) => {
      if (!f?.question?.trim() || !f?.answer?.trim()) {
        errors.push(`${prefix}: faq #${fi + 1} missing question or answer`);
      }
    });
  }

  if (s.copies_count !== 0 || !Number.isInteger(s.copies_count)) {
    errors.push(`${prefix}: copies_count must be integer 0 (got ${JSON.stringify(s.copies_count)})`);
  }

  if (s.status !== 'published') {
    errors.push(`${prefix}: status must be "published" (got ${JSON.stringify(s.status)})`);
  }
});

console.log(`Total generated skills: ${skills.length}/200`);
console.log('Category counts:', JSON.stringify(categoryCounts, null, 2));

if (errors.length > 0) {
  console.error(`\nVALIDATION FAILED (${errors.length} error(s)):`);
  errors.slice(0, 50).forEach((e) => console.error(' - ' + e));
  process.exit(1);
}

console.log('\nVALIDATION PASSED: 0 errors.');
