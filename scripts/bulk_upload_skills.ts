/**
 * Bulk Upload Script for TechNova AI Skills Library (`skills` collection).
 *
 * Uses Firebase Admin SDK with Application Default Credentials (ADC).
 * Never hardcode or commit service account JSON keys into this repository.
 *
 * Prerequisites (run locally in your shell, NOT in production runtime):
 *   1. Install CLI dependency locally (or via npx):
 *        npm install --no-save firebase-admin
 *   2. Authenticate using Application Default Credentials:
 *        gcloud auth application-default login
 *      OR export GOOGLE_APPLICATION_CREDENTIALS=/path/to/your-key.json
 *   3. Set your target Firebase project ID (optional if ADC already binds one):
 *        export FIREBASE_PROJECT_ID=your-firebase-project-id
 *      Optional named database:
 *        export FIRESTORE_DATABASE_ID=your-database-id
 *
 * Usage:
 *   Dry run (default uploads 6 new New Year 2027 high-demand skills):
 *     npx --yes tsx scripts/bulk_upload_skills.ts --dry-run
 *
 *   Live upload 6 new 2027 skills:
 *     npx --yes tsx scripts/bulk_upload_skills.ts
 *
 *   Target dec26, extra100, original 200, top40, or all generated skills:
 *     npx --yes tsx scripts/bulk_upload_skills.ts --dataset=dec26
 *     npx --yes tsx scripts/bulk_upload_skills.ts --dataset=extra100
 *     npx --yes tsx scripts/bulk_upload_skills.ts --dataset=200
 *     npx --yes tsx scripts/bulk_upload_skills.ts --dataset=top40
 *     npx --yes tsx scripts/bulk_upload_skills.ts --dataset=all
 *
 *   Skip overwriting already-published documents (safe re-run):
 *     npx --yes tsx scripts/bulk_upload_skills.ts --skip-existing
 */

import fs from "node:fs";
import path from "node:path";
import { getApp, getApps, initializeApp, applicationDefault } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

interface SkillFaq {
  question: string;
  answer: string;
}

interface RawSkill {
  slug: string;
  title: string;
  short_description: string;
  category: string;
  target_tools: string[];
  activation_intro: string;
  skill_content_md: string;
  placeholders: string[];
  example_input: string;
  example_output: string;
  faqs: SkillFaq[];
  copies_count: number;
  status: "published" | "draft";
}

const VALID_CATEGORIES = new Set([
  "Coding & DevOps",
  "SEO & Marketing",
  "HR & Business",
  "Writing & Editorial",
  "Data Analysis & Spreadsheets",
  "AI Agents & Automation",
  "Meetings & Productivity",
  "E-Commerce & Sales",
  "Research & Fact-Checking",
  "Design, UX & Creative",
]);

const COLLECTION_NAME = "skills";
const BATCH_CHUNK_SIZE = 100;

type DatasetMode = "ny2027" | "dec26" | "top40" | "extra100" | "200" | "all";

function parseArgs(argv: string[]) {
  const dryRun = argv.includes("--dry-run");
  const skipExisting = argv.includes("--skip-existing");
  const limitArg = argv.find((arg) => arg.startsWith("--limit="));
  const limit = limitArg ? Number.parseInt(limitArg.slice("--limit=".length), 10) : null;
  if (limit !== null && (!Number.isInteger(limit) || limit <= 0)) {
    throw new Error(`Invalid --limit value: ${limitArg}`);
  }
  const datasetArg = argv.find((arg) => arg.startsWith("--dataset="));
  const datasetValue = (datasetArg ? datasetArg.slice("--dataset=".length) : "ny2027") as DatasetMode;
  if (
    datasetValue !== "ny2027" &&
    datasetValue !== "dec26" &&
    datasetValue !== "top40" &&
    datasetValue !== "extra100" &&
    datasetValue !== "200" &&
    datasetValue !== "all"
  ) {
    throw new Error(`Invalid --dataset value: "${datasetValue}" (expected ny2027, dec26, top40, extra100, 200, or all)`);
  }
  return { dryRun, skipExisting, limit, dataset: datasetValue };
}

function loadSkillsForDataset(dataset: DatasetMode): { skills: RawSkill[]; label: string } {
  const pathNy2027 = path.resolve(process.cwd(), "data", "newyear_2027_skills.json");
  const pathDec26 = path.resolve(process.cwd(), "data", "trending_skills_dec26_2026.json");
  const pathTop40 = path.resolve(process.cwd(), "data", "top_trending_skills_40.json");
  const path200 = path.resolve(process.cwd(), "data", "generated_skills_200.json");
  const pathExtra100 = path.resolve(process.cwd(), "data", "generated_skills_extra_100.json");

  const readJsonArray = (filePath: string): RawSkill[] => {
    if (!fs.existsSync(filePath)) {
      throw new Error(`Dataset not found at ${filePath}`);
    }
    const parsed = JSON.parse(fs.readFileSync(filePath, "utf-8"));
    if (!Array.isArray(parsed) || parsed.length === 0) {
      throw new Error(`Dataset at ${filePath} must be a non-empty JSON array`);
    }
    return parsed as RawSkill[];
  };

  if (dataset === "ny2027") {
    return { skills: readJsonArray(pathNy2027), label: "data/newyear_2027_skills.json" };
  }
  if (dataset === "dec26") {
    return { skills: readJsonArray(pathDec26), label: "data/trending_skills_dec26_2026.json" };
  }
  if (dataset === "top40") {
    return { skills: readJsonArray(pathTop40), label: "data/top_trending_skills_40.json" };
  }
  if (dataset === "extra100") {
    return { skills: readJsonArray(pathExtra100), label: "data/generated_skills_extra_100.json" };
  }
  if (dataset === "200") {
    return { skills: readJsonArray(path200), label: "data/generated_skills_200.json" };
  }
  return {
    skills: [
      ...readJsonArray(pathNy2027),
      ...readJsonArray(pathDec26),
      ...readJsonArray(pathTop40),
      ...readJsonArray(path200),
      ...readJsonArray(pathExtra100),
    ],
    label: "newyear_2027 + trending_skills_dec26 + top_trending_skills_40 + generated_skills_200 + generated_skills_extra_100",
  };
}

function validateSkill(skill: RawSkill, index: number): void {
  if (!skill.slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(skill.slug)) {
    throw new Error(`Skill #${index + 1} has invalid slug: "${skill.slug}"`);
  }
  if (!skill.title || typeof skill.title !== "string") {
    throw new Error(`Skill "${skill.slug}" is missing a valid title`);
  }
  if (!skill.short_description || skill.short_description.length >= 200) {
    throw new Error(
      `Skill "${skill.slug}" short_description must be non-empty and < 200 chars (got ${skill.short_description?.length ?? 0})`
    );
  }
  if (!VALID_CATEGORIES.has(skill.category)) {
    throw new Error(`Skill "${skill.slug}" has unrecognized category: "${skill.category}"`);
  }
  if (!Array.isArray(skill.placeholders) || skill.placeholders.length === 0) {
    throw new Error(`Skill "${skill.slug}" must include at least one placeholder`);
  }
  if (!Number.isInteger(skill.copies_count) || skill.copies_count !== 0) {
    throw new Error(`Skill "${skill.slug}" must initialize copies_count as integer 0`);
  }
  if (skill.status !== "published" && skill.status !== "draft") {
    throw new Error(`Skill "${skill.slug}" has invalid status: "${skill.status}"`);
  }
}

function initAdminFirestore() {
  const projectId =
    process.env.FIREBASE_PROJECT_ID ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
    process.env.GCLOUD_PROJECT ||
    undefined;

  const app = getApps().length
    ? getApp()
    : initializeApp({
        credential: applicationDefault(),
        ...(projectId ? { projectId } : {}),
      });

  const databaseId = process.env.FIRESTORE_DATABASE_ID?.trim();
  return databaseId ? getFirestore(app, databaseId) : getFirestore(app);
}

async function main() {
  const { dryRun, skipExisting, limit, dataset } = parseArgs(process.argv.slice(2));
  const { skills: rawSkills, label: datasetLabel } = loadSkillsForDataset(dataset);

  const seenSlugs = new Set<string>();
  for (let i = 0; i < rawSkills.length; i++) {
    const skill = rawSkills[i];
    validateSkill(skill, i);
    if (seenSlugs.has(skill.slug)) {
      throw new Error(`Duplicate slug detected in dataset: "${skill.slug}"`);
    }
    seenSlugs.add(skill.slug);
  }

  const skillsToProcess = limit ? rawSkills.slice(0, limit) : rawSkills;
  console.log(
    `Validated ${skillsToProcess.length} skill(s) [dataset=${dataset}] from ${datasetLabel}.`
  );

  if (dryRun) {
    const byCategory: Record<string, number> = {};
    for (const s of skillsToProcess) {
      byCategory[s.category] = (byCategory[s.category] ?? 0) + 1;
    }
    const batchCount = Math.ceil(skillsToProcess.length / BATCH_CHUNK_SIZE);
    console.log("Category breakdown:", byCategory);
    console.log(
      `DRY RUN complete: would write ${skillsToProcess.length} document(s) to "${COLLECTION_NAME}" across ${batchCount} batch(es) of up to ${BATCH_CHUNK_SIZE}.`
    );
    return;
  }

  const db = initAdminFirestore();
  const collectionRef = db.collection(COLLECTION_NAME);

  let queue = skillsToProcess;
  if (skipExisting) {
    const existingRefs = skillsToProcess.map((s) => collectionRef.doc(s.slug));
    const existingSnapshots = await db.getAll(...existingRefs);
    const existingIds = new Set(
      existingSnapshots.filter((snap) => snap.exists).map((snap) => snap.id)
    );
    queue = skillsToProcess.filter((s) => !existingIds.has(s.slug));
    console.log(`--skip-existing enabled: skipping ${existingIds.size} existing document(s).`);
  }

  if (queue.length === 0) {
    console.log("No new documents to upload. Exiting cleanly.");
    return;
  }

  let uploaded = 0;
  for (let offset = 0; offset < queue.length; offset += BATCH_CHUNK_SIZE) {
    const chunk = queue.slice(offset, offset + BATCH_CHUNK_SIZE);
    const batch = db.batch();

    for (const skill of chunk) {
      const docRef = collectionRef.doc(skill.slug);
      batch.set(
        docRef,
        {
          slug: skill.slug,
          title: skill.title,
          short_description: skill.short_description,
          category: skill.category,
          target_tools: skill.target_tools,
          activation_intro: skill.activation_intro,
          skill_content_md: skill.skill_content_md,
          placeholders: skill.placeholders,
          example_input: skill.example_input,
          example_output: skill.example_output,
          faqs: skill.faqs,
          copies_count: 0,
          status: "published",
          created_at: FieldValue.serverTimestamp(),
        },
        { merge: false }
      );
    }

    await batch.commit();
    uploaded += chunk.length;
    console.log(`Committed batch (${uploaded}/${queue.length} document(s) uploaded).`);
  }

  console.log(`SUCCESS: Uploaded ${uploaded} AI skill document(s) to Firestore "${COLLECTION_NAME}".`);
}

main().catch((err) => {
  console.error("Bulk upload failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
