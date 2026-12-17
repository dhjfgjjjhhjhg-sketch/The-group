import { useEffect, useRef, useState } from 'react';
import {
  Bluetooth,
  Clock,
  Download,
  FileArchive,
  FileText,
  Heart,
  Image as ImageIcon,
  Mic,
  Minus,
  Star,
  Trash2,
} from 'lucide-react';
import { CategoryId, CategoryMeta, HOME_CATEGORIES } from '../data/filesData';
import { Translations } from '../i18n/translations';
import { ApkIcon } from './ApkIcon';

interface HomeViewProps {
  t: Translations;
  categoryOrder: CategoryId[];
  isEditMode: boolean;
  isReorderMode: boolean;
  hiddenCategoryIds: CategoryId[];
  onSelectCategory: (section: CategoryId) => void;
  onHideCategory: (id: CategoryId) => void;
  onRestoreCategory: (id: CategoryId) => void;
  onReorderCategories: (newOrder: CategoryId[]) => void;
}

interface DragState {
  id: CategoryId;
  pointerId: number;
  width: number;
  height: number;
  offsetX: number;
  offsetY: number;
  x: number;
  y: number;
}

const CATEGORY_MAP: Record<CategoryId, CategoryMeta> = HOME_CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<CategoryId, CategoryMeta>
);

function CategorySymbol({ id }: { id: CategoryMeta['id'] }) {
  switch (id) {
    case 'apps':
      return <ApkIcon className="w-16 h-12 sm:w-20 sm:h-14" />;
    case 'downloads':
      return <Download className="w-12 h-12 sm:w-14 sm:h-14" strokeWidth={1.75} aria-hidden="true" />;
    case 'bluetooth':
      return <Bluetooth className="w-12 h-12 sm:w-14 sm:h-14" strokeWidth={1.75} aria-hidden="true" />;
    case 'recordings':
      return <Mic className="w-12 h-12 sm:w-14 sm:h-14" strokeWidth={1.75} aria-hidden="true" />;
    case 'gallery':
      return <ImageIcon className="w-12 h-12 sm:w-14 sm:h-14" strokeWidth={1.75} aria-hidden="true" />;
    case 'documents':
      return <FileText className="w-12 h-12 sm:w-14 sm:h-14" strokeWidth={1.75} aria-hidden="true" />;
    case 'liked':
      return <Heart className="w-12 h-12 sm:w-14 sm:h-14" strokeWidth={1.75} aria-hidden="true" />;
    case 'saved':
      return <Star className="w-12 h-12 sm:w-14 sm:h-14" strokeWidth={1.75} aria-hidden="true" />;
    case 'recent':
      return <Clock className="w-12 h-12 sm:w-14 sm:h-14" strokeWidth={1.75} aria-hidden="true" />;
    default:
      return null;
  }
}

export function HomeView({
  t,
  categoryOrder,
  isEditMode,
  isReorderMode,
  hiddenCategoryIds,
  onSelectCategory,
  onHideCategory,
  onRestoreCategory,
  onReorderCategories,
}: HomeViewProps) {
  const orderedCategories = categoryOrder
    .map((id) => CATEGORY_MAP[id])
    .filter((item): item is CategoryMeta => Boolean(item));

  const visibleCategories = orderedCategories.filter(
    (category) => !hiddenCategoryIds.includes(category.id)
  );
  const hiddenCategories = orderedCategories.filter((category) =>
    hiddenCategoryIds.includes(category.id)
  );

  const [holdingId, setHoldingId] = useState<CategoryId | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);

  const cardRefs = useRef<Partial<Record<CategoryId, HTMLDivElement | null>>>({});
  const holdTimerRef = useRef<number | null>(null);
  const pendingRef = useRef<{
    id: CategoryId;
    pointerId: number;
    startX: number;
    startY: number;
  } | null>(null);

  const orderRef = useRef(categoryOrder);
  orderRef.current = categoryOrder;
  const visibleRef = useRef(visibleCategories);
  visibleRef.current = visibleCategories;
  const dragStateRef = useRef(dragState);
  dragStateRef.current = dragState;
  const onReorderRef = useRef(onReorderCategories);
  onReorderRef.current = onReorderCategories;

  const clearReorderGesture = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    pendingRef.current = null;
    setHoldingId(null);
    setDragState(null);
    document.body.style.userSelect = '';
  };

  useEffect(() => {
    if (!isReorderMode) {
      clearReorderGesture();
    }
  }, [isReorderMode]);

  useEffect(() => {
    if (!isReorderMode) return;

    const handlePointerMove = (event: PointerEvent) => {
      const activeDrag = dragStateRef.current;
      const pending = pendingRef.current;

      if (!activeDrag && pending && event.pointerId === pending.pointerId) {
        const dist = Math.hypot(event.clientX - pending.startX, event.clientY - pending.startY);
        if (dist > 12) {
          if (holdTimerRef.current !== null) {
            window.clearTimeout(holdTimerRef.current);
            holdTimerRef.current = null;
          }
          pendingRef.current = null;
          setHoldingId(null);
        }
        return;
      }

      if (!activeDrag || event.pointerId !== activeDrag.pointerId) return;

      setDragState((prev) =>
        prev
          ? {
              ...prev,
              x: event.clientX,
              y: event.clientY,
            }
          : null
      );

      for (const candidate of visibleRef.current) {
        if (candidate.id === activeDrag.id) continue;
        const el = cardRefs.current[candidate.id];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (
          event.clientX >= rect.left &&
          event.clientX <= rect.right &&
          event.clientY >= rect.top &&
          event.clientY <= rect.bottom
        ) {
          const currentOrder = [...orderRef.current];
          const fromIndex = currentOrder.indexOf(activeDrag.id);
          const toIndex = currentOrder.indexOf(candidate.id);
          if (fromIndex !== -1 && toIndex !== -1 && fromIndex !== toIndex) {
            currentOrder.splice(fromIndex, 1);
            currentOrder.splice(toIndex, 0, activeDrag.id);
            onReorderRef.current(currentOrder);
          }
          break;
        }
      }
    };

    const handlePointerEnd = (event: PointerEvent) => {
      const activeDrag = dragStateRef.current;
      const pending = pendingRef.current;
      if (
        (activeDrag && event.pointerId === activeDrag.pointerId) ||
        (pending && event.pointerId === pending.pointerId)
      ) {
        clearReorderGesture();
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerEnd);
    window.addEventListener('pointercancel', handlePointerEnd);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerEnd);
      window.removeEventListener('pointercancel', handlePointerEnd);
      clearReorderGesture();
    };
  }, [isReorderMode]);

  const handleTilePointerDown = (
    event: React.PointerEvent<HTMLDivElement>,
    id: CategoryId
  ) => {
    if (!isReorderMode) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;

    const el = cardRefs.current[id];
    if (!el) return;

    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
    }

    const startX = event.clientX;
    const startY = event.clientY;
    const pointerId = event.pointerId;
    const rect = el.getBoundingClientRect();

    pendingRef.current = { id, pointerId, startX, startY };
    setHoldingId(id);

    holdTimerRef.current = window.setTimeout(() => {
      holdTimerRef.current = null;
      pendingRef.current = null;
      setHoldingId(null);
      document.body.style.userSelect = 'none';
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(25);
      }
      setDragState({
        id,
        pointerId,
        width: rect.width,
        height: rect.height,
        offsetX: startX - rect.left,
        offsetY: startY - rect.top,
        x: startX,
        y: startY,
      });
    }, 300);
  };

  const draggedCategory = dragState ? CATEGORY_MAP[dragState.id] : null;

  return (
    <section
      aria-label={t.homeSectionAria}
      className="flex-1 min-h-0 w-full overflow-y-auto overscroll-y-contain flex flex-col px-1 sm:px-2 pt-2 pb-[calc(0.25rem+env(safe-area-inset-bottom))] sm:pb-[calc(0.5rem+env(safe-area-inset-bottom))]"
    >
      <div className="w-full mt-auto">
        <div
          className={`grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 w-full ${
            isEditMode
              ? 'gap-x-1.5 gap-y-5 sm:gap-x-2.5 sm:gap-y-6 pt-2'
              : 'gap-1.5 sm:gap-2.5'
          }`}
        >
          {visibleCategories.map((category) => {
            const categoryTitle = t.sections[category.id];

            if (isEditMode) {
              return (
                <div key={category.id} className="relative w-full pb-[100%]">
                  <div
                    data-fixed-color="true"
                    className={`absolute inset-0 w-full h-full p-2.5 sm:p-3 ${category.accentBg} border ${category.accentBorder} rounded-lg flex flex-col items-center justify-between gap-1.5`}
                  >
                    <button
                      type="button"
                      onClick={() => onHideCategory(category.id)}
                      aria-label={t.removeCategory(categoryTitle)}
                      className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-rose-600 text-white shadow-md shadow-rose-950/20 flex items-center justify-center hover:bg-rose-700 cursor-pointer focus:outline-none"
                    >
                      <Minus className="w-4 h-4" strokeWidth={2.75} aria-hidden="true" />
                    </button>

                    <div
                      data-fixed-color="true"
                      className={`flex-1 w-full ${category.accentText} flex items-center justify-center`}
                    >
                      <CategorySymbol id={category.id} />
                    </div>

                    <span className="w-full truncate text-[11px] min-[380px]:text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 text-center leading-tight shrink-0">
                      {categoryTitle}
                    </span>
                  </div>
                </div>
              );
            }

            if (isReorderMode) {
              const isDragging = dragState?.id === category.id;
              const isHolding = holdingId === category.id;

              return (
                <div
                  key={category.id}
                  ref={(node) => {
                    cardRefs.current[category.id] = node;
                  }}
                  data-reorder-tile="true"
                  onPointerDown={(e) => handleTilePointerDown(e, category.id)}
                  onContextMenu={(e) => e.preventDefault()}
                  style={{ touchAction: 'none', userSelect: 'none' }}
                  className="relative w-full pb-[100%]"
                >
                  <div
                    data-fixed-color={isDragging ? undefined : 'true'}
                    className={
                      isDragging
                        ? 'absolute inset-0 w-full h-full rounded-lg border-2 border-dashed border-blue-400/80 dark:border-blue-500/70 bg-blue-50/40 dark:bg-blue-950/20'
                        : `absolute inset-0 w-full h-full p-2.5 sm:p-3 ${category.accentBg} border ${category.accentBorder} rounded-lg flex flex-col items-center justify-between gap-1.5 cursor-grab active:cursor-grabbing transition-transform duration-150 ${
                            isHolding
                              ? 'scale-[0.96] ring-2 ring-blue-500/70'
                              : 'ring-1 ring-slate-300/60 dark:ring-slate-600/60'
                          }`
                    }
                  >
                    {!isDragging && (
                      <>
                        <div
                          data-fixed-color="true"
                          className={`flex-1 w-full ${category.accentText} flex items-center justify-center pointer-events-none`}
                        >
                          <CategorySymbol id={category.id} />
                        </div>

                        <span className="w-full truncate text-[11px] min-[380px]:text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 text-center leading-tight shrink-0 pointer-events-none">
                          {categoryTitle}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              );
            }

            return (
              <div key={category.id} className="relative w-full pb-[100%]">
                <button
                  type="button"
                  data-home-tile="true"
                  data-fixed-color="true"
                  style={{ touchAction: 'manipulation' }}
                  onClick={() => onSelectCategory(category.id)}
                  className={`absolute inset-0 w-full h-full p-2.5 sm:p-3 ${category.accentBg} border ${category.accentBorder} rounded-lg flex flex-col items-center justify-between gap-1.5 transition-colors duration-100 cursor-pointer focus:outline-none`}
                >
                  <div
                    data-fixed-color="true"
                    className={`flex-1 w-full ${category.accentText} flex items-center justify-center`}
                  >
                    <CategorySymbol id={category.id} />
                  </div>

                  <span className="w-full truncate text-[11px] min-[380px]:text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 text-center leading-tight shrink-0">
                    {categoryTitle}
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        {isEditMode && (
          <>
            <div className="my-6 border-t border-slate-200 dark:border-slate-800 w-full" />

            {hiddenCategories.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-x-1.5 gap-y-5 sm:gap-x-2.5 sm:gap-y-6 pt-2 w-full">
                {hiddenCategories.map((category) => {
                  const categoryTitle = t.sections[category.id];
                  return (
                    <div key={category.id} className="relative w-full pb-[100%]">
                      <div
                        data-fixed-color="true"
                        className={`absolute inset-0 w-full h-full p-2.5 sm:p-3 ${category.accentBg} border ${category.accentBorder} rounded-lg flex flex-col items-center justify-between gap-1.5 opacity-85`}
                      >
                        <button
                          type="button"
                          onClick={() => onRestoreCategory(category.id)}
                          aria-label={t.restoreCategory(categoryTitle)}
                          className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900 shadow-md flex items-center justify-center hover:bg-slate-900 dark:hover:bg-white cursor-pointer focus:outline-none"
                        >
                          <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={2.25} aria-hidden="true" />
                        </button>

                        <div
                          data-fixed-color="true"
                          className={`flex-1 w-full ${category.accentText} flex items-center justify-center`}
                        >
                          <CategorySymbol id={category.id} />
                        </div>

                        <span className="w-full truncate text-[11px] min-[380px]:text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 text-center leading-tight shrink-0">
                          {categoryTitle}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {dragState && draggedCategory && (
        <div
          data-fixed-color="true"
          style={{
            left: dragState.x - dragState.offsetX,
            top: dragState.y - dragState.offsetY,
            width: dragState.width,
            height: dragState.height,
          }}
          className={`fixed z-40 pointer-events-none p-2.5 sm:p-3 ${draggedCategory.accentBg} border ${draggedCategory.accentBorder} rounded-lg flex flex-col items-center justify-between gap-1.5 scale-105 shadow-2xl shadow-slate-950/25 ring-2 ring-blue-500`}
        >
          <div
            data-fixed-color="true"
            className={`flex-1 w-full ${draggedCategory.accentText} flex items-center justify-center`}
          >
            <CategorySymbol id={draggedCategory.id} />
          </div>

          <span className="w-full truncate text-[11px] min-[380px]:text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 text-center leading-tight shrink-0">
            {t.sections[draggedCategory.id]}
          </span>
        </div>
      )}
    </section>
  );
}
