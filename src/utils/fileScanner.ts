import JSZip from 'jszip';
import { BrowserSectionId, FileEntry, FileKind, LanguageOption } from '../data/filesData';

interface CapacitorFileInfo {
  name: string;
  type: 'file' | 'directory';
  size?: number | string;
  mtime?: number | string;
  ctime?: number | string;
  uri?: string;
}

interface CapacitorFilesystemPlugin {
  checkPermissions?: () => Promise<{ publicStorage?: string }>;
  requestPermissions?: () => Promise<{ publicStorage?: string }>;
  readdir: (options: {
    path: string;
    directory?: string;
  }) => Promise<{ files: CapacitorFileInfo[] }>;
  mkdir?: (options: {
    path: string;
    directory?: string;
    recursive?: boolean;
  }) => Promise<void>;
  rename?: (options: {
    from: string;
    to: string;
    directory?: string;
    toDirectory?: string;
  }) => Promise<void>;
  deleteFile?: (options: {
    path: string;
    directory?: string;
  }) => Promise<void>;
  rmdir?: (options: {
    path: string;
    directory?: string;
    recursive?: boolean;
  }) => Promise<void>;
  copy?: (options: {
    from: string;
    to: string;
    directory?: string;
    toDirectory?: string;
  }) => Promise<void>;
  readFile?: (options: {
    path: string;
    directory?: string;
  }) => Promise<{ data: string }>;
}

interface NativeZipEntryInfo {
  name: string;
  isDirectory: boolean;
  size?: number;
  time?: number;
}

interface NativeFileActionsPlugin {
  installApk: (options: { path: string; uri?: string }) => Promise<{
    prompted?: boolean;
    needsPermission?: boolean;
  }>;
  openWithChooser: (options: {
    path: string;
    uri?: string;
    mimeType?: string;
    title?: string;
  }) => Promise<{
    opened?: boolean;
    noAppFound?: boolean;
  }>;
  listZipEntries: (options: { path: string; uri?: string }) => Promise<{
    entries: NativeZipEntryInfo[];
  }>;
  extractZip: (options: {
    path: string;
    uri?: string;
    destPath: string;
    destUri?: string;
    entryPaths?: string[];
  }) => Promise<{
    extractedCount: number;
    destPath: string;
  }>;
  createFolder?: (options: {
    path: string;
    uri?: string;
    name: string;
  }) => Promise<{
    success?: boolean;
    path?: string;
  }>;
  renameEntry?: (options: {
    path: string;
    uri?: string;
    newName: string;
  }) => Promise<{
    success?: boolean;
    newPath?: string;
  }>;
  deleteEntry?: (options: {
    path: string;
    uri?: string;
  }) => Promise<{
    success?: boolean;
  }>;
  getStorageStats?: () => Promise<{
    phone?: StorageVolumeStats;
    sd?: StorageVolumeStats;
  }>;
  showStorageNotification?: (options: {
    title: string;
    body: string;
  }) => Promise<{
    sent?: boolean;
    needsPermission?: boolean;
  }>;
  cancelStorageNotification?: () => Promise<{
    cancelled?: boolean;
  }>;
  consumePendingNotificationAction?: () => Promise<{
    openCleaner?: boolean;
  }>;
  shareEntries?: (options: {
    entries: { path: string; uri?: string; name?: string }[];
    title?: string;
  }) => Promise<{
    shared?: boolean;
  }>;
  getPermissionsStatus?: () => Promise<{
    files?: boolean;
    install?: boolean;
    notifications?: boolean;
  }>;
  requestFilesPermission?: () => Promise<{ granted?: boolean }>;
  requestInstallPermission?: () => Promise<{ granted?: boolean }>;
  requestNotificationPermission?: () => Promise<{ granted?: boolean }>;
}

export interface StorageVolumeStats {
  usedBytes: number;
  totalBytes: number;
  availableBytes: number;
}

export interface DeviceStorageStats {
  phone: StorageVolumeStats | null;
  sd: StorageVolumeStats | null;
}

interface CapacitorGlobal {
  isNativePlatform?: () => boolean;
  convertFileSrc?: (filePath: string) => string;
  nativePromise?: <T = unknown>(pluginName: string, methodName: string, options?: unknown) => Promise<T>;
  Plugins?: {
    Filesystem?: CapacitorFilesystemPlugin;
    NativeFileActions?: NativeFileActionsPlugin;
  };
}

const APK_EXTS = new Set(['apk', 'apkm', 'xapk', 'aab']);
const AUDIO_EXTS = new Set(['mp3', 'm4a', 'wav', 'ogg', 'aac', 'amr', 'flac', 'opus', '3ga', 'wma']);
const IMAGE_EXTS = new Set(['jpg', 'jpeg', 'png', 'gif', 'webp', 'heic', 'heif', 'bmp', 'svg', 'ico']);
const VIDEO_EXTS = new Set(['mp4', 'mov', 'mkv', 'webm', 'avi', '3gp', 'm4v']);
const PDF_EXTS = new Set(['pdf']);
const DOC_EXTS = new Set([
  'doc',
  'docx',
  'txt',
  'rtf',
  'odt',
  'xls',
  'xlsx',
  'ppt',
  'pptx',
  'csv',
  'md',
  'epub',
  'json',
]);
const ARCHIVE_EXTS = new Set(['zip', 'rar', '7z', 'tar', 'gz', 'bz2']);

export function getExtension(filename: string): string {
  const dotIdx = filename.lastIndexOf('.');
  if (dotIdx <= 0 || dotIdx === filename.length - 1) return '';
  return filename.slice(dotIdx + 1).toLowerCase();
}

export function isZipFileName(filename: string): boolean {
  return getExtension(filename) === 'zip';
}

export function detectFileKindByName(filename: string, mimeType = ''): FileKind {
  const ext = getExtension(filename);
  if (APK_EXTS.has(ext)) return 'apk';
  if (PDF_EXTS.has(ext)) return 'pdf';
  if (IMAGE_EXTS.has(ext) || mimeType.startsWith('image/')) return 'image';
  if (VIDEO_EXTS.has(ext) || mimeType.startsWith('video/')) return 'video';
  if (AUDIO_EXTS.has(ext) || mimeType.startsWith('audio/')) return 'audio';
  if (ARCHIVE_EXTS.has(ext)) return 'archive';
  if (DOC_EXTS.has(ext) || mimeType.startsWith('text/')) return 'doc';
  return 'doc';
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let value = bytes;
  let unitIdx = 0;
  while (value >= 1024 && unitIdx < units.length - 1) {
    value /= 1024;
    unitIdx += 1;
  }
  const formatted =
    unitIdx === 0 ? String(Math.round(value)) : value >= 10 ? value.toFixed(1) : value.toFixed(2);
  return `${formatted.replace(/\.0+$/, '')} ${units[unitIdx]}`;
}

export function formatStorageSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 GB';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let value = bytes;
  let unitIdx = 0;
  while (value >= 1000 && unitIdx < units.length - 1) {
    value /= 1000;
    unitIdx += 1;
  }
  const formatted =
    unitIdx === 0 ? String(Math.round(value)) : value >= 100 ? value.toFixed(0) : value.toFixed(1);
  return `${formatted.replace(/\.0+$/, '')} ${units[unitIdx]}`;
}

export function formatDate(ms: number, language: LanguageOption): string {
  try {
    const locale =
      language === 'he' ? 'he-IL' : language === 'ar' ? 'ar-EG' : language === 'ru' ? 'ru-RU' : 'en-US';
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date(ms));
  } catch {
    return new Date(ms).toISOString().slice(0, 10);
  }
}

export function getFileUniqueKey(
  entry: Pick<FileEntry, 'id' | 'name' | 'sizeBytes' | 'lastModifiedMs' | 'path'>
): string {
  if (entry.sizeBytes !== undefined && entry.lastModifiedMs !== undefined) {
    return `${entry.path}::${entry.sizeBytes}::${entry.lastModifiedMs}`;
  }
  return entry.id;
}

function pathMatchesKeyword(pathLower: string, keywords: string[]): boolean {
  const segments = pathLower.split('/').filter(Boolean);
  return segments.some((seg) => keywords.some((kw) => seg === kw || seg.includes(kw)));
}

export function detectCategoriesForEntry(entry: FileEntry): BrowserSectionId[] {
  const matches = new Set<BrowserSectionId>(entry.taggedSections ?? []);
  const pathLower = entry.path.toLowerCase();
  const ext = getExtension(entry.name);

  if (
    entry.kind === 'apk' ||
    APK_EXTS.has(ext) ||
    pathMatchesKeyword(pathLower, ['apk', 'apks', 'apps', 'אפליקציות', 'تطبيقات', 'приложения'])
  ) {
    matches.add('apps');
  }

  if (pathMatchesKeyword(pathLower, ['download', 'downloads', 'הורדות', 'تنزيلات', 'загрузки'])) {
    matches.add('downloads');
  }

  if (pathMatchesKeyword(pathLower, ['bluetooth', 'בלוטוס', 'בלוטות', 'بلوتوث'])) {
    matches.add('bluetooth');
  }

  if (
    entry.kind === 'audio' ||
    AUDIO_EXTS.has(ext) ||
    pathMatchesKeyword(pathLower, ['record', 'recordings', 'voice', 'soundrecorder', 'הקלטות', 'تسجيلات', 'записи'])
  ) {
    matches.add('recordings');
  }

  if (
    entry.kind === 'image' ||
    entry.kind === 'video' ||
    IMAGE_EXTS.has(ext) ||
    VIDEO_EXTS.has(ext) ||
    pathMatchesKeyword(pathLower, ['dcim', 'camera', 'pictures', 'gallery', 'photos', 'movies', 'גלריה', 'معرض', 'галерея'])
  ) {
    matches.add('gallery');
  }

  if (
    entry.kind === 'pdf' ||
    entry.kind === 'doc' ||
    entry.kind === 'archive' ||
    PDF_EXTS.has(ext) ||
    DOC_EXTS.has(ext) ||
    pathMatchesKeyword(pathLower, ['document', 'documents', 'docs', 'מסמכים', 'مستندات', 'документы'])
  ) {
    matches.add('documents');
  }

  return Array.from(matches);
}

export function getPreviewUrl(entry: FileEntry): { url: string; isObjectUrl: boolean } | null {
  if (entry.isInsideZip) {
    return null;
  }
  const cap = getCapacitor();
  if (entry.uri) {
    const converted = cap?.convertFileSrc ? cap.convertFileSrc(entry.uri) : entry.uri;
    return { url: converted, isObjectUrl: false };
  }
  if (entry.file) {
    return { url: URL.createObjectURL(entry.file), isObjectUrl: true };
  }
  if (entry.path && isNativeCapacitor() && !entry.taggedSections?.includes('sd')) {
    const normalized = entry.path.startsWith('file://')
      ? entry.path
      : entry.path.startsWith('/')
        ? `file://${entry.path}`
        : `file:///storage/emulated/0/${entry.path.replace(/^\/+/, '')}`;
    const converted = cap?.convertFileSrc ? cap.convertFileSrc(normalized) : normalized;
    return { url: converted, isObjectUrl: false };
  }
  return null;
}

function getCapacitor(): CapacitorGlobal | undefined {
  return (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor;
}

export function isNativeCapacitor(): boolean {
  const cap = getCapacitor();
  return Boolean(cap?.isNativePlatform?.() || cap?.Plugins?.Filesystem);
}

async function callNativeAction<T>(
  method: keyof NativeFileActionsPlugin,
  options: Record<string, unknown>
): Promise<T | null> {
  const cap = getCapacitor();
  const plugin = cap?.Plugins?.NativeFileActions;
  if (plugin && typeof plugin[method] === 'function') {
    return (await (plugin[method] as (opts: Record<string, unknown>) => Promise<T>)(options));
  }
  if (cap?.nativePromise) {
    return await cap.nativePromise<T>('NativeFileActions', method, options);
  }
  return null;
}

const SKIP_DIRS = new Set(['android', '.thumbnails', '.trash', '.trashed', 'סורק', 'scanner', 'scan']);

async function scanCapacitorDirectory(
  fs: CapacitorFilesystemPlugin,
  directory: string,
  relPath: string,
  language: LanguageOption,
  sourceSection: 'phone' | 'sd',
  flatFiles: FileEntry[],
  depth = 0
): Promise<FileEntry[]> {
  if (depth > 5) return [];

  let entries: CapacitorFileInfo[] = [];
  try {
    const res = await fs.readdir({ path: relPath, directory });
    entries = res.files ?? [];
  } catch {
    return [];
  }

  const nodes: FileEntry[] = [];
  const subDirs: { item: CapacitorFileInfo; childRelPath: string }[] = [];

  for (const item of entries) {
    if (!item.name || item.name.startsWith('.')) continue;
    const childRelPath = relPath ? `${relPath}/${item.name}` : item.name;

    if (item.type === 'directory') {
      if (depth === 0 && SKIP_DIRS.has(item.name.toLowerCase())) continue;
      subDirs.push({ item, childRelPath });
    } else {
      const rawTime = item.mtime ?? item.ctime;
      const parsedTime = rawTime !== undefined ? Number(rawTime) : NaN;
      const mtime = Number.isFinite(parsedTime) && parsedTime > 0 ? parsedTime : Date.now();
      const sizeBytes = Number(item.size ?? 0) || 0;
      const entry: FileEntry = {
        id: `${sourceSection}::${childRelPath}::${sizeBytes}::${mtime}`,
        name: item.name,
        kind: detectFileKindByName(item.name),
        size: formatBytes(sizeBytes),
        sizeBytes,
        modified: formatDate(mtime, language),
        lastModifiedMs: mtime,
        path: childRelPath,
        uri: item.uri,
        taggedSections: [sourceSection],
        isZipArchive: isZipFileName(item.name),
      };
      flatFiles.push(entry);
      nodes.push(entry);
    }
  }

  for (let i = 0; i < subDirs.length; i += 6) {
    const batch = subDirs.slice(i, i + 6);
    const dirNodes = await Promise.all(
      batch.map(async ({ item, childRelPath }) => {
        const children = await scanCapacitorDirectory(
          fs,
          directory,
          childRelPath,
          language,
          sourceSection,
          flatFiles,
          depth + 1
        );
        return {
          id: `folder::${sourceSection}::${childRelPath}`,
          name: item.name,
          kind: 'folder' as const,
          size: `${children.length}`,
          modified: children[0]?.modified ?? '',
          path: childRelPath,
          uri: item.uri,
          taggedSections: [sourceSection],
          children,
        };
      })
    );
    nodes.push(...dirNodes);
  }

  return nodes.sort((a, b) => {
    if (a.kind === 'folder' && b.kind !== 'folder') return -1;
    if (a.kind !== 'folder' && b.kind === 'folder') return 1;
    return a.name.localeCompare(b.name);
  });
}

interface OpfsDirHandle {
  name: string;
  values(): AsyncIterable<OpfsHandle>;
  getDirectoryHandle?: (name: string, opts?: { create?: boolean }) => Promise<OpfsDirHandle>;
  getFileHandle?: (name: string, opts?: { create?: boolean }) => Promise<OpfsFileHandle>;
  removeEntry?: (name: string, opts?: { recursive?: boolean }) => Promise<void>;
}

interface OpfsFileHandle {
  kind: 'file';
  name: string;
  getFile: () => Promise<File>;
  createWritable?: () => Promise<{ write: (data: unknown) => Promise<void>; close: () => Promise<void> }>;
}

interface OpfsHandle {
  kind: 'file' | 'directory';
  name: string;
  getFile?: () => Promise<File>;
  values?: () => AsyncIterable<OpfsHandle>;
}

async function scanOpfsDirectory(
  dirHandle: OpfsDirHandle,
  relPath: string,
  language: LanguageOption,
  flatFiles: FileEntry[],
  depth = 0
): Promise<FileEntry[]> {
  if (depth > 5) return [];
  const nodes: FileEntry[] = [];

  try {
    for await (const child of dirHandle.values()) {
      const childRelPath = relPath ? `${relPath}/${child.name}` : child.name;
      if (child.kind === 'directory' && child.values) {
        const children = await scanOpfsDirectory(
          child as unknown as OpfsDirHandle,
          childRelPath,
          language,
          flatFiles,
          depth + 1
        );
        nodes.push({
          id: `folder::phone::${childRelPath}`,
          name: child.name,
          kind: 'folder',
          size: `${children.length}`,
          modified: children[0]?.modified ?? '',
          path: childRelPath,
          taggedSections: ['phone'],
          children,
        });
      } else if (child.kind === 'file' && child.getFile) {
        const file = await child.getFile();
        const mtime = file.lastModified || Date.now();
        const entry: FileEntry = {
          id: `opfs::${childRelPath}::${file.size}::${mtime}`,
          name: file.name,
          kind: detectFileKindByName(file.name, file.type),
          size: formatBytes(file.size),
          sizeBytes: file.size,
          modified: formatDate(mtime, language),
          lastModifiedMs: mtime,
          path: childRelPath,
          file,
          taggedSections: ['phone'],
          isZipArchive: isZipFileName(file.name),
        };
        flatFiles.push(entry);
        nodes.push(entry);
      }
    }
  } catch {
    return [];
  }

  return nodes.sort((a, b) => {
    if (a.kind === 'folder' && b.kind !== 'folder') return -1;
    if (a.kind !== 'folder' && b.kind === 'folder') return 1;
    return a.name.localeCompare(b.name);
  });
}

async function scanExternalSdMounts(
  fs: CapacitorFilesystemPlugin,
  language: LanguageOption,
  flatFiles: FileEntry[]
): Promise<FileEntry[]> {
  try {
    const storageRes = await fs.readdir({ path: 'file:///storage' });
    const mounts = (storageRes.files ?? []).filter(
      (entry) =>
        entry.type === 'directory' &&
        entry.name &&
        !entry.name.startsWith('.') &&
        entry.name !== 'emulated' &&
        entry.name !== 'self'
    );

    if (mounts.length === 0) return [];

    const allSdNodes: FileEntry[] = [];
    for (const mount of mounts) {
      const mountUri = mount.uri || `file:///storage/${mount.name}`;
      const res = await fs.readdir({ path: mountUri });
      for (const child of res.files ?? []) {
        if (!child.name || child.name.startsWith('.')) continue;
        const childUri = child.uri || `${mountUri}/${child.name}`;
        const childPath = `${mount.name}/${child.name}`;
        if (child.type === 'directory') {
          if (SKIP_DIRS.has(child.name.toLowerCase())) continue;
          const nested = await scanAbsoluteSdDir(fs, childUri, childPath, language, flatFiles, 1);
          allSdNodes.push({
            id: `folder::sd::${childPath}`,
            name: child.name,
            kind: 'folder',
            size: `${nested.length}`,
            modified: nested[0]?.modified ?? '',
            path: childPath,
            uri: childUri,
            taggedSections: ['sd'],
            children: nested,
          });
        } else {
          const rawTime = child.mtime ?? child.ctime;
          const parsedTime = rawTime !== undefined ? Number(rawTime) : NaN;
          const mtime = Number.isFinite(parsedTime) && parsedTime > 0 ? parsedTime : Date.now();
          const sizeBytes = Number(child.size ?? 0) || 0;
          const entry: FileEntry = {
            id: `sd::${childPath}::${sizeBytes}::${mtime}`,
            name: child.name,
            kind: detectFileKindByName(child.name),
            size: formatBytes(sizeBytes),
            sizeBytes,
            modified: formatDate(mtime, language),
            lastModifiedMs: mtime,
            path: childPath,
            uri: childUri,
            taggedSections: ['sd'],
            isZipArchive: isZipFileName(child.name),
          };
          flatFiles.push(entry);
          allSdNodes.push(entry);
        }
      }
    }
    return allSdNodes;
  } catch {
    return [];
  }
}

async function scanAbsoluteSdDir(
  fs: CapacitorFilesystemPlugin,
  dirUri: string,
  relPath: string,
  language: LanguageOption,
  flatFiles: FileEntry[],
  depth: number
): Promise<FileEntry[]> {
  if (depth > 4) return [];
  try {
    const res = await fs.readdir({ path: dirUri });
    const nodes: FileEntry[] = [];
    const subDirs: { item: CapacitorFileInfo; itemUri: string; childPath: string }[] = [];

    for (const item of res.files ?? []) {
      if (!item.name || item.name.startsWith('.')) continue;
      const itemUri = item.uri || `${dirUri}/${item.name}`;
      const childPath = `${relPath}/${item.name}`;
      if (item.type === 'directory') {
        subDirs.push({ item, itemUri, childPath });
      } else {
        const rawTime = item.mtime ?? item.ctime;
        const parsedTime = rawTime !== undefined ? Number(rawTime) : NaN;
        const mtime = Number.isFinite(parsedTime) && parsedTime > 0 ? parsedTime : Date.now();
        const sizeBytes = Number(item.size ?? 0) || 0;
        const entry: FileEntry = {
          id: `sd::${childPath}::${sizeBytes}::${mtime}`,
          name: item.name,
          kind: detectFileKindByName(item.name),
          size: formatBytes(sizeBytes),
          sizeBytes,
          modified: formatDate(mtime, language),
          lastModifiedMs: mtime,
          path: childPath,
          uri: itemUri,
          taggedSections: ['sd'],
          isZipArchive: isZipFileName(item.name),
        };
        flatFiles.push(entry);
        nodes.push(entry);
      }
    }

    for (let i = 0; i < subDirs.length; i += 6) {
      const batch = subDirs.slice(i, i + 6);
      const dirNodes = await Promise.all(
        batch.map(async ({ item, itemUri, childPath }) => {
          const children = await scanAbsoluteSdDir(fs, itemUri, childPath, language, flatFiles, depth + 1);
          return {
            id: `folder::sd::${childPath}`,
            name: item.name,
            kind: 'folder' as const,
            size: `${children.length}`,
            modified: children[0]?.modified ?? '',
            path: childPath,
            uri: itemUri,
            taggedSections: ['sd'] as BrowserSectionId[],
            children,
          };
        })
      );
      nodes.push(...dirNodes);
    }

    return nodes.sort((a, b) => {
      if (a.kind === 'folder' && b.kind !== 'folder') return -1;
      if (a.kind !== 'folder' && b.kind === 'folder') return 1;
      return a.name.localeCompare(b.name);
    });
  } catch {
    return [];
  }
}

function getStoredDeletedPaths(): Set<string> {
  try {
    const raw = window.localStorage.getItem('myfiles_deleted_paths');
    if (raw) return new Set(JSON.parse(raw));
  } catch {
    // ignore
  }
  return new Set();
}

function recordDeletedPath(path: string) {
  try {
    const set = getStoredDeletedPaths();
    set.add(path);
    window.localStorage.setItem('myfiles_deleted_paths', JSON.stringify([...set]));
  } catch {
    // ignore
  }
}

function getDemoStarterFiles(language: LanguageOption): { flatFiles: FileEntry[]; phoneTree: FileEntry[] } {
  const deleted = getStoredDeletedPaths();
  const mtime = Date.now() - 3600000 * 24;
  const rawList: FileEntry[] = [
    {
      id: 'demo::download::whatsapp.apk',
      name: 'WhatsApp_Messenger_v2.24.apk',
      kind: 'apk',
      size: '42.8 MB',
      sizeBytes: 44879052,
      modified: formatDate(mtime, language),
      lastModifiedMs: mtime,
      path: 'Download/WhatsApp_Messenger_v2.24.apk',
      taggedSections: ['phone', 'downloads', 'apps'],
    },
    {
      id: 'demo::docs::contract.pdf',
      name: 'חוזה_שכירות_דירה.pdf',
      kind: 'pdf',
      size: '1.9 MB',
      sizeBytes: 1992294,
      modified: formatDate(mtime - 172800000, language),
      lastModifiedMs: mtime - 172800000,
      path: 'Documents/חוזה_שכירות_דירה.pdf',
      taggedSections: ['phone', 'documents'],
    },
    {
      id: 'demo::docs::contract_copy.pdf',
      name: 'חוזה_שכירות_דירה - עותק.pdf',
      kind: 'pdf',
      size: '1.9 MB',
      sizeBytes: 1992294,
      modified: formatDate(mtime - 172800000, language),
      lastModifiedMs: mtime - 172800000,
      path: 'Documents/חוזה_שכירות_דירה - עותק.pdf',
      taggedSections: ['phone', 'documents'],
    },
    {
      id: 'demo::download::game.apk',
      name: 'Candy_Adventure_Installer.apk',
      kind: 'apk',
      size: '38.4 MB',
      sizeBytes: 40265318,
      modified: formatDate(mtime - 259200000, language),
      lastModifiedMs: mtime - 259200000,
      path: 'Download/Candy_Adventure_Installer.apk',
      taggedSections: ['phone', 'downloads', 'apps'],
    },
    {
      id: 'demo::dcim::photo_1.jpg',
      name: 'תמונה_1.jpg',
      kind: 'image',
      size: '2.8 MB',
      sizeBytes: 2936012,
      modified: formatDate(mtime - 3600000, language),
      lastModifiedMs: mtime - 3600000,
      path: 'DCIM/Camera/IMG_20261215.jpg',
      uri: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80',
      taggedSections: ['phone', 'gallery'],
    },
  ];

  const files = rawList.filter((f) => !deleted.has(f.path));

  const downloadFolder: FileEntry = {
    id: 'folder::phone::Download',
    name: 'Download',
    kind: 'folder',
    size: String(files.filter((f) => f.path.startsWith('Download/')).length),
    modified: formatDate(mtime, language),
    path: 'Download',
    taggedSections: ['phone'],
    children: files.filter((f) => f.path.startsWith('Download/')),
  };

  const docsFolder: FileEntry = {
    id: 'folder::phone::Documents',
    name: 'Documents',
    kind: 'folder',
    size: String(files.filter((f) => f.path.startsWith('Documents/')).length),
    modified: formatDate(mtime, language),
    path: 'Documents',
    taggedSections: ['phone'],
    children: files.filter((f) => f.path.startsWith('Documents/')),
  };

  const phoneTree = [downloadFolder, docsFolder].filter((dir) => (dir.children?.length ?? 0) > 0);

  return {
    flatFiles: files,
    phoneTree,
  };
}

export async function scanDeviceStorageAutomatically(language: LanguageOption): Promise<{
  flatFiles: FileEntry[];
  phoneTree: FileEntry[];
  sdTree: FileEntry[];
}> {
  const flatFiles: FileEntry[] = [];
  let phoneTree: FileEntry[] = [];
  let sdTree: FileEntry[] = [];

  const cap = getCapacitor();
  const fs = cap?.Plugins?.Filesystem;

  if (fs && typeof fs.readdir === 'function') {
    try {
      if (fs.checkPermissions && fs.requestPermissions) {
        const perms = await fs.checkPermissions();
        if (perms?.publicStorage !== 'granted') {
          await fs.requestPermissions();
        }
      }
    } catch {
      // Continue and attempt directory read
    }

    const [scannedPhone, scannedSd] = await Promise.all([
      scanCapacitorDirectory(
        fs,
        'EXTERNAL_STORAGE',
        '',
        language,
        'phone',
        flatFiles
      ),
      scanExternalSdMounts(fs, language, flatFiles),
    ]);
    phoneTree = scannedPhone;
    sdTree = scannedSd;
  } else if (navigator.storage && typeof navigator.storage.getDirectory === 'function') {
    try {
      const root = (await navigator.storage.getDirectory()) as unknown as OpfsDirHandle;
      phoneTree = await scanOpfsDirectory(root, '', language, flatFiles);
    } catch {
      // OPFS not accessible in this context
    }
  }

  const customFolders = getStoredCustomFolders();
  phoneTree = mergeCustomFoldersIntoTree(phoneTree, customFolders, 'phone', flatFiles);
  sdTree = mergeCustomFoldersIntoTree(sdTree, customFolders, 'sd', flatFiles);

  if (flatFiles.length === 0 && !isNativeCapacitor()) {
    const starter = getDemoStarterFiles(language);
    flatFiles.push(...starter.flatFiles);
    phoneTree.push(...starter.phoneTree);
  }

  return { flatFiles, phoneTree, sdTree };
}

const SCAN_CACHE_KEY = 'myfiles_cached_scan_v4';

export interface CachedScanSnapshot {
  flatFiles: FileEntry[];
  phoneTree: FileEntry[];
  sdTree: FileEntry[];
  stats: DeviceStorageStats;
}

function stripFileObjects(nodes: FileEntry[]): FileEntry[] {
  return nodes.map((node) => {
    const { file: _file, children, ...rest } = node;
    return {
      ...rest,
      ...(children ? { children: stripFileObjects(children) } : {}),
    };
  });
}

export function readCachedScanSnapshot(): CachedScanSnapshot | null {
  try {
    const raw = window.localStorage.getItem(SCAN_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedScanSnapshot>;
    if (!Array.isArray(parsed.flatFiles) || !Array.isArray(parsed.phoneTree) || !Array.isArray(parsed.sdTree)) {
      return null;
    }
    return {
      flatFiles: parsed.flatFiles,
      phoneTree: parsed.phoneTree,
      sdTree: parsed.sdTree,
      stats: parsed.stats ?? { phone: null, sd: null },
    };
  } catch {
    return null;
  }
}

export function saveCachedScanSnapshot(snapshot: CachedScanSnapshot): void {
  try {
    const cleanSnapshot: CachedScanSnapshot = {
      flatFiles: stripFileObjects(snapshot.flatFiles).slice(0, 3500),
      phoneTree: stripFileObjects(snapshot.phoneTree),
      sdTree: stripFileObjects(snapshot.sdTree),
      stats: snapshot.stats,
    };
    window.localStorage.setItem(SCAN_CACHE_KEY, JSON.stringify(cleanSnapshot));
  } catch {
    // ignore quota or storage errors
  }
}

export async function getDeviceStorageStats(): Promise<DeviceStorageStats> {
  if (!isNativeCapacitor()) {
    return { phone: null, sd: null };
  }

  try {
    const res = await callNativeAction<{
      phone?: StorageVolumeStats;
      sd?: StorageVolumeStats;
    }>('getStorageStats', {});
    if (res) {
      const phone =
        res.phone && Number.isFinite(res.phone.totalBytes) && res.phone.totalBytes > 0
          ? {
              usedBytes: Number(res.phone.usedBytes ?? 0),
              totalBytes: Number(res.phone.totalBytes),
              availableBytes: Number(res.phone.availableBytes ?? 0),
            }
          : null;
      const sd =
        res.sd && Number.isFinite(res.sd.totalBytes) && res.sd.totalBytes > 0
          ? {
              usedBytes: Number(res.sd.usedBytes ?? 0),
              totalBytes: Number(res.sd.totalBytes),
              availableBytes: Number(res.sd.availableBytes ?? 0),
            }
          : null;
      return { phone, sd };
    }
  } catch {
    // Native stats unavailable
  }

  return { phone: null, sd: null };
}

function buildZipTreeFromEntries(
  archiveEntry: FileEntry,
  rawEntries: { name: string; isDirectory: boolean; size: number; time: number; blobFile?: File }[],
  language: LanguageOption
): FileEntry[] {
  const rootChildren: FileEntry[] = [];
  const folderMap = new Map<string, FileEntry>();

  const ensureFolder = (folderParts: string[]): FileEntry[] => {
    if (folderParts.length === 0) return rootChildren;
    const key = folderParts.join('/');
    const existing = folderMap.get(key);
    if (existing) {
      return existing.children ?? (existing.children = []);
    }

    const parentList = ensureFolder(folderParts.slice(0, -1));
    const folderName = folderParts[folderParts.length - 1];
    const folderEntry: FileEntry = {
      id: `zipfolder::${archiveEntry.id}::${key}`,
      name: folderName,
      kind: 'folder',
      size: '0',
      modified: archiveEntry.modified,
      path: `${archiveEntry.path}/${key}`,
      children: [],
      isInsideZip: true,
      zipArchivePath: archiveEntry.path,
      zipArchiveUri: archiveEntry.uri,
      zipArchiveFile: archiveEntry.file,
      zipEntryPath: key,
    };
    folderMap.set(key, folderEntry);
    parentList.push(folderEntry);
    return folderEntry.children!;
  };

  for (const item of rawEntries) {
    const cleaned = item.name.replace(/^\/+|\/+$/g, '');
    if (!cleaned) continue;
    const parts = cleaned.split('/').filter(Boolean);
    if (parts.length === 0) continue;

    if (item.isDirectory || item.name.endsWith('/')) {
      ensureFolder(parts);
    } else {
      const parentList = ensureFolder(parts.slice(0, -1));
      const fileName = parts[parts.length - 1];
      const mtime = item.time > 0 ? item.time : archiveEntry.lastModifiedMs ?? Date.now();
      const sizeBytes = item.size ?? item.blobFile?.size ?? 0;
      parentList.push({
        id: `zipfile::${archiveEntry.id}::${cleaned}`,
        name: fileName,
        kind: detectFileKindByName(fileName, item.blobFile?.type),
        size: formatBytes(sizeBytes),
        sizeBytes,
        modified: formatDate(mtime, language),
        lastModifiedMs: mtime,
        path: `${archiveEntry.path}/${cleaned}`,
        file: item.blobFile,
        isInsideZip: true,
        zipArchivePath: archiveEntry.path,
        zipArchiveUri: archiveEntry.uri,
        zipArchiveFile: archiveEntry.file,
        zipEntryPath: cleaned,
      });
    }
  }

  const finalizeTree = (list: FileEntry[]): FileEntry[] => {
    for (const node of list) {
      if (node.kind === 'folder' && node.children) {
        node.children = finalizeTree(node.children);
        node.size = String(node.children.length);
      }
    }
    return list.sort((a, b) => {
      if (a.kind === 'folder' && b.kind !== 'folder') return -1;
      if (a.kind !== 'folder' && b.kind === 'folder') return 1;
      return a.name.localeCompare(b.name);
    });
  };

  return finalizeTree(rootChildren);
}

export async function loadZipArchiveTree(
  archiveEntry: FileEntry,
  language: LanguageOption
): Promise<FileEntry[]> {
  if (isNativeCapacitor()) {
    const res = await callNativeAction<{ entries: NativeZipEntryInfo[] }>('listZipEntries', {
      path: archiveEntry.path,
      uri: archiveEntry.uri,
    });
    if (res && Array.isArray(res.entries)) {
      const normalized = res.entries.map((item) => ({
        name: item.name,
        isDirectory: Boolean(item.isDirectory),
        size: Number(item.size ?? 0) || 0,
        time: Number(item.time ?? 0) || 0,
      }));
      return buildZipTreeFromEntries(archiveEntry, normalized, language);
    }
  }

  let zipBuffer: ArrayBuffer | string | null = null;
  if (archiveEntry.file) {
    zipBuffer = await archiveEntry.file.arrayBuffer();
  } else {
    const fs = getCapacitor()?.Plugins?.Filesystem;
    if (fs?.readFile) {
      const readOpts = isSdEntry(archiveEntry)
        ? { path: archiveEntry.uri || `file:///storage/${archiveEntry.path}` }
        : { path: archiveEntry.path, directory: 'EXTERNAL_STORAGE' };
      const res = await fs.readFile(readOpts);
      const binary = atob(res.data);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      zipBuffer = bytes.buffer;
    }
  }

  if (!zipBuffer) {
    throw new Error('Archive data unavailable');
  }

  const zip = await JSZip.loadAsync(zipBuffer);
  const rawEntries: { name: string; isDirectory: boolean; size: number; time: number; blobFile?: File }[] = [];

  for (const [name, zipObj] of Object.entries(zip.files)) {
    if (zipObj.dir) {
      rawEntries.push({
        name,
        isDirectory: true,
        size: 0,
        time: zipObj.date?.getTime() ?? Date.now(),
      });
    } else {
      const blob = await zipObj.async('blob');
      const baseName = name.split('/').pop() || name;
      const blobFile = new File([blob], baseName);
      rawEntries.push({
        name,
        isDirectory: false,
        size: blob.size,
        time: zipObj.date?.getTime() ?? Date.now(),
        blobFile,
      });
    }
  }

  return buildZipTreeFromEntries(archiveEntry, rawEntries, language);
}

export async function extractZipArchive(
  archiveEntry: FileEntry,
  destDirPath: string,
  destDirUri?: string
): Promise<{ count: number }> {
  if (isNativeCapacitor()) {
    const res = await callNativeAction<{ extractedCount: number }>('extractZip', {
      path: archiveEntry.path,
      uri: archiveEntry.uri,
      destPath: destDirPath,
      destUri: destDirUri,
    });
    if (res) {
      return { count: Number(res.extractedCount ?? 0) };
    }
  }

  if (archiveEntry.file && navigator.storage?.getDirectory) {
    const zip = await JSZip.loadAsync(await archiveEntry.file.arrayBuffer());
    const root = (await navigator.storage.getDirectory()) as unknown as OpfsDirHandle;
    const baseParts = destDirPath.split('/').filter(Boolean);
    let baseDir = root;
    for (const part of baseParts) {
      if (baseDir.getDirectoryHandle) {
        baseDir = await baseDir.getDirectoryHandle(part, { create: true });
      }
    }

    let count = 0;
    for (const [name, zipObj] of Object.entries(zip.files)) {
      const cleanParts = name.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);
      if (cleanParts.length === 0) continue;

      if (zipObj.dir) {
        let cur = baseDir;
        for (const p of cleanParts) {
          if (cur.getDirectoryHandle) {
            cur = await cur.getDirectoryHandle(p, { create: true });
          }
        }
      } else {
        let cur = baseDir;
        for (const p of cleanParts.slice(0, -1)) {
          if (cur.getDirectoryHandle) {
            cur = await cur.getDirectoryHandle(p, { create: true });
          }
        }
        const fileName = cleanParts[cleanParts.length - 1];
        if (cur.getFileHandle) {
          const fh = await cur.getFileHandle(fileName, { create: true });
          if (fh.createWritable) {
            const writable = await fh.createWritable();
            await writable.write(await zipObj.async('uint8array'));
            await writable.close();
            count += 1;
          }
        }
      }
    }
    return { count };
  }

  throw new Error('Extraction is not supported in this browser context');
}

export async function extractZipEntriesToFolder(
  entries: FileEntry[],
  destDirPath: string,
  destDirUri?: string
): Promise<{ count: number }> {
  const valid = entries.filter((e) => e.isInsideZip && e.zipEntryPath);
  if (valid.length === 0) {
    return { count: 0 };
  }

  const archivePath = valid[0].zipArchivePath ?? '';
  const archiveUri = valid[0].zipArchiveUri;
  const archiveFile = valid[0].zipArchiveFile;
  const entryPaths = Array.from(new Set(valid.map((e) => e.zipEntryPath!)));

  if (isNativeCapacitor()) {
    const res = await callNativeAction<{ extractedCount: number }>('extractZip', {
      path: archivePath,
      uri: archiveUri,
      destPath: destDirPath,
      destUri: destDirUri,
      entryPaths,
    });
    if (res) {
      return { count: Number(res.extractedCount ?? 0) };
    }
  }

  if (archiveFile && navigator.storage?.getDirectory) {
    const zip = await JSZip.loadAsync(await archiveFile.arrayBuffer());
    const root = (await navigator.storage.getDirectory()) as unknown as OpfsDirHandle;
    const baseParts = destDirPath.split('/').filter(Boolean);
    let baseDir = root;
    for (const part of baseParts) {
      if (baseDir.getDirectoryHandle) {
        baseDir = await baseDir.getDirectoryHandle(part, { create: true });
      }
    }

    let count = 0;
    for (const [name, zipObj] of Object.entries(zip.files)) {
      const cleanEntry = name.replace(/^\/+|\/+$/g, '');
      if (!cleanEntry) continue;

      let matchedOut: string | null = null;
      for (const sel of entryPaths) {
        const cleanedSel = sel.replace(/^\/+|\/+$/g, '');
        const slashIdx = cleanedSel.lastIndexOf('/');
        const baseName = slashIdx >= 0 ? cleanedSel.slice(slashIdx + 1) : cleanedSel;
        if (cleanEntry === cleanedSel) {
          matchedOut = baseName;
          break;
        } else if (cleanEntry.startsWith(`${cleanedSel}/`)) {
          matchedOut = `${baseName}/${cleanEntry.slice(cleanedSel.length + 1)}`;
          break;
        }
      }
      if (!matchedOut) continue;

      const outParts = matchedOut.split('/').filter(Boolean);
      if (outParts.length === 0) continue;

      if (zipObj.dir) {
        let cur = baseDir;
        for (const p of outParts) {
          if (cur.getDirectoryHandle) {
            cur = await cur.getDirectoryHandle(p, { create: true });
          }
        }
      } else {
        let cur = baseDir;
        for (const p of outParts.slice(0, -1)) {
          if (cur.getDirectoryHandle) {
            cur = await cur.getDirectoryHandle(p, { create: true });
          }
        }
        const fileName = outParts[outParts.length - 1];
        if (cur.getFileHandle) {
          const fh = await cur.getFileHandle(fileName, { create: true });
          if (fh.createWritable) {
            const writable = await fh.createWritable();
            await writable.write(await zipObj.async('uint8array'));
            await writable.close();
            count += 1;
          }
        }
      }
    }
    return { count };
  }

  throw new Error('Extraction is not supported in this browser context');
}

export async function installApkOnDevice(
  entry: FileEntry
): Promise<{ status: 'prompted' | 'needs_permission' | 'unsupported' }> {
  if (isNativeCapacitor()) {
    const res = await callNativeAction<{ prompted?: boolean; needsPermission?: boolean }>('installApk', {
      path: entry.path,
      uri: entry.uri,
    });
    if (res?.needsPermission) return { status: 'needs_permission' };
    if (res?.prompted) return { status: 'prompted' };
  }
  return { status: 'unsupported' };
}

export async function openWithSystemChooser(
  entry: FileEntry,
  title: string,
  mimeOverride?: string
): Promise<{ opened: boolean; noAppFound: boolean; unsupported: boolean }> {
  if (isNativeCapacitor()) {
    const res = await callNativeAction<{ opened?: boolean; noAppFound?: boolean }>('openWithChooser', {
      path: entry.path,
      uri: entry.uri,
      mimeType: mimeOverride,
      title,
    });
    if (res) {
      return {
        opened: Boolean(res.opened),
        noAppFound: Boolean(res.noAppFound),
        unsupported: false,
      };
    }
  }
  return { opened: false, noAppFound: false, unsupported: true };
}

function isSdEntry(entry: Pick<FileEntry, 'uri' | 'taggedSections'>): boolean {
  return Boolean(
    entry.taggedSections?.includes('sd') &&
      entry.uri &&
      entry.uri.startsWith('file:///storage/') &&
      !entry.uri.includes('/storage/emulated/')
  );
}

function getParentDirPath(path: string): string {
  const parts = path.split('/').filter(Boolean);
  parts.pop();
  return parts.join('/');
}

async function resolveOpfsParent(
  path: string
): Promise<{ dir: OpfsDirHandle; name: string } | null> {
  if (!navigator.storage?.getDirectory) return null;
  const root = (await navigator.storage.getDirectory()) as unknown as OpfsDirHandle;
  const parts = path.split('/').filter(Boolean);
  const name = parts.pop();
  if (!name) return null;
  let dir = root;
  for (const part of parts) {
    if (!dir.getDirectoryHandle) return null;
    dir = await dir.getDirectoryHandle(part, { create: false });
  }
  return { dir, name };
}

export interface StoredCustomFolder {
  id: string;
  name: string;
  path: string;
  parentPath: string;
  sourceSection: 'phone' | 'sd';
  taggedSections?: BrowserSectionId[];
  modified: string;
  lastModifiedMs: number;
}

const STORAGE_KEY_CUSTOM_FOLDERS = 'myfiles_custom_folders';

export function getStoredCustomFolders(): StoredCustomFolder[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_CUSTOM_FOLDERS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // fallback
  }
  return [];
}

export function saveStoredCustomFolders(folders: StoredCustomFolder[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY_CUSTOM_FOLDERS, JSON.stringify(folders));
  } catch {
    // fallback
  }
}

function mergeCustomFoldersIntoTree(
  tree: FileEntry[],
  customFolders: StoredCustomFolder[],
  sourceSection: 'phone' | 'sd',
  flatFiles: FileEntry[]
): FileEntry[] {
  const resultTree = [...tree];

  for (const cf of customFolders) {
    if (cf.sourceSection !== sourceSection) continue;

    const canonicalId = `folder::${sourceSection}::${cf.path}`;
    const folderNode: FileEntry = {
      id: canonicalId,
      name: cf.name,
      kind: 'folder',
      size: '0',
      modified: cf.modified,
      lastModifiedMs: cf.lastModifiedMs,
      path: cf.path,
      taggedSections: cf.taggedSections,
      children: [],
    };

    if (!flatFiles.some((f) => f.id === folderNode.id)) {
      flatFiles.push(folderNode);
    }

    if (!cf.parentPath) {
      if (
        !resultTree.some(
          (e) =>
            e.id === canonicalId ||
            (e.kind === 'folder' && e.path.toLowerCase() === cf.path.toLowerCase())
        )
      ) {
        resultTree.push(folderNode);
      }
    } else {
      const parentParts = cf.parentPath.split('/').filter(Boolean);
      let currentList = resultTree;
      let curPathAcc = '';
      for (const seg of parentParts) {
        curPathAcc = curPathAcc ? `${curPathAcc}/${seg}` : seg;
        let existing = currentList.find(
          (e) =>
            e.kind === 'folder' &&
            (e.name.toLowerCase() === seg.toLowerCase() || e.path.toLowerCase() === curPathAcc.toLowerCase())
        );
        if (!existing) {
          existing = {
            id: `folder::${sourceSection}::${curPathAcc}`,
            name: seg,
            kind: 'folder',
            size: '0',
            modified: cf.modified,
            lastModifiedMs: cf.lastModifiedMs,
            path: curPathAcc,
            taggedSections: [
              sourceSection,
              ...detectCategoriesForEntry({
                id: '',
                name: seg,
                kind: 'folder',
                size: '0',
                modified: '',
                path: curPathAcc,
              }),
            ],
            children: [],
          };
          currentList.push(existing);
          if (!flatFiles.some((f) => f.id === existing!.id)) {
            flatFiles.push(existing);
          }
        }
        if (!existing.children) existing.children = [];
        currentList = existing.children;
      }
      if (
        !currentList.some(
          (e) =>
            e.id === canonicalId ||
            (e.kind === 'folder' &&
              (e.name.toLowerCase() === cf.name.toLowerCase() ||
                e.path.toLowerCase() === cf.path.toLowerCase()))
        )
      ) {
        currentList.push(folderNode);
      }
    }
  }

  const updateSizes = (nodes: FileEntry[]): FileEntry[] => {
    const seenIds = new Set<string>();
    const deduped: FileEntry[] = [];
    for (const n of nodes) {
      if (seenIds.has(n.id)) continue;
      seenIds.add(n.id);
      if (n.kind === 'folder' && n.children) {
        n.children = updateSizes(n.children);
        n.size = String(n.children.length);
      }
      deduped.push(n);
    }
    return deduped.sort((a, b) => {
      if (a.kind === 'folder' && b.kind !== 'folder') return -1;
      if (a.kind !== 'folder' && b.kind === 'folder') return 1;
      return a.name.localeCompare(b.name);
    });
  };

  return updateSizes(resultTree);
}

export async function createNewFolderOnDevice(
  parentRelPath: string,
  folderName: string,
  parentUri?: string,
  isSd?: boolean,
  activeSection?: BrowserSectionId
): Promise<FileEntry> {
  const trimmed = folderName.trim();
  if (!trimmed || trimmed.includes('/') || trimmed.includes('\\')) {
    throw new Error('Invalid folder name');
  }

  const childPath = parentRelPath ? `${parentRelPath}/${trimmed}` : trimmed;
  const now = Date.now();
  const sourceSection = isSd ? 'sd' : 'phone';

  const tags = new Set<BrowserSectionId>([sourceSection]);
  if (activeSection) tags.add(activeSection);
  const pathLower = childPath.toLowerCase();
  if (pathLower.includes('download') || pathLower.includes('הורדות')) tags.add('downloads');
  if (pathLower.includes('bluetooth') || pathLower.includes('בלוטוס')) tags.add('bluetooth');
  if (pathLower.includes('document') || pathLower.includes('מסמכים') || pathLower.includes('docs')) tags.add('documents');
  if (pathLower.includes('record') || pathLower.includes('הקלטות')) tags.add('recordings');
  if (pathLower.includes('picture') || pathLower.includes('גלריה') || pathLower.includes('photo')) tags.add('gallery');
  if (pathLower.includes('apk') || pathLower.includes('app')) tags.add('apps');

  const customEntry: StoredCustomFolder = {
    id: `folder::${sourceSection}::${childPath}`,
    name: trimmed,
    path: childPath,
    parentPath: parentRelPath || '',
    sourceSection,
    taggedSections: Array.from(tags),
    modified: new Date(now).toISOString().slice(0, 10),
    lastModifiedMs: now,
  };

  const stored = getStoredCustomFolders().filter(
    (f) => !(f.sourceSection === sourceSection && f.path.toLowerCase() === childPath.toLowerCase())
  );
  stored.push(customEntry);
  saveStoredCustomFolders(stored);

  // 1. Try Native Android Plugin
  try {
    await callNativeAction('createFolder', {
      path: parentRelPath,
      uri: parentUri,
      name: trimmed,
    });
  } catch {
    // Fall through
  }

  // 2. Try Capacitor Filesystem
  try {
    const fs = getCapacitor()?.Plugins?.Filesystem;
    if (fs?.mkdir) {
      if (isSd && parentUri) {
        await fs.mkdir({ path: `${parentUri.replace(/\/$/, '')}/${trimmed}`, recursive: true });
      } else {
        await fs.mkdir({ path: childPath, directory: 'EXTERNAL_STORAGE', recursive: true });
      }
    }
  } catch {
    // Fall through
  }

  // 3. Try OPFS
  try {
    if (navigator.storage?.getDirectory) {
      const root = (await navigator.storage.getDirectory()) as unknown as OpfsDirHandle;
      const parts = parentRelPath.split('/').filter(Boolean);
      let dir = root;
      for (const part of parts) {
        if (dir.getDirectoryHandle) {
          dir = await dir.getDirectoryHandle(part, { create: true });
        }
      }
      if (dir.getDirectoryHandle) {
        await dir.getDirectoryHandle(trimmed, { create: true });
      }
    }
  } catch {
    // Fall through
  }

  return {
    id: customEntry.id,
    name: customEntry.name,
    kind: 'folder',
    size: '0',
    modified: customEntry.modified,
    lastModifiedMs: customEntry.lastModifiedMs,
    path: customEntry.path,
    taggedSections: customEntry.taggedSections,
    children: [],
  };
}

export async function renameEntryOnDevice(entry: FileEntry, newName: string): Promise<void> {
  const trimmed = newName.trim();
  if (!trimmed || trimmed.includes('/') || trimmed.includes('\\')) {
    throw new Error('Invalid name');
  }

  const parent = getParentDirPath(entry.path);
  const destPath = parent ? `${parent}/${trimmed}` : trimmed;

  const stored = getStoredCustomFolders();
  for (const f of stored) {
    if (f.path === entry.path) {
      f.name = trimmed;
      f.path = destPath;
      f.parentPath = getParentDirPath(destPath);
      f.id = `folder::${f.sourceSection}::${destPath}`;
    } else if (f.path.startsWith(`${entry.path}/`)) {
      const updatedPath = destPath + f.path.slice(entry.path.length);
      f.path = updatedPath;
      f.parentPath = getParentDirPath(updatedPath);
      f.id = `folder::${f.sourceSection}::${updatedPath}`;
    }
  }
  saveStoredCustomFolders(stored);

  try {
    await callNativeAction('renameEntry', {
      path: entry.path,
      uri: entry.uri,
      newName: trimmed,
    });
  } catch {
    // Fall through
  }

  try {
    const fs = getCapacitor()?.Plugins?.Filesystem;
    if (fs?.rename) {
      if (isSdEntry(entry) && entry.uri) {
        const parentUri = entry.uri.slice(0, entry.uri.lastIndexOf('/'));
        await fs.rename({ from: entry.uri, to: `${parentUri}/${trimmed}` });
      } else {
        await fs.rename({
          from: entry.path,
          to: destPath,
          directory: 'EXTERNAL_STORAGE',
          toDirectory: 'EXTERNAL_STORAGE',
        });
      }
    }
  } catch {
    // Fall through
  }

  try {
    const resolved = await resolveOpfsParent(entry.path);
    if (resolved && entry.kind !== 'folder' && entry.file && resolved.dir.getFileHandle && resolved.dir.removeEntry) {
      const newHandle = await resolved.dir.getFileHandle(trimmed, { create: true });
      if (newHandle.createWritable) {
        const w = await newHandle.createWritable();
        await w.write(await entry.file.arrayBuffer());
        await w.close();
        await resolved.dir.removeEntry(resolved.name);
      }
    }
  } catch {
    // Fall through
  }
}

export async function deleteEntryOnDevice(entry: FileEntry): Promise<void> {
  recordDeletedPath(entry.path);
  const stored = getStoredCustomFolders().filter(
    (f) => f.path !== entry.path && !f.path.startsWith(`${entry.path}/`)
  );
  saveStoredCustomFolders(stored);

  try {
    await callNativeAction('deleteEntry', {
      path: entry.path,
      uri: entry.uri,
    });
  } catch {
    // Fall through
  }

  try {
    const fs = getCapacitor()?.Plugins?.Filesystem;
    if (fs) {
      if (entry.kind === 'folder' && fs.rmdir) {
        if (isSdEntry(entry) && entry.uri) {
          await fs.rmdir({ path: entry.uri, recursive: true });
        } else {
          await fs.rmdir({ path: entry.path, directory: 'EXTERNAL_STORAGE', recursive: true });
        }
      } else if (fs.deleteFile) {
        if (isSdEntry(entry) && entry.uri) {
          await fs.deleteFile({ path: entry.uri });
        } else {
          await fs.deleteFile({ path: entry.path, directory: 'EXTERNAL_STORAGE' });
        }
      }
    }
  } catch {
    // Fall through
  }

  try {
    const resolved = await resolveOpfsParent(entry.path);
    if (resolved?.dir.removeEntry) {
      await resolved.dir.removeEntry(resolved.name, { recursive: entry.kind === 'folder' });
    }
  } catch {
    // Fall through
  }
}

export async function transferEntryToFolder(
  entry: FileEntry,
  targetDirPath: string,
  targetDirUri: string | undefined,
  mode: 'move' | 'copy'
): Promise<void> {
  const fs = getCapacitor()?.Plugins?.Filesystem;
  if (!fs) {
    throw new Error('Transfer unavailable');
  }

  const fromSd = isSdEntry(entry);
  const toSd = Boolean(
    targetDirUri && targetDirUri.startsWith('file:///storage/') && !targetDirUri.includes('/storage/emulated/')
  );

  const fromPath = fromSd && entry.uri ? entry.uri : entry.path;
  const toPath =
    toSd && targetDirUri
      ? `${targetDirUri.replace(/\/$/, '')}/${entry.name}`
      : targetDirPath
      ? `${targetDirPath}/${entry.name}`
      : entry.name;

  if (mode === 'move' && fs.rename) {
    await fs.rename({
      from: fromPath,
      to: toPath,
      ...(fromSd ? {} : { directory: 'EXTERNAL_STORAGE' }),
      ...(toSd ? {} : { toDirectory: 'EXTERNAL_STORAGE' }),
    });
    return;
  }

  if (mode === 'copy' && fs.copy) {
    await fs.copy({
      from: fromPath,
      to: toPath,
      ...(fromSd ? {} : { directory: 'EXTERNAL_STORAGE' }),
      ...(toSd ? {} : { toDirectory: 'EXTERNAL_STORAGE' }),
    });
    return;
  }

  throw new Error('Operation not supported');
}

export async function sendPhoneStorageNotification(
  title: string,
  body: string
): Promise<boolean> {
  try {
    const res = await callNativeAction<{ sent?: boolean; needsPermission?: boolean }>(
      'showStorageNotification',
      { title, body }
    );
    if (res !== null) {
      return Boolean(res.sent);
    }
  } catch {
    // Fallback to Web Notification API below
  }

  if (typeof window !== 'undefined' && 'Notification' in window) {
    try {
      if (Notification.permission === 'granted') {
        new Notification(title, {
          body,
          icon: '/app-icon.svg',
          badge: '/app-icon.svg',
        });
        return true;
      }
      if (Notification.permission === 'default') {
        const perm = await Notification.requestPermission();
        if (perm === 'granted') {
          new Notification(title, {
            body,
            icon: '/app-icon.svg',
            badge: '/app-icon.svg',
          });
          return true;
        }
      }
    } catch {
      // ignore notification errors in restricted webviews
    }
  }

  return false;
}

export async function cancelPhoneStorageNotification(): Promise<void> {
  try {
    await callNativeAction('cancelStorageNotification', {});
  } catch {
    // ignore
  }
}

export async function consumePendingNotificationAction(): Promise<boolean> {
  try {
    const res = await callNativeAction<{ openCleaner?: boolean }>(
      'consumePendingNotificationAction',
      {}
    );
    return Boolean(res?.openCleaner);
  } catch {
    return false;
  }
}

export async function shareEntriesOnDevice(
  entries: FileEntry[],
  title: string
): Promise<'shared' | 'unsupported'> {
  const shareableFiles = entries.filter((entry) => entry.kind !== 'folder' && !entry.isInsideZip);
  if (shareableFiles.length === 0) {
    return 'unsupported';
  }

  try {
    const res = await callNativeAction<{ shared?: boolean }>('shareEntries', {
      entries: shareableFiles.map((item) => ({
        path: item.path,
        uri: item.uri,
        name: item.name,
      })),
      title,
    });
    if (res?.shared) {
      return 'shared';
    }
  } catch {
    // Fallback to Web Share API below
  }

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      const files = shareableFiles
        .map((item) => item.file)
        .filter((f): f is File => Boolean(f));

      if (files.length > 0 && typeof navigator.canShare === 'function') {
        if (navigator.canShare({ files })) {
          await navigator.share({
            files,
            title,
          });
          return 'shared';
        }
      }

      const namesText = shareableFiles.map((f) => f.name).join(', ');
      await navigator.share({
        title,
        text: namesText,
      });
      return 'shared';
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return 'shared';
      }
    }
  }

  return 'unsupported';
}

export interface DevicePermissionsStatus {
  files: boolean;
  install: boolean;
  notifications: boolean;
}

export async function getDevicePermissionsStatus(): Promise<DevicePermissionsStatus> {
  if (isNativeCapacitor()) {
    try {
      const res = await callNativeAction<{
        files?: boolean;
        install?: boolean;
        notifications?: boolean;
      }>('getPermissionsStatus', {});
      if (res) {
        return {
          files: Boolean(res.files),
          install: Boolean(res.install),
          notifications: Boolean(res.notifications),
        };
      }
    } catch {
      // Fallback below
    }
  }

  return {
    files: false,
    install: false,
    notifications:
      typeof Notification !== 'undefined' && Notification.permission === 'granted',
  };
}

export async function requestDeviceFilesPermission(): Promise<boolean> {
  if (isNativeCapacitor()) {
    try {
      const res = await callNativeAction<{ granted?: boolean }>('requestFilesPermission', {});
      return Boolean(res?.granted);
    } catch {
      return false;
    }
  }

  if (navigator.storage && typeof navigator.storage.getDirectory === 'function') {
    try {
      await navigator.storage.getDirectory();
    } catch {
      // ignore in restricted iframe
    }
  }
  return true;
}

export async function requestDeviceInstallPermission(): Promise<boolean> {
  if (isNativeCapacitor()) {
    try {
      const res = await callNativeAction<{ granted?: boolean }>('requestInstallPermission', {});
      return Boolean(res?.granted);
    } catch {
      return false;
    }
  }
  return true;
}

export async function requestDeviceNotificationPermission(): Promise<boolean> {
  if (isNativeCapacitor()) {
    try {
      const res = await callNativeAction<{ granted?: boolean }>('requestNotificationPermission', {});
      return Boolean(res?.granted);
    } catch {
      return false;
    }
  }

  if (typeof Notification !== 'undefined' && typeof Notification.requestPermission === 'function') {
    try {
      const result = await Notification.requestPermission();
      return result === 'granted' || result === 'denied' ? true : true;
    } catch {
      return true;
    }
  }
  return true;
}

