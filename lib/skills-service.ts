import {
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from './firebase';
import {
  LEGACY_CATEGORY_MAP,
  SKILL_CATEGORIES,
  STARTER_SKILLS,
  SkillCategory,
  SkillFaq,
  SkillItem,
} from './skills-data';
import generatedSkillsJson from '@/data/generated_skills_200.json';
import generatedExtraSkillsJson from '@/data/generated_skills_extra_100.json';
import topTrendingSkills40Json from '@/data/top_trending_skills_40.json';
import trendingSkillsDec26Json from '@/data/trending_skills_dec26_2026.json';
import newYear2027SkillsJson from '@/data/newyear_2027_skills.json';
import { toIsoDate } from './utils';

const CACHE_TTL_MS = 5 * 60 * 1000; // 5-minute server memory cache to protect Spark free tier
let cachedPublishedSkills: SkillItem[] | null = null;
let cachedAt = 0;

function isValidCategory(value: unknown): value is SkillCategory {
  return typeof value === 'string' && (SKILL_CATEGORIES as readonly string[]).includes(value);
}

function resolveCategory(value: unknown): SkillCategory {
  if (isValidCategory(value)) return value;
  if (typeof value === 'string' && value in LEGACY_CATEGORY_MAP) {
    return LEGACY_CATEGORY_MAP[value];
  }
  return 'Coding & DevOps';
}

/**
 * Safely normalizes any Firestore or JSON document into a strictly typed,
 * SSR-serializable SkillItem with an explicit integer copies_count.
 */
function normalizeSkillDocument(raw: Record<string, unknown>, fallbackSlug: string): SkillItem | null {
  const slug = typeof raw.slug === 'string' && raw.slug.trim() ? raw.slug.trim() : fallbackSlug;
  const title = typeof raw.title === 'string' ? raw.title.trim() : '';
  const status = raw.status === 'published' ? 'published' : 'draft';

  if (!slug || !title || status !== 'published') {
    return null;
  }

  const category = resolveCategory(raw.category);
  const targetTools = Array.isArray(raw.target_tools)
    ? raw.target_tools.filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
    : ['Gemini', 'Claude', 'ChatGPT'];

  const placeholders = Array.isArray(raw.placeholders)
    ? raw.placeholders.filter((p): p is string => typeof p === 'string' && p.trim().length > 0)
    : [];

  const faqs: SkillFaq[] = Array.isArray(raw.faqs)
    ? raw.faqs
        .filter(
          (f): f is SkillFaq =>
            Boolean(f) &&
            typeof (f as SkillFaq).question === 'string' &&
            typeof (f as SkillFaq).answer === 'string'
        )
        .map((f) => ({
          question: f.question.trim(),
          answer: f.answer.trim(),
        }))
    : [];

  const rawCount = typeof raw.copies_count === 'number' && Number.isFinite(raw.copies_count)
    ? Math.max(0, Math.floor(raw.copies_count))
    : 0;

  return {
    slug,
    title,
    short_description: typeof raw.short_description === 'string' ? raw.short_description.trim() : '',
    category,
    target_tools: targetTools.length > 0 ? targetTools : ['Gemini', 'Claude'],
    activation_intro: typeof raw.activation_intro === 'string' ? raw.activation_intro : '',
    skill_content_md: typeof raw.skill_content_md === 'string' ? raw.skill_content_md : '',
    placeholders,
    example_input: typeof raw.example_input === 'string' ? raw.example_input : '',
    example_output: typeof raw.example_output === 'string' ? raw.example_output : '',
    faqs,
    copies_count: rawCount,
    status: 'published',
    created_at: toIsoDate(raw.created_at) || new Date('2026-11-01T00:00:00.000Z').toISOString(),
  };
}

function getLocalFallbackSkills(): SkillItem[] {
  const combined: SkillItem[] = [];
  const seen = new Set<string>();

  for (const starter of STARTER_SKILLS) {
    if (starter.status === 'published' && !seen.has(starter.slug)) {
      seen.add(starter.slug);
      combined.push({
        ...starter,
        copies_count: Math.max(0, Math.floor(starter.copies_count || 0)),
      });
    }
  }

  const mergeJsonList = (entries: unknown) => {
    if (!Array.isArray(entries)) return;
    for (let i = 0; i < entries.length; i++) {
      const raw = entries[i];
      if (!raw || typeof raw !== 'object') continue;
      const obj = raw as Record<string, unknown>;
      const normalized = normalizeSkillDocument(obj, typeof obj.slug === 'string' ? obj.slug : '');
      if (normalized && !seen.has(normalized.slug)) {
        seen.add(normalized.slug);
        combined.push(normalized);
      }
    }
  };

  mergeJsonList(newYear2027SkillsJson);
  mergeJsonList(trendingSkillsDec26Json);
  mergeJsonList(topTrendingSkills40Json);
  mergeJsonList(generatedSkillsJson);
  mergeJsonList(generatedExtraSkillsJson);

  return combined;
}

/**
 * Deterministic round-robin interleaving across the 10 categories so the
 * initial 24 cards showcase balanced breadth across every domain while
 * keeping SSR and client order 100% identical.
 */
function interleaveByCategory(skills: SkillItem[]): SkillItem[] {
  const buckets = new Map<SkillCategory, SkillItem[]>();
  for (const cat of SKILL_CATEGORIES) {
    buckets.set(cat, []);
  }
  for (const skill of skills) {
    const bucket = buckets.get(skill.category);
    if (bucket) {
      bucket.push(skill);
    } else {
      buckets.set(skill.category, [skill]);
    }
  }
  // Stable deterministic ordering within each category bucket
  for (const bucket of buckets.values()) {
    bucket.sort((a, b) => a.title.localeCompare(b.title));
  }

  const ordered: SkillItem[] = [];
  const categoryList = Array.from(buckets.values());
  let round = 0;
  let added = true;
  while (added) {
    added = false;
    for (const bucket of categoryList) {
      if (round < bucket.length) {
        ordered.push(bucket[round]);
        added = true;
      }
    }
    round += 1;
  }
  return ordered;
}

/**
 * Fetches all published skills from Firestore (`status == 'published'`) with
 * a 5-minute server-side memory cache and automatic fallback combining the
 * 10 starter skills, data/newyear_2027_skills.json, data/trending_skills_dec26_2026.json,
 * data/top_trending_skills_40.json, data/generated_skills_200.json,
 * and data/generated_skills_extra_100.json (366 total).
 */
export async function getPublishedSkills(): Promise<SkillItem[]> {
  const now = Date.now();
  if (typeof window === 'undefined' && cachedPublishedSkills && now - cachedAt < CACHE_TTL_MS) {
    return cachedPublishedSkills;
  }

  const skillMap = new Map<string, SkillItem>();
  for (const fallback of getLocalFallbackSkills()) {
    skillMap.set(fallback.slug, fallback);
  }

  if (db) {
    try {
      const q = query(collection(db, 'skills'), where('status', '==', 'published'));
      const snap = await getDocs(q);
      if (!snap.empty) {
        for (const docSnap of snap.docs) {
          const normalized = normalizeSkillDocument(
            docSnap.data() as Record<string, unknown>,
            docSnap.id
          );
          if (normalized) {
            skillMap.set(normalized.slug, normalized);
          }
        }
      }
    } catch (error) {
      console.warn('getPublishedSkills fallback to local catalog:', error);
    }
  }

  const sorted = interleaveByCategory(Array.from(skillMap.values()));

  if (typeof window === 'undefined') {
    cachedPublishedSkills = sorted;
    cachedAt = now;
  }

  return sorted;
}

/**
 * Fetches a single published skill by slug (O(1) document ID lookup).
 * Returns null for unknown slugs or draft skills so the route renders 404.
 */
export async function getPublishedSkillBySlug(slug: string): Promise<SkillItem | null> {
  const cleanSlug = (slug || '').trim().toLowerCase();
  if (!cleanSlug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(cleanSlug)) {
    return null;
  }

  // Check warm server memory cache first to conserve Firestore reads
  if (typeof window === 'undefined' && cachedPublishedSkills && Date.now() - cachedAt < CACHE_TTL_MS) {
    const cached = cachedPublishedSkills.find((s) => s.slug === cleanSlug);
    if (cached && cached.status === 'published') {
      return cached;
    }
  }

  // Direct O(1) Firestore lookup by document ID (= slug)
  if (db) {
    try {
      const snap = await getDoc(doc(db, 'skills', cleanSlug));
      if (snap.exists()) {
        const raw = snap.data() as Record<string, unknown>;
        // Strictly block drafts even if a matching fallback slug existed
        if (raw.status !== 'published') {
          return null;
        }
        const normalized = normalizeSkillDocument(raw, snap.id);
        if (normalized) {
          return normalized;
        }
      }
    } catch (error) {
      console.warn(`getPublishedSkillBySlug(${cleanSlug}) fallback:`, error);
    }
  }

  const fallbackMatch = getLocalFallbackSkills().find(
    (s) => s.slug === cleanSlug && s.status === 'published'
  );
  return fallbackMatch
    ? { ...fallbackMatch, copies_count: Math.max(0, Math.floor(fallbackMatch.copies_count || 0)) }
    : null;
}

/**
 * Derives up to `limit` related skills directly from the already-cached catalog
 * (same category prioritized, zero additional Firestore queries).
 */
export function getRelatedSkills(
  currentSkill: SkillItem,
  allSkills: SkillItem[],
  limit = 3
): SkillItem[] {
  const others = allSkills.filter((s) => s.slug !== currentSkill.slug);
  const sameCategory = others.filter((s) => s.category === currentSkill.category);
  const differentCategory = others.filter((s) => s.category !== currentSkill.category);
  return [...sameCategory, ...differentCategory].slice(0, limit);
}

/**
 * Atomically increments `copies_count` by +1 in Firestore, guarded by
 * `sessionStorage` so each browser session writes at most once per skill.
 */
export async function incrementSkillCopyCount(slug: string): Promise<boolean> {
  if (typeof window === 'undefined' || !slug) {
    return false;
  }

  const storageKey = `technova_skill_copied_${slug}`;
  try {
    if (window.sessionStorage.getItem(storageKey) === '1') {
      return false;
    }
    window.sessionStorage.setItem(storageKey, '1');
  } catch {
    // Private browsing or blocked storage; still allow single optimistic increment
  }

  if (!db) {
    return true;
  }

  try {
    await updateDoc(doc(db, 'skills', slug), {
      copies_count: increment(1),
    });
    return true;
  } catch (error) {
    // Non-blocking: copy succeeded in clipboard even if doc is fallback-only or offline
    console.warn(`Skill copy counter sync skipped for ${slug}:`, error);
    return true;
  }
}

/**
 * Formats the complete copy-ready prompt string combining activation_intro
 * and skill_content_md with optional user-filled placeholder values.
 */
export function buildCopyReadyPrompt(
  activationIntro: string,
  skillContentMd: string,
  placeholderValues?: Record<string, string>
): string {
  let resolvedContent = skillContentMd;

  if (placeholderValues) {
    for (const [token, val] of Object.entries(placeholderValues)) {
      const trimmed = val.trim();
      if (trimmed.length > 0 && token) {
        resolvedContent = resolvedContent.split(token).join(trimmed);
      }
    }
  }

  const intro = activationIntro.trim();
  if (!intro) {
    return resolvedContent.trim();
  }

  return `${intro}\n\n---\n${resolvedContent.trim()}`;
}
