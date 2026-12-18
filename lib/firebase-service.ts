'use client';

import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp,
  deleteField,
} from 'firebase/firestore';
import { db } from './firebase';
import {
  ArticleItem,
  ToolItem,
  NewsItem,
  ToolSubmission,
  ContactMessage,
  SiteSettings,
} from './admin-store';
import { ARTICLES, TOOLS, NEWS } from './data';
import { removeUndefined } from './utils';

export const FirebaseService = {
  // Articles
  async getArticles(): Promise<ArticleItem[]> {
    if (!db) return [];
    try {
      const colRef = collection(db, 'articles');
      const snap = await getDocs(colRef);
      if (snap.empty) return [];
      return snap.docs.map((d) => d.data() as ArticleItem);
    } catch (error) {
      console.warn('Firestore getArticles warning (using local fallback):', error);
      return [];
    }
  },

  async saveArticle(article: ArticleItem): Promise<void> {
    if (!db) {
      console.warn('Firebase is not configured; article saved locally only.');
      return;
    }
    try {
      if (!article || !article.id) {
        throw new Error('Article ID is required to save article.');
      }
      const docRef = doc(db, 'articles', article.id);
      const rawPayload: Record<string, any> = {
        ...article,
        updatedAt: serverTimestamp(),
        createdAt: (article as any).createdAt || serverTimestamp(),
      };
      // If article is explicitly published, ensure any scheduled timestamp is cleanly removed from Firestore
      if (article.status === 'published' && !article.scheduledFor) {
        rawPayload.scheduledFor = deleteField();
      }
      const cleanedPayload = removeUndefined(rawPayload);
      await setDoc(docRef, cleanedPayload, { merge: true });
    } catch (error) {
      console.error('Firestore saveArticle error:', error);
      throw error;
    }
  },

  async deleteArticle(id: string): Promise<void> {
    if (!db) return;
    try {
      await deleteDoc(doc(db, 'articles', id));
    } catch (error) {
      console.error('Firestore deleteArticle error:', error);
      throw error;
    }
  },

  // Tools
  async getTools(): Promise<ToolItem[]> {
    if (!db) return [];
    try {
      const colRef = collection(db, 'tools');
      const snap = await getDocs(colRef);
      if (snap.empty) return [];
      return snap.docs.map((d) => d.data() as ToolItem);
    } catch (error) {
      console.warn('Firestore getTools warning (using local fallback):', error);
      return [];
    }
  },

  async saveTool(tool: ToolItem): Promise<void> {
    if (!db) return;
    try {
      const docRef = doc(db, 'tools', tool.id);
      const cleanedPayload = removeUndefined({ ...tool, updatedAt: serverTimestamp() });
      await setDoc(docRef, cleanedPayload, { merge: true });
    } catch (error) {
      console.error('Firestore saveTool error:', error);
      throw error;
    }
  },

  async deleteTool(id: string): Promise<void> {
    if (!db) return;
    try {
      await deleteDoc(doc(db, 'tools', id));
    } catch (error) {
      console.error('Firestore deleteTool error:', error);
      throw error;
    }
  },

  // News
  async getNews(): Promise<NewsItem[]> {
    if (!db) return [];
    try {
      const colRef = collection(db, 'news');
      const snap = await getDocs(colRef);
      if (snap.empty) return [];
      return snap.docs.map((d) => d.data() as NewsItem);
    } catch (error) {
      console.warn('Firestore getNews warning:', error);
      return [];
    }
  },

  async saveNews(item: NewsItem): Promise<void> {
    if (!db) return;
    try {
      const docRef = doc(db, 'news', item.id);
      const cleanedPayload = removeUndefined({ ...item, updatedAt: serverTimestamp() });
      await setDoc(docRef, cleanedPayload, { merge: true });
    } catch (error) {
      console.error('Firestore saveNews error:', error);
      throw error;
    }
  },

  async deleteNews(id: string): Promise<void> {
    if (!db) return;
    try {
      await deleteDoc(doc(db, 'news', id));
    } catch (error) {
      console.error('Firestore deleteNews error:', error);
      throw error;
    }
  },

  // Submissions
  async getSubmissions(): Promise<ToolSubmission[]> {
    if (!db) return [];
    try {
      const colRef = collection(db, 'submissions');
      const snap = await getDocs(colRef);
      if (snap.empty) return [];
      return snap.docs.map((d) => d.data() as ToolSubmission);
    } catch (error) {
      console.warn('Firestore getSubmissions warning:', error);
      return [];
    }
  },

  async saveSubmission(submission: ToolSubmission): Promise<void> {
    if (!db) return;
    try {
      const id = `${submission.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`;
      const docRef = doc(db, 'submissions', id);
      const cleanedPayload = removeUndefined({ ...submission, createdAt: serverTimestamp() });
      await setDoc(docRef, cleanedPayload);
    } catch (error) {
      console.error('Firestore saveSubmission error:', error);
    }
  },

  // Subscribers
  async getSubscribers(): Promise<{ email: string; date: string }[]> {
    if (!db) return [];
    try {
      const colRef = collection(db, 'subscribers');
      const snap = await getDocs(colRef);
      if (snap.empty) return [];
      return snap.docs.map((d) => d.data() as { email: string; date: string });
    } catch (error) {
      console.warn('Firestore getSubscribers warning:', error);
      return [];
    }
  },

  async addSubscriber(email: string): Promise<void> {
    if (!db) return;
    try {
      const id = email.replace(/[^a-zA-Z0-9]/g, '_');
      const docRef = doc(db, 'subscribers', id);
      await setDoc(docRef, { email, date: new Date().toISOString().split('T')[0], createdAt: serverTimestamp() }, { merge: true });
    } catch (error) {
      console.error('Firestore addSubscriber error:', error);
    }
  },

  async deleteSubscriber(email: string): Promise<void> {
    if (!db) return;
    try {
      const id = email.replace(/[^a-zA-Z0-9]/g, '_');
      await deleteDoc(doc(db, 'subscribers', id));
    } catch (error) {
      console.error('Firestore deleteSubscriber error:', error);
    }
  },

  // Settings
  async getSettings(): Promise<SiteSettings | null> {
    if (!db) return null;
    try {
      const docRef = doc(db, 'settings', 'site');
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        return snap.data() as SiteSettings;
      }
      return null;
    } catch (error) {
      console.warn('Firestore getSettings warning:', error);
      return null;
    }
  },

  async saveSettings(settings: SiteSettings): Promise<void> {
    if (!db) return;
    try {
      const docRef = doc(db, 'settings', 'site');
      const cleanedPayload = removeUndefined({ ...settings, updatedAt: serverTimestamp() });
      await setDoc(docRef, cleanedPayload, { merge: true });
    } catch (error) {
      console.error('Firestore saveSettings error:', error);
      throw error;
    }
  },

  // Contact Messages
  async getContactMessages(): Promise<ContactMessage[]> {
    if (!db) return [];
    try {
      const colRef = collection(db, 'contact_messages');
      const snap = await getDocs(colRef);
      if (snap.empty) return [];
      const messages = snap.docs.map((d) => d.data() as ContactMessage);
      return messages.sort(
        (a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime()
      );
    } catch (error) {
      console.warn('Firestore getContactMessages warning:', error);
      return [];
    }
  },

  async saveContactMessage(msg: ContactMessage): Promise<void> {
    if (!db) {
      console.warn('Firebase is not configured; contact message not persisted to Firestore.');
      return;
    }
    try {
      if (!msg || !msg.id) {
        throw new Error('Message ID is required');
      }
      const docRef = doc(db, 'contact_messages', msg.id);
      const cleaned = removeUndefined({
        ...msg,
        updatedAt: serverTimestamp(),
        createdAt: serverTimestamp(),
      });
      await setDoc(docRef, cleaned, { merge: true });
    } catch (error) {
      console.error('Firestore saveContactMessage error:', error);
      throw error;
    }
  },

  async updateContactMessageStatus(id: string, status: string): Promise<void> {
    if (!db) return;
    try {
      const docRef = doc(db, 'contact_messages', id);
      await setDoc(docRef, { status, updatedAt: serverTimestamp() }, { merge: true });
    } catch (error) {
      console.error('Firestore updateContactMessageStatus error:', error);
      throw error;
    }
  },

  async deleteContactMessage(id: string): Promise<void> {
    if (!db) return;
    try {
      await deleteDoc(doc(db, 'contact_messages', id));
    } catch (error) {
      console.error('Firestore deleteContactMessage error:', error);
      throw error;
    }
  },

  // One-Click Bulk Seeder: Copies all articles, tools, and news into Firestore
  async seedAllData(): Promise<{ articles: number; tools: number; news: number }> {
    if (!db) {
      throw new Error('Firebase is not configured. Set NEXT_PUBLIC_FIREBASE_* environment variables to sync data.');
    }
    let artCount = 0;
    let toolCount = 0;
    let newsCount = 0;

    // Articles
    for (const art of ARTICLES) {
      try {
        const cleaned = removeUndefined({
          ...art,
          updatedAt: serverTimestamp(),
        });
        await setDoc(doc(db, 'articles', art.id), cleaned);
        artCount++;
      } catch (e) {
        console.error('Seed article error:', e);
      }
    }

    // Tools
    for (const tool of TOOLS) {
      try {
        const cleaned = removeUndefined({
          ...tool,
          updatedAt: serverTimestamp(),
        });
        await setDoc(doc(db, 'tools', tool.id), cleaned);
        toolCount++;
      } catch (e) {
        console.error('Seed tool error:', e);
      }
    }

    // News
    for (const item of NEWS) {
      try {
        const cleaned = removeUndefined({
          ...item,
          updatedAt: serverTimestamp(),
        });
        await setDoc(doc(db, 'news', item.id), cleaned);
        newsCount++;
      } catch (e) {
        console.error('Seed news error:', e);
      }
    }

    return { articles: artCount, tools: toolCount, news: newsCount };
  },
};
