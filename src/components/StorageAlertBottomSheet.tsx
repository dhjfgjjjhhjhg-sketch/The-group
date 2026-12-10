import { useEffect } from 'react';
import {
  Bell,
  Copy,
  Layers,
  Package,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { ApkIcon } from './ApkIcon';
import { DetectedCleanablesResult } from '../utils/cleanerDetector';

interface StorageAlertBottomSheetProps {
  isOpen: boolean;
  isRtl: boolean;
  cleanables: DetectedCleanablesResult;
  onOpenCleaner: () => void;
  onClose: () => void;
}

export function StorageAlertBottomSheet({
  isOpen,
  isRtl,
  cleanables,
  onOpenCleaner,
  onClose,
}: StorageAlertBottomSheetProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="התראת ניקוי אחסון"
      className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-[3px] transition-opacity duration-300"
      onClick={onClose}
    >
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl border-t sm:border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col max-h-[85vh] overflow-hidden animate-in slide-in-from-bottom duration-300"
      >
        {/* Drag handle */}
        <div className="pt-3 pb-1 flex justify-center shrink-0">
          <div className="w-12 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        {/* Top header with close button */}
        <div className="px-5 py-2 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>התראת אחסון במכשיר</span>
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="סגור"
            className="icon-btn w-9 h-9 rounded-full flex items-center justify-center text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer focus:outline-none"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="px-5 py-3 space-y-4 overflow-y-auto flex-1">
          {/* Main Visual Banner */}
          <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50/60 dark:from-amber-950/40 dark:to-orange-950/20 border border-amber-200/80 dark:border-amber-800/60">
            <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-md relative">
              <Bell className="w-6 h-6 animate-bounce" />
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-rose-500 rounded-full border-2 border-white dark:border-slate-900" />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                זוהו קבצים כפולים ואפליקציות
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                המערכת זיהתה פריטים מיותרים שמעמיסים על זיכרון המכשיר. באפשרותך לפנות כעת עד{' '}
                <strong className="text-amber-700 dark:text-amber-400 font-extrabold tabular-nums">
                  {cleanables.formattedBytes}
                </strong>
                .
              </p>
            </div>
          </div>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-amber-100 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <Copy className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs text-slate-500 dark:text-slate-400">קבצים כפולים</div>
                <div className="text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {cleanables.duplicateCopiesCount} עותקים
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Package className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs text-slate-500 dark:text-slate-400">אפליקציות (APK)</div>
                <div className="text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {cleanables.unusedAppsCount} פריטים
                </div>
              </div>
            </div>
          </div>

          {/* Sample items preview list */}
          {cleanables.sampleItems.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 px-1">
                דוגמאות לפריטים שזוהו:
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800/60 overflow-hidden bg-white dark:bg-slate-900">
                {cleanables.sampleItems.map((item) => (
                  <div key={item.entry.id} className="p-2.5 flex items-center gap-2.5 text-xs">
                    <div className="w-7 h-7 rounded-md bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0">
                      {item.type === 'apk' ? (
                        <ApkIcon className="w-3.5 h-3.5" />
                      ) : (
                        <Layers className="w-3.5 h-3.5" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-medium text-slate-900 dark:text-slate-100 truncate">
                        {item.entry.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {item.entry.size}
                      </div>
                    </div>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${item.badgeColor}`}>
                      {item.badge}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/90 pb-[calc(1rem+env(safe-area-inset-bottom))] space-y-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCleaner}
            className="w-full min-h-[48px] px-5 rounded-xl font-bold text-sm sm:text-base bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white transition-all cursor-pointer flex items-center justify-center gap-2 shadow-md active:scale-[0.98]"
          >
            <Trash2 className="w-4 h-4 shrink-0" />
            <span>פתח ובחר מה לנקות ({cleanables.formattedBytes})</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[40px] px-4 rounded-xl font-medium text-xs sm:text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer flex items-center justify-center"
          >
            הזכר לי מאוחר יותר
          </button>
        </div>
      </div>
    </div>
  );
}
