import { useState } from 'react';
import { ArrowLeft, ArrowRight, Folder, HardDrive, Smartphone, X } from 'lucide-react';
import { FileEntry } from '../data/filesData';
import { Translations } from '../i18n/translations';

interface FolderPickerModalProps {
  t: Translations;
  isRtl: boolean;
  title: string;
  confirmLabel: string;
  phoneTree: FileEntry[];
  sdTree: FileEntry[];
  onConfirm: (targetPath: string, targetUri?: string, isSd?: boolean) => void;
  onClose: () => void;
}

export function FolderPickerModal({
  t,
  isRtl,
  title,
  confirmLabel,
  phoneTree,
  sdTree,
  onConfirm,
  onClose,
}: FolderPickerModalProps) {
  const [rootSource, setRootSource] = useState<'phone' | 'sd'>('phone');
  const [stack, setStack] = useState<FileEntry[]>([]);

  const currentRootItems = rootSource === 'phone' ? phoneTree : sdTree;
  const currentParent = stack[stack.length - 1] ?? null;
  const currentList = (currentParent ? currentParent.children ?? [] : currentRootItems).filter(
    (entry) => entry.kind === 'folder' && !entry.isInsideZip
  );

  const currentPath = currentParent ? currentParent.path : '';
  const currentUri = currentParent?.uri;
  const isSd = rootSource === 'sd';

  const handleConfirm = () => {
    let targetUri = currentUri;
    if (isSd && !targetUri) {
      const firstSd = sdTree[0];
      if (firstSd?.uri && firstSd.uri.includes('/storage/')) {
        const mountName = firstSd.path.split('/')[0];
        if (mountName) {
          targetUri = `file:///storage/${mountName}`;
        }
      }
    }
    onConfirm(currentPath, targetUri, isSd);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col max-h-[82vh]"
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            {stack.length > 0 && (
              <button
                type="button"
                onClick={() => setStack((prev) => prev.slice(0, -1))}
                aria-label={t.back}
                className="w-9 h-9 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer focus:outline-none"
              >
                {isRtl ? (
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            )}
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
              {title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer focus:outline-none"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="px-5 pt-3 pb-2 flex gap-2 border-b border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => {
              setRootSource('phone');
              setStack([]);
            }}
            className={`flex-1 min-h-[40px] px-3 py-2 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 cursor-pointer focus:outline-none ${
              rootSource === 'phone'
                ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300'
                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            <Smartphone className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{t.sections.phone}</span>
          </button>

          {sdTree.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setRootSource('sd');
                setStack([]);
              }}
              className={`flex-1 min-h-[40px] px-3 py-2 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 cursor-pointer focus:outline-none ${
                rootSource === 'sd'
                  ? 'bg-teal-50 dark:bg-teal-950/60 border-teal-300 dark:border-teal-700 text-teal-700 dark:text-teal-300'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              <HardDrive className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{t.sections.sd}</span>
            </button>
          )}
        </div>

        <div className="px-5 py-2 text-xs text-slate-500 dark:text-slate-400 truncate bg-slate-50/70 dark:bg-slate-950/50 border-b border-slate-100 dark:border-slate-800">
          {currentParent
            ? currentParent.path
            : rootSource === 'phone'
            ? t.phoneRootFolder
            : t.sdRootFolder}
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 min-h-[180px]">
          {currentList.length === 0 ? (
            <div className="py-12 px-4 text-center text-sm text-slate-500 dark:text-slate-400">
              {t.emptyFolder}
            </div>
          ) : (
            currentList.map((folder) => (
              <button
                key={folder.id}
                type="button"
                onClick={() => setStack((prev) => [...prev, folder])}
                className="w-full min-h-[52px] px-5 py-2.5 flex items-center gap-3 text-left dir-rtl:text-right hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors cursor-pointer focus:outline-none"
              >
                <Folder
                  className="w-5 h-5 text-amber-500 fill-amber-400/30 shrink-0"
                  aria-hidden="true"
                />
                <span className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                  {folder.name}
                </span>
              </button>
            ))
          )}
        </div>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex gap-2.5">
          <button
            type="button"
            onClick={handleConfirm}
            className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer focus:outline-none"
          >
            {confirmLabel}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium cursor-pointer focus:outline-none"
          >
            {t.cancel}
          </button>
        </div>
      </div>
    </div>
  );
}
