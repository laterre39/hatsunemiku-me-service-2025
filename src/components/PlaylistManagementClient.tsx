"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpDown } from "lucide-react";
import { AdminOrderMode } from "@/components/admin/AdminOrderMode";
import { FaSpotify, FaYoutube } from "react-icons/fa";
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

function PlaylistRow({
  playlist,
  position,
  selected,
  toggling,
  onSelect,
  onToggleSlider,
  onEdit,
  onDelete,
}: {
  playlist: VocaPlaylist;
  position: number;
  selected: boolean;
  toggling: boolean;
  onSelect: (id: number) => void;
  onToggleSlider: (playlist: VocaPlaylist) => void;
  onEdit: (playlist: VocaPlaylist) => void;
  onDelete: (playlist: VocaPlaylist) => void;
}) {
  return (
    <tr data-selected={selected || undefined}>
      <td>
        <input
            type="checkbox"
          checked={selected}
          onChange={() => onSelect(playlist.id)}
          aria-label={`${playlist.name} 선택`}
          className={checkboxClass}
          style={{ accentColor: "var(--accent)" }}
        />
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
      <td className="font-mono">{position}</td>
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
  const [orderMode, setOrderMode] = useState(false);
  const [orderSaving, setOrderSaving] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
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

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (prevInitialPlaylistsRef.current !== initialPlaylists) {
      setPlaylists(initialPlaylists);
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

  const handleSaveOrder = async (orderedIds: number[]) => {
    if (orderSaving) return;
    setOrderSaving(true);
    setOrderError(null);
    try {
      const response = await fetch("/api/playlists", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: orderedIds.map((id, index) => ({ id, order: index })),
        }),
      });
      if (!response.ok) {
        setOrderError(
          await adminErrorMessage(response, "순서 저장에 실패했습니다."),
        );
        return;
      }
      const byId = new Map(playlists.map((p) => [p.id, p]));
      setPlaylists(
        orderedIds
          .map((id, index) => {
            const playlist = byId.get(id);
            return playlist ? { ...playlist, order: index } : null;
          })
          .filter((p): p is VocaPlaylist => p !== null),
      );
      setOrderMode(false);
      router.refresh();
    } catch {
      setOrderError("순서 저장에 실패했습니다. 네트워크 상태를 확인해 주세요.");
    } finally {
      setOrderSaving(false);
    }
  };

  if (!mounted) return null;

  if (orderMode) {
    return (
      <AdminOrderMode
        title="플레이리스트 순서 조정"
        description="전체 목록을 펼쳐 드래그로 순서를 바꿉니다. 공개 미표시 항목도 포함되며, 저장하면 플레이리스트 페이지에 바로 반영됩니다."
        items={playlists.map((p) => ({
          id: p.id,
          title: p.name,
          subtitle: [p.creator, p.platform === "youtube" ? "YouTube" : "Spotify"]
            .filter(Boolean)
            .join(" · "),
          badge: p.is_slider
            ? "추천 노출"
            : p.platform !== "youtube"
              ? "공개 미표시"
              : undefined,
        }))}
        saving={orderSaving}
        error={orderError}
        onCancel={() => {
          setOrderError(null);
          setOrderMode(false);
        }}
        onSave={handleSaveOrder}
      />
    );
  }

  return (
    <div>
      <AdminPageHead
        title="플레이리스트"
        description="유튜브 플레이리스트만 공개 표시됩니다."
        addLabel="플레이리스트 등록"
        onAdd={() => openModal()}
      >
        <button
          type="button"
          onClick={() => setOrderMode(true)}
          disabled={playlists.length < 2}
          className="admin-btn"
        >
          <ArrowUpDown className="h-4 w-4" aria-hidden />
          순서 조정
        </button>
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
            <table className="admin-table min-w-[820px]">
                <thead>
                  <tr>
                    <th className="w-12">
                      <AdminSelectAllCheckbox
                        checked={isAllSelected}
                        indeterminate={isSomeSelected}
                        onChange={handleSelectAll}
                        className={checkboxClass}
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
                    {list.pageRows.map((playlist) => (
                      <PlaylistRow
                        key={playlist.id}
                        playlist={playlist}
                        position={
                          playlists.findIndex((p) => p.id === playlist.id) + 1
                        }
                        selected={selectedIds.has(playlist.id)}
                        toggling={togglingId === playlist.id}
                        onSelect={handleSelectOne}
                        onToggleSlider={toggleSlider}
                        onEdit={openModal}
                        onDelete={(p) =>
                          requestDelete({ ids: [p.id], name: p.name })
                        }
                      />
                    ))}
                </tbody>
            </table>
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
