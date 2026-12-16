export type CategoryId =
  | 'apps'
  | 'downloads'
  | 'bluetooth'
  | 'recordings'
  | 'gallery'
  | 'documents'
  | 'liked'
  | 'saved'
  | 'recent';

export type BrowserSectionId = CategoryId | 'phone' | 'sd';
export type SectionId = 'home' | 'settings' | BrowserSectionId;

export type LayoutMode = 'grid' | 'list';
export type FontSizeOption = 'small' | 'medium' | 'large';
export type ThemeOption = 'light' | 'dark';
export type AccentColorOption = 'blue' | 'green' | 'purple' | 'white' | 'black' | 'yellow';
export type LanguageOption = 'he' | 'ar' | 'ru' | 'en';
export type FileKind = 'folder' | 'apk' | 'pdf' | 'image' | 'audio' | 'video' | 'archive' | 'doc';

export interface FileEntry {
  id: string;
  name: string;
  kind: FileKind;
  size: string;
  sizeBytes?: number;
  modified: string;
  lastModifiedMs?: number;
  path: string;
  file?: File;
  uri?: string;
  taggedSections?: BrowserSectionId[];
  children?: FileEntry[];
  isZipArchive?: boolean;
  isInsideZip?: boolean;
  zipArchivePath?: string;
  zipArchiveUri?: string;
  zipArchiveFile?: File;
  zipEntryPath?: string;
}

export interface CategoryMeta {
  id: CategoryId;
  title: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
}

export const HOME_CATEGORIES: CategoryMeta[] = [
  {
    id: 'apps',
    title: 'אפליקציות',
    accentBg: 'bg-green-50 dark:bg-green-950/45',
    accentText: 'text-green-600 dark:text-green-400',
    accentBorder: 'border-green-100 dark:border-green-900/60',
  },
  {
    id: 'downloads',
    title: 'הורדות',
    accentBg: 'bg-blue-50 dark:bg-blue-950/45',
    accentText: 'text-blue-600 dark:text-blue-400',
    accentBorder: 'border-blue-100 dark:border-blue-900/60',
  },
  {
    id: 'bluetooth',
    title: 'שיתוף בלוטוס',
    accentBg: 'bg-sky-50 dark:bg-sky-950/45',
    accentText: 'text-sky-600 dark:text-sky-400',
    accentBorder: 'border-sky-100 dark:border-sky-900/60',
  },
  {
    id: 'recordings',
    title: 'הקלטות',
    accentBg: 'bg-rose-50 dark:bg-rose-950/45',
    accentText: 'text-rose-600 dark:text-rose-400',
    accentBorder: 'border-rose-100 dark:border-rose-900/60',
  },
  {
    id: 'gallery',
    title: 'תמונות',
    accentBg: 'bg-emerald-50 dark:bg-emerald-950/45',
    accentText: 'text-emerald-600 dark:text-emerald-400',
    accentBorder: 'border-emerald-100 dark:border-emerald-900/60',
  },
  {
    id: 'documents',
    title: 'מסמכים',
    accentBg: 'bg-indigo-50 dark:bg-indigo-950/45',
    accentText: 'text-indigo-600 dark:text-indigo-400',
    accentBorder: 'border-indigo-100 dark:border-indigo-900/60',
  },
  {
    id: 'liked',
    title: 'אהבתי',
    accentBg: 'bg-red-50 dark:bg-red-950/45',
    accentText: 'text-red-500 dark:text-red-400',
    accentBorder: 'border-red-100 dark:border-red-900/60',
  },
  {
    id: 'saved',
    title: 'שמורים',
    accentBg: 'bg-amber-50 dark:bg-amber-950/45',
    accentText: 'text-amber-500 dark:text-amber-400',
    accentBorder: 'border-amber-100 dark:border-amber-900/60',
  },
  {
    id: 'recent',
    title: 'אחרונים',
    accentBg: 'bg-violet-50 dark:bg-violet-950/45',
    accentText: 'text-violet-600 dark:text-violet-400',
    accentBorder: 'border-violet-100 dark:border-violet-900/60',
  },
];

export const STORAGE_META: Record<'phone' | 'sd', { title: string }> = {
  phone: {
    title: 'אחסון טלפון',
  },
  sd: {
    title: 'כרטיס חיצוני',
  },
};

export const SECTION_TITLES: Record<SectionId, string> = {
  home: 'הקבצים שלי',
  settings: 'הגדרות',
  apps: 'אפליקציות',
  downloads: 'הורדות',
  bluetooth: 'שיתוף בלוטוס',
  recordings: 'הקלטות',
  gallery: 'תמונות',
  documents: 'מסמכים',
  liked: 'אהבתי',
  saved: 'שמורים',
  recent: 'אחרונים',
  phone: 'אחסון טלפון',
  sd: 'כרטיס חיצוני',
};

export const FILES_BY_SECTION: Record<BrowserSectionId, FileEntry[]> = {
  apps: [],
  downloads: [],
  bluetooth: [],
  recordings: [],
  gallery: [],
  documents: [],
  liked: [],
  saved: [],
  recent: [],
  phone: [],
  sd: [],
};
