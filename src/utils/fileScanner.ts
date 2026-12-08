import { BrowserSectionId, FileEntry, FileKind, LanguageOption } from '../data/filesData';

interface RelativeFile {
  file: File;
  relativePath: string;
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

export function detectFileKind(file: File): FileKind {
  const ext = getExtension(file.name);
  if (APK_EXTS.has(ext)) return 'apk';
  if (PDF_EXTS.has(ext)) return 'pdf';
  if (IMAGE_EXTS.has(ext) || file.type.startsWith('image/')) return 'image';
  if (VIDEO_EXTS.has(ext) || file.type.startsWith('video/')) return 'video';
  if (AUDIO_EXTS.has(ext) || file.type.startsWith('audio/')) return 'audio';
  if (ARCHIVE_EXTS.has(ext)) return 'archive';
  if (DOC_EXTS.has(ext) || file.type.startsWith('text/')) return 'doc';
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
  const formatted = unitIdx === 0 ? String(Math.round(value)) : value >= 10 ? value.toFixed(1) : value.toFixed(2);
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

export function buildEntriesFromRelativeFiles(
  relativeFiles: RelativeFile[],
  language: LanguageOption,
  sourceSection: BrowserSectionId
): { flatFiles: FileEntry[]; folderTree: FileEntry[] } {
  const flatFiles: FileEntry[] = [];
  const rootNodes: FileEntry[] = [];
  const folderMap = new Map<string, FileEntry>();

  const getOrCreateFolder = (folderPath: string, name: string, parentPath: string | null): FileEntry => {
    const existing = folderMap.get(folderPath);
    if (existing) return existing;

    const folderEntry: FileEntry = {
      id: `folder::${sourceSection}::${folderPath}`,
      name,
      kind: 'folder',
      size: '',
      modified: '',
      path: folderPath,
      taggedSections: [sourceSection],
      children: [],
    };
    folderMap.set(folderPath, folderEntry);

    if (parentPath) {
      const parentParts = parentPath.split('/');
      const parentName = parentParts[parentParts.length - 1];
      const grandParent = parentParts.length > 1 ? parentParts.slice(0, -1).join('/') : null;
      const parentFolder = getOrCreateFolder(parentPath, parentName, grandParent);
      parentFolder.children = parentFolder.children ?? [];
      parentFolder.children.push(folderEntry);
    } else {
      rootNodes.push(folderEntry);
    }

    return folderEntry;
  };

  for (const { file, relativePath } of relativeFiles) {
    const normalizedPath = relativePath.replace(/\\/g, '/').replace(/^\/+/, '') || file.name;
    const parts = normalizedPath.split('/').filter(Boolean);
    const kind = detectFileKind(file);
    const modified = formatDate(file.lastModified || Date.now(), language);
    const taggedSections: BrowserSectionId[] = [sourceSection];

    const fileEntry: FileEntry = {
      id: `${normalizedPath}::${file.size}::${file.lastModified}`,
      name: file.name,
      kind,
      size: formatBytes(file.size),
      sizeBytes: file.size,
      modified,
      lastModifiedMs: file.lastModified || Date.now(),
      path: normalizedPath,
      file,
      taggedSections,
    };

    flatFiles.push(fileEntry);

    if (parts.length > 1) {
      const dirParts = parts.slice(0, -1);
      const dirPath = dirParts.join('/');
      const dirName = dirParts[dirParts.length - 1];
      const parentDirPath = dirParts.length > 1 ? dirParts.slice(0, -1).join('/') : null;
      const folder = getOrCreateFolder(dirPath, dirName, parentDirPath);
      folder.children = folder.children ?? [];
      folder.children.push(fileEntry);
    } else {
      rootNodes.push(fileEntry);
    }
  }

  const updateFolderMetadata = (nodes: FileEntry[]): FileEntry[] => {
    return nodes
      .map((node) => {
        if (node.kind !== 'folder') return node;
        const children = updateFolderMetadata(node.children ?? []);
        return {
          ...node,
          children,
          size: `${children.length}`,
          modified: children[0]?.modified ?? '',
        };
      })
      .sort((a, b) => {
        if (a.kind === 'folder' && b.kind !== 'folder') return -1;
        if (a.kind !== 'folder' && b.kind === 'folder') return 1;
        return a.name.localeCompare(b.name);
      });
  };

  return {
    flatFiles,
    folderTree: updateFolderMetadata(rootNodes),
  };
}

interface DirectoryHandleLike {
  name: string;
  entries(): AsyncIterable<[string, FileSystemHandleLike]>;
}

interface FileSystemHandleLike {
  kind: 'file' | 'directory';
  name: string;
  getFile?: () => Promise<File>;
}

async function collectFromDirectoryHandle(
  handle: DirectoryHandleLike,
  prefix = ''
): Promise<RelativeFile[]> {
  const results: RelativeFile[] = [];
  const currentPrefix = prefix ? `${prefix}/${handle.name}` : handle.name;

  for await (const [, child] of handle.entries()) {
    if (child.kind === 'file' && child.getFile) {
      const file = await child.getFile();
      results.push({
        file,
        relativePath: `${currentPrefix}/${file.name}`,
      });
    } else if (child.kind === 'directory') {
      const nested = await collectFromDirectoryHandle(
        child as unknown as DirectoryHandleLike,
        currentPrefix
      );
      results.push(...nested);
    }
  }

  return results;
}

function openFileInput(directoryMode: boolean): Promise<RelativeFile[] | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    if (directoryMode) {
      input.setAttribute('webkitdirectory', '');
      input.setAttribute('directory', '');
    }
    input.style.position = 'fixed';
    input.style.left = '-9999px';
    input.style.opacity = '0';

    let settled = false;
    const cleanup = () => {
      window.removeEventListener('focus', handleFocusBack);
      input.remove();
    };

    const finish = (files: RelativeFile[] | null) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(files);
    };

    const handleFocusBack = () => {
      window.setTimeout(() => {
        if (!settled) {
          finish(null);
        }
      }, 400);
    };

    input.addEventListener('change', () => {
      const list = Array.from(input.files ?? []);
      if (list.length === 0) {
        finish(null);
        return;
      }
      finish(
        list.map((file) => ({
          file,
          relativePath: file.webkitRelativePath || file.name,
        }))
      );
    });

    input.addEventListener('cancel', () => finish(null));
    window.addEventListener('focus', handleFocusBack, { once: true });

    document.body.appendChild(input);
    input.click();
  });
}

export async function pickDeviceFiles(
  mode: 'folder' | 'files',
  language: LanguageOption,
  sourceSection: BrowserSectionId
): Promise<{ flatFiles: FileEntry[]; folderTree: FileEntry[] } | null> {
  if (mode === 'folder') {
    const canUseDirPicker =
      window.self === window.top &&
      typeof (window as unknown as { showDirectoryPicker?: () => Promise<DirectoryHandleLike> })
        .showDirectoryPicker === 'function';

    if (canUseDirPicker) {
      try {
        const picker = (
          window as unknown as { showDirectoryPicker: () => Promise<DirectoryHandleLike> }
        ).showDirectoryPicker;
        const dirHandle = await picker();
        const collected = await collectFromDirectoryHandle(dirHandle);
        if (collected.length === 0) {
          return { flatFiles: [], folderTree: [] };
        }
        return buildEntriesFromRelativeFiles(collected, language, sourceSection);
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return null;
        }
        // Fallback to input[webkitdirectory]
      }
    }

    const inputFiles = await openFileInput(true);
    if (!inputFiles) return null;
    return buildEntriesFromRelativeFiles(inputFiles, language, sourceSection);
  }

  const inputFiles = await openFileInput(false);
  if (!inputFiles) return null;
  return buildEntriesFromRelativeFiles(inputFiles, language, sourceSection);
}
