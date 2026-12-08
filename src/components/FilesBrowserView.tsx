import { useEffect, useState } from 'react';
import {
  Bluetooth,
  Clock,
  Download,
  FileArchive,
  FilePlus2,
  FileText,
  Film,
  Folder,
  FolderPlus,
  Heart,
  Image as ImageIcon,
  LayoutGrid,
  List,
  Mic,
  Music,
  Smartphone,
  Star,
  X,
} from 'lucide-react';
import { BrowserSectionId, FileEntry, FileKind, LayoutMode } from '../data/filesData';
import { Translations } from '../i18n/translations';
import { ApkIcon } from './ApkIcon';
import { SdCardIcon } from './SdCardIcon';

interface FilesBrowserViewProps {
  t: Translations;
  activeSection: BrowserSectionId;
  isSubfolder: boolean;
  sectionTitle: string;
  items: FileEntry[];
  layoutMode: LayoutMode;
  selectedFile: FileEntry | null;
  isScanning: boolean;
  isSelectedLiked: boolean;
  isSelectedSaved: boolean;
  onChangeLayout: (mode: LayoutMode) => void;
  onPickDeviceFolder: () => void;
  onPickDeviceFiles: () => void;
  onToggleLike: (file: FileEntry) => void;
  onToggleSave: (file: FileEntry) => void;
  onOpenFolder: (folder: FileEntry) => void;
  onSelectFile: (file: FileEntry) => void;
  onCloseFileModal: () => void;
}

function EmptySectionIcon({
  section,
  isSubfolder,
}: {
  section: BrowserSectionId;
  isSubfolder: boolean;
}) {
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
      return <Smartphone className="w-12 h-12 text-slate-500" strokeWidth={1.75} aria-hidden="true" />;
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

export function FilesBrowserView({
  t,
  activeSection,
  isSubfolder,
  sectionTitle,
  items,
  layoutMode,
  selectedFile,
  isScanning,
  isSelectedLiked,
  isSelectedSaved,
  onChangeLayout,
  onPickDeviceFolder,
  onPickDeviceFiles,
  onToggleLike,
  onToggleSave,
  onOpenFolder,
  onSelectFile,
  onCloseFileModal,
}: FilesBrowserViewProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedFile?.file) {
      setPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(selectedFile.file);
    setPreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [selectedFile]);

  const handleItemClick = (entry: FileEntry) => {
    if (entry.kind === 'folder') {
      onOpenFolder(entry);
    } else {
      onSelectFile(entry);
    }
  };

  const canScanDirectly = !isSubfolder && activeSection !== 'liked' && activeSection !== 'saved';

  return (
    <section aria-label={sectionTitle} className="pt-[72px] sm:pt-[84px] pb-6 sm:pb-8">
      <div className="fixed top-[65px] inset-x-0 z-20 bg-[#f6f8fb]/95 dark:bg-slate-950/95 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-3 sm:pt-7 sm:pb-4 flex items-center justify-between gap-4">
          <div className="text-sm text-slate-500 dark:text-slate-400 tabular-nums">
            {isScanning ? t.scanningFiles : t.formatItemsCount(items.length)}
          </div>

          <div
            role="group"
            aria-label={t.layoutGroupAria}
            className="flex items-center gap-1 shrink-0"
          >
            {canScanDirectly && (
              <button
                type="button"
                onClick={onPickDeviceFolder}
                disabled={isScanning}
                aria-label={t.addFromDevice}
                title={t.addFromDevice}
                className="icon-btn w-10 h-10 rounded-full flex items-center justify-center transition-colors shrink-0 cursor-pointer text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:opacity-50"
              >
                <FolderPlus className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              onClick={() => onChangeLayout('grid')}
              aria-pressed={layoutMode === 'grid'}
              aria-label={t.gridView}
              className={`icon-btn w-10 h-10 rounded-full flex items-center justify-center transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 ${
                layoutMode === 'grid'
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              <LayoutGrid className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onChangeLayout('list')}
              aria-pressed={layoutMode === 'list'}
              aria-label={t.listView}
              className={`icon-btn w-10 h-10 rounded-full flex items-center justify-center transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 ${
                layoutMode === 'list'
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              <List className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="py-16 sm:py-24 px-4 text-center flex flex-col items-center justify-center">
          <EmptySectionIcon section={activeSection} isSubfolder={isSubfolder} />
          <p className="text-base font-medium text-slate-700 dark:text-slate-300 mt-3.5">
            {t.emptyFolder}
          </p>

          {activeSection === 'liked' || activeSection === 'saved' ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 max-w-xs">
              {t.emptyFavoritesHint}
            </p>
          ) : canScanDirectly ? (
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={onPickDeviceFolder}
                disabled={isScanning}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
              >
                <FolderPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.pickFolder}</span>
              </button>

              <button
                type="button"
                onClick={onPickDeviceFiles}
                disabled={isScanning}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
              >
                <FilePlus2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.pickFiles}</span>
              </button>
            </div>
          ) : null}
        </div>
      ) : layoutMode === 'grid' ? (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2.5 sm:gap-3.5">
          {items.map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => handleItemClick(entry)}
              className="group aspect-square w-full p-3 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-lg text-start flex flex-col justify-between gap-2 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-md hover:shadow-slate-900/5 active:scale-[0.99] transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              <div
                className={`w-10 h-10 rounded-lg ${getKindBg(entry.kind)} flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105`}
              >
                <FileTypeIcon kind={entry.kind} className="w-5 h-5" />
              </div>

              <div className="min-w-0 w-full">
                <div
                  className="text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 truncate"
                  title={entry.name}
                >
                  {entry.name}
                </div>
                <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5 flex items-center gap-1 truncate">
                  <span>
                    {entry.kind === 'folder'
                      ? t.formatItemsCount(entry.children?.length ?? 0)
                      : entry.size}
                  </span>
                  {entry.modified && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{entry.modified}</span>
                    </>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
          {items.map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => handleItemClick(entry)}
              className="w-full min-h-[64px] px-4 py-3 flex items-center justify-between gap-3 text-start hover:bg-slate-50 dark:hover:bg-slate-800/70 active:bg-slate-100/80 dark:active:bg-slate-800 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              <div className="flex items-center gap-3.5 min-w-0 w-full">
                <div
                  className={`w-10 h-10 rounded-xl ${getKindBg(entry.kind)} flex items-center justify-center shrink-0`}
                >
                  <FileTypeIcon kind={entry.kind} className="w-5 h-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                    {entry.name}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5 flex items-center gap-1.5">
                    <span>
                      {entry.kind === 'folder'
                        ? t.formatItemsCount(entry.children?.length ?? 0)
                        : entry.size}
                    </span>
                    {entry.modified && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{entry.modified}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </button>
          ))}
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
                className="min-w-[44px] min-h-[44px] -me-2 -mt-2 rounded-xl flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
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
                className={`min-h-[44px] px-3 py-2 rounded-xl border text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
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
                className={`min-h-[44px] px-3 py-2 rounded-xl border text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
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
                <dd className="font-medium text-slate-900 dark:text-slate-100 text-end truncate">
                  {selectedFile.path}
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-col gap-2">
              {previewUrl && (
                <a
                  href={previewUrl}
                  download={selectedFile.name}
                  className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium text-center transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 flex items-center justify-center"
                >
                  {t.openFileAction}
                </a>
              )}
              <button
                type="button"
                onClick={onCloseFileModal}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-medium hover:bg-slate-800 dark:hover:bg-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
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
