import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpDown, Menu, MoreVertical, Pencil, ScanSearch, Settings } from 'lucide-react';
import { SectionId } from '../data/filesData';
import { Translations } from '../i18n/translations';

interface TopBarProps {
  t: Translations;
  isRtl: boolean;
  activeSection: SectionId;
  subfolderName: string | null;
  isEditMode: boolean;
  isReorderMode: boolean;
  onOpenMenu: () => void;
  onBack: () => void;
  onOpenSettings: () => void;
  onEnterEditMode: () => void;
  onExitEditMode: () => void;
  onEnterReorderMode: () => void;
  onExitReorderMode: () => void;
  onRunDiagnostics: () => void;
}

export function TopBar({
  t,
  isRtl,
  activeSection,
  subfolderName,
  isEditMode,
  isReorderMode,
  onOpenMenu,
  onBack,
  onOpenSettings,
  onEnterEditMode,
  onExitEditMode,
  onEnterReorderMode,
  onExitReorderMode,
  onRunDiagnostics,
}: TopBarProps) {
  const isHome = activeSection === 'home';
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const actionTimerRef = useRef<number | null>(null);

  const currentTitle = subfolderName
    ? `${t.sections[activeSection]} / ${subfolderName}`
    : t.sections[activeSection];

  useEffect(() => {
    if (!isHome) {
      setIsOptionsOpen(false);
    }
  }, [isHome]);

  useEffect(() => {
    return () => {
      if (actionTimerRef.current !== null) {
        window.clearTimeout(actionTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isOptionsOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        buttonRef.current &&
        !buttonRef.current.contains(target)
      ) {
        setIsOptionsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOptionsOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOptionsOpen]);

  const handleMenuAction = (action: () => void) => {
    if (actionTimerRef.current !== null) {
      window.clearTimeout(actionTimerRef.current);
    }
    actionTimerRef.current = window.setTimeout(() => {
      actionTimerRef.current = null;
      setIsOptionsOpen(false);
      action();
    }, 150);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-30 bg-white dark:bg-slate-900">
      <div className="relative w-full px-3 sm:px-4 h-16 flex items-center justify-between">
        <div className="flex items-center min-w-0">
          {isHome ? (
            <button
              ref={buttonRef}
              type="button"
              onClick={() => setIsOptionsOpen((prev) => !prev)}
              aria-label={t.options}
              aria-haspopup="menu"
              aria-expanded={isOptionsOpen}
              className="icon-btn w-11 h-11 -ml-2 mr-1.5 sm:mr-2.5 dir-rtl:ml-1.5 sm:dir-rtl:ml-2.5 dir-rtl:-mr-2 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 active:bg-blue-100/80 active:text-blue-700 transition-colors cursor-pointer shrink-0 focus:outline-none relative"
            >
              <MoreVertical className="w-5 h-5" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onBack}
              aria-label={t.back}
              className="icon-btn w-11 h-11 -ml-2 mr-1.5 sm:mr-2.5 dir-rtl:ml-1.5 sm:dir-rtl:ml-2.5 dir-rtl:-mr-2 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 active:bg-blue-100/80 active:text-blue-700 transition-colors cursor-pointer shrink-0 focus:outline-none"
            >
              {isRtl ? (
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              ) : (
                <ArrowLeft className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          )}

          <h1 className="text-lg sm:text-xl font-semibold leading-none tracking-tight text-slate-900 dark:text-slate-100 truncate">
            {currentTitle}
          </h1>
        </div>

        <div className="flex items-center shrink-0">
          {isHome && (isEditMode || isReorderMode) && (
            <button
              type="button"
              onClick={isEditMode ? onExitEditMode : onExitReorderMode}
              className="px-3.5 py-1.5 mr-2 dir-rtl:mr-0 dir-rtl:ml-2 rounded-lg bg-blue-600 text-white text-xs sm:text-sm font-medium hover:bg-blue-700 transition-colors cursor-pointer focus:outline-none"
            >
              {t.done}
            </button>
          )}

          <button
            type="button"
            onClick={onOpenMenu}
            aria-label={t.openMenu}
            className="icon-btn w-11 h-11 -mr-2 dir-rtl:mr-0 dir-rtl:-ml-2 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 active:bg-blue-100/80 active:text-blue-700 transition-colors cursor-pointer shrink-0 focus:outline-none"
          >
            <Menu className="w-[22px] h-[22px]" aria-hidden="true" />
          </button>
        </div>

        {isHome && isOptionsOpen && (
          <div
            ref={menuRef}
            role="menu"
            aria-label={t.options}
            style={{ touchAction: 'manipulation' }}
            className="absolute top-1 left-2 dir-rtl:left-auto dir-rtl:right-2 z-50 min-w-[235px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl shadow-slate-900/15 py-1.5 overflow-hidden"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => handleMenuAction(onOpenSettings)}
              className="w-full min-h-[46px] px-4 rounded-none flex items-center text-left dir-rtl:text-right text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer focus:outline-none"
            >
              <Settings className="w-4 h-4 shrink-0 text-slate-500 dark:text-slate-400 mr-3.5 dir-rtl:mr-0 dir-rtl:ml-3.5" aria-hidden="true" />
              <span>{t.settings}</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => handleMenuAction(onEnterEditMode)}
              className="w-full min-h-[46px] px-4 rounded-none flex items-center text-left dir-rtl:text-right text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer focus:outline-none"
            >
              <Pencil className="w-4 h-4 shrink-0 text-slate-500 dark:text-slate-400 mr-3.5 dir-rtl:mr-0 dir-rtl:ml-3.5" aria-hidden="true" />
              <span>{t.edit}</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => handleMenuAction(onEnterReorderMode)}
              className="w-full min-h-[46px] px-4 rounded-none flex items-center text-left dir-rtl:text-right text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer focus:outline-none"
            >
              <ArrowUpDown className="w-4 h-4 shrink-0 text-slate-500 dark:text-slate-400 mr-3.5 dir-rtl:mr-0 dir-rtl:ml-3.5" aria-hidden="true" />
              <span>{t.reorder}</span>
            </button>

            <div className="mt-1.5 pt-1.5 px-2.5 pb-1 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                role="menuitem"
                data-accent-menu="true"
                onClick={() => handleMenuAction(onRunDiagnostics)}
                className="w-full min-h-[46px] px-3 py-2 rounded-xl flex items-center text-left dir-rtl:text-right text-sm font-semibold bg-gradient-to-l from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 active:from-emerald-800 active:to-teal-800 text-white shadow-sm shadow-emerald-600/20 transition-all cursor-pointer focus:outline-none"
              >
                <span className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center shrink-0 mr-3 dir-rtl:mr-0 dir-rtl:ml-3">
                  <ScanSearch className="w-4 h-4 text-white" aria-hidden="true" />
                </span>
                <span className="flex-1 truncate">{t.checkAppDiagnostics}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
