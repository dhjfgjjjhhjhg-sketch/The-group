import { BrowserSectionId, FileEntry, FileKind, LanguageOption } from '../data/filesData';

interface CapacitorFileInfo {
  name: string;
  type: 'file' | 'directory';
  size?: number;
  mtime?: number;
  ctime?: number;
  uri?: string;
}

interface CapacitorFilesystemPlugin {
  checkPermissions?: () => Promise<{ publicStorage?: string }>;
  requestPermissions?: () => Promise<{ publicStorage?: string }>;
  readdir: (options: {
    path: string;
    directory?: string;
  }) => Promise<{ files: CapacitorFileInfo[] }>;
}

interface CapacitorGlobal {
  isNativePlatform?: () => boolean;
  convertFileSrc?: (filePath: string) => string;
  Plugins?: {
    Filesystem?: CapacitorFilesystemPlugin;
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
  if (entry.file) {
    return { url: URL.createObjectURL(entry.file), isObjectUrl: true };
  }
  if (entry.uri) {
    const cap = (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor;
    const converted = cap?.convertFileSrc ? cap.convertFileSrc(entry.uri) : entry.uri;
    return { url: converted, isObjectUrl: false };
  }
  return null;
}

const SKIP_DIRS = new Set(['android', '.thumbnails', '.trash', '.trashed']);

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

  for (const item of entries) {
    if (!item.name || item.name.startsWith('.')) continue;
    const childRelPath = relPath ? `${relPath}/${item.name}` : item.name;

    if (item.type === 'directory') {
      if (depth === 0 && SKIP_DIRS.has(item.name.toLowerCase())) continue;

      const children = await scanCapacitorDirectory(
        fs,
        directory,
        childRelPath,
        language,
        sourceSection,
        flatFiles,
        depth + 1
      );

      nodes.push({
        id: `folder::${sourceSection}::${childRelPath}`,
        name: item.name,
        kind: 'folder',
        size: `${children.length}`,
        modified: children[0]?.modified ?? '',
        path: childRelPath,
        uri: item.uri,
        taggedSections: [sourceSection],
        children,
      });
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
      };
      flatFiles.push(entry);
      nodes.push(entry);
    }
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
    for (const item of res.files ?? []) {
      if (!item.name || item.name.startsWith('.')) continue;
      const itemUri = item.uri || `${dirUri}/${item.name}`;
      const childPath = `${relPath}/${item.name}`;
      if (item.type === 'directory') {
        const children = await scanAbsoluteSdDir(fs, itemUri, childPath, language, flatFiles, depth + 1);
        nodes.push({
          id: `folder::sd::${childPath}`,
          name: item.name,
          kind: 'folder',
          size: `${children.length}`,
          modified: children[0]?.modified ?? '',
          path: childPath,
          uri: itemUri,
          taggedSections: ['sd'],
          children,
        });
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
        };
        flatFiles.push(entry);
        nodes.push(entry);
      }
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

export async function scanDeviceStorageAutomatically(language: LanguageOption): Promise<{
  flatFiles: FileEntry[];
  phoneTree: FileEntry[];
  sdTree: FileEntry[];
}> {
  const flatFiles: FileEntry[] = [];
  let phoneTree: FileEntry[] = [];
  let sdTree: FileEntry[] = [];

  const cap = (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor;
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

    phoneTree = await scanCapacitorDirectory(
      fs,
      'EXTERNAL_STORAGE',
      '',
      language,
      'phone',
      flatFiles
    );

    sdTree = await scanExternalSdMounts(fs, language, flatFiles);

    return { flatFiles, phoneTree, sdTree };
  }

  if (navigator.storage && typeof navigator.storage.getDirectory === 'function') {
    try {
      const root = (await navigator.storage.getDirectory()) as unknown as OpfsDirHandle;
      phoneTree = await scanOpfsDirectory(root, '', language, flatFiles);
    } catch {
      // OPFS not accessible in this context
    }
  }

  return { flatFiles, phoneTree, sdTree };
}
