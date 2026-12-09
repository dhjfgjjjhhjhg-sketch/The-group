import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { Smartphone } from 'lucide-react';
import { CategoryId, CategoryMeta, HOME_CATEGORIES, SectionId } from '../data/filesData';
import { Translations } from '../i18n/translations';
import { DeviceStorageStats, formatStorageSize } from '../utils/fileScanner';
import { SdCardIcon } from './SdCardIcon';

const CATEGORY_MAP: Record<CategoryId, CategoryMeta> = HOME_CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<CategoryId, CategoryMeta>
);

interface SideMenuProps {
  t: Translations;
  isRtl: boolean;
  isOpen: boolean;
  activeSection: SectionId;
  categoryOrder: CategoryId[];
  hiddenCategoryIds: CategoryId[];
  storageStats: DeviceStorageStats;
  onOpen: () => void;
  onClose: () => void;
  onSelectSection: (section: SectionId) => void;
}

interface DragState {
  active: boolean;
  pointerId: number | null;
  mode: 'open' | 'close';
  startX: number;
  startY: number;
  lastX: number;
  lastTime: number;
  velocityX: number;
  width: number;
  lockedAxis: 'none' | 'x' | 'y';
  didDrag: boolean;
  minHorizontalTrigger: number;
}

const INITIAL_DRAG: DragState = {
  active: false,
  pointerId: null,
  mode: 'close',
  startX: 0,
  startY: 0,
  lastX: 0,
  lastTime: 0,
  velocityX: 0,
  width: 250,
  lockedAxis: 'none',
  didDrag: false,
  minHorizontalTrigger: 12,
};

export function SideMenu({
  t,
  isRtl,
  isOpen,
  activeSection,
  categoryOrder,
  hiddenCategoryIds,
  storageStats,
  onOpen,
  onClose,
  onSelectSection,
}: SideMenuProps) {
  const drawerRef = useRef<HTMLElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragState>({ ...INITIAL_DRAG });
  const suppressClickUntilRef = useRef<number>(0);
  const isOpenRef = useRef(isOpen);
  isOpenRef.current = isOpen;
  const isRtlRef = useRef(isRtl);
  isRtlRef.current = isRtl;

  const getDrawerWidth = useCallback(() => {
    return drawerRef.current?.offsetWidth || Math.min(window.innerWidth * 0.68, 250);
  }, []);

  const clearInlineStyles = useCallback(() => {
    const drawer = drawerRef.current;
    const backdrop = backdropRef.current;
    document.body.style.userSelect = '';
    if (drawer) {
      drawer.style.transition = '';
      drawer.style.transform = '';
    }
    if (backdrop) {
      backdrop.style.transition = '';
      backdrop.style.opacity = '';
    }
  }, []);

  useLayoutEffect(() => {
    clearInlineStyles();
  }, [isOpen, clearInlineStyles]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    const handleGlobalClickCapture = (event: MouseEvent) => {
      if (performance.now() < suppressClickUntilRef.current) {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    window.addEventListener('click', handleGlobalClickCapture, true);
    return () => window.removeEventListener('click', handleGlobalClickCapture, true);
  }, []);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;

      const target = event.target as HTMLElement | null;
      const openState = isOpenRef.current;

      let minHorizontalTrigger = 12;
      if (!openState) {
        if (event.clientY <= 64) return;
        if (
          target?.closest(
            '[role="dialog"], [role="menu"], [data-reorder-tile="true"], input, textarea, select'
          )
        ) {
          return;
        }
        if (target?.closest('[data-bottom-bar="true"]')) {
          minHorizontalTrigger = 28;
        }
      }

      dragRef.current = {
        active: true,
        pointerId: event.pointerId,
        mode: openState ? 'close' : 'open',
        startX: event.clientX,
        startY: event.clientY,
        lastX: event.clientX,
        lastTime: performance.now(),
        velocityX: 0,
        width: getDrawerWidth(),
        lockedAxis: 'none',
        didDrag: false,
        minHorizontalTrigger,
      };
    };

    const handlePointerMove = (event: PointerEvent) => {
      const state = dragRef.current;
      if (!state.active) return;
      if (state.pointerId !== null && event.pointerId !== state.pointerId) return;

      const dx = event.clientX - state.startX;
      const dy = event.clientY - state.startY;
      const rtl = isRtlRef.current;

      if (state.lockedAxis === 'none') {
        if (Math.abs(dy) > 22 && Math.abs(dy) > Math.abs(dx) * 1.4) {
          state.lockedAxis = 'y';
          return;
        }

        if (Math.abs(dx) > state.minHorizontalTrigger && Math.abs(dx) > Math.abs(dy) * 0.85) {
          const validDirection = rtl
            ? (state.mode === 'close' && dx < 0) || (state.mode === 'open' && dx > 0)
            : (state.mode === 'close' && dx > 0) || (state.mode === 'open' && dx < 0);

          if (validDirection) {
            state.lockedAxis = 'x';
            state.didDrag = true;
            document.body.style.userSelect = 'none';

            if (drawerRef.current) {
              drawerRef.current.style.transition = 'none';
            }
            if (backdropRef.current) {
              backdropRef.current.style.transition = 'none';
            }
          }
        }
        if (state.lockedAxis !== 'x') return;
      }

      if (state.lockedAxis !== 'x') return;

      const now = performance.now();
      const dt = Math.max(1, now - state.lastTime);
      const instantVelocity = (event.clientX - state.lastX) / dt;
      state.velocityX = state.velocityX * 0.4 + instantVelocity * 0.6;
      state.lastX = event.clientX;
      state.lastTime = now;

      let clamped: number;
      let progress: number;
      if (rtl) {
        const rawOffset = state.mode === 'close' ? dx : -state.width + dx;
        clamped = Math.max(-state.width, Math.min(0, rawOffset));
        progress = Math.max(0, Math.min(1, 1 + clamped / state.width));
      } else {
        const rawOffset = state.mode === 'close' ? dx : state.width + dx;
        clamped = Math.max(0, Math.min(state.width, rawOffset));
        progress = Math.max(0, Math.min(1, 1 - clamped / state.width));
      }

      if (drawerRef.current) {
        drawerRef.current.style.transform = `translate3d(${clamped}px, 0, 0)`;
      }
      if (backdropRef.current) {
        backdropRef.current.style.opacity = String(progress);
      }
    };

    const finishDrag = (event: PointerEvent) => {
      const state = dragRef.current;
      if (!state.active) return;
      if (state.pointerId !== null && event.pointerId !== state.pointerId) return;

      const wasDraggingX = state.lockedAxis === 'x';
      const dx = event.clientX - state.startX;
      const width = state.width;
      const velocityX = state.velocityX;
      const mode = state.mode;
      const rtl = isRtlRef.current;
      const isCancel = event.type === 'pointercancel';

      if (state.didDrag) {
        suppressClickUntilRef.current = performance.now() + 120;
      }

      dragRef.current = { ...INITIAL_DRAG };
      document.body.style.userSelect = '';

      if (!wasDraggingX) {
        return;
      }

      const drawer = drawerRef.current;
      const backdrop = backdropRef.current;

      if (mode === 'close') {
        const movedTowardClose = isCancel ? 0 : rtl ? -dx : dx;
        const closeVelocity = isCancel ? 0 : rtl ? -velocityX : velocityX;
        const clampedClose = Math.max(0, Math.min(width, movedTowardClose));
        const shouldClose =
          !isCancel &&
          (clampedClose > width * 0.38 || (clampedClose > 48 && closeVelocity > 0.6));

        if (shouldClose) {
          onClose();
        } else {
          if (drawer) {
            drawer.style.transition = '';
            void drawer.offsetWidth;
            drawer.style.transform = '';
          }
          if (backdrop) {
            backdrop.style.transition = '';
            backdrop.style.opacity = '';
          }
        }
      } else {
        const openedPx = isCancel ? 0 : Math.max(0, Math.min(width, rtl ? dx : -dx));
        const openVelocity = isCancel ? 0 : rtl ? velocityX : -velocityX;
        const shouldOpen =
          !isCancel &&
          (openedPx > width * 0.42 || (openedPx > 56 && openVelocity > 0.6));

        if (shouldOpen) {
          onOpen();
        } else {
          if (drawer) {
            drawer.style.transition = '';
            void drawer.offsetWidth;
            drawer.style.transform = '';
          }
          if (backdrop) {
            backdrop.style.transition = '';
            backdrop.style.opacity = '';
          }
        }
      }
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('pointercancel', finishDrag);
      document.body.style.userSelect = '';
    };
  }, [clearInlineStyles, getDrawerWidth, onClose, onOpen]);

  const handleBackdropClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target !== backdropRef.current) return;
    if (performance.now() < suppressClickUntilRef.current) return;
    onClose();
  };

  const handleNavigate = (section: SectionId) => {
    onSelectSection(section);
    onClose();
  };

  const closedClass = isRtl ? 'drawer-closed' : 'drawer-closed-ltr';

  const visibleCategories = categoryOrder
    .map((id) => CATEGORY_MAP[id])
    .filter((item): item is CategoryMeta => Boolean(item) && !hiddenCategoryIds.includes(item.id));

  return (
    <div
      className={`fixed inset-0 z-50 flex justify-end ${
        isOpen ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
      aria-hidden={!isOpen}
    >
      <div
        ref={backdropRef}
        onClick={handleBackdropClick}
        style={{ touchAction: 'none' }}
        className={`absolute inset-0 bg-slate-900/35 backdrop-blur-[2px] transition-opacity duration-300 ease-out ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      <aside
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label={t.navMenuAria}
        style={{ touchAction: 'pan-y' }}
        className={`relative h-full w-[68vw] max-w-[250px] bg-white dark:bg-slate-900 border-l dir-rtl:border-l-0 dir-rtl:border-r border-slate-200 dark:border-slate-800 flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen ? 'drawer-open pointer-events-auto shadow-2xl' : `${closedClass} pointer-events-none shadow-none`
        }`}
      >
        <div className="h-16 px-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center shrink-0">
          <span className="text-lg font-semibold text-slate-900 dark:text-slate-100 tracking-tight">
            {t.appTitle}
          </span>
        </div>

        <nav
          style={{ touchAction: 'pan-y' }}
          className="flex-1 overflow-y-auto p-3.5 pb-5 flex flex-col justify-between gap-4"
        >
          <div className="space-y-1.5">
            {visibleCategories.map((category) => {
              const isActive = activeSection === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => handleNavigate(category.id)}
                  className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border flex items-center text-left dir-rtl:text-right transition-colors cursor-pointer focus:outline-none ${
                    isActive
                      ? `${category.accentBg} ${category.accentBorder} text-slate-900 dark:text-slate-100`
                      : 'bg-slate-50/70 dark:bg-slate-800/70 border-slate-200/80 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="w-full text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {t.sections[category.id]}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 space-y-1.5">
            <div className="pt-0.5 pb-0.5 px-1.5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.storageLocations}
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleNavigate('phone')}
              className={`w-full min-h-[62px] p-3 rounded-xl border text-left dir-rtl:text-right transition-colors cursor-pointer focus:outline-none ${
                activeSection === 'phone'
                  ? 'bg-blue-50/70 dark:bg-blue-950/50 border-blue-200 dark:border-blue-800 text-slate-900 dark:text-slate-100'
                  : 'bg-slate-50/70 dark:bg-slate-800/70 border-slate-200/80 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-slate-800'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                  <Smartphone className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {t.sections.phone}
                  </div>
                  {storageStats.phone && (
                    <>
                      <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5 truncate">
                        {t.formatStorageUsage(
                          formatStorageSize(storageStats.phone.usedBytes),
                          formatStorageSize(storageStats.phone.totalBytes)
                        )}
                      </div>
                      <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-blue-600 dark:bg-blue-500 transition-all duration-300"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(
                                2,
                                Math.round(
                                  (storageStats.phone.usedBytes / storageStats.phone.totalBytes) * 100
                                )
                              )
                            )}%`,
                          }}
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleNavigate('sd')}
              className={`w-full min-h-[62px] p-3 rounded-xl border text-left dir-rtl:text-right transition-colors cursor-pointer focus:outline-none ${
                activeSection === 'sd'
                  ? 'bg-teal-50/70 dark:bg-teal-950/50 border-teal-200 dark:border-teal-800 text-slate-900 dark:text-slate-100'
                  : 'bg-slate-50/70 dark:bg-slate-800/70 border-slate-200/80 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-slate-800'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-teal-600 dark:text-teal-400 shrink-0">
                  <SdCardIcon className="w-4 h-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {t.sections.sd}
                  </div>
                  {storageStats.sd && (
                    <>
                      <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5 truncate">
                        {t.formatStorageUsage(
                          formatStorageSize(storageStats.sd.usedBytes),
                          formatStorageSize(storageStats.sd.totalBytes)
                        )}
                      </div>
                      <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-teal-600 dark:bg-teal-500 transition-all duration-300"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(
                                2,
                                Math.round(
                                  (storageStats.sd.usedBytes / storageStats.sd.totalBytes) * 100
                                )
                              )
                            )}%`,
                          }}
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>
            </button>
          </div>
        </nav>
      </aside>
    </div>
  );
}
