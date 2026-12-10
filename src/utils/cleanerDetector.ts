import { FileEntry } from '../data/filesData';

export interface CleanableDetectedItem {
  entry: FileEntry;
  type: 'duplicate' | 'apk';
  badge: string;
  badgeColor: string;
  isDuplicateCopy: boolean;
  sizeBytes: number;
}

export interface DetectedCleanablesResult {
  items: CleanableDetectedItem[];
  duplicateFilesCount: number;
  duplicateCopiesCount: number;
  duplicateCopiesBytes: number;
  unusedAppsCount: number;
  unusedAppsBytes: number;
  totalCleanableCount: number;
  totalCleanableBytes: number;
  formattedBytes: string;
  hasItems: boolean;
  sampleItems: CleanableDetectedItem[];
}

export function normalizeBaseName(name: string): string {
  const dotIdx = name.lastIndexOf('.');
  const base = dotIdx > 0 ? name.substring(0, dotIdx) : name;
  const ext = dotIdx > 0 ? name.substring(dotIdx).toLowerCase() : '';
  const cleaned = base
    .replace(/\s*\(\d+\)$/, '')
    .replace(/\s*-\s*(copy|עותק|\d+)$/i, '')
    .trim()
    .toLowerCase();
  return `${cleaned}${ext}`;
}

export function parseSizeToBytes(sizeStr: string): number {
  if (!sizeStr) return 0;
  const match = sizeStr.trim().match(/^([\d.]+)\s*(B|KB|MB|GB|TB)?$/i);
  if (!match) return 0;
  const val = parseFloat(match[1]);
  const unit = (match[2] || 'B').toUpperCase();
  if (unit === 'KB') return val * 1024;
  if (unit === 'MB') return val * 1024 * 1024;
  if (unit === 'GB') return val * 1024 * 1024 * 1024;
  if (unit === 'TB') return val * 1024 * 1024 * 1024 * 1024;
  return val;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const val = (bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1);
  return `${val} ${units[i]}`;
}

export function detectCleanables(allFiles: FileEntry[]): DetectedCleanablesResult {
  const nonFolderFiles = allFiles.filter((f) => f.kind !== 'folder' && !f.isInsideZip);
  const items: CleanableDetectedItem[] = [];
  const seenIds = new Set<string>();

  // 1. Group duplicates
  const groupsMap = new Map<string, FileEntry[]>();
  for (const file of nonFolderFiles) {
    const normName = normalizeBaseName(file.name);
    const sizeKey = file.sizeBytes && file.sizeBytes > 0 ? String(file.sizeBytes) : file.size;
    const key = `${normName}_${sizeKey}`;
    const existing = groupsMap.get(key) || [];
    existing.push(file);
    groupsMap.set(key, existing);
  }

  let duplicateFilesCount = 0;
  let duplicateCopiesCount = 0;
  let duplicateCopiesBytes = 0;

  for (const [, files] of groupsMap.entries()) {
    if (files.length > 1) {
      duplicateFilesCount += files.length;
      files.forEach((file, idx) => {
        if (!seenIds.has(file.id)) {
          seenIds.add(file.id);
          const isCopy = idx > 0;
          const bytes = file.sizeBytes && file.sizeBytes > 0 ? file.sizeBytes : parseSizeToBytes(file.size);
          if (isCopy) {
            duplicateCopiesCount += 1;
            duplicateCopiesBytes += bytes;
          }
          items.push({
            entry: file,
            type: 'duplicate',
            badge: isCopy ? 'כפול' : 'מקור',
            badgeColor: isCopy
              ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
              : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300',
            isDuplicateCopy: isCopy,
            sizeBytes: bytes,
          });
        }
      });
    }
  }

  // 2. Add APK files / apps
  let unusedAppsCount = 0;
  let unusedAppsBytes = 0;

  for (const file of nonFolderFiles) {
    if (file.kind === 'apk' || file.name.toLowerCase().endsWith('.apk')) {
      if (!seenIds.has(file.id)) {
        seenIds.add(file.id);
        const bytes = file.sizeBytes && file.sizeBytes > 0 ? file.sizeBytes : parseSizeToBytes(file.size);
        unusedAppsCount += 1;
        unusedAppsBytes += bytes;
        items.push({
          entry: file,
          type: 'apk',
          badge: 'אפליקציה (APK)',
          badgeColor: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300',
          isDuplicateCopy: true,
          sizeBytes: bytes,
        });
      }
    }
  }

  const totalCleanableCount = duplicateCopiesCount + unusedAppsCount;
  const totalCleanableBytes = duplicateCopiesBytes + unusedAppsBytes;
  const sampleItems = items.filter((i) => i.isDuplicateCopy).slice(0, 3);

  return {
    items,
    duplicateFilesCount,
    duplicateCopiesCount,
    duplicateCopiesBytes,
    unusedAppsCount,
    unusedAppsBytes,
    totalCleanableCount,
    totalCleanableBytes,
    formattedBytes: formatBytes(totalCleanableBytes),
    hasItems: totalCleanableCount > 0,
    sampleItems,
  };
}
