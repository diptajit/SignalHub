export interface Article {
  id: string;
  title: string;
  source: string;
  url: string;
  publishedAt: string;
  category: 'top' | 'india' | 'world' | 'business' | 'science' | 'longform' | 'wildcard' | 'wisdom';
  readTime: string; // e.g. '5 mins'
  importanceScore: number; // 0 - 100
  summaryPoints: string[]; // key facts
  whyItMatters: string;
  backgroundContext: string;
  keyEntities: string[];
}

export interface Highlight {
  id: string;
  articleId: string;
  articleTitle: string;
  text: string;
  note?: string;
  createdAt: string;
}

export interface UserPreferences {
  readingMode: 'quick' | 'standard' | 'deep';
  interests: string[]; // custom personalization topics
}

export interface Bookmark {
  articleId: string;
  savedAt: string;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
}
