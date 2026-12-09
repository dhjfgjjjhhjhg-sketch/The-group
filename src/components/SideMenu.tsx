import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import {
  Bluetooth,
  Clock,
  Download,
  FileText,
  Heart,
  Image as ImageIcon,
  Mic,
  Smartphone,
  Star,
} from 'lucide-react';
import { CategoryId, CategoryMeta, HOME_CATEGORIES, SectionId } from '../data/filesData';
import { Translations } from '../i18n/translations';
import { ApkIcon } from './ApkIcon';
import { SdCardIcon } from './SdCardIcon';

const CATEGORY_MAP: Record<CategoryId, CategoryMeta> = HOME_CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<CategoryId, CategoryMeta>
);

function MenuCategorySymbol({ id }: { id: CategoryId }) {
  switch (id) {
    case 'apps':
      return <ApkIcon className="w-5 h-4" />;
    case 'downloads':
      return <Download className="w-4 h-4" strokeWidth={1.9} aria-hidden="true" />;
    case 'bluetooth':
      return <Bluetooth className="w-4 h-4" strokeWidth={1.9} aria-hidden="true" />;
    case 'recordings':
      return <Mic className="w-4 h-4" strokeWidth={1.9} aria-hidden="true" />;
    case 'gallery':
      return <ImageIcon className="w-4 h-4" strokeWidth={1.9} aria-hidden="true" />;
    case 'documents':
      return <FileText className="w-4 h-4" strokeWidth={1.9} aria-hidden="true" />;
    case 'liked':
      return <Heart className="w-4 h-4" strokeWidth={1.9} aria-hidden="true" />;
    case 'saved':
      return <Star className="w-4 h-4" strokeWidth={1.9} aria-hidden="true" />;
    case 'recent':
      return <Clock className="w-4 h-4" strokeWidth={1.9} aria-hidden="true" />;
    default:
      return null;
  }
}

interface SideMenuProps {
  t: Translations;
  isRtl: boolean;
  isOpen: boolean;
  activeSection: SectionId;
  categoryOrder: CategoryId[];
  hiddenCategoryIds: CategoryId[];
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
};

export function SideMenu({
  t,
  isRtl,
  isOpen,
  activeSection,
  categoryOrder,
  hiddenCategoryIds,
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

      if (!openState) {
        if (event.clientY <= 64) return;
        if (target?.closest('[role="dialog"], [role="menu"], [data-reorder-tile="true"]')) return;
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
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
          state.lockedAxis = 'y';
          return;
        }

        if (Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) {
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
                  className={`w-full px-3 py-2.5 rounded-2xl border text-left dir-rtl:text-right transition-colors cursor-pointer focus:outline-none ${
                    isActive
                      ? `${category.accentBg} ${category.accentBorder} text-slate-900 dark:text-slate-100`
                      : 'bg-slate-50/70 dark:bg-slate-800/70 border-slate-200/80 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-8 h-8 rounded-xl ${category.accentBg} ${category.accentText} border ${category.accentBorder} flex items-center justify-center shrink-0`}
                    >
                      <MenuCategorySymbol id={category.id} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {t.sections[category.id]}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 space-y-2">
            <div className="pt-0.5 pb-0.5 px-1.5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.storageLocations}
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleNavigate('phone')}
              className={`w-full p-3 rounded-2xl border text-left dir-rtl:text-right transition-colors cursor-pointer focus:outline-none ${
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
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleNavigate('sd')}
              className={`w-full p-3 rounded-2xl border text-left dir-rtl:text-right transition-colors cursor-pointer focus:outline-none ${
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
                </div>
              </div>
            </button>
          </div>
        </nav>
      </aside>
    </div>
  );
}
