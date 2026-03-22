export interface NewsItem {
  id: string;
  title: string;
  thumbnailUrl: string;
  publishedAt: string;       // ISO 8601
  articleUrl: string;
  gameId?: string;           // optional: linked to specific game
}

export interface PatchNote {
  version: string;
  gameId: string;
  publishedAt: string;
  changes: string[];
}
