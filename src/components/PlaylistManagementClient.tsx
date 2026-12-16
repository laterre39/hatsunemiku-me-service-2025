"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { GripVertical, Save } from "lucide-react";
import { FaSpotify, FaYoutube } from "react-icons/fa";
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
import {
  AdminBadge,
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

interface VocaPlaylist {
  id: number;
  playlist_id: string;
  platform: string;
  name: string;
  description: string | null;
  creator: string | null;
  is_slider: boolean;
  order: number;
}

const checkboxClass = "h-[18px] w-[18px] cursor-pointer";
const MAX_SLIDERS = 3;

function SortableRow({
  playlist,
  selected,
  dragDisabled,
  toggling,
  onSelect,
  onToggleSlider,
  onEdit,
  onDelete,
}: {
  playlist: VocaPlaylist;
  selected: boolean;
  dragDisabled: boolean;
  toggling: boolean;
  onSelect: (id: number) => void;
  onToggleSlider: (playlist: VocaPlaylist) => void;
  onEdit: (playlist: VocaPlaylist) => void;
  onDelete: (playlist: VocaPlaylist) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: playlist.id, disabled: dragDisabled });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    position: isDragging ? ("relative" as const) : undefined,
  };

  return (
    <tr
      ref={setNodeRef}
      style={style}
      data-selected={selected || undefined}
      className={isDragging ? "bg-[var(--surface)] shadow-xl" : undefined}
    >
      <td>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            {...attributes}
            {...listeners}
            disabled={dragDisabled}
            aria-label={`${playlist.name} 순서 변경`}
            title={
              dragDisabled
                ? "검색·필터 중에는 순서를 바꿀 수 없습니다"
                : "드래그해 순서 변경"
            }
            className="rounded p-1 text-[var(--muted)] transition-colors hover:bg-[var(--mint-chip)] hover:text-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-35"
            style={{ cursor: dragDisabled ? undefined : "grab" }}
          >
            <GripVertical className="h-4 w-4" aria-hidden />
          </button>
          <input
            type="checkbox"
            checked={selected}
            onChange={() => onSelect(playlist.id)}
            aria-label={`${playlist.name} 선택`}
            className={checkboxClass}
            style={{ accentColor: "var(--accent)" }}
          />
        </div>
      </td>
      <td>
        {playlist.platform === "youtube" ? (
          <span className="inline-flex items-center gap-1.5 font-medium">
            <FaYoutube className="text-lg text-red-500" aria-hidden />
            YouTube
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 font-medium">
            <FaSpotify className="text-lg text-green-500" aria-hidden />
            Spotify
          </span>
        )}
      </td>
      <td>
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-medium">{playlist.name}</span>
            {playlist.platform !== "youtube" && (
              <AdminBadge tone="warn">공개 미표시</AdminBadge>
            )}
          </span>
          <span className="break-all font-mono text-xs text-[var(--muted)]">
            {playlist.playlist_id}
          </span>
        </div>
      </td>
      <td>{playlist.creator || "-"}</td>
      <td className="font-mono">{playlist.order}</td>
      <td>
        <AdminSwitch
          checked={playlist.is_slider}
          onChange={() => onToggleSlider(playlist)}
          label={`${playlist.name} 추천 노출`}
          disabled={toggling}
        />
      </td>
      <td>
        <AdminRowActions
          onEdit={() => onEdit(playlist)}
          onDelete={() => onDelete(playlist)}
        />
      </td>
    </tr>
  );
}

export default function PlaylistManagementClient({
  initialPlaylists,
}: {
  initialPlaylists: VocaPlaylist[];
}) {
  const router = useRouter();
  const [playlists, setPlaylists] = useState(initialPlaylists);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPlaylist, setCurrentPlaylist] = useState<VocaPlaylist | null>(
    null,
  );
  const [isOrderChanged, setIsOrderChanged] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [formData, setFormData] = useState({
    playlistId: "",
    platform: "youtube",
    name: "",
    description: "",
    creator: "",
    isSlider: false,
  });
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [pageError, setPageError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    ids: number[];
    name: string;
  } | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const prevInitialPlaylistsRef = useRef(initialPlaylists);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (prevInitialPlaylistsRef.current !== initialPlaylists) {
      setPlaylists(initialPlaylists);
      setIsOrderChanged(false);
      prevInitialPlaylistsRef.current = initialPlaylists;
    }
  }, [initialPlaylists]);

  const list = useAdminList(
    playlists,
    (playlist) =>
      `${playlist.name} ${playlist.playlist_id} ${playlist.creator ?? ""} ${playlist.description ?? ""}`,
    (playlist, filter) => {
      if (filter === "youtube") return playlist.platform === "youtube";
      if (filter === "추천 노출") return playlist.is_slider;
      if (filter === "공개 미표시") return playlist.platform !== "youtube";
      return true;
    },
  );

  // 검색·필터 중에는 화면에 없는 항목까지 순서가 밀리므로 드래그를 막는다.
  const dragDisabled = list.query.trim() !== "" || list.filter !== "전체";

  const isAllSelected =
    list.pageRows.length > 0 &&
    list.pageRows.every((playlist) => selectedIds.has(playlist.id));

  const sliderCount = useMemo(
    () =>
      playlists.filter((p) => p.is_slider && p.platform === "youtube").length,
    [playlists],
  );

  const isSomeSelected =
    list.pageRows.some((playlist) => selectedIds.has(playlist.id)) && !isAllSelected;

  const handleSelectAll = (checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      list.pageRows.forEach((playlist) =>
        checked ? next.add(playlist.id) : next.delete(playlist.id),
      );
      return next;
    });
  };

  const handleSelectOne = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const openModal = (playlist?: VocaPlaylist) => {
    setCurrentPlaylist(playlist ?? null);
    setFormData(
      playlist
        ? {
            playlistId: playlist.playlist_id,
            platform: playlist.platform,
            name: playlist.name,
            description: playlist.description ?? "",
            creator: playlist.creator ?? "",
            isSlider: playlist.is_slider,
          }
        : {
            playlistId: "",
            platform: "youtube",
            name: "",
            description: "",
            creator: "",
            isSlider: false,
          },
    );
    setFormError(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentPlaylist(null);
    setFormData({
      playlistId: "",
      platform: "youtube",
      name: "",
      description: "",
      creator: "",
      isSlider: false,
    });
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    if (formData.isSlider && formData.platform === "youtube") {
      const isTurningOn = currentPlaylist ? !currentPlaylist.is_slider : true;
      if (isTurningOn && sliderCount >= MAX_SLIDERS) {
        setFormError(
          `추천 노출(슬라이더)은 최대 ${MAX_SLIDERS}개까지만 가능합니다. 다른 항목을 비활성화한 후 다시 시도해 주세요.`,
        );
        return;
      }
    }

    setLoading(true);
    setFormError(null);
    try {
      const response = await fetch(
        currentPlaylist
          ? `/api/playlists/${currentPlaylist.id}`
          : "/api/playlists",
        {
          method: currentPlaylist ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        },
      );
      if (!response.ok) {
        setFormError(
          await adminErrorMessage(response, "저장에 실패했습니다."),
        );
        return;
      }
      const saved = (await response.json()) as VocaPlaylist;
      setPlaylists((prev) =>
        currentPlaylist
          ? prev.map((playlist) =>
              playlist.id === saved.id ? saved : playlist,
            )
          : [...prev, saved],
      );
      closeModal();
      router.refresh();
    } catch {
      setFormError("저장에 실패했습니다. 네트워크 상태를 확인해 주세요.");
    } finally {
      setLoading(false);
    }
  };

  const toggleSlider = async (playlist: VocaPlaylist) => {
    if (togglingId !== null) return;
    if (
      !playlist.is_slider &&
      playlist.platform === "youtube" &&
      sliderCount >= MAX_SLIDERS
    ) {
      setPageError(
        `추천 노출(슬라이더)은 최대 ${MAX_SLIDERS}개까지만 가능합니다. 다른 항목을 비활성화한 후 다시 시도해 주세요.`,
      );
      return;
    }
    setTogglingId(playlist.id);
    setPageError(null);
    setPlaylists((prev) =>
      prev.map((p) =>
        p.id === playlist.id ? { ...p, is_slider: !p.is_slider } : p,
      ),
    );
    try {
      const response = await fetch(`/api/playlists/${playlist.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          playlistId: playlist.playlist_id,
          platform: playlist.platform,
          name: playlist.name,
          description: playlist.description ?? "",
          creator: playlist.creator ?? "",
          isSlider: !playlist.is_slider,
        }),
      });
      if (!response.ok) {
        setPlaylists((prev) =>
          prev.map((p) => (p.id === playlist.id ? playlist : p)),
        );
        setPageError(
          await adminErrorMessage(response, "추천 노출 변경에 실패했습니다."),
        );
        return;
      }
      router.refresh();
    } catch {
      setPlaylists((prev) =>
        prev.map((p) => (p.id === playlist.id ? playlist : p)),
      );
      setPageError(
        "추천 노출 변경에 실패했습니다. 네트워크 상태를 확인해 주세요.",
      );
    } finally {
      setTogglingId(null);
    }
  };

  const requestDelete = (target: { ids: number[]; name: string }) => {
    if (isOrderChanged) {
      setPageError("변경한 순서를 먼저 저장한 뒤 삭제해 주세요.");
      return;
    }
    setDeleteError(null);
    setDeleteTarget(target);
  };

  const handleDelete = async () => {
    if (!deleteTarget || deleteLoading) return;
    setDeleteLoading(true);
    setDeleteError(null);
    try {
      const response = await fetch("/api/playlists", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: deleteTarget.ids }),
      });
      if (!response.ok) {
        setDeleteError(
          await adminErrorMessage(response, "삭제에 실패했습니다."),
        );
        return;
      }
      const removed = new Set(deleteTarget.ids);
      setPlaylists((prev) => prev.filter((p) => !removed.has(p.id)));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        removed.forEach((id) => next.delete(id));
        return next;
      });
      setDeleteTarget(null);
      router.refresh();
    } catch {
      setDeleteError("삭제에 실패했습니다. 네트워크 상태를 확인해 주세요.");
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setPlaylists((items) => {
      const oldIndex = items.findIndex((item) => item.id === active.id);
      const newIndex = items.findIndex((item) => item.id === over.id);
      if (oldIndex < 0 || newIndex < 0) return items;
      return arrayMove(items, oldIndex, newIndex);
    });
    setIsOrderChanged(true);
  };

  const handleSaveOrder = async () => {
    if (loading) return;
    setLoading(true);
    setPageError(null);
    try {
      const response = await fetch("/api/playlists", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: playlists.map((item, index) => ({
            id: item.id,
            order: index,
          })),
        }),
      });
      if (!response.ok) {
        setPageError(
          await adminErrorMessage(response, "순서 저장에 실패했습니다."),
        );
        return;
      }
      setPlaylists((prev) =>
        prev.map((item, index) => ({ ...item, order: index })),
      );
      setIsOrderChanged(false);
      router.refresh();
    } catch {
      setPageError("순서 저장에 실패했습니다. 네트워크 상태를 확인해 주세요.");
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) return null;

  return (
    <div>
      <AdminPageHead
        title="플레이리스트"
        description="유튜브 플레이리스트만 공개 표시됩니다."
        addLabel="플레이리스트 등록"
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
            {loading ? "저장 중..." : "순서 저장"}
          </button>
        )}
      </AdminPageHead>
      <AdminToolbar
        query={list.query}
        onQueryChange={list.setQuery}
        placeholder="제목·제작자·플레이리스트 ID 검색"
        filters={[
          { value: "전체", label: "전체" },
          { value: "youtube", label: "YouTube" },
          { value: "추천 노출", label: "추천 노출" },
          { value: "공개 미표시", label: "공개 미표시" },
        ]}
        filter={list.filter}
        onFilterChange={list.setFilter}
        total={list.filtered.length}
        selectedCount={selectedIds.size}
        onDeleteSelected={() =>
          requestDelete({
            ids: Array.from(selectedIds),
            name: `선택한 ${selectedIds.size}개 항목`,
          })
        }
      />
      <AdminError error={pageError} />
      <div className={pageError ? "mt-3.5" : undefined}>
        <AdminPanel>
          {list.pageRows.length === 0 ? (
            <AdminEmpty message="표시할 플레이리스트가 없습니다" />
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <table className="admin-table min-w-[820px]">
                <thead>
                  <tr>
                    <th className="w-[76px]">
                      <AdminSelectAllCheckbox
                        checked={isAllSelected}
                        indeterminate={isSomeSelected}
                        onChange={handleSelectAll}
                        className={`${checkboxClass} ml-[26px]`}
                      />
                    </th>
                    <th className="w-32">플랫폼</th>
                    <th>플레이리스트</th>
                    <th className="w-32">제작자</th>
                    <th className="w-20">순서</th>
                    <th className="w-28">추천 노출</th>
                    <th className="w-32 text-right">관리</th>
                  </tr>
                </thead>
                <tbody>
                  <SortableContext
                    items={list.pageRows.map((p) => p.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    {list.pageRows.map((playlist) => (
                      <SortableRow
                        key={playlist.id}
                        playlist={playlist}
                        selected={selectedIds.has(playlist.id)}
                        dragDisabled={dragDisabled}
                        toggling={togglingId === playlist.id}
                        onSelect={handleSelectOne}
                        onToggleSlider={toggleSlider}
                        onEdit={openModal}
                        onDelete={(p) =>
                          requestDelete({ ids: [p.id], name: p.name })
                        }
                      />
                    ))}
                  </SortableContext>
                </tbody>
              </table>
            </DndContext>
          )}
        </AdminPanel>
      </div>
      <AdminPager
        page={list.page}
        totalPages={list.totalPages}
        onPageChange={list.setPage}
      />

      <AdminFormModal
        open={isModalOpen}
        title={currentPlaylist ? "플레이리스트 수정" : "플레이리스트 등록"}
        onClose={closeModal}
      >
        <form onSubmit={handleSubmit}>
          <AdminField label="플랫폼">
            <label
              className={`flex cursor-pointer items-center justify-center gap-2 rounded-[11px] border-[1.5px] p-3 transition-colors ${
                formData.platform === "youtube"
                  ? "border-red-500 bg-red-500/10 text-[var(--ink)]"
                  : "border-[var(--line)] bg-[var(--card)] text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              <input
                type="radio"
                name="platform"
                value="youtube"
                checked={formData.platform === "youtube"}
                onChange={(e) =>
                  setFormData({ ...formData, platform: e.target.value })
                }
                className="hidden"
              />
              <FaYoutube className="text-xl" aria-hidden />
              <span className="text-sm font-semibold">YouTube</span>
            </label>
            {formData.platform !== "youtube" && (
              <p className="mt-2 text-xs leading-relaxed text-amber-700 dark:text-amber-400">
                스포티파이 항목은 정책상 곡 조회가 막혀 공개 페이지에
                표시되지 않습니다. 값을 유지한 채 수정할 수 있고, YouTube를
                선택하면 전환됩니다.
              </p>
            )}
          </AdminField>

          <AdminField label="플레이리스트 ID">
            <input
              type="text"
              value={formData.playlistId}
              onChange={(e) =>
                setFormData({ ...formData, playlistId: e.target.value })
              }
              className="admin-input"
              placeholder="예: PL4DYOoQTb3ib..."
              required
            />
          </AdminField>

          <AdminField label="제목">
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="admin-input"
              placeholder="플레이리스트 제목"
              required
            />
          </AdminField>

          <AdminField label="제작자" hint="(선택)">
            <input
              type="text"
              value={formData.creator}
              onChange={(e) =>
                setFormData({ ...formData, creator: e.target.value })
              }
              className="admin-input"
              placeholder="제작자 이름"
            />
          </AdminField>

          <AdminField label="설명" hint="(선택)">
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="admin-input"
              rows={3}
              placeholder="플레이리스트 설명"
            />
          </AdminField>

          <AdminToggleField
            label="추천 플리(슬라이더)에 노출"
            hint={`유튜브 항목 최대 ${MAX_SLIDERS}개`}
            checked={formData.isSlider}
            onChange={(next) => setFormData({ ...formData, isSlider: next })}
          />

          <AdminError error={formError} />
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={closeModal} className="admin-btn">
              취소
            </button>
            <button
              type="submit"
              disabled={loading}
              className="admin-btn admin-btn-primary"
            >
              {loading ? "저장 중..." : "저장"}
            </button>
          </div>
        </form>
      </AdminFormModal>

      <AdminConfirmModal
        open={deleteTarget !== null}
        title="플레이리스트 삭제"
        targetName={deleteTarget?.name}
        loading={deleteLoading}
        error={deleteError}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
