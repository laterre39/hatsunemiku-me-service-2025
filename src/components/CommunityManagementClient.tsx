"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { GripVertical, Save } from "lucide-react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  AdminConfirmModal,
  AdminEmpty,
  AdminError,
  AdminField,
  AdminFormModal,
  AdminPageHead,
  AdminSelectAllCheckbox,
  AdminPager,
  AdminPanel,
  AdminRowActions,
  AdminToolbar,
  adminErrorMessage,
  useAdminList,
} from "@/components/admin/AdminUI";

interface VocaCommunity {
  id: number;
  name: string;
  description: string;
  url: string;
  order: number;
}

interface CommunityManagementClientProps {
  initialCommunities: VocaCommunity[];
}

function SortableRow({
  community,
  position,
  selected,
  onSelect,
  onEdit,
  onDelete,
}: {
  community: VocaCommunity;
  position: number;
  selected: boolean;
  onSelect: (id: number) => void;
  onEdit: (community: VocaCommunity) => void;
  onDelete: (community: VocaCommunity) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: community.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    position: isDragging ? ("relative" as const) : undefined,
  };

  return (
    <tr ref={setNodeRef} style={style} data-selected={selected}>
      <td>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            {...attributes}
            {...listeners}
            aria-label={`${community.name} 순서 이동`}
            className="cursor-grab rounded-md p-1 text-[var(--muted)] transition-colors hover:text-[var(--ink)] active:cursor-grabbing"
          >
            <GripVertical className="h-4 w-4" aria-hidden />
          </button>
          <input
            type="checkbox"
            checked={selected}
            onChange={() => onSelect(community.id)}
            aria-label={`${community.name} 선택`}
            className="h-[18px] w-[18px] cursor-pointer accent-miku-400"
          />
        </div>
      </td>
      <td>
        <b className="font-bold">{community.name}</b>
        {community.description && (
          <span className="ml-2 text-[13px] text-[var(--muted)]">{community.description}</span>
        )}
      </td>
      <td>
        <a
          href={community.url}
          target="_blank"
          rel="noopener noreferrer"
          className="break-all text-[var(--accent)] hover:underline"
        >
          {community.url.replace(/^https?:\/\//, "").replace(/\/$/, "")}
        </a>
      </td>
      <td className="font-mono">{position}</td>
      <td>
        <AdminRowActions onEdit={() => onEdit(community)} onDelete={() => onDelete(community)} />
      </td>
    </tr>
  );
}

export default function CommunityManagementClient({
  initialCommunities,
}: CommunityManagementClientProps) {
  const [communities, setCommunities] = useState(initialCommunities);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentCommunity, setCurrentCommunity] = useState<VocaCommunity | null>(null);
  const [isOrderChanged, setIsOrderChanged] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [formData, setFormData] = useState({ name: "", description: "", url: "" });
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ ids: number[]; name: string } | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const router = useRouter();
  const prevInitialRef = useRef(initialCommunities);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (prevInitialRef.current !== initialCommunities) {
      setCommunities(initialCommunities);
      setIsOrderChanged(false);
      prevInitialRef.current = initialCommunities;
    }
  }, [initialCommunities]);

  const list = useAdminList(communities, (c) => `${c.name} ${c.description} ${c.url}`);

  const isAllSelected =
    list.filtered.length > 0 && list.filtered.every((c) => selectedIds.has(c.id));

  const isSomeSelected =
    list.filtered.some((c) => selectedIds.has(c.id)) && !isAllSelected;

  const handleSelectAll = (checked: boolean) => {
    setSelectedIds(checked ? new Set(list.filtered.map((c) => c.id)) : new Set());
  };

  const handleSelectOne = (id: number) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const openModal = (community?: VocaCommunity) => {
    setFormError(null);
    if (community) {
      setCurrentCommunity(community);
      setFormData({
        name: community.name,
        description: community.description,
        url: community.url,
      });
    } else {
      setCurrentCommunity(null);
      setFormData({ name: "", description: "", url: "" });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentCommunity(null);
    setFormData({ name: "", description: "", url: "" });
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setFormError(null);
    try {
      const url = currentCommunity ? `/api/communities/${currentCommunity.id}` : "/api/communities";
      const method = currentCommunity ? "PATCH" : "POST";
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (!response.ok) {
        setFormError(await adminErrorMessage(response, "저장에 실패했습니다."));
        return;
      }
      const saved = (await response.json()) as VocaCommunity;
      setCommunities((prev) =>
        currentCommunity ? prev.map((c) => (c.id === saved.id ? saved : c)) : [...prev, saved],
      );
      closeModal();
      router.refresh();
    } catch (error) {
      console.error(error);
      setFormError("저장에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  const requestDelete = (ids: number[], name: string) => {
    if (isOrderChanged) {
      setBannerError("변경한 순서를 먼저 저장한 뒤 삭제하세요.");
      return;
    }
    setBannerError(null);
    setDeleteError(null);
    setDeleteTarget({ ids, name });
  };

  const handleDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      const response = await fetch(`/api/communities`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: deleteTarget.ids }),
      });
      if (!response.ok) {
        setDeleteError(await adminErrorMessage(response, "삭제에 실패했습니다."));
        return;
      }
      const removed = new Set(deleteTarget.ids);
      setCommunities((prev) => prev.filter((c) => !removed.has(c.id)));
      setSelectedIds((prev) => new Set([...prev].filter((id) => !removed.has(id))));
      setDeleteTarget(null);
      router.refresh();
    } catch (error) {
      console.error(error);
      setDeleteError("삭제에 실패했습니다.");
    } finally {
      setDeleting(false);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setCommunities((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
      setIsOrderChanged(true);
    }
  };

  const handleSaveOrder = async () => {
    if (loading) return;
    setLoading(true);
    setBannerError(null);
    try {
      const updatedCommunities = communities.map((item, index) => ({
        id: item.id,
        order: index,
      }));
      const response = await fetch("/api/communities", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: updatedCommunities }),
      });
      if (!response.ok) {
        setBannerError(await adminErrorMessage(response, "순서 저장에 실패했습니다."));
        return;
      }
      setIsOrderChanged(false);
      router.refresh();
    } catch (error) {
      console.error(error);
      setBannerError("순서 저장에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) {
    return null;
  }

  return (
    <div>
      <AdminPageHead
        title="커뮤니티"
        description="메인 커뮤니티 섹션에 표시되는 링크입니다."
        addLabel="커뮤니티 등록"
        onAdd={() => openModal()}
      >
        {isOrderChanged && (
          <button
            type="button"
            onClick={handleSaveOrder}
            disabled={loading}
            className="admin-btn admin-btn-primary"
          >
            <Save className="h-4 w-4" aria-hidden />
            순서 저장
          </button>
        )}
      </AdminPageHead>
      <AdminToolbar
        query={list.query}
        onQueryChange={list.setQuery}
        placeholder="커뮤니티 검색"
        total={list.filtered.length}
        selectedCount={selectedIds.size}
        onDeleteSelected={() =>
          requestDelete([...selectedIds], `선택한 ${selectedIds.size}개 항목`)
        }
      />
      {bannerError && (
        <div className="mb-3.5">
          <AdminError error={bannerError} />
        </div>
      )}

      <AdminPanel>
        {list.pageRows.length === 0 ? (
          <AdminEmpty />
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th className="w-16">
                    <AdminSelectAllCheckbox
                      checked={isAllSelected}
                      indeterminate={isSomeSelected}
                      onChange={handleSelectAll}
                      ariaLabel="전체 선택"
                      className="ml-[26px] h-[18px] w-[18px] cursor-pointer accent-miku-400"
                    />
                  </th>
                  <th>이름</th>
                  <th>링크</th>
                  <th>순서</th>
                  <th className="text-right">관리</th>
                </tr>
              </thead>
              <tbody>
                <SortableContext
                  items={list.pageRows.map((c) => c.id)}
                  strategy={verticalListSortingStrategy}
                >
                  {list.pageRows.map((community) => (
                    <SortableRow
                      key={community.id}
                      community={community}
                      position={communities.findIndex((c) => c.id === community.id) + 1}
                      selected={selectedIds.has(community.id)}
                      onSelect={handleSelectOne}
                      onEdit={openModal}
                      onDelete={(c) => requestDelete([c.id], c.name)}
                    />
                  ))}
                </SortableContext>
              </tbody>
            </table>
          </DndContext>
        )}
      </AdminPanel>
      <AdminPager page={list.page} totalPages={list.totalPages} onPageChange={list.setPage} />

      <AdminFormModal
        open={isModalOpen}
        title={currentCommunity ? "커뮤니티 수정" : "커뮤니티 등록"}
        onClose={closeModal}
      >
        <form onSubmit={handleSubmit}>
          <AdminField label="이름">
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="admin-input"
              placeholder="커뮤니티 이름"
              required
            />
          </AdminField>
          <AdminField label="설명">
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="admin-input"
              rows={3}
              placeholder="커뮤니티 설명"
            />
          </AdminField>
          <AdminField label="URL">
            <input
              type="url"
              value={formData.url}
              onChange={(e) => setFormData({ ...formData, url: e.target.value })}
              className="admin-input"
              placeholder="https://example.com"
              required
            />
          </AdminField>
          <AdminError error={formError} />
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={closeModal} className="admin-btn">
              취소
            </button>
            <button type="submit" disabled={loading} className="admin-btn admin-btn-primary">
              {loading ? "저장 중..." : "저장"}
            </button>
          </div>
        </form>
      </AdminFormModal>

      <AdminConfirmModal
        open={deleteTarget !== null}
        title="커뮤니티 삭제"
        targetName={deleteTarget?.name}
        loading={deleting}
        error={deleteError}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
