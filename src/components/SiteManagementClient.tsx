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
  AdminSwitch,
  AdminToggleField,
  AdminToolbar,
  adminErrorMessage,
  useAdminList,
} from "@/components/admin/AdminUI";

interface VocaSite {
  id: number;
  name: string;
  url: string;
  show: boolean;
  order: number;
}

interface SiteManagementClientProps {
  initialSites: VocaSite[];
}

function SortableRow({
  site,
  position,
  selected,
  toggling,
  onSelect,
  onToggleShow,
  onEdit,
  onDelete,
}: {
  site: VocaSite;
  position: number;
  selected: boolean;
  toggling: boolean;
  onSelect: (id: number) => void;
  onToggleShow: (site: VocaSite, next: boolean) => void;
  onEdit: (site: VocaSite) => void;
  onDelete: (site: VocaSite) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: site.id,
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
            aria-label={`${site.name} 순서 이동`}
            className="cursor-grab rounded-md p-1 text-[var(--muted)] transition-colors hover:text-[var(--ink)] active:cursor-grabbing"
          >
            <GripVertical className="h-4 w-4" aria-hidden />
          </button>
          <input
            type="checkbox"
            checked={selected}
            onChange={() => onSelect(site.id)}
            aria-label={`${site.name} 선택`}
            className="h-[18px] w-[18px] cursor-pointer accent-miku-400"
          />
        </div>
      </td>
      <td>
        <b className="font-bold">{site.name}</b>
      </td>
      <td>
        <a
          href={site.url}
          target="_blank"
          rel="noopener noreferrer"
          className="break-all text-[var(--accent)] hover:underline"
        >
          {site.url.replace(/^https?:\/\//, "").replace(/\/$/, "")}
        </a>
      </td>
      <td className="font-mono">{position}</td>
      <td>
        <AdminSwitch
          checked={site.show}
          disabled={toggling}
          onChange={(next) => onToggleShow(site, next)}
          label={`${site.name} 공개 전환`}
        />
      </td>
      <td>
        <AdminRowActions onEdit={() => onEdit(site)} onDelete={() => onDelete(site)} />
      </td>
    </tr>
  );
}

export default function SiteManagementClient({ initialSites }: SiteManagementClientProps) {
  const [sites, setSites] = useState(initialSites);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentSite, setCurrentSite] = useState<VocaSite | null>(null);
  const [isOrderChanged, setIsOrderChanged] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [formData, setFormData] = useState({ name: "", url: "", show: true });
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ ids: number[]; name: string } | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const router = useRouter();
  const prevInitialRef = useRef(initialSites);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (prevInitialRef.current !== initialSites) {
      setSites(initialSites);
      setIsOrderChanged(false);
      prevInitialRef.current = initialSites;
    }
  }, [initialSites]);

  const list = useAdminList(
    sites,
    (s) => `${s.name} ${s.url}`,
    (s, filter) => {
      if (filter === "공개") return s.show;
      if (filter === "비공개") return !s.show;
      return true;
    },
  );

  const isAllSelected =
    list.filtered.length > 0 && list.filtered.every((s) => selectedIds.has(s.id));

  const isSomeSelected =
    list.filtered.some((s) => selectedIds.has(s.id)) && !isAllSelected;

  const handleSelectAll = (checked: boolean) => {
    setSelectedIds(checked ? new Set(list.filtered.map((s) => s.id)) : new Set());
  };

  const handleSelectOne = (id: number) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const openModal = (site?: VocaSite) => {
    setFormError(null);
    if (site) {
      setCurrentSite(site);
      setFormData({ name: site.name, url: site.url, show: site.show });
    } else {
      setCurrentSite(null);
      setFormData({ name: "", url: "", show: true });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentSite(null);
    setFormData({ name: "", url: "", show: true });
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setFormError(null);
    try {
      const url = currentSite ? `/api/sites/${currentSite.id}` : "/api/sites";
      const method = currentSite ? "PATCH" : "POST";
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (!response.ok) {
        setFormError(await adminErrorMessage(response, "저장에 실패했습니다."));
        return;
      }
      const saved = (await response.json()) as VocaSite;
      setSites((prev) =>
        currentSite ? prev.map((s) => (s.id === saved.id ? saved : s)) : [...prev, saved],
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

  /** 행 공개 토글 — 기존 수정 API로 즉시 저장, 실패 시 되돌림 */
  const handleToggleShow = async (site: VocaSite, next: boolean) => {
    if (togglingId !== null) return;
    setTogglingId(site.id);
    setBannerError(null);
    setSites((prev) => prev.map((s) => (s.id === site.id ? { ...s, show: next } : s)));
    try {
      const response = await fetch(`/api/sites/${site.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: site.name, url: site.url, show: next }),
      });
      if (!response.ok) {
        setSites((prev) => prev.map((s) => (s.id === site.id ? { ...s, show: site.show } : s)));
        setBannerError(await adminErrorMessage(response, "공개 여부 저장에 실패했습니다."));
        return;
      }
      router.refresh();
    } catch (error) {
      console.error(error);
      setSites((prev) => prev.map((s) => (s.id === site.id ? { ...s, show: site.show } : s)));
      setBannerError("공개 여부 저장에 실패했습니다.");
    } finally {
      setTogglingId(null);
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
      const response = await fetch(`/api/sites`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: deleteTarget.ids }),
      });
      if (!response.ok) {
        setDeleteError(await adminErrorMessage(response, "삭제에 실패했습니다."));
        return;
      }
      const removed = new Set(deleteTarget.ids);
      setSites((prev) => prev.filter((s) => !removed.has(s.id)));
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
      setSites((items) => {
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
      const updatedSites = sites.map((item, index) => ({ id: item.id, order: index }));
      const response = await fetch("/api/sites", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: updatedSites }),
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
        title="사이트"
        description="푸터 사이트 위젯에 표시되는 링크입니다."
        addLabel="사이트 등록"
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
        placeholder="사이트 검색"
        filters={[
          { value: "전체", label: "전체" },
          { value: "공개", label: "공개" },
          { value: "비공개", label: "비공개" },
        ]}
        filter={list.filter}
        onFilterChange={list.setFilter}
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
                  <th>공개</th>
                  <th className="text-right">관리</th>
                </tr>
              </thead>
              <tbody>
                <SortableContext
                  items={list.pageRows.map((s) => s.id)}
                  strategy={verticalListSortingStrategy}
                >
                  {list.pageRows.map((site) => (
                    <SortableRow
                      key={site.id}
                      site={site}
                      position={sites.findIndex((s) => s.id === site.id) + 1}
                      selected={selectedIds.has(site.id)}
                      toggling={togglingId === site.id}
                      onSelect={handleSelectOne}
                      onToggleShow={handleToggleShow}
                      onEdit={openModal}
                      onDelete={(s) => requestDelete([s.id], s.name)}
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
        title={currentSite ? "사이트 수정" : "사이트 등록"}
        onClose={closeModal}
      >
        <form onSubmit={handleSubmit}>
          <AdminField label="이름">
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="admin-input"
              placeholder="사이트 이름"
              required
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
          <AdminToggleField
            label="공개"
            hint="끄면 사이트에 표시되지 않음"
            checked={formData.show}
            onChange={(next) => setFormData({ ...formData, show: next })}
          />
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
        title="사이트 삭제"
        targetName={deleteTarget?.name}
        loading={deleting}
        error={deleteError}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
