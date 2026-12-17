"use client";

/**
 * 순서 조정 전용 모드.
 * 페이지네이션 없이 전체 목록을 간소한 행으로 펼쳐 드래그로 순서를 바꾸고,
 * 저장할 때 한 번에 반영한다. 취소하면 원래 순서로 돌아간다.
 * 커뮤니티·사이트·플레이리스트(전체)와 앨범(추천 노출만)이 공통으로 쓴다.
 */

import { useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronUp, GripVertical, Save } from "lucide-react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { AdminBadge, AdminError } from "@/components/admin/AdminUI";

export interface AdminOrderItem {
  id: number;
  title: string;
  subtitle?: string;
  badge?: string;
  thumbnailUrl?: string | null;
}

function OrderRow({
  item,
  position,
  isFirst,
  isLast,
  onMove,
}: {
  item: AdminOrderItem;
  position: number;
  isFirst: boolean;
  isLast: boolean;
  onMove: (id: number, direction: -1 | 1) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    position: isDragging ? ("relative" as const) : undefined,
  };

  const moveBtn =
    "grid h-9 w-9 flex-none place-items-center rounded-[9px] text-[var(--muted)] transition-colors hover:bg-[var(--mint-chip)] hover:text-[var(--ink)] disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-[var(--muted)]";

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-2 rounded-[12px] border-[1.5px] border-[var(--line)] bg-[var(--card)] px-2.5 py-2.5 sm:gap-3 sm:px-3.5 ${
        isDragging ? "shadow-xl" : ""
      }`}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`${item.title} 순서 이동`}
        title="드래그해 순서 변경"
        className="grid h-10 w-8 flex-none cursor-grab touch-none place-items-center rounded-[9px] text-[var(--muted)] transition-colors hover:bg-[var(--mint-chip)] hover:text-[var(--ink)] active:cursor-grabbing"
      >
        <GripVertical className="h-5 w-5" aria-hidden />
      </button>
      <span
        className={`w-7 flex-none text-center font-mono text-[15px] font-bold ${
          position === 1 ? "text-[var(--accent)]" : "text-[var(--muted)]"
        }`}
      >
        {position}
      </span>
      {item.thumbnailUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={item.thumbnailUrl}
          alt=""
          className="h-11 w-11 flex-none rounded-[8px] object-cover"
        />
      )}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold text-[var(--ink)]">
          {item.title}
        </span>
        {item.subtitle && (
          <span className="block truncate text-[12.5px] text-[var(--muted)]">
            {item.subtitle}
          </span>
        )}
      </span>
      {item.badge && <AdminBadge tone="mint">{item.badge}</AdminBadge>}
      <span className="flex flex-none">
        <button
          type="button"
          onClick={() => onMove(item.id, -1)}
          disabled={isFirst}
          aria-label={`${item.title} 위로 이동`}
          className={moveBtn}
        >
          <ChevronUp className="h-4 w-4" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => onMove(item.id, 1)}
          disabled={isLast}
          aria-label={`${item.title} 아래로 이동`}
          className={moveBtn}
        >
          <ChevronDown className="h-4 w-4" aria-hidden />
        </button>
      </span>
    </li>
  );
}

export function AdminOrderMode({
  title,
  description,
  items,
  saving,
  error,
  onCancel,
  onSave,
}: {
  title: string;
  description: string;
  items: AdminOrderItem[];
  saving: boolean;
  error: string | null;
  onCancel: () => void;
  onSave: (orderedIds: number[]) => void;
}) {
  const [orderedIds, setOrderedIds] = useState<number[]>(() =>
    items.map((item) => item.id),
  );

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !saving) onCancel();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onCancel, saving]);

  const itemById = useMemo(
    () => new Map(items.map((item) => [item.id, item])),
    [items],
  );
  const orderedItems = orderedIds
    .map((id) => itemById.get(id))
    .filter((item): item is AdminOrderItem => item !== undefined);
  const isChanged = orderedIds.some((id, index) => id !== items[index]?.id);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setOrderedIds((ids) => {
      const oldIndex = ids.findIndex((id) => id === active.id);
      const newIndex = ids.findIndex((id) => id === over.id);
      if (oldIndex < 0 || newIndex < 0) return ids;
      return arrayMove(ids, oldIndex, newIndex);
    });
  };

  const handleMove = (id: number, direction: -1 | 1) => {
    setOrderedIds((ids) => {
      const index = ids.findIndex((itemId) => itemId === id);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= ids.length) return ids;
      return arrayMove(ids, index, target);
    });
  };

  const actions = (
    <>
      <button
        type="button"
        onClick={onCancel}
        disabled={saving}
        className="admin-btn"
      >
        취소
      </button>
      <button
        type="button"
        onClick={() => onSave(orderedIds)}
        disabled={saving || !isChanged}
        className="admin-btn admin-btn-primary"
      >
        <Save className="h-4 w-4" aria-hidden />
        {saving ? "저장 중..." : "순서 저장"}
      </button>
    </>
  );

  return (
    <div>
      <div className="mb-[18px] flex flex-wrap items-end gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-[23px] font-extrabold tracking-[-0.03em] text-[var(--ink)] sm:text-[27px]">
            <span
              className="h-[9px] w-[9px] flex-none rounded-full bg-miku-400"
              aria-hidden
            />
            {title}
          </h1>
          <p className="ml-[19px] mt-[5px] text-sm text-[var(--muted)]">
            {description}
          </p>
        </div>
        <div className="ml-[19px] flex flex-wrap gap-2 sm:ml-auto">{actions}</div>
      </div>

      <AdminError error={error} />
      <div className={error ? "mt-3.5" : undefined}>
        {orderedItems.length === 0 ? (
          <div className="rounded-[14px] border-[1.5px] border-[var(--line)] bg-[var(--card)] px-5 py-[52px] text-center text-[14.5px] text-[var(--muted)]">
            순서를 조정할 항목이 없습니다.
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={orderedIds}
              strategy={verticalListSortingStrategy}
            >
              <ol className="flex flex-col gap-2">
                {orderedItems.map((item, index) => (
                  <OrderRow
                    key={item.id}
                    item={item}
                    position={index + 1}
                    isFirst={index === 0}
                    isLast={index === orderedItems.length - 1}
                    onMove={handleMove}
                  />
                ))}
              </ol>
            </SortableContext>
          </DndContext>
        )}
      </div>

      {orderedItems.length > 8 && (
        <div className="mt-4 flex justify-end gap-2">{actions}</div>
      )}
    </div>
  );
}
