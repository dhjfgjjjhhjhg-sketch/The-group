import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpDown, Check, FileArchive, Menu, MoreVertical, Pencil, ScanSearch, Search, Settings, X } from 'lucide-react';
import { SectionId } from '../data/filesData';
import { Translations } from '../i18n/translations';

interface TopBarProps {
  t: Translations;
  isRtl: boolean;
  activeSection: SectionId;
  subfolderName: string | null;
  isEditMode: boolean;
  isReorderMode: boolean;
  hasCleanableAlert?: boolean;
  isSearchOpen: boolean;
  searchQuery: string;
  onOpenMenu: () => void;
  onBack: () => void;
  onOpenSettings: () => void;
  onEnterEditMode: () => void;
  onExitEditMode: () => void;
  onEnterReorderMode: () => void;
  onExitReorderMode: () => void;
  onResetCategories: () => void;
  onRunDiagnostics: () => void;
  onOpenSearch: () => void;
  onCloseSearch: () => void;
  onSearchChange: (query: string) => void;
}

export function TopBar({
  t,
  isRtl,
  activeSection,
  subfolderName,
  isEditMode,
  isReorderMode,
  hasCleanableAlert = false,
  isSearchOpen,
  searchQuery,
  onOpenMenu,
  onBack,
  onOpenSettings,
  onEnterEditMode,
  onExitEditMode,
  onEnterReorderMode,
  onExitReorderMode,
  onResetCategories,
  onRunDiagnostics,
  onOpenSearch,
  onCloseSearch,
  onSearchChange,
}: TopBarProps) {
  const isHome = activeSection === 'home';
  const isSettings = activeSection === 'settings';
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

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isSearchOpen) {
      searchInputRef.current?.focus();
      const timer = window.setTimeout(() => {
        searchInputRef.current?.focus();
      }, 40);
      return () => window.clearTimeout(timer);
    }
  }, [isSearchOpen]);

  useEffect(() => {
    if (!isSearchOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseSearch();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen, onCloseSearch]);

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
    <header className="fixed top-0 inset-x-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800/80">
      <div className="relative w-full px-3 sm:px-4 h-16 flex items-center justify-between gap-2">
        {isSearchOpen ? (
          <>
            <div className="flex items-center min-w-0 flex-1">
              <button
                key="topbar-search-back-btn"
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onCloseSearch();
                }}
                aria-label={t.back}
                className="icon-btn w-11 h-11 -ml-2 mr-1.5 sm:mr-2.5 dir-rtl:ml-1.5 sm:dir-rtl:ml-2.5 dir-rtl:-mr-2 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 [@media(hover:hover)]:hover:bg-slate-100 dark:[@media(hover:hover)]:hover:bg-slate-800 active:bg-blue-100/80 active:text-blue-700 transition-colors cursor-pointer shrink-0 focus:outline-none"
              >
                {isRtl ? (
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <ArrowLeft className="w-5 h-5" aria-hidden="true" />
                )}
              </button>

              <input
                ref={searchInputRef}
                type="text"
                inputMode="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={t.searchPlaceholder}
                aria-label={t.search}
                className="w-full min-w-0 h-11 bg-transparent border-none outline-none text-base sm:text-lg font-medium text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500"
                autoFocus
              />
            </div>

            <div className="flex items-center shrink-0">
              {searchQuery.length > 0 && (
                <button
                  key="topbar-search-clear-btn"
                  type="button"
                  onClick={() => {
                    onSearchChange('');
                    searchInputRef.current?.focus();
                  }}
                  aria-label={t.close}
                  className="icon-btn w-11 h-11 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 [@media(hover:hover)]:hover:bg-slate-100 dark:[@media(hover:hover)]:hover:bg-slate-800 active:bg-blue-100/80 active:text-blue-700 transition-colors cursor-pointer shrink-0 focus:outline-none"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              )}

              <button
                key="topbar-search-menu-btn"
                type="button"
                onClick={onOpenMenu}
                aria-label={t.openMenu}
                className="icon-btn w-11 h-11 -mr-2 dir-rtl:mr-0 dir-rtl:-ml-2 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 [@media(hover:hover)]:hover:bg-slate-100 dark:[@media(hover:hover)]:hover:bg-slate-800 active:bg-blue-100/80 active:text-blue-700 transition-colors cursor-pointer shrink-0 focus:outline-none"
              >
                <Menu className="w-[22px] h-[22px]" aria-hidden="true" />
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center min-w-0">
              {isHome ? (
                <button
                  key="topbar-options-btn"
                  ref={buttonRef}
                  type="button"
                  onClick={() => setIsOptionsOpen((prev) => !prev)}
                  aria-label={t.options}
                  aria-haspopup="menu"
                  aria-expanded={isOptionsOpen}
                  className="icon-btn w-11 h-11 -ml-2 mr-1.5 sm:mr-2.5 dir-rtl:ml-1.5 sm:dir-rtl:ml-2.5 dir-rtl:-mr-2 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 [@media(hover:hover)]:hover:bg-slate-100 dark:[@media(hover:hover)]:hover:bg-slate-800 active:bg-blue-100/80 active:text-blue-700 transition-colors cursor-pointer shrink-0 focus:outline-none relative"
                >
                  <MoreVertical className="w-5 h-5" aria-hidden="true" />
                  {hasCleanableAlert && (
                    <span
                      aria-hidden="true"
                      className="absolute top-2 right-2 dir-rtl:right-auto dir-rtl:left-2 w-2.5 h-2.5 rounded-full bg-blue-600 border border-slate-900/15 dark:border-white/25 ring-2 ring-white dark:ring-slate-900"
                    />
                  )}
                </button>
              ) : (
                <button
                  key="topbar-back-btn"
                  type="button"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onBack();
                  }}
                  aria-label={t.back}
                  className="icon-btn w-11 h-11 -ml-2 mr-1.5 sm:mr-2.5 dir-rtl:ml-1.5 sm:dir-rtl:ml-2.5 dir-rtl:-mr-2 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 [@media(hover:hover)]:hover:bg-slate-100 dark:[@media(hover:hover)]:hover:bg-slate-800 active:bg-blue-100/80 active:text-blue-700 transition-colors cursor-pointer shrink-0 focus:outline-none"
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

            {!isSettings && (
              <div className="flex items-center shrink-0">
                {isHome && (isEditMode || isReorderMode) && (
                  <>
                    <button
                      type="button"
                      onClick={onResetCategories}
                      aria-label={t.resetDefault}
                      className="h-9 px-2 bg-transparent text-slate-700 dark:text-slate-200 [@media(hover:hover)]:hover:text-slate-900 dark:[@media(hover:hover)]:hover:text-white active:text-blue-700 text-xs sm:text-sm font-medium whitespace-nowrap flex items-center justify-center transition-colors cursor-pointer focus:outline-none shrink-0"
                    >
                      {t.resetDefault}
                    </button>

                    <button
                      type="button"
                      onClick={isEditMode ? onExitEditMode : onExitReorderMode}
                      aria-label={t.done}
                      className="icon-btn w-11 h-11 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 [@media(hover:hover)]:hover:bg-slate-100 dark:[@media(hover:hover)]:hover:bg-slate-800 active:bg-blue-100/80 active:text-blue-700 transition-colors cursor-pointer shrink-0 focus:outline-none"
                    >
                      <Check className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
                    </button>
                  </>
                )}

                <button
                  key="topbar-search-btn"
                  type="button"
                  onClick={onOpenSearch}
                  aria-label={t.search}
                  className="icon-btn w-11 h-11 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 [@media(hover:hover)]:hover:bg-slate-100 dark:[@media(hover:hover)]:hover:bg-slate-800 active:bg-blue-100/80 active:text-blue-700 transition-colors cursor-pointer shrink-0 focus:outline-none"
                >
                  <Search className="w-5 h-5" aria-hidden="true" />
                </button>

                <button
                  key="topbar-menu-btn"
                  type="button"
                  onClick={onOpenMenu}
                  aria-label={t.openMenu}
                  className="icon-btn w-11 h-11 -mr-2 dir-rtl:mr-0 dir-rtl:-ml-2 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 [@media(hover:hover)]:hover:bg-slate-100 dark:[@media(hover:hover)]:hover:bg-slate-800 active:bg-blue-100/80 active:text-blue-700 transition-colors cursor-pointer shrink-0 focus:outline-none"
                >
                  <Menu className="w-[22px] h-[22px]" aria-hidden="true" />
                </button>
              </div>
            )}
          </>
        )}

        {isHome && isOptionsOpen && (
          <div
            ref={menuRef}
            role="menu"
            aria-label={t.options}
            style={{ touchAction: 'manipulation' }}
            className="absolute top-0 left-0 dir-rtl:left-auto dir-rtl:right-0 z-50 min-w-[172px] bg-white dark:bg-slate-900 border-b border-r dir-rtl:border-r-0 dir-rtl:border-l border-slate-200 dark:border-slate-700 rounded-none shadow-xl shadow-slate-900/15 py-0 overflow-hidden"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => handleMenuAction(onOpenSettings)}
              className="w-full min-h-[44px] px-4 rounded-none flex items-center text-left dir-rtl:text-right text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer focus:outline-none"
            >
              <Settings className="w-4 h-4 shrink-0 text-slate-500 dark:text-slate-400 mr-3.5 dir-rtl:mr-0 dir-rtl:ml-3.5" aria-hidden="true" />
              <span>{t.settings}</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => handleMenuAction(onEnterEditMode)}
              className="w-full min-h-[44px] px-4 rounded-none flex items-center text-left dir-rtl:text-right text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer focus:outline-none"
            >
              <Pencil className="w-4 h-4 shrink-0 text-slate-500 dark:text-slate-400 mr-3.5 dir-rtl:mr-0 dir-rtl:ml-3.5" aria-hidden="true" />
              <span>{t.edit}</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => handleMenuAction(onEnterReorderMode)}
              className="w-full min-h-[44px] px-4 rounded-none flex items-center text-left dir-rtl:text-right text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer focus:outline-none"
            >
              <ArrowUpDown className="w-4 h-4 shrink-0 text-slate-500 dark:text-slate-400 mr-3.5 dir-rtl:mr-0 dir-rtl:ml-3.5" aria-hidden="true" />
              <span>{t.reorder}</span>
            </button>

            <div className="border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                role="menuitem"
                onClick={() => handleMenuAction(onRunDiagnostics)}
                className="w-full min-h-[44px] px-4 rounded-none flex items-center text-left dir-rtl:text-right text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer focus:outline-none"
              >
                <div className="relative w-4 h-4 shrink-0 text-slate-500 dark:text-slate-400 mr-3.5 dir-rtl:mr-0 dir-rtl:ml-3.5 flex items-center justify-center">
                  <ScanSearch className="w-4 h-4" aria-hidden="true" />
                  {hasCleanableAlert && (
                    <span
                      aria-hidden="true"
                      className="absolute -top-1 -right-1 dir-rtl:right-auto dir-rtl:-left-1 w-2 h-2 rounded-full bg-blue-600 border border-slate-900/15 dark:border-white/25 ring-1 ring-white dark:ring-slate-900"
                    />
                  )}
                </div>
                <span className="flex-1 truncate">{t.checkAppDiagnostics}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
