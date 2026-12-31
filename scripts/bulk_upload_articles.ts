/**
 * Bulk Upload Script for TechNova AI Trending Articles (`articles` collection).
 *
 * Uses Firebase Admin SDK with Application Default Credentials (ADC).
 * Never hardcode or commit service account JSON keys into this repository.
 *
 * Prerequisites (run locally in your shell, NOT in production runtime):
 *   1. Install CLI dependency locally (or via --no-save):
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
 *   Dry run (default targets the 4 new Dec 31 / New Year 2027 flagship SEO articles):
 *     npx --yes tsx scripts/bulk_upload_articles.ts --dry-run
 *
 *   Upload target dataset (ny2027 | dec26 | dec23 | gsc5 | ustop5 | skills5 | top10x3 | us10 | trending6 | all):
 *     npx --yes tsx scripts/bulk_upload_articles.ts --dataset=ny2027
 *     npx --yes tsx scripts/bulk_upload_articles.ts --dataset=dec26
 *     npx --yes tsx scripts/bulk_upload_articles.ts --dataset=dec23
 *     npx --yes tsx scripts/bulk_upload_articles.ts --dataset=gsc5
 *     npx --yes tsx scripts/bulk_upload_articles.ts --dataset=ustop5
 *     npx --yes tsx scripts/bulk_upload_articles.ts --dataset=skills5
 *     npx --yes tsx scripts/bulk_upload_articles.ts --dataset=top10x3
 *     npx --yes tsx scripts/bulk_upload_articles.ts --dataset=us10
 *     npx --yes tsx scripts/bulk_upload_articles.ts --dataset=trending6
 *     npx --yes tsx scripts/bulk_upload_articles.ts --dataset=all
 *
 *   Skip overwriting already-published documents (safe re-run):
 *     npx --yes tsx scripts/bulk_upload_articles.ts --skip-existing
 */

import fs from "node:fs";
import path from "node:path";

interface RawArticle {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  author: {
    name: string;
    avatar: string;
    role?: string;
  };
  date: string;
  createdAt?: string;
  updatedAt?: string;
  readTime: string;
  rating?: number;
  featured?: boolean;
  status: "published" | "scheduled" | "draft";
  image: string;
  tags: string[];
  keyTakeaways?: string[];
  content: string;
}

const COLLECTION_NAME = "articles";
const BATCH_CHUNK_SIZE = 50;
const NY2027_PATH = path.resolve(process.cwd(), "data", "newyear_2027_articles.json");
const DEC26_PATH = path.resolve(process.cwd(), "data", "breaking_us_eu_dec26_2026.json");
const DEC23_PATH = path.resolve(process.cwd(), "data", "flagship_ai_updates_dec23_2026.json");
const GSC5_PATH = path.resolve(process.cwd(), "data", "gsc_expansion_5_dec_2026.json");
const USTOP5_PATH = path.resolve(process.cwd(), "data", "us_trending_5_dec_2026.json");
const SKILLS5_PATH = path.resolve(process.cwd(), "data", "specialty_skills_articles_dec_2026.json");
const TOP10X3_PATH = path.resolve(process.cwd(), "data", "top_10_tools_articles_dec_2026.json");
const US10_PATH = path.resolve(process.cwd(), "data", "us_ai_news_dec_2026.json");
const TRENDING6_PATH = path.resolve(process.cwd(), "data", "trending_articles_dec_2026.json");

type DatasetMode = "ny2027" | "dec26" | "dec23" | "gsc5" | "ustop5" | "skills5" | "top10x3" | "us10" | "trending6" | "all";

function parseArgs(argv: string[]) {
  const datasetArg = argv.find((arg) => arg.startsWith("--dataset="));
  const dataset = (datasetArg ? datasetArg.slice("--dataset=".length) : "ny2027") as DatasetMode;
  if (
    dataset !== "ny2027" &&
    dataset !== "dec26" &&
    dataset !== "dec23" &&
    dataset !== "gsc5" &&
    dataset !== "ustop5" &&
    dataset !== "skills5" &&
    dataset !== "top10x3" &&
    dataset !== "us10" &&
    dataset !== "trending6" &&
    dataset !== "all"
  ) {
    throw new Error(`Invalid --dataset value: "${dataset}" (expected ny2027, dec26, dec23, gsc5, ustop5, skills5, top10x3, us10, trending6, or all)`);
  }
  return {
    dryRun: argv.includes("--dry-run"),
    skipExisting: argv.includes("--skip-existing"),
    dataset,
  };
}

function readJsonArray(filePath: string): RawArticle[] {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Dataset not found at ${filePath}`);
  }
  const parsed = JSON.parse(fs.readFileSync(filePath, "utf-8"));
  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error(`Dataset at ${filePath} must be a non-empty JSON array`);
  }
  return parsed as RawArticle[];
}

function loadArticles(dataset: DatasetMode): { articles: RawArticle[]; label: string } {
  if (dataset === "ny2027") {
    return { articles: readJsonArray(NY2027_PATH), label: "data/newyear_2027_articles.json" };
  }
  if (dataset === "dec26") {
    return { articles: readJsonArray(DEC26_PATH), label: "data/breaking_us_eu_dec26_2026.json" };
  }
  if (dataset === "dec23") {
    return { articles: readJsonArray(DEC23_PATH), label: "data/flagship_ai_updates_dec23_2026.json" };
  }
  if (dataset === "gsc5") {
    return { articles: readJsonArray(GSC5_PATH), label: "data/gsc_expansion_5_dec_2026.json" };
  }
  if (dataset === "ustop5") {
    return { articles: readJsonArray(USTOP5_PATH), label: "data/us_trending_5_dec_2026.json" };
  }
  if (dataset === "skills5") {
    return { articles: readJsonArray(SKILLS5_PATH), label: "data/specialty_skills_articles_dec_2026.json" };
  }
  if (dataset === "top10x3") {
    return { articles: readJsonArray(TOP10X3_PATH), label: "data/top_10_tools_articles_dec_2026.json" };
  }
  if (dataset === "us10") {
    return { articles: readJsonArray(US10_PATH), label: "data/us_ai_news_dec_2026.json" };
  }
  if (dataset === "trending6") {
    return { articles: readJsonArray(TRENDING6_PATH), label: "data/trending_articles_dec_2026.json" };
  }
  return {
    articles: [
      ...readJsonArray(NY2027_PATH),
      ...readJsonArray(DEC26_PATH),
      ...readJsonArray(DEC23_PATH),
      ...readJsonArray(GSC5_PATH),
      ...readJsonArray(USTOP5_PATH),
      ...readJsonArray(SKILLS5_PATH),
      ...readJsonArray(TOP10X3_PATH),
      ...readJsonArray(US10_PATH),
      ...readJsonArray(TRENDING6_PATH),
    ],
    label: "newyear_2027 + breaking_us_eu_dec26 + flagship_ai_updates_dec23 + gsc_expansion_5 + us_trending_5 + specialty_skills + top_10_tools + us_ai_news + trending_articles",
  };
}

function validateArticle(article: RawArticle, index: number): void {
  if (!article.id || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(article.id)) {
    throw new Error(`Article #${index + 1} has invalid slug/id: "${article.id}"`);
  }
  if (!article.title || typeof article.title !== "string" || article.title.length > 75) {
    throw new Error(
      `Article "${article.id}" title must be non-empty and <= 75 chars (got ${article.title?.length ?? 0})`
    );
  }
  if (!article.excerpt || article.excerpt.length < 50 || article.excerpt.length > 165) {
    throw new Error(
      `Article "${article.id}" excerpt should be 50-165 chars (got ${article.excerpt?.length ?? 0})`
    );
  }
  if (!article.category || typeof article.category !== "string") {
    throw new Error(`Article "${article.id}" is missing category`);
  }
  if (!article.image || typeof article.image !== "string") {
    throw new Error(`Article "${article.id}" is missing cover image path`);
  }
  if (!article.content || article.content.length < 1000) {
    throw new Error(`Article "${article.id}" content appears too short (${article.content?.length ?? 0} chars)`);
  }
  if (!Array.isArray(article.tags) || article.tags.length === 0) {
    throw new Error(`Article "${article.id}" must include at least one tag`);
  }
  if (article.status !== "published" && article.status !== "scheduled" && article.status !== "draft") {
    throw new Error(`Article "${article.id}" has invalid status: "${article.status}"`);
  }
}

async function initAdminFirestore() {
  const { getApp, getApps, initializeApp, applicationDefault } = await import("firebase-admin/app");
  const { getFirestore, FieldValue } = await import("firebase-admin/firestore");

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
  return {
    db: databaseId ? getFirestore(app, databaseId) : getFirestore(app),
    FieldValue,
  };
}

async function main() {
  const { dryRun, skipExisting, dataset } = parseArgs(process.argv.slice(2));
  const { articles, label } = loadArticles(dataset);

  const seenIds = new Set<string>();
  for (let i = 0; i < articles.length; i++) {
    const article = articles[i];
    validateArticle(article, i);
    if (seenIds.has(article.id)) {
      throw new Error(`Duplicate article id detected: "${article.id}"`);
    }
    seenIds.add(article.id);
  }

  console.log(`Validated ${articles.length} article(s) [dataset=${dataset}] from ${label}.`);

  if (dryRun) {
    for (const a of articles) {
      console.log(`  - [${a.category}] ${a.id} ("${a.title}", ${a.title.length} chars, excerpt ${a.excerpt.length} chars)`);
    }
    console.log(
      `DRY RUN complete: would write ${articles.length} document(s) to "${COLLECTION_NAME}".`
    );
    return;
  }

  const { db, FieldValue } = await initAdminFirestore();
  const collectionRef = db.collection(COLLECTION_NAME);

  let queue = articles;
  if (skipExisting) {
    const existingRefs = articles.map((a) => collectionRef.doc(a.id));
    const existingSnapshots = await db.getAll(...existingRefs);
    const existingIds = new Set(
      existingSnapshots.filter((snap) => snap.exists).map((snap) => snap.id)
    );
    queue = articles.filter((a) => !existingIds.has(a.id));
    console.log(`--skip-existing enabled: skipping ${existingIds.size} existing document(s).`);
  }

  if (queue.length === 0) {
    console.log("No new articles to upload. Exiting cleanly.");
    return;
  }

  let uploaded = 0;
  for (let offset = 0; offset < queue.length; offset += BATCH_CHUNK_SIZE) {
    const chunk = queue.slice(offset, offset + BATCH_CHUNK_SIZE);
    const batch = db.batch();

    for (const article of chunk) {
      const docRef = collectionRef.doc(article.id);
      batch.set(
        docRef,
        {
          ...article,
          createdAt: article.createdAt ? new Date(article.createdAt) : FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: false }
      );
    }

    await batch.commit();
    uploaded += chunk.length;
    console.log(`Committed batch (${uploaded}/${queue.length} article(s) uploaded).`);
  }

  console.log(`SUCCESS: Uploaded ${uploaded} article document(s) to Firestore "${COLLECTION_NAME}".`);
}

main().catch((err) => {
  console.error("Bulk upload failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
