import fs from "node:fs";
import path from "node:path";

const EXPECTED_EXTRA_COUNTS = {
  "Coding & DevOps": 17,
  "AI Agents & Automation": 15,
  "SEO & Marketing": 13,
  "E-Commerce & Sales": 11,
  "Writing & Editorial": 9,
  "Data Analysis & Spreadsheets": 9,
  "HR & Business": 8,
  "Meetings & Productivity": 7,
  "Design, UX & Creative": 6,
  "Research & Fact-Checking": 5,
};

const VALID_CATEGORIES = new Set(Object.keys(EXPECTED_EXTRA_COUNTS));
const HTML_TAG_RE = /<\/?[a-z][a-z0-9]*(?:\s[^<>]*)?\/?>/i;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const PLACEHOLDER_RE = /^\[[A-Z0-9]+(?:_[A-Z0-9]+)*\]$/;

const isFinal = process.argv.includes("--final");
const skipMerge = process.argv.includes("--no-merge");

const batchDir = path.resolve(process.cwd(), "data", "_extra_batches");
const extraPath = path.resolve(process.cwd(), "data", "generated_skills_extra_100.json");
const existing200Path = path.resolve(process.cwd(), "data", "generated_skills_200.json");
const starterPath = path.resolve(process.cwd(), "lib", "skills-data.ts");

if (!skipMerge && fs.existsSync(batchDir)) {
  const files = fs
    .readdirSync(batchDir)
    .filter((f) => /^batch_\d+\.json$/.test(f))
    .sort();
  const merged = [];
  for (const file of files) {
    const raw = JSON.parse(fs.readFileSync(path.join(batchDir, file), "utf-8"));
    if (!Array.isArray(raw)) {
      throw new Error(`${file} must export a JSON array`);
    }
    merged.push(...raw);
  }
  fs.writeFileSync(extraPath, JSON.stringify(merged, null, 2) + "\n", "utf-8");
  console.log(`Merged ${files.length} extra batch file(s) -> ${merged.length} skill(s) into data/generated_skills_extra_100.json`);
}

if (!fs.existsSync(extraPath)) {
  console.error("Missing data/generated_skills_extra_100.json");
  process.exit(1);
}

// Collect existing 200 slugs & titles
const existing200 = JSON.parse(fs.readFileSync(existing200Path, "utf-8"));
const existingSlugs = new Set();
const existingTitles = new Set();
const existingCatCounts = {};

for (const s of existing200) {
  existingSlugs.add(s.slug.toLowerCase());
  existingTitles.add(s.title.trim().toLowerCase());
  existingCatCounts[s.category] = (existingCatCounts[s.category] || 0) + 1;
}

// Parse starter slugs & titles from lib/skills-data.ts
const starterSrc = fs.readFileSync(starterPath, "utf-8");
const starterSlugMatches = [...starterSrc.matchAll(/slug:\s*'([^']+)'/g)].map((m) => m[1].toLowerCase());
const starterTitleMatches = [...starterSrc.matchAll(/title:\s*'([^']+)'/g)].map((m) => m[1].trim().toLowerCase());
const starterCatMatches = [...starterSrc.matchAll(/category:\s*'([^']+)'/g)].map((m) => m[1]);
for (const slug of starterSlugMatches) existingSlugs.add(slug);
for (const title of starterTitleMatches) existingTitles.add(title);
for (const cat of starterCatMatches) {
  if (VALID_CATEGORIES.has(cat)) {
    existingCatCounts[cat] = (existingCatCounts[cat] || 0) + 1;
  }
}

const extraSkills = JSON.parse(fs.readFileSync(extraPath, "utf-8"));
const errors = [];
const seenSlugs = new Set();
const seenTitles = new Set();
const extraCatCounts = {};
for (const cat of VALID_CATEGORIES) extraCatCounts[cat] = 0;

for (let i = 0; i < extraSkills.length; i++) {
  const s = extraSkills[i];
  const label = `Extra #${i + 1} (${s?.slug || "missing-slug"})`;

  if (!s.slug || !SLUG_RE.test(s.slug)) {
    errors.push(`${label}: invalid slug format`);
  } else if (existingSlugs.has(s.slug.toLowerCase())) {
    errors.push(`${label}: slug collides with existing 210 catalog`);
  } else if (seenSlugs.has(s.slug.toLowerCase())) {
    errors.push(`${label}: duplicate slug inside extra dataset`);
  } else {
    seenSlugs.add(s.slug.toLowerCase());
  }

  const normTitle = typeof s.title === "string" ? s.title.trim().toLowerCase() : "";
  if (!normTitle) {
    errors.push(`${label}: missing title`);
  } else if (existingTitles.has(normTitle)) {
    errors.push(`${label}: title collides with existing 210 catalog ("${s.title}")`);
  } else if (seenTitles.has(normTitle)) {
    errors.push(`${label}: duplicate title inside extra dataset ("${s.title}")`);
  } else {
    seenTitles.add(normTitle);
  }

  if (!VALID_CATEGORIES.has(s.category)) {
    errors.push(`${label}: invalid category "${s.category}"`);
  } else {
    extraCatCounts[s.category] += 1;
  }

  if (typeof s.short_description !== "string" || s.short_description.trim().length === 0) {
    errors.push(`${label}: missing short_description`);
  } else if (s.short_description.length >= 200) {
    errors.push(`${label}: short_description ${s.short_description.length} chars (must be < 200)`);
  }

  if (!Array.isArray(s.target_tools) || s.target_tools.length === 0) {
    errors.push(`${label}: target_tools must be non-empty array`);
  }

  if (typeof s.activation_intro !== "string" || s.activation_intro.trim().length < 20) {
    errors.push(`${label}: activation_intro too short or missing`);
  }

  const wordCount = typeof s.skill_content_md === "string"
    ? s.skill_content_md.trim().split(/\s+/).filter(Boolean).length
    : 0;
  if (wordCount < 180) {
    errors.push(`${label}: skill_content_md only ${wordCount} words (min 180)`);
  }

  for (const field of ["skill_content_md", "example_input", "example_output"]) {
    if (typeof s[field] !== "string" || s[field].trim().length === 0) {
      errors.push(`${label}: missing ${field}`);
    } else if (HTML_TAG_RE.test(s[field])) {
      const m = s[field].match(HTML_TAG_RE);
      errors.push(`${label}: raw HTML/angle-bracket tag detected in ${field}: "${m?.[0]}"`);
    }
  }

  if (!Array.isArray(s.placeholders) || s.placeholders.length < 2 || s.placeholders.length > 6) {
    errors.push(`${label}: placeholders must have 2-6 entries (got ${s.placeholders?.length ?? 0})`);
  } else {
    for (const p of s.placeholders) {
      if (!PLACEHOLDER_RE.test(p)) {
        errors.push(`${label}: placeholder "${p}" must match [UPPERCASE_UNDERSCORE]`);
      }
      if (typeof s.skill_content_md !== "string" || !s.skill_content_md.includes(p)) {
        errors.push(`${label}: placeholder "${p}" missing verbatim from skill_content_md`);
      }
    }
  }

  if (!Array.isArray(s.faqs) || s.faqs.length !== 3) {
    errors.push(`${label}: faqs must have exactly 3 entries (got ${s.faqs?.length ?? 0})`);
  } else {
    for (const f of s.faqs) {
      if (!f?.question?.trim() || !f?.answer?.trim()) {
        errors.push(`${label}: faq entry missing question or answer`);
      }
    }
  }

  if (!Number.isInteger(s.copies_count) || s.copies_count !== 0) {
    errors.push(`${label}: copies_count must be integer 0 (got ${s.copies_count})`);
  }
  if (s.status !== "published") {
    errors.push(`${label}: status must be "published" (got "${s.status}")`);
  }
}

console.log(`Total extra skills: ${extraSkills.length}/100`);
console.log("Extra category counts:", extraCatCounts);

if (isFinal) {
  if (extraSkills.length !== 100) {
    errors.push(`Expected exactly 100 extra skills, got ${extraSkills.length}`);
  }
  for (const [cat, target] of Object.entries(EXPECTED_EXTRA_COUNTS)) {
    if (extraCatCounts[cat] !== target) {
      errors.push(`Category "${cat}" has ${extraCatCounts[cat]} extra skills, expected ${target}`);
    }
  }
  const grandTotals = {};
  let sumAll = 0;
  for (const cat of Object.keys(EXPECTED_EXTRA_COUNTS)) {
    grandTotals[cat] = (existingCatCounts[cat] || 0) + extraCatCounts[cat];
    sumAll += grandTotals[cat];
  }
  console.log(`Grand total live catalog (${sumAll}/310):`, grandTotals);
}

if (errors.length > 0) {
  console.error(`VALIDATION FAILED (${errors.length} error(s)):`);
  for (const e of errors) console.error(" - " + e);
  process.exit(1);
}

console.log("EXTRA VALIDATION PASSED: 0 errors.");
