import { useEffect, useRef, useState } from 'react';
import {
  Bluetooth,
  BrushCleaning,
  Check,
  CheckSquare,
  Clock,
  Download,
  ExternalLink,
  FileArchive,
  FilePenLine,
  FileText,
  Film,
  Folder,
  FolderInput,
  FolderPlus,
  Copy,
  Heart,
  Image as ImageIcon,
  LayoutGrid,
  List,
  Mic,
  Music,
  Pencil,
  Search,
  Share2,
  Smartphone,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { BrowserSectionId, FileEntry, FileKind, LayoutMode } from '../data/filesData';
import { Translations } from '../i18n/translations';
import {
  DeviceStorageStats,
  formatStorageSize,
  getPreviewUrl,
  isZipFileName,
} from '../utils/fileScanner';
import { ApkIcon } from './ApkIcon';
import { FolderPickerModal } from './FolderPickerModal';
import { SdCardIcon } from './SdCardIcon';

interface FilesBrowserViewProps {
  t: Translations;
  isRtl: boolean;
  activeSection: BrowserSectionId;
  isSubfolder: boolean;
  currentFolder: FileEntry | null;
  sectionTitle: string;
  items: FileEntry[];
  layoutMode: LayoutMode;
  selectedFile: FileEntry | null;
  isScanning: boolean;
  isSelectedLiked: boolean;
  isSelectedSaved: boolean;
  phoneTree: FileEntry[];
  sdTree: FileEntry[];
  storageStats: DeviceStorageStats;
  statusNotice: string | null;
  onDismissNotice: () => void;
  onChangeLayout: (mode: LayoutMode) => void;
  onToggleLike: (file: FileEntry) => void;
  onToggleSave: (file: FileEntry) => void;
  onOpenFolder: (folder: FileEntry) => void;
  onSelectFile: (file: FileEntry) => void;
  onTouchFile?: (file: FileEntry) => void;
  onCloseFileModal: () => void;
  onOpenZip: (entry: FileEntry) => Promise<void>;
  onTapApk: (entry: FileEntry) => Promise<void>;
  onTapAudio: (entry: FileEntry) => Promise<void>;
  onOpenWithApp: (entry: FileEntry) => Promise<void>;
  onCreateFolder: (folderName: string) => Promise<void>;
  onRenameEntry: (entry: FileEntry, newName: string) => Promise<void>;
  onDeleteEntries: (entries: FileEntry[]) => Promise<void>;
  onExtractZip: (entry: FileEntry, destPath: string, destUri?: string) => Promise<void>;
  onTransferEntries: (
    entries: FileEntry[],
    destPath: string,
    destUri: string | undefined,
    mode: 'move' | 'copy'
  ) => Promise<void>;
  onShareEntries: (entries: FileEntry[]) => Promise<void>;
  emptyMessage?: string;
  isSearching?: boolean;
}

function EmptySectionIcon({
  section,
  isSubfolder,
  isSearching,
}: {
  section: BrowserSectionId;
  isSubfolder: boolean;
  isSearching?: boolean;
}) {
  if (isSearching) {
    return <Search className="w-12 h-12 text-slate-400/80" strokeWidth={1.75} aria-hidden="true" />;
  }

  if (isSubfolder) {
    return <Folder className="w-12 h-12 text-amber-500/80" strokeWidth={1.75} aria-hidden="true" />;
  }

  switch (section) {
    case 'apps':
      return <ApkIcon className="w-16 h-12 text-green-600/80" />;
    case 'downloads':
      return <Download className="w-12 h-12 text-blue-600/80" strokeWidth={1.75} aria-hidden="true" />;
    case 'bluetooth':
      return <Bluetooth className="w-12 h-12 text-sky-600/80" strokeWidth={1.75} aria-hidden="true" />;
    case 'recordings':
      return <Mic className="w-12 h-12 text-rose-600/80" strokeWidth={1.75} aria-hidden="true" />;
    case 'gallery':
      return <ImageIcon className="w-12 h-12 text-emerald-600/80" strokeWidth={1.75} aria-hidden="true" />;
    case 'documents':
      return <FileText className="w-12 h-12 text-indigo-600/80" strokeWidth={1.75} aria-hidden="true" />;
    case 'liked':
      return <Heart className="w-12 h-12 text-red-500/80" strokeWidth={1.75} aria-hidden="true" />;
    case 'saved':
      return <Star className="w-12 h-12 text-amber-500/80" strokeWidth={1.75} aria-hidden="true" />;
    case 'recent':
      return <Clock className="w-12 h-12 text-violet-600/80" strokeWidth={1.75} aria-hidden="true" />;
    case 'phone':
      return <Smartphone className="w-12 h-12 text-blue-600/80" strokeWidth={1.75} aria-hidden="true" />;
    case 'sd':
      return <SdCardIcon className="w-12 h-12 text-teal-600/80" />;
    default:
      return null;
  }
}

function FileTypeIcon({ kind, className = 'w-6 h-6' }: { kind: FileKind; className?: string }) {
  switch (kind) {
    case 'folder':
      return <Folder className={`${className} text-amber-500 fill-amber-400/30`} aria-hidden="true" />;
    case 'apk':
      return <ApkIcon className="w-7 h-5 text-green-600" />;
    case 'pdf':
      return <FileText className={`${className} text-rose-600`} aria-hidden="true" />;
    case 'doc':
      return <FileText className={`${className} text-blue-600`} aria-hidden="true" />;
    case 'image':
      return <ImageIcon className={`${className} text-emerald-600`} aria-hidden="true" />;
    case 'audio':
      return <Music className={`${className} text-violet-600`} aria-hidden="true" />;
    case 'video':
      return <Film className={`${className} text-sky-600`} aria-hidden="true" />;
    case 'archive':
      return <FileArchive className={`${className} text-amber-700`} aria-hidden="true" />;
    default:
      return <FileText className={`${className} text-slate-500`} aria-hidden="true" />;
  }
}

function getKindBg(kind: FileKind): string {
  switch (kind) {
    case 'folder':
      return 'bg-amber-50 dark:bg-amber-950/50';
    case 'apk':
      return 'bg-green-50 dark:bg-green-950/50';
    case 'pdf':
      return 'bg-rose-50 dark:bg-rose-950/50';
    case 'doc':
      return 'bg-blue-50 dark:bg-blue-950/50';
    case 'image':
      return 'bg-emerald-50 dark:bg-emerald-950/50';
    case 'audio':
      return 'bg-violet-50 dark:bg-violet-950/50';
    case 'video':
      return 'bg-sky-50 dark:bg-sky-950/50';
    case 'archive':
      return 'bg-amber-50 dark:bg-amber-950/50';
    default:
      return 'bg-slate-100 dark:bg-slate-800';
  }
}

function getKindLabel(kind: FileKind, t: Translations): string {
  return t.kindLabels[kind] ?? t.kindLabels.default;
}

function isDocumentEntry(entry: FileEntry, activeSection?: BrowserSectionId): boolean {
  if (entry.kind === 'folder' || entry.isInsideZip) return false;
  if (entry.kind === 'pdf' || entry.kind === 'doc') return true;
  if (activeSection === 'documents') return true;
  const name = entry.name.toLowerCase();
  const dot = name.lastIndexOf('.');
  if (dot > 0 && dot < name.length - 1) {
    const ext = name.slice(dot + 1);
    const docExtensions = [
      'pdf',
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
      'log',
      'tsv',
    ];
    if (docExtensions.includes(ext)) return true;
  }
  return false;
}

export function FilesBrowserView({
  t,
  isRtl,
  activeSection,
  isSubfolder,
  currentFolder,
  sectionTitle,
  items,
  layoutMode,
  selectedFile,
  isScanning,
  isSelectedLiked,
  isSelectedSaved,
  phoneTree,
  sdTree,
  storageStats,
  statusNotice,
  onDismissNotice,
  onChangeLayout,
  onToggleLike,
  onToggleSave,
  onOpenFolder,
  onSelectFile,
  onTouchFile,
  onCloseFileModal,
  onOpenZip,
  onTapApk,
  onTapAudio,
  onOpenWithApp,
  onCreateFolder,
  onRenameEntry,
  onDeleteEntries,
  onExtractZip,
  onTransferEntries,
  onShareEntries,
  emptyMessage,
  isSearching,
}: FilesBrowserViewProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedItems, setSelectedItems] = useState<FileEntry[]>([]);
  const [documentToOpen, setDocumentToOpen] = useState<FileEntry | null>(null);

  const [showNewFolderModal, setShowNewFolderModal] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  const [showRenameModal, setShowRenameModal] = useState(false);
  const [renameValue, setRenameValue] = useState('');

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showEditSheet, setShowEditSheet] = useState(false);
  const [showCleanModal, setShowCleanModal] = useState(false);

  const [pickerMode, setPickerMode] = useState<'extract' | 'move' | 'copy' | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const holdTimerRef = useRef<number | null>(null);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const didLongPressRef = useRef(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const currentFolderId = currentFolder?.id ?? null;

  useEffect(() => {
    setSelectedItems([]);
    setDocumentToOpen(null);
    setShowEditSheet(false);
    setShowRenameModal(false);
    setShowDeleteModal(false);
    setShowCleanModal(false);
    setPickerMode(null);
    scrollContainerRef.current?.scrollTo({ top: 0 });
  }, [activeSection, currentFolderId]);

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(null);
      return;
    }

    const preview = getPreviewUrl(selectedFile);
    if (!preview) {
      setPreviewUrl(null);
      return;
    }

    setPreviewUrl(preview.url);
    return () => {
      if (preview.isObjectUrl) {
        URL.revokeObjectURL(preview.url);
      }
    };
  }, [selectedFile]);

  const cancelLongPressTimer = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    pointerStartRef.current = null;
  };

  const handleItemPointerDown = (event: React.PointerEvent, entry: FileEntry) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    cancelLongPressTimer();
    didLongPressRef.current = false;
    pointerStartRef.current = { x: event.clientX, y: event.clientY };

    holdTimerRef.current = window.setTimeout(() => {
      holdTimerRef.current = null;
      didLongPressRef.current = true;
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(25);
      }
      setSelectedItems((prev) => (prev.some((i) => i.id === entry.id) ? prev : [...prev, entry]));
      if (entry.kind !== 'folder' && !entry.isInsideZip) {
        onTouchFile?.(entry);
      }
    }, 420);
  };

  const handleItemPointerMove = (event: React.PointerEvent) => {
    if (!pointerStartRef.current) return;
    const dist = Math.hypot(
      event.clientX - pointerStartRef.current.x,
      event.clientY - pointerStartRef.current.y
    );
    if (dist > 12) {
      cancelLongPressTimer();
    }
  };

  const handleItemClick = async (entry: FileEntry) => {
    if (didLongPressRef.current) {
      didLongPressRef.current = false;
      return;
    }

    if (selectedItems.length > 0) {
      setSelectedItems((prev) =>
        prev.some((i) => i.id === entry.id)
          ? prev.filter((i) => i.id !== entry.id)
          : [...prev, entry]
      );
      return;
    }

    if (entry.kind === 'folder') {
      onOpenFolder(entry);
      return;
    }

    if (isZipFileName(entry.name) && !entry.isInsideZip) {
      await onOpenZip(entry);
      return;
    }

    if (entry.kind === 'apk' && !entry.isInsideZip) {
      await onTapApk(entry);
      return;
    }

    if (entry.kind === 'audio' && !entry.isInsideZip) {
      await onTapAudio(entry);
      return;
    }

    if (isDocumentEntry(entry, activeSection)) {
      setDocumentToOpen(entry);
      return;
    }

    onSelectFile(entry);
  };

  const handleConfirmNewFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = newFolderName.trim();
    if (!name || isBusy) return;
    setIsBusy(true);
    try {
      await onCreateFolder(name);
      setShowNewFolderModal(false);
      setNewFolderName('');
    } finally {
      setIsBusy(false);
    }
  };

  const handleConfirmRename = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedItems.length !== 1 || isBusy) return;
    const target = selectedItems[0];
    const trimmed = renameValue.trim();
    if (!trimmed || trimmed === target.name) {
      setShowRenameModal(false);
      return;
    }
    setIsBusy(true);
    try {
      await onRenameEntry(target, trimmed);
      setShowRenameModal(false);
      setSelectedItems([]);
    } finally {
      setIsBusy(false);
    }
  };

  const handleConfirmDelete = async () => {
    const targets = selectedItems.filter((item) => !item.isInsideZip);
    if (targets.length === 0 || isBusy) return;
    setIsBusy(true);
    try {
      await onDeleteEntries(targets);
      setShowDeleteModal(false);
      setSelectedItems([]);
    } finally {
      setIsBusy(false);
    }
  };

  const handleExtractHere = async () => {
    if (selectedItems.length !== 1 || isBusy) return;
    const target = selectedItems[0];
    const parentPath = target.path.includes('/')
      ? target.path.slice(0, target.path.lastIndexOf('/'))
      : '';
    const baseZipName = target.name.replace(/\.zip$/i, '') || 'extracted';
    const targetPath = parentPath ? `${parentPath}/${baseZipName}` : baseZipName;
    let targetUri: string | undefined;
    if (target.uri && target.uri.includes('/storage/') && !target.uri.includes('/storage/emulated/')) {
      const parentUri = target.uri.slice(0, target.uri.lastIndexOf('/'));
      targetUri = `${parentUri}/${baseZipName}`;
    }

    setIsBusy(true);
    setShowEditSheet(false);
    try {
      await onExtractZip(target, targetPath, targetUri);
      setSelectedItems([]);
    } finally {
      setIsBusy(false);
    }
  };

  const handlePickerConfirm = async (destPath: string, destUri?: string) => {
    const targets = selectedItems.filter((item) => !item.isInsideZip);
    if (targets.length === 0 || !pickerMode || isBusy) return;
    const mode = pickerMode;
    setPickerMode(null);
    setIsBusy(true);
    try {
      if (mode === 'extract') {
        const zipTarget = targets[0];
        const baseZipName = zipTarget.name.replace(/\.zip$/i, '') || 'extracted';
        const finalPath = destPath ? `${destPath}/${baseZipName}` : baseZipName;
        const finalUri = destUri ? `${destUri.replace(/\/$/, '')}/${baseZipName}` : undefined;
        await onExtractZip(zipTarget, finalPath, finalUri);
      } else {
        await onTransferEntries(targets, destPath, destUri, mode);
      }
      setSelectedItems([]);
    } finally {
      setIsBusy(false);
    }
  };

  const isInsideZipView = Boolean(currentFolder?.isZipArchive || currentFolder?.isInsideZip);
  const selectedIdSet = new Set(selectedItems.map((i) => i.id));
  const hasSelection = selectedItems.length > 0;
  const actionItem = selectedItems.length === 1 ? selectedItems[0] : null;
  const editableSelected = selectedItems.filter((item) => !item.isInsideZip);
  const canEditSelected = editableSelected.length > 0;
  const shareableSelected = selectedItems.filter((item) => item.kind !== 'folder' && !item.isInsideZip);
  const canShareSelected = shareableSelected.length > 0;
  const canRenameSelected = Boolean(actionItem && !actionItem.isInsideZip);
  const isSelectedZip = Boolean(actionItem && isZipFileName(actionItem.name) && !actionItem.isInsideZip);
  const allSelected = items.length > 0 && items.every((item) => selectedIdSet.has(item.id));
  const canShowCleanButton = activeSection !== 'recent';
  const cleanableJunkItems = items.filter((entry) => {
    if (entry.isInsideZip) return false;
    if (entry.kind === 'folder') {
      return (entry.children?.length ?? 0) === 0;
    }
    const lower = entry.name.toLowerCase();
    return (
      lower === 'thumbs.db' ||
      lower === '.ds_store' ||
      /\.(tmp|temp|bak|cache|log|part|crdownload)$/i.test(lower)
    );
  });
  const allCleanableItems = items.filter((entry) => !entry.isInsideZip);

  const handleConfirmClean = async (targets: FileEntry[]) => {
    if (targets.length === 0 || isBusy) return;
    setIsBusy(true);
    try {
      await onDeleteEntries(targets);
      setShowCleanModal(false);
      setSelectedItems([]);
    } finally {
      setIsBusy(false);
    }
  };

  const handleToggleSelectAll = () => {
    if (allSelected) {
      setSelectedItems([]);
    } else {
      setSelectedItems([...items]);
    }
  };

  return (
    <section
      aria-label={sectionTitle}
      className="flex-1 min-h-0 w-full flex flex-col overflow-hidden"
    >
      <div className="shrink-0 w-full bg-white dark:bg-slate-900">
        <div className="w-full px-3 sm:px-4 h-12 flex items-center justify-between gap-2">
          <div className="min-w-0 ps-0.5 flex items-center gap-2 text-sm font-medium leading-none text-slate-600 dark:text-slate-300 tabular-nums truncate">
            <span className="truncate leading-normal">
              {isScanning ? t.scanningFiles : t.formatItemsCount(items.length)}
            </span>
            {!isSubfolder && activeSection === 'phone' && storageStats.phone && (
              <>
                <span aria-hidden="true">·</span>
                <span className="truncate leading-normal">
                  {t.formatStorageUsage(
                    formatStorageSize(storageStats.phone.usedBytes),
                    formatStorageSize(storageStats.phone.totalBytes)
                  )}
                </span>
              </>
            )}
            {!isSubfolder && activeSection === 'sd' && storageStats.sd && (
              <>
                <span aria-hidden="true">·</span>
                <span className="truncate leading-normal">
                  {t.formatStorageUsage(
                    formatStorageSize(storageStats.sd.usedBytes),
                    formatStorageSize(storageStats.sd.totalBytes)
                  )}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onChangeLayout(layoutMode === 'grid' ? 'list' : 'grid')}
              aria-label={layoutMode === 'grid' ? t.listView : t.gridView}
              className="icon-btn w-10 h-10 -mr-2 dir-rtl:mr-0 dir-rtl:-ml-2 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 active:text-blue-600 dark:active:text-blue-400 transition-colors shrink-0 cursor-pointer focus:outline-none"
            >
              {layoutMode === 'grid' ? (
                <List className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              ) : (
                <LayoutGrid className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      <div
        ref={scrollContainerRef}
        className="flex-1 min-h-0 w-full overflow-y-auto overscroll-y-contain px-1 sm:px-2 py-1.5"
      >
        {statusNotice && (
        <div className="mb-3 rounded-2xl bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800 px-4 py-3 flex items-center justify-between gap-3 shadow-sm">
          <p className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100">
            {statusNotice}
          </p>
          <button
            type="button"
            onClick={onDismissNotice}
            aria-label={t.close}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 cursor-pointer focus:outline-none"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {items.length === 0 ? (
        <div className="py-16 sm:py-24 px-4 text-center flex flex-col items-center justify-center">
          <EmptySectionIcon section={activeSection} isSubfolder={isSubfolder} isSearching={isSearching} />
          <p className="text-base font-medium text-slate-700 dark:text-slate-300 mt-3.5">
            {emptyMessage || t.emptyFolder}
          </p>
        </div>
      ) : layoutMode === 'grid' ? (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-1.5 sm:gap-2.5 w-full">
          {items.map((entry) => {
            const isSelected = selectedIdSet.has(entry.id);
            const isFolder = entry.kind === 'folder';
            return (
              <div key={entry.id} className="relative w-full pb-[100%]">
                <button
                  type="button"
                  data-no-press={isFolder ? 'true' : undefined}
                  onPointerDown={(e) => handleItemPointerDown(e, entry)}
                  onPointerMove={handleItemPointerMove}
                  onPointerUp={cancelLongPressTimer}
                  onPointerCancel={cancelLongPressTimer}
                  onContextMenu={(e) => e.preventDefault()}
                  onClick={() => handleItemClick(entry)}
                  className={`group select-none absolute inset-0 w-full h-full p-3 rounded-lg text-left dir-rtl:text-right flex flex-col justify-between gap-2 transition-all duration-150 cursor-pointer focus:outline-none bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-md hover:shadow-slate-900/5 ${
                    isFolder ? '' : 'active:scale-[0.99]'
                  }`}
                >
                  <div
                    className={`relative w-10 h-10 rounded-lg ${getKindBg(entry.kind)} flex items-center justify-center shrink-0 transition-transform duration-150 ${
                      isFolder ? '' : 'group-hover:scale-105'
                    }`}
                  >
                    <FileTypeIcon kind={entry.kind} className="w-5 h-5" />
                    {isSelected && (
                      <span
                        aria-hidden="true"
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-blue-600 text-white border-2 border-white dark:border-slate-900 flex items-center justify-center shadow-sm"
                      >
                        <Check className="w-3 h-3" strokeWidth={3} />
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 w-full">
                    <div
                      className="text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 truncate"
                      title={entry.name}
                    >
                      {entry.name}
                    </div>
                    <div className="w-full min-w-0 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5 flex items-center gap-1">
                      <span className="shrink-0">
                        {entry.kind === 'folder'
                          ? t.formatItemsCount(entry.children?.length ?? 0)
                          : entry.size}
                      </span>
                      {entry.modified && (
                        <>
                          <span aria-hidden="true" className="shrink-0">·</span>
                          <span className="truncate min-w-0">{entry.modified}</span>
                        </>
                      )}
                    </div>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="w-full bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl sm:rounded-2xl overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
          {items.map((entry) => {
            const isSelected = selectedIdSet.has(entry.id);
            const isFolder = entry.kind === 'folder';
            return (
              <button
                key={entry.id}
                type="button"
                data-no-press={isFolder ? 'true' : undefined}
                onPointerDown={(e) => handleItemPointerDown(e, entry)}
                onPointerMove={handleItemPointerMove}
                onPointerUp={cancelLongPressTimer}
                onPointerCancel={cancelLongPressTimer}
                onContextMenu={(e) => e.preventDefault()}
                onClick={() => handleItemClick(entry)}
                className={`select-none w-full min-h-[64px] px-4 py-3 flex items-center justify-between gap-3 text-left dir-rtl:text-right transition-colors cursor-pointer focus:outline-none hover:bg-slate-50 dark:hover:bg-slate-800/70 ${
                  isFolder ? '' : 'active:bg-slate-100/80 dark:active:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0 w-full">
                  <div
                    className={`relative w-10 h-10 rounded-xl ${getKindBg(entry.kind)} flex items-center justify-center shrink-0 mr-3.5 dir-rtl:mr-0 dir-rtl:ml-3.5`}
                  >
                    <FileTypeIcon kind={entry.kind} className="w-5 h-5" />
                    {isSelected && (
                      <span
                        aria-hidden="true"
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-blue-600 text-white border-2 border-white dark:border-slate-900 flex items-center justify-center shadow-sm"
                      >
                        <Check className="w-3 h-3" strokeWidth={3} />
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                      {entry.name}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5 flex items-center">
                      <span>
                        {entry.kind === 'folder'
                          ? t.formatItemsCount(entry.children?.length ?? 0)
                          : entry.size}
                      </span>
                      {entry.modified && (
                        <>
                          <span aria-hidden="true" className="mx-1.5">·</span>
                          <span>{entry.modified}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
      </div>

      {/* Bottom persistent fixed toolbar (non-scrollable, evenly spaced) */}
      <div
        data-bottom-bar="true"
        style={{ touchAction: 'manipulation' }}
        className="shrink-0 relative z-20 w-full bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800/80 pb-[env(safe-area-inset-bottom)]"
      >
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="w-full px-1.5 sm:px-3 h-16 flex items-center justify-around overflow-hidden"
        >
          {!hasSelection && (
            <button
              type="button"
              disabled={isInsideZipView || isBusy}
              onClick={() => {
                setNewFolderName('');
                setShowNewFolderModal(true);
              }}
              aria-label={t.newFolderTitle}
              className={`icon-btn flex-1 min-w-0 h-12 mx-0.5 px-0.5 rounded-xl flex flex-col items-center justify-center transition-colors cursor-pointer focus:outline-none ${
                showNewFolderModal
                  ? 'text-blue-600 dark:text-blue-400 bg-blue-100/60 dark:bg-blue-950/60'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-slate-100 active:text-blue-600 dark:active:text-blue-400 active:bg-blue-100/60 dark:active:bg-blue-950/60'
              } ${isInsideZipView ? 'opacity-40 cursor-not-allowed' : ''}`}
            >
              <FolderPlus className="w-[18px] h-[18px] shrink-0 mb-1" aria-hidden="true" />
              <span className="text-[10.5px] sm:text-[11px] font-medium leading-none truncate max-w-full">
                {t.newFolderTitle}
              </span>
            </button>
          )}

          {hasSelection && (
            <>
              <button
                type="button"
                disabled={!canEditSelected || isBusy}
                onClick={() => setShowEditSheet(true)}
                className={`icon-btn flex-1 min-w-0 h-12 mx-0.5 px-0.5 rounded-xl flex flex-col items-center justify-center transition-colors cursor-pointer focus:outline-none ${
                  showEditSheet
                    ? 'text-blue-600 dark:text-blue-400 bg-blue-100/60 dark:bg-blue-950/60'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-slate-100 active:text-blue-600 dark:active:text-blue-400 active:bg-blue-100/60 dark:active:bg-blue-950/60'
                } ${!canEditSelected ? 'opacity-40 cursor-not-allowed' : ''}`}
              >
                <Pencil className="w-[18px] h-[18px] shrink-0 mb-1" aria-hidden="true" />
                <span className="text-[10.5px] sm:text-[11px] font-medium leading-none truncate max-w-full">
                  {t.editAction}
                </span>
              </button>

              <button
                type="button"
                disabled={!canRenameSelected || isBusy}
                onClick={() => {
                  if (!actionItem) return;
                  setRenameValue(actionItem.name);
                  setShowRenameModal(true);
                }}
                className={`icon-btn flex-1 min-w-0 h-12 mx-0.5 px-0.5 rounded-xl flex flex-col items-center justify-center transition-colors cursor-pointer focus:outline-none ${
                  showRenameModal
                    ? 'text-blue-600 dark:text-blue-400 bg-blue-100/60 dark:bg-blue-950/60'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-slate-100 active:text-blue-600 dark:active:text-blue-400 active:bg-blue-100/60 dark:active:bg-blue-950/60'
                } ${!canRenameSelected ? 'opacity-40 cursor-not-allowed' : ''}`}
              >
                <FilePenLine className="w-[18px] h-[18px] shrink-0 mb-1" aria-hidden="true" />
                <span className="text-[10.5px] sm:text-[11px] font-medium leading-none truncate max-w-full">
                  {t.renameAction}
                </span>
              </button>

              <button
                type="button"
                disabled={!canEditSelected || isBusy}
                onClick={() => setShowDeleteModal(true)}
                className={`icon-btn flex-1 min-w-0 h-12 mx-0.5 px-0.5 rounded-xl flex flex-col items-center justify-center transition-colors cursor-pointer focus:outline-none ${
                  showDeleteModal
                    ? 'text-blue-600 dark:text-blue-400 bg-blue-100/60 dark:bg-blue-950/60'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-slate-100 active:text-blue-600 dark:active:text-blue-400 active:bg-blue-100/60 dark:active:bg-blue-950/60'
                } ${!canEditSelected ? 'opacity-40 cursor-not-allowed' : ''}`}
              >
                <Trash2 className="w-[18px] h-[18px] shrink-0 mb-1" aria-hidden="true" />
                <span className="text-[10.5px] sm:text-[11px] font-medium leading-none truncate max-w-full">
                  {t.deleteAction}
                </span>
              </button>
            </>
          )}

          <button
            type="button"
            disabled={!canShareSelected || isBusy}
            onClick={async () => {
              if (!canShareSelected || isBusy) return;
              setIsBusy(true);
              try {
                await onShareEntries(shareableSelected);
              } finally {
                setIsBusy(false);
              }
            }}
            aria-label={t.shareAction}
            className={`icon-btn flex-1 min-w-0 h-12 mx-0.5 px-0.5 rounded-xl flex flex-col items-center justify-center transition-colors cursor-pointer focus:outline-none ${
              canShareSelected
                ? 'text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-slate-100 active:text-blue-600 dark:active:text-blue-400 active:bg-blue-100/60 dark:active:bg-blue-950/60'
                : 'text-slate-600 dark:text-slate-300 opacity-40 cursor-not-allowed'
            }`}
          >
            <Share2 className="w-[18px] h-[18px] shrink-0 mb-1" aria-hidden="true" />
            <span className="text-[10.5px] sm:text-[11px] font-medium leading-none truncate max-w-full">
              {t.shareAction}
            </span>
          </button>

          {items.length > 0 && (
            <button
              type="button"
              onClick={handleToggleSelectAll}
              aria-pressed={allSelected}
              aria-label={allSelected ? t.deselectAll : t.selectAll}
              className={`icon-btn flex-1 min-w-0 h-12 mx-0.5 px-0.5 rounded-xl flex flex-col items-center justify-center transition-colors cursor-pointer focus:outline-none ${
                allSelected
                  ? 'text-blue-600 dark:text-blue-400 bg-blue-100/60 dark:bg-blue-950/60'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-slate-100 active:text-blue-600 dark:active:text-blue-400 active:bg-blue-100/60 dark:active:bg-blue-950/60'
              }`}
            >
              <CheckSquare className="w-[18px] h-[18px] shrink-0 mb-1" aria-hidden="true" />
              <span className="text-[10.5px] sm:text-[11px] font-medium leading-none truncate max-w-full">
                {allSelected ? t.deselectAll : t.selectAll}
              </span>
            </button>
          )}

          {canShowCleanButton && (
            <button
              type="button"
              disabled={isInsideZipView || isBusy}
              onClick={() => setShowCleanModal(true)}
              aria-label={t.cleanAction}
              className={`icon-btn flex-1 min-w-0 h-12 mx-0.5 px-0.5 rounded-xl flex flex-col items-center justify-center transition-colors cursor-pointer focus:outline-none ${
                showCleanModal
                  ? 'text-blue-600 dark:text-blue-400 bg-blue-100/60 dark:bg-blue-950/60'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-slate-100 active:text-blue-600 dark:active:text-blue-400 active:bg-blue-100/60 dark:active:bg-blue-950/60'
              } ${isInsideZipView ? 'opacity-40 cursor-not-allowed' : ''}`}
            >
              <BrushCleaning className="w-[18px] h-[18px] shrink-0 mb-1" aria-hidden="true" />
              <span className="text-[10.5px] sm:text-[11px] font-medium leading-none truncate max-w-full">
                {t.cleanAction}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Create New Folder Modal */}
      {showNewFolderModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/40 backdrop-blur-[2px]"
          onClick={() => setShowNewFolderModal(false)}
        >
          <form
            onSubmit={handleConfirmNewFolder}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-sm bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-5 space-y-4"
          >
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.newFolderTitle}
            </h2>
            <input
              type="text"
              autoFocus
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder={t.folderNamePlaceholder}
              className="w-full px-1 pt-2 pb-[1px] leading-[1.15] appearance-none bg-transparent border-0 border-b-2 border-slate-300 dark:border-slate-600 rounded-none text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-600 dark:focus:border-blue-400 transition-colors"
            />
            <div className="flex pt-1">
              <button
                type="submit"
                disabled={!newFolderName.trim() || isBusy}
                className="flex-1 min-h-[44px] px-4 py-2 mr-2.5 dir-rtl:mr-0 dir-rtl:ml-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold disabled:opacity-50 cursor-pointer focus:outline-none"
              >
                {t.createAction}
              </button>
              <button
                type="button"
                onClick={() => setShowNewFolderModal(false)}
                className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium cursor-pointer focus:outline-none"
              >
                {t.cancel}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Rename Modal */}
      {showRenameModal && actionItem && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/40 backdrop-blur-[2px]"
          onClick={() => setShowRenameModal(false)}
        >
          <form
            onSubmit={handleConfirmRename}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-sm bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-5 space-y-4"
          >
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.renameTitle}
            </h2>
            <input
              type="text"
              autoFocus
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:border-blue-600"
            />
            <div className="flex gap-2.5">
              <button
                type="submit"
                disabled={!renameValue.trim() || isBusy}
                className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold disabled:opacity-50 cursor-pointer focus:outline-none"
              >
                {t.saveRename}
              </button>
              <button
                type="button"
                onClick={() => setShowRenameModal(false)}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium cursor-pointer focus:outline-none"
              >
                {t.cancel}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Clean Folder Modal */}
      {showCleanModal && canShowCleanButton && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/40 backdrop-blur-[2px]"
          onClick={() => setShowCleanModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-sm bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-5 space-y-3"
          >
            <div className="flex items-center justify-between gap-2 pb-1">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {t.cleanFolderTitle}
              </h2>
              <button
                type="button"
                onClick={() => setShowCleanModal(false)}
                aria-label={t.close}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer focus:outline-none"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300">
              {cleanableJunkItems.length > 0 ? t.cleanWarningAll : t.cleanNothingFound}
            </p>

            <div className="flex flex-col gap-2 pt-1">
              {cleanableJunkItems.length > 0 && (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleConfirmClean(cleanableJunkItems)}
                  className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold disabled:opacity-50 cursor-pointer focus:outline-none"
                >
                  {t.cleanJunkAction(cleanableJunkItems.length)}
                </button>
              )}

              {allCleanableItems.length > 0 && (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleConfirmClean(allCleanableItems)}
                  className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold disabled:opacity-50 cursor-pointer focus:outline-none"
                >
                  {t.cleanEmptyAllAction(allCleanableItems.length)}
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowCleanModal(false)}
                className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium cursor-pointer focus:outline-none"
              >
                {t.cancel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && hasSelection && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/40 backdrop-blur-[2px]"
          onClick={() => setShowDeleteModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-sm bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-5 space-y-4"
          >
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.deleteTitle}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 break-words">
              {actionItem
                ? t.deleteConfirmMessage(actionItem.name)
                : t.deleteConfirmMultiple(editableSelected.length)}
            </p>
            <div className="flex pt-1">
              <button
                type="button"
                disabled={isBusy}
                onClick={handleConfirmDelete}
                className="flex-1 min-h-[44px] px-4 py-2 mr-2.5 dir-rtl:mr-0 dir-rtl:ml-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer focus:outline-none flex items-center justify-center"
              >
                {t.deleteAction}
              </button>
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium cursor-pointer focus:outline-none flex items-center justify-center"
              >
                {t.cancel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit / Extract Action Sheet Modal */}
      {showEditSheet && hasSelection && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/40 backdrop-blur-[2px]"
          onClick={() => setShowEditSheet(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-sm bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-5 space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                {actionItem ? actionItem.name : t.formatSelectedCount(selectedItems.length)}
              </h2>
              <button
                type="button"
                onClick={() => setShowEditSheet(false)}
                aria-label={t.close}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer focus:outline-none"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {isSelectedZip && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setShowEditSheet(false);
                    setPickerMode('extract');
                  }}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-sm font-semibold flex items-center cursor-pointer focus:outline-none"
                >
                  <FileArchive className="w-4 h-4 shrink-0 mr-3 dir-rtl:mr-0 dir-rtl:ml-3" aria-hidden="true" />
                  <span>{t.extractToFolder}</span>
                </button>

                <button
                  type="button"
                  onClick={handleExtractHere}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-medium flex items-center cursor-pointer focus:outline-none"
                >
                  <FolderInput className="w-4 h-4 shrink-0 mr-3 dir-rtl:mr-0 dir-rtl:ml-3" aria-hidden="true" />
                  <span>{t.extractHere}</span>
                </button>
              </>
            )}

            {canEditSelected && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setShowEditSheet(false);
                    setPickerMode('move');
                  }}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-medium flex items-center cursor-pointer focus:outline-none"
                >
                  <FolderInput className="w-4 h-4 shrink-0 mr-3 dir-rtl:mr-0 dir-rtl:ml-3" aria-hidden="true" />
                  <span>{t.moveToFolder}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowEditSheet(false);
                    setPickerMode('copy');
                  }}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-medium flex items-center cursor-pointer focus:outline-none"
                >
                  <Copy className="w-4 h-4 shrink-0 mr-3 dir-rtl:mr-0 dir-rtl:ml-3" aria-hidden="true" />
                  <span>{t.copyToFolder}</span>
                </button>
              </>
            )}

            {actionItem && actionItem.kind !== 'folder' && !actionItem.isInsideZip && (
              <button
                type="button"
                onClick={async () => {
                  const target = actionItem;
                  setShowEditSheet(false);
                  await onOpenWithApp(target);
                }}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-medium flex items-center cursor-pointer focus:outline-none"
              >
                <ExternalLink className="w-4 h-4 shrink-0 mr-3 dir-rtl:mr-0 dir-rtl:ml-3" aria-hidden="true" />
                <span>{t.openWithApp}</span>
              </button>
            )}

            {actionItem && (
              <button
                type="button"
                onClick={() => {
                  const target = actionItem;
                  setShowEditSheet(false);
                  onSelectFile(target);
                }}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-medium flex items-center cursor-pointer focus:outline-none"
              >
                <FileText className="w-4 h-4 shrink-0 mr-3 dir-rtl:mr-0 dir-rtl:ml-3" aria-hidden="true" />
                <span>{t.fileDetails}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Folder Picker for Extract / Move / Copy */}
      {pickerMode && hasSelection && (
        <FolderPickerModal
          t={t}
          isRtl={isRtl}
          title={t.chooseTargetFolder}
          confirmLabel={
            pickerMode === 'extract'
              ? t.extractIntoThisFolder
              : pickerMode === 'move'
              ? t.moveHere
              : t.copyHere
          }
          phoneTree={phoneTree}
          sdTree={sdTree}
          onConfirm={handlePickerConfirm}
          onClose={() => setPickerMode(null)}
        />
      )}

      {documentToOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="document-open-title"
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200"
          onClick={() => setDocumentToOpen(null)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 p-5 space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 pb-2 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-12 h-12 rounded-2xl ${getKindBg(
                    documentToOpen.kind
                  )} flex items-center justify-center shrink-0`}
                >
                  <FileTypeIcon kind={documentToOpen.kind} className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <h3
                    id="document-open-title"
                    className="font-semibold text-slate-900 dark:text-slate-100 text-base sm:text-lg leading-tight truncate"
                  >
                    {documentToOpen.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {t.openDocumentSubtitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDocumentToOpen(null)}
                aria-label={t.close}
                className="icon-btn w-9 h-9 rounded-full flex items-center justify-center text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-2.5 pt-1">
              {/* Option 1: Phone Apps */}
              <button
                type="button"
                onClick={async () => {
                  const target = documentToOpen;
                  setDocumentToOpen(null);
                  await onOpenWithApp(target);
                }}
                className="w-full p-3.5 rounded-2xl bg-blue-50/70 hover:bg-blue-100/70 dark:bg-blue-950/40 dark:hover:bg-blue-900/50 border border-blue-200/80 dark:border-blue-800/60 flex items-center text-left dir-rtl:text-right transition-colors cursor-pointer focus:outline-none group"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 mr-3.5 dir-rtl:mr-0 dir-rtl:ml-3.5 shadow-sm group-hover:scale-105 transition-transform">
                  <Smartphone className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-blue-900 dark:text-blue-100">
                      {t.openWithPhoneApps}
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-200/80 dark:bg-blue-800/70 text-blue-800 dark:text-blue-200">
                      {isRtl ? 'מומלץ' : 'Recommended'}
                    </span>
                  </div>
                  <p className="text-xs text-blue-700/80 dark:text-blue-300/80 mt-0.5 line-clamp-2">
                    {t.openWithPhoneAppsDesc}
                  </p>
                </div>
                <ExternalLink className="w-4 h-4 text-blue-500 shrink-0 ml-2 dir-rtl:ml-0 dir-rtl:mr-2" aria-hidden="true" />
              </button>

              {/* Option 2: In-app preview & details */}
              <button
                type="button"
                onClick={() => {
                  const target = documentToOpen;
                  setDocumentToOpen(null);
                  onSelectFile(target);
                }}
                className="w-full p-3.5 rounded-2xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/70 dark:hover:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 flex items-center text-left dir-rtl:text-right transition-colors cursor-pointer focus:outline-none"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0 mr-3.5 dir-rtl:mr-0 dir-rtl:ml-3.5">
                  <FileText className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="font-semibold text-sm text-slate-900 dark:text-slate-100 block">
                    {t.inAppPreview}
                  </span>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                    {t.inAppPreviewDesc}
                  </p>
                </div>
              </button>

              {/* Option 3: Share */}
              <button
                type="button"
                onClick={async () => {
                  const target = documentToOpen;
                  setDocumentToOpen(null);
                  await onShareEntries([target]);
                }}
                className="w-full p-3.5 rounded-2xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/70 dark:hover:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 flex items-center text-left dir-rtl:text-right transition-colors cursor-pointer focus:outline-none"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0 mr-3.5 dir-rtl:mr-0 dir-rtl:ml-3.5">
                  <Share2 className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="font-semibold text-sm text-slate-900 dark:text-slate-100 block">
                    {t.shareDocumentOption}
                  </span>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                    {t.shareDocumentOptionDesc}
                  </p>
                </div>
              </button>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setDocumentToOpen(null)}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-sm font-medium hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer focus:outline-none"
              >
                {t.cancel}
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedFile && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/40 backdrop-blur-[2px]"
          onClick={onCloseFileModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t.fileDetails}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 max-h-[88vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className={`w-12 h-12 rounded-xl ${getKindBg(selectedFile.kind)} flex items-center justify-center shrink-0`}
                >
                  <FileTypeIcon kind={selectedFile.kind} className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 break-all">
                    {selectedFile.name}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {getKindLabel(selectedFile.kind, t)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onCloseFileModal}
                aria-label={t.closeFileDetails}
                className="min-w-[44px] min-h-[44px] -mr-2 dir-rtl:mr-0 dir-rtl:-ml-2 -mt-2 rounded-xl flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer focus:outline-none"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {previewUrl && selectedFile.kind === 'image' && (
              <div className="mt-4 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                <img
                  src={previewUrl}
                  alt={selectedFile.name}
                  className="w-full max-h-56 object-contain"
                />
              </div>
            )}

            {previewUrl && selectedFile.kind === 'video' && (
              <div className="mt-4 rounded-xl overflow-hidden bg-black">
                <video src={previewUrl} controls className="w-full max-h-56" />
              </div>
            )}

            {previewUrl && selectedFile.kind === 'audio' && (
              <div className="mt-4">
                <audio src={previewUrl} controls className="w-full" />
              </div>
            )}

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onToggleLike(selectedFile)}
                aria-pressed={isSelectedLiked}
                className={`min-h-[44px] px-3 py-2 rounded-xl border text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer focus:outline-none ${
                  isSelectedLiked
                    ? 'bg-red-50 dark:bg-red-950/50 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400'
                    : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                <Heart
                  className={`w-4 h-4 ${isSelectedLiked ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
                <span>{isSelectedLiked ? t.likedAction : t.likeAction}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleSave(selectedFile)}
                aria-pressed={isSelectedSaved}
                className={`min-h-[44px] px-3 py-2 rounded-xl border text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer focus:outline-none ${
                  isSelectedSaved
                    ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800 text-amber-600 dark:text-amber-400'
                    : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                <Star
                  className={`w-4 h-4 ${isSelectedSaved ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
                <span>{isSelectedSaved ? t.savedAction : t.saveAction}</span>
              </button>
            </div>

            <dl className="mt-4 space-y-3 border-t border-slate-100 dark:border-slate-800 pt-4 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">{t.sizeLabel}</dt>
                <dd className="font-medium text-slate-900 dark:text-slate-100 tabular-nums">
                  {selectedFile.size}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">{t.modifiedLabel}</dt>
                <dd className="font-medium text-slate-900 dark:text-slate-100 tabular-nums">
                  {selectedFile.modified}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400 shrink-0">{t.locationLabel}</dt>
                <dd className="font-medium text-slate-900 dark:text-slate-100 text-right dir-rtl:text-left truncate">
                  {selectedFile.path}
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-col gap-2">
              {selectedFile.kind === 'apk' && !selectedFile.isInsideZip && (
                <button
                  type="button"
                  onClick={() => onTapApk(selectedFile)}
                  className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-medium text-center transition-colors cursor-pointer focus:outline-none flex items-center justify-center"
                >
                  {t.openFileAction}
                </button>
              )}
              {selectedFile.kind !== 'folder' && !selectedFile.isInsideZip && selectedFile.kind !== 'apk' && (
                <button
                  type="button"
                  onClick={() => {
                    const f = selectedFile;
                    onCloseFileModal();
                    void onOpenWithApp(f);
                  }}
                  className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium text-center transition-colors focus:outline-none flex items-center justify-center gap-2"
                >
                  <Smartphone className="w-4 h-4" aria-hidden="true" />
                  <span>{t.openWithApp}</span>
                </button>
              )}
              {previewUrl && selectedFile.kind !== 'apk' && (
                <a
                  href={previewUrl}
                  download={selectedFile.name}
                  onClick={() => onTouchFile?.(selectedFile)}
                  className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-sm font-medium text-center transition-colors focus:outline-none flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>{t.openFileAction}</span>
                </a>
              )}
              <button
                type="button"
                onClick={onCloseFileModal}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-medium hover:bg-slate-800 dark:hover:bg-white transition-colors cursor-pointer focus:outline-none"
              >
                {t.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
