import { db } from './firebase';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { ARTICLES, TOOLS, NEWS, CATEGORIES } from './data';
import trendingArticlesDec2026 from '../data/trending_articles_dec_2026.json';
import usAiNewsDec2026 from '../data/us_ai_news_dec_2026.json';
import top10ToolsDec2026 from '../data/top_10_tools_articles_dec_2026.json';
import specialtySkillsDec2026 from '../data/specialty_skills_articles_dec_2026.json';
import usTrending5Dec2026 from '../data/us_trending_5_dec_2026.json';
import gscExpansion5Dec2026 from '../data/gsc_expansion_5_dec_2026.json';
import flagshipAiUpdatesDec23_2026 from '../data/flagship_ai_updates_dec23_2026.json';
import breakingUsEuDec26_2026 from '../data/breaking_us_eu_dec26_2026.json';
import newYear2027Articles from '../data/newyear_2027_articles.json';
import { ArticleItem, ToolItem, NewsItem, TimestampLike } from './admin-store';

const STATIC_ARTICLES = [
  ...(newYear2027Articles as unknown as ArticleItem[]),
  ...(breakingUsEuDec26_2026 as unknown as ArticleItem[]),
  ...(flagshipAiUpdatesDec23_2026 as unknown as ArticleItem[]),
  ...(gscExpansion5Dec2026 as unknown as ArticleItem[]),
  ...(usTrending5Dec2026 as unknown as ArticleItem[]),
  ...(specialtySkillsDec2026 as unknown as ArticleItem[]),
  ...(top10ToolsDec2026 as unknown as ArticleItem[]),
  ...(usAiNewsDec2026 as unknown as ArticleItem[]),
  ...(trendingArticlesDec2026 as unknown as ArticleItem[]),
  ...(ARTICLES as unknown as ArticleItem[]),
];

export const PRIMARY_EDITOR = {
  name: 'Daniel Mercer',
  slug: 'daniel-mercer',
  role: 'Founder & Managing Editor',
  avatar: '/logo.png',
  url: 'https://www.technova-ai.online/author/daniel-mercer',
  email: 'contact@technova-ai.online',
  bio: 'Founder & Managing Editor of TechNova AI. Covers AI models, developer workflows, cybersecurity, and software tooling with analysis grounded in official documentation, changelogs, and published benchmarks.',
} as const;

export const THIN_ARTICLE_WORD_THRESHOLD = 500;

export function getArticleWordCount(content?: string): number {
  if (!content) return 0;
  const plain = content
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z0-9#]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!plain) return 0;
  return plain.split(' ').filter(Boolean).length;
}

export function isThinArticle(article: Pick<ArticleItem, 'content'>): boolean {
  return getArticleWordCount(article.content) < THIN_ARTICLE_WORD_THRESHOLD;
}

export function normalizeArticleAuthor(article: ArticleItem): ArticleItem {
  return {
    ...article,
    author: {
      name: PRIMARY_EDITOR.name,
      avatar: PRIMARY_EDITOR.avatar,
      bio: PRIMARY_EDITOR.bio,
    } as ArticleItem['author'],
  };
}

function parseTimestampLike(val?: TimestampLike): number {
  if (!val) return 0;
  if (val instanceof Date) {
    const t = val.getTime();
    return !isNaN(t) && t > 0 ? t : 0;
  }
  if (typeof val === 'object') {
    if (typeof val.toMillis === 'function') return val.toMillis();
    if (typeof val.seconds === 'number') return val.seconds * 1000;
    if (val.timestampValue) {
      const t = new Date(val.timestampValue).getTime();
      if (!isNaN(t) && t > 0) return t;
    }
    return 0;
  }
  const t = new Date(val).getTime();
  return !isNaN(t) && t > 0 ? t : 0;
}

export function getArticleTimestamp(
  article: ArticleItem & { updatedAt?: TimestampLike; createdAt?: TimestampLike }
): number {
  const updated = parseTimestampLike(article.updatedAt);
  if (updated > 0) return updated;
  const created = parseTimestampLike(article.createdAt);
  if (created > 0) return created;
  if (article.date) {
    const t = new Date(article.date).getTime();
    if (!isNaN(t) && t > 0) return t;
  }
  return 0;
}

export function sortArticlesByNewest<T extends ArticleItem>(articles: T[]): T[] {
  return [...articles].sort((a, b) => getArticleTimestamp(b) - getArticleTimestamp(a));
}

export function isArticlePublished(article: ArticleItem): boolean {
  if (article.status === 'draft') return false;
  // If explicitly published, it is ALWAYS published immediately
  if (article.status === 'published') return true;
  // If scheduled, only suppress from automated listings (homepage, RSS) until scheduled time
  if (article.status === 'scheduled') {
    if (article.scheduledFor) {
      const scheduledTime = new Date(article.scheduledFor).getTime();
      if (!isNaN(scheduledTime) && Date.now() < scheduledTime) {
        return false;
      }
    }
  }
  return true;
}

export function isIndexableArticle(article: ArticleItem): boolean {
  return isArticlePublished(article) && !isThinArticle(article);
}

const SEO_OPTIMIZED_SLUGS = new Set([
  'top-10-ai-trends-us-tech-november-2026',
  'ai-cybersecurity-agentic-soc-crowdstrike-microsoft-copilot',
  'building-autonomous-ai-workflows-with-model-context-protocol',
  '10-ai-models-for-video-generation-changing-content-creation',
  'top-10-ai-services-revolutionizing-the-tech-landscape-in-the-usa',
  'sam-altman-you-dont-need-to-write-prompts-anymore',
  'top-30-ai-news-october-2026',
  'top-15-vpn-in-2026',
  'ai-in-us-universities-detector-bans-reversed',
  'webassembly-is-it-replacing-javascript',
  'why-rust-loved-programming-language',
  ...(trendingArticlesDec2026 as Array<{ id: string }>).map((a) => a.id),
  ...(usAiNewsDec2026 as Array<{ id: string }>).map((a) => a.id),
  ...(top10ToolsDec2026 as Array<{ id: string }>).map((a) => a.id),
  ...(specialtySkillsDec2026 as Array<{ id: string }>).map((a) => a.id),
  ...(usTrending5Dec2026 as Array<{ id: string }>).map((a) => a.id),
  ...(gscExpansion5Dec2026 as Array<{ id: string }>).map((a) => a.id),
  ...(flagshipAiUpdatesDec23_2026 as Array<{ id: string }>).map((a) => a.id),
  ...(breakingUsEuDec26_2026 as Array<{ id: string }>).map((a) => a.id),
  ...(newYear2027Articles as Array<{ id: string }>).map((a) => a.id),
]);

// Consolidated duplicate slugs permanently 301-redirected in next.config.ts
const REDIRECTED_DUPLICATE_SLUGS = new Set([
  'top-10-ai-trends-shaping-us-tech-late-2026',
  'sam-altman-prompt-engineering-dead-autonomous-agents',
  'building-production-ai-workflows-with-mcp',
  'sora-2-vs-runway-gen4-vs-kling-video-generation-showdown',
  'ai-video-generation-masterclass',
  'ai-agentic-soc-crowdstrike-microsoft-sentinel-2026',
  'best-vpn-2026',
  'webassembly-wasm-explained',
  'rust-systems-programming-2026',
]);

let cachedAllArticles: ArticleItem[] | null = null;
let cachedAt = 0;
const CACHE_TTL_MS = 5 * 60 * 1000; // 5-minute memory cache to prevent exhausting Firestore 50k/day free read quota

export async function getLiveArticles(options?: { includeUnpublished?: boolean }): Promise<ArticleItem[]> {
  const includeUnpublished = Boolean(options?.includeUnpublished);
  const now = Date.now();

  if (typeof window === 'undefined' && cachedAllArticles && now - cachedAt < CACHE_TTL_MS) {
    return includeUnpublished ? cachedAllArticles : cachedAllArticles.filter(isArticlePublished);
  }

  const staticMap = new Map<string, ArticleItem>();
  for (const art of STATIC_ARTICLES) {
    if (art.id && !staticMap.has(art.id)) {
      staticMap.set(art.id, normalizeArticleAuthor(art));
    }
  }

  if (db) {
    try {
      const colRef = collection(db, 'articles');
      const snap = await getDocs(colRef);
    if (!snap.empty) {
      const firestoreArticles = snap.docs
        .map((d) => {
          const data = d.data() as ArticleItem;
          if (SEO_OPTIMIZED_SLUGS.has(data.id) && staticMap.has(data.id)) {
            const st = staticMap.get(data.id)!;
            return normalizeArticleAuthor({
              ...data,
              title: st.title,
              excerpt: st.excerpt,
              content: st.content,
              readTime: st.readTime,
            });
          }
          return normalizeArticleAuthor(data);
        })
        .filter((a) => !REDIRECTED_DUPLICATE_SLUGS.has(a.id));
      const firestoreIds = new Set(firestoreArticles.map((a) => a.id));
      const remainingStatic = Array.from(staticMap.values()).filter(
        (a) => !firestoreIds.has(a.id) && !REDIRECTED_DUPLICATE_SLUGS.has(a.id)
      );
      const combined = [...firestoreArticles, ...remainingStatic];
      const uniqueMap = new Map<string, ArticleItem>();
      for (const art of combined) {
        if (art.id && !uniqueMap.has(art.id)) {
          uniqueMap.set(art.id, normalizeArticleAuthor(art));
        }
      }
      const sorted = sortArticlesByNewest(Array.from(uniqueMap.values()));
      if (typeof window === 'undefined') {
        cachedAllArticles = sorted;
        cachedAt = now;
      }
      return includeUnpublished ? sorted : sorted.filter(isArticlePublished);
    }
    } catch (error) {
      console.warn('getLiveArticles fallback to static:', error);
    }
  }
  const sorted = sortArticlesByNewest(Array.from(staticMap.values()));
  if (typeof window === 'undefined') {
    cachedAllArticles = sorted;
    cachedAt = now;
  }
  return includeUnpublished ? sorted : sorted.filter(isArticlePublished);
}

export async function getLiveArticleById(id: string, options?: { allowUnpublished?: boolean }): Promise<ArticleItem | null> {
  const staticRaw = STATIC_ARTICLES.find((a) => a.id === id) || null;
  const staticFound = staticRaw ? normalizeArticleAuthor(staticRaw) : null;

  // Use the in-memory cache first if warm to save Firestore reads
  if (typeof window === 'undefined' && cachedAllArticles && Date.now() - cachedAt < CACHE_TTL_MS) {
    const cachedMatch = cachedAllArticles.find((a) => a.id === id);
    if (cachedMatch) {
      if (cachedMatch.status === 'draft' && !options?.allowUnpublished) return null;
      return normalizeArticleAuthor(cachedMatch);
    }
  }

  let article: ArticleItem | null = null;

  if (db) {
    try {
      const docRef = doc(db, 'articles', id);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        article = snap.data() as ArticleItem;
        if (article && SEO_OPTIMIZED_SLUGS.has(id) && staticFound) {
          article = {
            ...article,
            title: staticFound.title,
            excerpt: staticFound.excerpt,
            content: staticFound.content,
            readTime: staticFound.readTime,
          };
        }
      }
    } catch (error) {
      console.warn(`getLiveArticleById(${id}) fallback:`, error);
    }
  }

  if (!article) {
    article = staticFound;
  }

  if (!article) return null;

  // Only hide from public viewing if the article is strictly an unfinished draft
  if (article.status === 'draft' && !options?.allowUnpublished) {
    return null;
  }

  return normalizeArticleAuthor(article);
}

export async function getLiveTools(): Promise<ToolItem[]> {
  if (db) {
    try {
      const colRef = collection(db, 'tools');
      const snap = await getDocs(colRef);
      if (!snap.empty) {
        const firestoreTools = snap.docs.map((d) => d.data() as ToolItem);
        const firestoreIds = new Set(firestoreTools.map((t) => t.id));
        const remainingStatic = (TOOLS as ToolItem[]).filter((t) => !firestoreIds.has(t.id));
        return [...firestoreTools, ...remainingStatic];
      }
    } catch (error) {
      console.warn('getLiveTools fallback to static:', error);
    }
  }
  return TOOLS as ToolItem[];
}

export async function getLiveNews(): Promise<NewsItem[]> {
  if (db) {
    try {
      const colRef = collection(db, 'news');
      const snap = await getDocs(colRef);
      if (!snap.empty) {
        const firestoreNews = snap.docs.map((d) => d.data() as NewsItem);
        const firestoreIds = new Set(firestoreNews.map((n) => n.id));
        const remainingStatic = (NEWS as NewsItem[]).filter((n) => !firestoreIds.has(n.id));
        return [...firestoreNews, ...remainingStatic];
      }
    } catch (error) {
      console.warn('getLiveNews fallback to static:', error);
    }
  }
  return NEWS as NewsItem[];
}

export function getCategoriesWithCounts(articles: ArticleItem[]) {
  const counts: Record<string, number> = {};
  for (const art of articles) {
    if (art.category) {
      counts[art.category] = (counts[art.category] || 0) + 1;
    }
  }
  return CATEGORIES.map((cat) => ({
    ...cat,
    count: counts[cat.id] || 0,
  }));
}
