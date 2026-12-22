export type Block = [string, string, string];
export type Copy = { title: string; summary: string; sections: Block[] };
export type DocumentPost = {
  slug: string;
  topic: string;
  date: string;
  art: number;
  vi: Copy;
  en: Copy;
  refs: [string, string][];
};
export type PublicIndex = Omit<DocumentPost, 'refs' | 'vi' | 'en'> & {
  vi: Omit<Copy, 'sections'>;
  en: Omit<Copy, 'sections'>;
};
export type Published = { posts: PublicIndex[]; article?: DocumentPost };
export type Row = {
  id: string;
  draft: DocumentPost;
  live: DocumentPost | null;
  deleted?: boolean;
  locked?: boolean;
};
export type State = { rows: Row[]; version: number; selected?: string };
