import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckSquare,
  FileText,
  Image as ImageIcon,
  Loader2,
  Package,
  ScanSearch,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import { FileEntry, FileKind } from '../data/filesData';
import { Translations } from '../i18n/translations';
import { DeviceStorageStats } from '../utils/fileScanner';
import { ApkIcon } from './ApkIcon';
import {
  detectCleanables,
  formatBytes,
  parseSizeToBytes,
  CleanableDetectedItem,
} from '../utils/cleanerDetector';

interface DiagnosticsModalProps {
  t: Translations;
  isRtl: boolean;
  storageStats: DeviceStorageStats;
  allFiles: FileEntry[];
  onDeleteEntries: (entries: FileEntry[]) => Promise<void>;
  onClose: () => void;
}

function FileTypeIcon({ kind, className = 'w-5 h-5' }: { kind: FileKind; className?: string }) {
  if (kind === 'apk') return <ApkIcon className={className} />;
  if (kind === 'image') return <ImageIcon className={className} aria-hidden="true" />;
  if (kind === 'doc' || kind === 'pdf') return <FileText className={className} aria-hidden="true" />;
  return <Package className={className} aria-hidden="true" />;
}

export function DiagnosticsModal({
  t,
  isRtl,
  allFiles,
  onDeleteEntries,
  onClose,
}: DiagnosticsModalProps) {
  const [isScanning, setIsScanning] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Scan files and extract duplicates and unused apps without category partitions
  const cleanableItems = useMemo<CleanableDetectedItem[]>(() => {
    return detectCleanables(allFiles).items;
  }, [allFiles]);

  // Initial auto-selection: pre-select duplicate copies and apps for easy clean
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsScanning(false);
      const initialSelected = new Set<string>();
      for (const item of cleanableItems) {
        if (item.isDuplicateCopy) {
          initialSelected.add(item.entry.id);
        }
      }
      setSelectedIds(initialSelected);
    }, 400);

    return () => window.clearTimeout(timer);
  }, [cleanableItems]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const allSelected =
    cleanableItems.length > 0 &&
    cleanableItems.every((item) => selectedIds.has(item.entry.id));

  const handleSelectAll = () => {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(cleanableItems.map((item) => item.entry.id)));
    }
  };

  const selectedCount = selectedIds.size;
  const selectedBytes = useMemo(() => {
    let total = 0;
    for (const item of cleanableItems) {
      if (selectedIds.has(item.entry.id)) {
        total += item.entry.sizeBytes || parseSizeToBytes(item.entry.size);
      }
    }
    return total;
  }, [cleanableItems, selectedIds]);

  const handleConfirmDelete = async () => {
    if (selectedCount === 0 || isDeleting) return;
    setIsDeleting(true);
    const targets = cleanableItems.filter((i) => selectedIds.has(i.entry.id)).map((i) => i.entry);
    try {
      await onDeleteEntries(targets);
      setSelectedIds(new Set());
      setShowConfirmModal(false);
      setSuccessToast(t.diagCleanedSuccess(targets.length));
      window.setTimeout(() => setSuccessToast(null), 3000);
    } catch {
      // ignore
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 flex flex-col overflow-hidden"
    >
      {/* Top Header */}
      <div className="px-4 h-16 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
        <div className="flex items-center min-w-0">
          <h2 className="text-lg font-semibold tracking-tight truncate">
            {t.checkAppDiagnostics}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.close}
          className="icon-btn w-10 h-10 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 active:bg-blue-100/80 active:text-blue-700 transition-colors cursor-pointer focus:outline-none"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Subheader Toolbar: Selected Count & Select All */}
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/40 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between shrink-0"
      >
        <div className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 truncate mr-2 dir-rtl:mr-0 dir-rtl:ml-2">
          <span>{t.diagSelectedCount(selectedCount)}</span>
          {selectedBytes > 0 && (
            <span className="tabular-nums font-semibold text-blue-600 dark:text-blue-400 ms-1.5">
              ({formatBytes(selectedBytes)})
            </span>
          )}
        </div>

        <button
          type="button"
          disabled={cleanableItems.length === 0}
          onClick={handleSelectAll}
          aria-pressed={allSelected}
          className="text-xs sm:text-sm font-semibold text-blue-600 dark:text-blue-400 no-underline cursor-pointer flex items-center py-1 px-1.5 rounded-lg active:bg-blue-50 dark:active:bg-blue-950/50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors focus:outline-none shrink-0"
        >
          {allSelected ? (
            <CheckSquare
              className="w-4 h-4 shrink-0 mr-1.5 dir-rtl:mr-0 dir-rtl:ml-1.5"
              aria-hidden="true"
            />
          ) : (
            <Square
              className="w-4 h-4 shrink-0 mr-1.5 dir-rtl:mr-0 dir-rtl:ml-1.5"
              aria-hidden="true"
            />
          )}
          <span>{allSelected ? t.deselectAll : t.selectAll}</span>
        </button>
      </div>

      {/* Success Toast */}
      {successToast && (
        <div className="mx-4 mt-2 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs sm:text-sm font-semibold text-emerald-800 dark:text-emerald-200 text-center flex items-center justify-center">
          <Check className="w-4 h-4 shrink-0 mr-2 dir-rtl:mr-0 dir-rtl:ml-2" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Main Single List Area */}
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        className="flex-1 min-h-0 w-full overflow-y-auto p-3 sm:p-4 space-y-2"
      >
        {isScanning ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-500">
            <ScanSearch className="w-8 h-8 text-blue-600 animate-pulse" strokeWidth={1.75} aria-hidden="true" />
            <p className="text-sm font-medium">{t.diagScanning}</p>
          </div>
        ) : cleanableItems.length === 0 ? (
          <div className="py-24 text-center flex flex-col items-center justify-center gap-3 text-slate-500">
            <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
              <Check className="w-8 h-8 text-emerald-600" />
            </div>
            <p className="text-base font-semibold text-slate-800 dark:text-slate-200">
              {t.diagEmpty}
            </p>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden divide-y divide-slate-100 dark:divide-slate-800 shadow-sm">
            {cleanableItems.map((item) => {
              const entry = item.entry;
              const isSelected = selectedIds.has(entry.id);

              return (
                <div
                  key={entry.id}
                  onClick={() => toggleSelect(entry.id)}
                  className={`p-3 flex items-center transition-colors cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
                    isSelected ? 'bg-blue-50/40 dark:bg-blue-950/20' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleSelect(entry.id);
                    }}
                    aria-checked={isSelected}
                    className="text-blue-600 dark:text-blue-400 shrink-0 cursor-pointer mr-3 dir-rtl:mr-0 dir-rtl:ml-3"
                  >
                    {isSelected ? (
                      <CheckSquare className="w-5 h-5" />
                    ) : (
                      <Square className="w-5 h-5 text-slate-400" />
                    )}
                  </button>

                  <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0 mr-3 dir-rtl:mr-0 dir-rtl:ml-3">
                    <FileTypeIcon kind={entry.kind} className="w-4 h-4" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center">
                      <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 truncate mr-2 dir-rtl:mr-0 dir-rtl:ml-2">
                        {entry.name}
                      </span>
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${item.badgeColor}`}>
                        {item.badge}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center mt-0.5 truncate">
                      <span className="tabular-nums font-medium">{entry.size}</span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span className="truncate">{entry.path}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Delete Action Bar */}
      <div className="shrink-0 p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <div className="max-w-xl mx-auto">
          <button
            type="button"
            disabled={selectedCount === 0 || isDeleting}
            onClick={() => setShowConfirmModal(true)}
            className={`w-full min-h-[48px] px-5 rounded-xl font-semibold text-base transition-all cursor-pointer flex items-center justify-center shadow-sm ${
              selectedCount > 0
                ? 'bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed shadow-none'
            }`}
          >
            <Trash2 className="w-5 h-5 shrink-0 mr-2 dir-rtl:mr-0 dir-rtl:ml-2" />
            <span>
              {selectedCount > 0
                ? t.diagCleanSelectedWithSize(formatBytes(selectedBytes))
                : t.diagCleanSelected}
            </span>
          </button>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            dir={isRtl ? 'rtl' : 'ltr'}
            className="w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-2xl flex flex-col items-center text-center space-y-4"
          >
            <div className="w-12 h-12 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {t.diagConfirmTitle}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                {t.diagConfirmBody(selectedCount, formatBytes(selectedBytes))}
              </p>
            </div>

            <div className="w-full grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition-colors cursor-pointer flex items-center justify-center"
              >
                {isDeleting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <span>{t.diagCleanNow}</span>
                )}
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setShowConfirmModal(false)}
                className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-sm font-medium transition-colors cursor-pointer flex items-center justify-center"
              >
                {t.cancel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
