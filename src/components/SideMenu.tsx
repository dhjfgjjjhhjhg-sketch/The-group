import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Bluetooth,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  FileArchive,
  FileText,
  GripVertical,
  Heart,
  Image as ImageIcon,
  Mic,
  Minus,
  Pencil,
  Plus,
  Smartphone,
  Star,
} from 'lucide-react';
import { CategoryId, CategoryMeta, HOME_CATEGORIES, SectionId } from '../data/filesData';
import { Translations } from '../i18n/translations';
import { DeviceStorageStats, formatStorageSize } from '../utils/fileScanner';
import { ApkIcon } from './ApkIcon';
import { SdCardIcon } from './SdCardIcon';

const CATEGORY_MAP: Record<CategoryId, CategoryMeta> = HOME_CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<CategoryId, CategoryMeta>
);

function CategoryMenuSymbol({ id }: { id: CategoryId }) {
  switch (id) {
    case 'apps':
      return <ApkIcon className="w-[18px] h-[14px]" />;
    case 'downloads':
      return <Download className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />;
    case 'bluetooth':
      return <Bluetooth className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />;
    case 'recordings':
      return <Mic className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />;
    case 'gallery':
      return <ImageIcon className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />;
    case 'documents':
      return <FileText className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />;
    case 'liked':
      return <Heart className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />;
    case 'saved':
      return <Star className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />;
    case 'recent':
      return <Clock className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />;
    default:
      return null;
  }
}

interface SideMenuProps {
  t: Translations;
  isRtl: boolean;
  isOpen: boolean;
  gestureDisabled?: boolean;
  activeSection: SectionId;
  categoryOrder: CategoryId[];
  hiddenCategoryIds: CategoryId[];
  storageStats: DeviceStorageStats;
  onOpen: () => void;
  onClose: () => void;
  onSelectSection: (section: SectionId) => void;
  onHideCategory: (id: CategoryId) => void;
  onRestoreCategory: (id: CategoryId) => void;
  onReorderCategories: (newOrder: CategoryId[]) => void;
  onResetCategories: () => void;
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
  width: 268,
  lockedAxis: 'none',
  didDrag: false,
  minHorizontalTrigger: 12,
};

export function SideMenu({
  t,
  isRtl,
  isOpen,
  gestureDisabled = false,
  activeSection,
  categoryOrder,
  hiddenCategoryIds,
  storageStats,
  onOpen,
  onClose,
  onSelectSection,
  onHideCategory,
  onRestoreCategory,
  onReorderCategories,
  onResetCategories,
}: SideMenuProps) {
  const drawerRef = useRef<HTMLElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragState>({ ...INITIAL_DRAG });
  const suppressClickUntilRef = useRef<number>(0);
  const isOpenRef = useRef(isOpen);
  isOpenRef.current = isOpen;
  const gestureDisabledRef = useRef(gestureDisabled);
  gestureDisabledRef.current = gestureDisabled;
  const isRtlRef = useRef(isRtl);
  isRtlRef.current = isRtl;
  const onOpenRef = useRef(onOpen);
  onOpenRef.current = onOpen;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const [isManagingFolders, setIsManagingFolders] = useState(false);
  const [draggingId, setDraggingId] = useState<CategoryId | null>(null);

  const rowRefs = useRef<Partial<Record<CategoryId, HTMLDivElement | null>>>({});
  const activeReorderRef = useRef<{ id: CategoryId; pointerId: number } | null>(null);

  const orderedCategories = categoryOrder
    .map((id) => CATEGORY_MAP[id])
    .filter((item): item is CategoryMeta => Boolean(item));

  const visibleCategories = orderedCategories.filter(
    (item) => !hiddenCategoryIds.includes(item.id)
  );
  const hiddenCategories = orderedCategories.filter((item) =>
    hiddenCategoryIds.includes(item.id)
  );

  const orderRef = useRef(categoryOrder);
  orderRef.current = categoryOrder;
  const visibleCategoriesRef = useRef(visibleCategories);
  visibleCategoriesRef.current = visibleCategories;
  const onReorderRef = useRef(onReorderCategories);
  onReorderRef.current = onReorderCategories;

  const getDrawerWidth = useCallback(() => {
    return drawerRef.current?.offsetWidth || Math.min(window.innerWidth * 0.72, 268);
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
    if (!isOpen) {
      setIsManagingFolders(false);
      setDraggingId(null);
      activeReorderRef.current = null;
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (isManagingFolders) {
          setIsManagingFolders(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isManagingFolders, onClose]);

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
    const startGesture = (
      clientX: number,
      clientY: number,
      target: HTMLElement | null,
      pointerId: number | null
    ) => {
      if (target?.closest('[data-no-drawer-drag="true"]')) {
        return;
      }

      const openState = isOpenRef.current;
      if (!openState && gestureDisabledRef.current) {
        return;
      }

      let minHorizontalTrigger = 7;
      if (!openState) {
        if (clientY <= 64) return;
        if (
          target?.closest(
            '[role="dialog"], [role="menu"], [data-reorder-tile="true"], input, textarea, select'
          )
        ) {
          return;
        }
        if (target?.closest('[data-bottom-bar="true"]')) {
          minHorizontalTrigger = 20;
        }
      }

      dragRef.current = {
        active: true,
        pointerId,
        mode: openState ? 'close' : 'open',
        startX: clientX,
        startY: clientY,
        lastX: clientX,
        lastTime: performance.now(),
        velocityX: 0,
        width: getDrawerWidth(),
        lockedAxis: 'none',
        didDrag: false,
        minHorizontalTrigger,
      };
    };

    const moveGesture = (clientX: number, clientY: number, preventNativeScroll?: () => void) => {
      const state = dragRef.current;
      if (!state.active) return;

      const dx = clientX - state.startX;
      const dy = clientY - state.startY;
      const rtl = isRtlRef.current;

      if (state.lockedAxis === 'none') {
        if (Math.abs(dy) > 26 && Math.abs(dy) > Math.abs(dx) * 1.6) {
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
      preventNativeScroll?.();

      const now = performance.now();
      const dt = Math.max(1, now - state.lastTime);
      const instantVelocity = (clientX - state.lastX) / dt;
      state.velocityX = state.velocityX * 0.4 + instantVelocity * 0.6;
      state.lastX = clientX;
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

    const endGesture = (clientX: number, isCancel: boolean) => {
      const state = dragRef.current;
      if (!state.active) return;

      const wasDraggingX = state.lockedAxis === 'x';
      const dx = clientX - state.startX;
      const width = state.width;
      const velocityX = state.velocityX;
      const mode = state.mode;
      const rtl = isRtlRef.current;

      if (state.didDrag) {
        suppressClickUntilRef.current = performance.now() + 140;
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
          (clampedClose > width * 0.28 || (clampedClose > 40 && closeVelocity > 0.25));

        if (shouldClose) {
          onCloseRef.current();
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
          (openedPx > width * 0.25 || (openedPx > 36 && openVelocity > 0.22));

        if (shouldOpen) {
          onOpenRef.current();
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

    const handleTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) return;
      const touch = event.touches[0];
      startGesture(
        touch.clientX,
        touch.clientY,
        event.target as HTMLElement | null,
        touch.identifier
      );
    };

    const handleTouchMove = (event: TouchEvent) => {
      const state = dragRef.current;
      if (!state.active) return;
      let touch: Touch | undefined;
      for (let i = 0; i < event.touches.length; i++) {
        if (state.pointerId === null || event.touches[i].identifier === state.pointerId) {
          touch = event.touches[i];
          break;
        }
      }
      if (!touch) return;
      moveGesture(touch.clientX, touch.clientY, () => {
        if (event.cancelable) {
          event.preventDefault();
        }
      });
    };

    const handleTouchEnd = (event: TouchEvent) => {
      const state = dragRef.current;
      if (!state.active) return;
      let touch: Touch | undefined;
      for (let i = 0; i < event.changedTouches.length; i++) {
        if (state.pointerId === null || event.changedTouches[i].identifier === state.pointerId) {
          touch = event.changedTouches[i];
          break;
        }
      }
      if (!touch) return;
      endGesture(touch.clientX, event.type === 'touchcancel');
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      startGesture(
        event.clientX,
        event.clientY,
        event.target as HTMLElement | null,
        event.pointerId
      );
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const state = dragRef.current;
      if (!state.active) return;
      if (state.pointerId !== null && event.pointerId !== state.pointerId) return;
      moveGesture(event.clientX, event.clientY);
    };

    const finishPointerDrag = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const state = dragRef.current;
      if (!state.active) return;
      if (state.pointerId !== null && event.pointerId !== state.pointerId) return;
      endGesture(event.clientX, event.type === 'pointercancel');
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', handleTouchEnd, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', finishPointerDrag);
    window.addEventListener('pointercancel', finishPointerDrag);

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchEnd);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', finishPointerDrag);
      window.removeEventListener('pointercancel', finishPointerDrag);
      document.body.style.userSelect = '';
    };
  }, [clearInlineStyles, getDrawerWidth]);

  // Vertical drag-to-reorder handler when in pencil edit mode
  useEffect(() => {
    if (!isManagingFolders) return;

    const handleReorderMove = (event: PointerEvent) => {
      const current = activeReorderRef.current;
      if (!current || event.pointerId !== current.pointerId) return;

      for (const candidate of visibleCategoriesRef.current) {
        if (candidate.id === current.id) continue;
        const rowEl = rowRefs.current[candidate.id];
        if (!rowEl) continue;
        const rect = rowEl.getBoundingClientRect();
        if (event.clientY >= rect.top && event.clientY <= rect.bottom) {
          const nextOrder = [...orderRef.current];
          const fromIdx = nextOrder.indexOf(current.id);
          const toIdx = nextOrder.indexOf(candidate.id);
          if (fromIdx !== -1 && toIdx !== -1 && fromIdx !== toIdx) {
            nextOrder.splice(fromIdx, 1);
            nextOrder.splice(toIdx, 0, current.id);
            onReorderRef.current(nextOrder);
          }
          break;
        }
      }
    };

    const handleReorderEnd = (event: PointerEvent) => {
      const current = activeReorderRef.current;
      if (!current || event.pointerId !== current.pointerId) return;
      activeReorderRef.current = null;
      setDraggingId(null);
      document.body.style.userSelect = '';
    };

    window.addEventListener('pointermove', handleReorderMove);
    window.addEventListener('pointerup', handleReorderEnd);
    window.addEventListener('pointercancel', handleReorderEnd);

    return () => {
      window.removeEventListener('pointermove', handleReorderMove);
      window.removeEventListener('pointerup', handleReorderEnd);
      window.removeEventListener('pointercancel', handleReorderEnd);
      activeReorderRef.current = null;
      setDraggingId(null);
      document.body.style.userSelect = '';
    };
  }, [isManagingFolders]);

  const handleStartRowDrag = (
    event: React.PointerEvent<HTMLDivElement>,
    id: CategoryId
  ) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.stopPropagation();
    activeReorderRef.current = { id, pointerId: event.pointerId };
    setDraggingId(id);
    document.body.style.userSelect = 'none';
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(15);
      } catch {
        // ignore
      }
    }
  };

  const moveVisibleCategory = (visibleIndex: number, direction: -1 | 1) => {
    const targetVisibleIndex = visibleIndex + direction;
    if (targetVisibleIndex < 0 || targetVisibleIndex >= visibleCategories.length) return;
    const movingId = visibleCategories[visibleIndex].id;
    const targetId = visibleCategories[targetVisibleIndex].id;
    const nextOrder = [...categoryOrder];
    const fromIdx = nextOrder.indexOf(movingId);
    const toIdx = nextOrder.indexOf(targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    nextOrder.splice(fromIdx, 1);
    nextOrder.splice(toIdx, 0, movingId);
    onReorderCategories(nextOrder);
  };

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
        className={`relative h-full w-[72vw] max-w-[268px] bg-white dark:bg-slate-900 border-l dir-rtl:border-l-0 dir-rtl:border-r border-slate-200 dark:border-slate-800 flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen ? 'drawer-open pointer-events-auto shadow-2xl' : `${closedClass} pointer-events-none shadow-none`
        }`}
      >
        <div className="h-16 px-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between shrink-0">
          <span className="text-lg font-semibold text-slate-900 dark:text-slate-100 tracking-tight truncate min-w-0 flex-1 mr-2 dir-rtl:mr-0 dir-rtl:ml-2">
            {t.menuTitle}
          </span>

          <div className="flex items-center shrink-0">
            {isManagingFolders && (
              <button
                type="button"
                data-no-press="true"
                data-no-drawer-drag="true"
                onClick={onResetCategories}
                aria-label={t.resetDefault}
                className="h-9 px-2 bg-transparent text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white active:text-blue-700 text-xs sm:text-sm font-medium whitespace-nowrap flex items-center justify-center transition-colors cursor-pointer focus:outline-none shrink-0"
              >
                {t.resetDefault}
              </button>
            )}

            <button
              type="button"
              data-no-press="true"
              data-no-drawer-drag="true"
              onClick={() => setIsManagingFolders((prev) => !prev)}
              aria-label={isManagingFolders ? t.done : t.editFolders}
              aria-pressed={isManagingFolders}
              title={isManagingFolders ? t.done : t.editFolders}
              className="icon-btn w-11 h-11 -mr-2 dir-rtl:mr-0 dir-rtl:-ml-2 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 active:bg-blue-100/80 active:text-blue-700 transition-colors cursor-pointer focus:outline-none shrink-0"
            >
              {isManagingFolders ? (
                <Check className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
              ) : (
                <Pencil className="w-[18px] h-[18px]" strokeWidth={2} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <nav
          style={{ touchAction: 'pan-y' }}
          className="flex-1 min-h-0 overflow-y-auto px-0 py-0"
        >
          {isManagingFolders ? (
            <div data-no-drawer-drag="true">
              <div className="w-full">
                {visibleCategories.map((category, index) => {
                  const isDragging = draggingId === category.id;
                  const categoryTitle = t.sections[category.id];
                  return (
                    <div
                      key={category.id}
                      ref={(node) => {
                        rowRefs.current[category.id] = node;
                      }}
                      className={`w-full min-h-[44px] px-3 py-2 rounded-none border-x-0 border-t-0 border-b flex items-center transition-colors ${
                        isDragging
                          ? 'bg-white dark:bg-slate-900 border-blue-400 dark:border-blue-600 ring-2 ring-inset ring-blue-500/50'
                          : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800'
                      }`}
                    >
                      <div
                        role="button"
                        tabIndex={-1}
                        aria-label={t.reorder}
                        onPointerDown={(e) => handleStartRowDrag(e, category.id)}
                        style={{ touchAction: 'none' }}
                        className="w-7 h-8 flex items-center justify-center text-slate-500 dark:text-slate-400 cursor-grab active:cursor-grabbing shrink-0 mr-1 dir-rtl:mr-0 dir-rtl:ml-1"
                      >
                        <GripVertical className="w-4 h-4" aria-hidden="true" />
                      </div>

                      <span
                        data-fixed-color="true"
                        className={`w-5 h-5 flex items-center justify-center shrink-0 mr-2 dir-rtl:mr-0 dir-rtl:ml-2 ${category.accentText}`}
                      >
                        <CategoryMenuSymbol id={category.id} />
                      </span>

                      <div className="flex-1 min-w-0 text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 truncate mr-1.5 dir-rtl:mr-0 dir-rtl:ml-1.5">
                        {categoryTitle}
                      </div>

                      <button
                        type="button"
                        data-no-press="true"
                        onClick={() => moveVisibleCategory(index, -1)}
                        disabled={index === 0}
                        aria-label={t.moveUp}
                        className="w-7 h-7 rounded-lg bg-white/80 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 disabled:opacity-30 hover:bg-white dark:hover:bg-slate-800 shrink-0 mr-1 dir-rtl:mr-0 dir-rtl:ml-1 cursor-pointer focus:outline-none"
                      >
                        <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        data-no-press="true"
                        onClick={() => moveVisibleCategory(index, 1)}
                        disabled={index === visibleCategories.length - 1}
                        aria-label={t.moveDown}
                        className="w-7 h-7 rounded-lg bg-white/80 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 disabled:opacity-30 hover:bg-white dark:hover:bg-slate-800 shrink-0 mr-1 dir-rtl:mr-0 dir-rtl:ml-1 cursor-pointer focus:outline-none"
                      >
                        <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        data-no-press="true"
                        onClick={() => onHideCategory(category.id)}
                        aria-label={t.removeCategory(categoryTitle)}
                        className="w-7 h-7 rounded-lg bg-rose-600 text-white flex items-center justify-center hover:bg-rose-700 shrink-0 cursor-pointer focus:outline-none"
                      >
                        <Minus className="w-3.5 h-3.5" strokeWidth={2.5} aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>

              {hiddenCategories.length > 0 && (
                <div className="mt-3 pt-3 border-t border-slate-200/80 dark:border-slate-800">
                  <p className="px-4 mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {t.hiddenFolders}
                  </p>
                  <div className="w-full border-t border-slate-200/80 dark:border-slate-800">
                    {hiddenCategories.map((category) => {
                      const categoryTitle = t.sections[category.id];
                      return (
                        <button
                          key={category.id}
                          type="button"
                          data-no-press="true"
                          onClick={() => onRestoreCategory(category.id)}
                          aria-label={t.restoreCategory(categoryTitle)}
                          className="w-full min-h-[44px] px-4 py-2.5 rounded-none border-x-0 border-t-0 border-b bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 opacity-85 hover:opacity-100 flex items-center justify-between text-left dir-rtl:text-right transition-opacity cursor-pointer focus:outline-none"
                        >
                          <span
                            data-fixed-color="true"
                            className={`w-5 h-5 flex items-center justify-center shrink-0 mr-2.5 dir-rtl:mr-0 dir-rtl:ml-2.5 ${category.accentText}`}
                          >
                            <CategoryMenuSymbol id={category.id} />
                          </span>
                          <span className="flex-1 min-w-0 text-sm font-semibold text-slate-900 dark:text-slate-100 truncate mr-2 dir-rtl:mr-0 dir-rtl:ml-2">
                            {categoryTitle}
                          </span>
                          <span className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                            <Plus className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="w-full">
              {visibleCategories.map((category) => {
                const isActive = activeSection === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    data-no-press="true"
                    onClick={() => handleNavigate(category.id)}
                    className={`w-full min-h-[46px] px-4 py-3 rounded-none border-x-0 border-t-0 border-b border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50/70 dark:hover:bg-slate-800/70 flex items-center text-left dir-rtl:text-right transition-colors cursor-pointer focus:outline-none ${
                      isActive
                        ? 'text-slate-900 dark:text-slate-100'
                        : 'text-slate-800 dark:text-slate-100'
                    }`}
                  >
                    <span
                      data-fixed-color="true"
                      className={`w-5 h-5 flex items-center justify-center shrink-0 mr-2.5 dir-rtl:mr-0 dir-rtl:ml-2.5 ${category.accentText}`}
                    >
                      <CategoryMenuSymbol id={category.id} />
                    </span>
                    <div
                      className={`flex-1 min-w-0 text-sm truncate ${
                        isActive ? 'font-bold' : 'font-semibold'
                      } text-slate-900 dark:text-slate-100`}
                    >
                      {t.sections[category.id]}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </nav>



        <div className="shrink-0 px-0 pt-0 pb-[calc(0.25rem+env(safe-area-inset-bottom))] border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900">
          <button
            type="button"
            data-no-press="true"
            onClick={() => handleNavigate('phone')}
            className={`w-full min-h-[44px] px-4 py-2.5 rounded-none border-x-0 border-t-0 border-b border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50/70 dark:hover:bg-slate-800/70 flex flex-col text-left dir-rtl:text-right transition-colors cursor-pointer focus:outline-none ${
              activeSection === 'phone'
                ? 'text-slate-900 dark:text-slate-100'
                : 'text-slate-800 dark:text-slate-100'
            }`}
          >
            <div className="w-full flex items-center">
              <Smartphone
                className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mr-2.5 dir-rtl:mr-0 dir-rtl:ml-2.5"
                aria-hidden="true"
              />
              <span className="flex-1 min-w-0 text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                {t.sections.phone}
              </span>
              {storageStats.phone && (
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums shrink-0 ml-2 dir-rtl:ml-0 dir-rtl:mr-2">
                  {formatStorageSize(storageStats.phone.usedBytes)} / {formatStorageSize(storageStats.phone.totalBytes)}
                </span>
              )}
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden mt-2">
              <div
                className="h-full rounded-full bg-blue-600 dark:bg-blue-400 transition-all duration-300"
                style={{
                  width:
                    storageStats.phone && storageStats.phone.totalBytes > 0
                      ? `${Math.min(100, Math.max(0, (storageStats.phone.usedBytes / storageStats.phone.totalBytes) * 100))}%`
                      : '0%',
                }}
              />
            </div>
          </button>

          <button
            type="button"
            data-no-press="true"
            onClick={() => handleNavigate('sd')}
            className={`w-full min-h-[44px] px-4 py-2.5 rounded-none border-x-0 border-t-0 border-b border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50/70 dark:hover:bg-slate-800/70 flex flex-col text-left dir-rtl:text-right transition-colors cursor-pointer focus:outline-none ${
              activeSection === 'sd'
                ? 'text-slate-900 dark:text-slate-100'
                : 'text-slate-800 dark:text-slate-100'
            }`}
          >
            <div className="w-full flex items-center">
              <SdCardIcon className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mr-2.5 dir-rtl:mr-0 dir-rtl:ml-2.5" />
              <span className="flex-1 min-w-0 text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                {t.sections.sd}
              </span>
              {storageStats.sd && (
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums shrink-0 ml-2 dir-rtl:ml-0 dir-rtl:mr-2">
                  {formatStorageSize(storageStats.sd.usedBytes)} / {formatStorageSize(storageStats.sd.totalBytes)}
                </span>
              )}
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden mt-2">
              <div
                className="h-full rounded-full bg-teal-600 dark:bg-teal-400 transition-all duration-300"
                style={{
                  width:
                    storageStats.sd && storageStats.sd.totalBytes > 0
                      ? `${Math.min(100, Math.max(0, (storageStats.sd.usedBytes / storageStats.sd.totalBytes) * 100))}%`
                      : '0%',
                }}
              />
            </div>
          </button>
        </div>
      </aside>
    </div>
  );
}

