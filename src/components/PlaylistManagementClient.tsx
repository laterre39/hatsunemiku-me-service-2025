"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Plus, Edit, Trash2, X, GripVertical, Save } from "lucide-react";
import { FaYoutube, FaSpotify } from "react-icons/fa";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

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

interface PlaylistManagementClientProps {
  initialPlaylists: VocaPlaylist[];
}

// Sortable Row Component
function SortableRow({ playlist, selectedIds, handleSelectOne, openModal }: {
  playlist: VocaPlaylist;
  selectedIds: Set<number>;
  handleSelectOne: (id: number) => void;
  openModal: (playlist: VocaPlaylist) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: playlist.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    position: isDragging ? 'relative' as const : undefined,
  };

  return (
    <tr
      ref={setNodeRef}
      style={style}
      className={`transition-colors duration-200 ${selectedIds.has(playlist.id) ? 'bg-[#39C5BB]/10' : 'hover:bg-[var(--surface)]'} ${isDragging ? 'bg-[var(--surface)] shadow-xl' : ''}`}
    >
      <td className="px-4 py-4 text-center">
        <div className="flex justify-center items-center gap-2">
          <button
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing text-[var(--muted)] hover:text-[var(--ink)] p-1 rounded hover:bg-[var(--mint-band)]"
          >
            <GripVertical size={16} />
          </button>
          <input
            type="checkbox"
            checked={selectedIds.has(playlist.id)}
            onChange={() => handleSelectOne(playlist.id)}
            className="h-5 w-5 rounded border-[var(--line)] bg-[var(--bg)] text-[#0b6e66] dark:text-[#39C5BB] focus:ring-[#39C5BB] focus:ring-offset-0 cursor-pointer"
          />
        </div>
      </td>
      <td className="px-6 py-4 text-center">
        <div className="flex justify-center">
          {playlist.platform === 'youtube' ? (
            <FaYoutube className="text-red-500 text-xl" />
          ) : (
            <FaSpotify className="text-green-500 text-xl" />
          )}
        </div>
      </td>
      <td className="px-6 py-4 text-left">
        <div className="flex flex-col">
          <span className="flex items-center gap-2">
            <span className="text-sm font-medium text-[var(--ink)]">{playlist.name}</span>
            {playlist.platform !== 'youtube' && (
              <span className="inline-flex items-center rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-400">공개 미표시</span>
            )}
          </span>
          <span className="text-xs text-[var(--muted)] font-mono">{playlist.playlist_id}</span>
        </div>
      </td>
      <td className="px-6 py-4 text-left text-sm text-[var(--ink)]">
        {playlist.creator || "-"}
      </td>
      <td className="px-6 py-4 text-center">
        {playlist.is_slider ? (
          <span className="inline-flex items-center rounded-full bg-green-500/10 px-2 py-1 text-xs font-medium text-green-700 dark:text-green-400">ON</span>
        ) : (
          <span className="inline-flex items-center rounded-full bg-[var(--surface)] px-2 py-1 text-xs font-medium text-[var(--muted)]">OFF</span>
        )}
      </td>
      <td className="px-6 py-4 text-center">
        <button
          onClick={() => openModal(playlist)}
          className="rounded-lg p-2 text-[var(--muted)] transition-all hover:bg-[var(--mint-band)] hover:text-[var(--ink)] hover:scale-110 mx-auto"
          title="수정"
        >
          <Edit size={18} />
        </button>
      </td>
    </tr>
  );
}

export default function PlaylistManagementClient({ initialPlaylists }: PlaylistManagementClientProps) {
  const [playlists, setPlaylists] = useState(initialPlaylists);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPlaylist, setCurrentPlaylist] = useState<VocaPlaylist | null>(null);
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
  const router = useRouter();
  
  const prevInitialPlaylistsRef = useRef(initialPlaylists);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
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

  const isAllSelected = useMemo(() => playlists.length > 0 && selectedIds.size === playlists.length, [selectedIds, playlists]);

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(new Set(playlists.map(p => p.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleSelectOne = (id: number) => {
    const newSelectedIds = new Set(selectedIds);
    if (newSelectedIds.has(id)) {
      newSelectedIds.delete(id);
    } else {
      newSelectedIds.add(id);
    }
    setSelectedIds(newSelectedIds);
  };

  const openModal = (playlist?: VocaPlaylist) => {
    if (playlist) {
      setCurrentPlaylist(playlist);
      setFormData({
        playlistId: playlist.playlist_id,
        platform: playlist.platform,
        name: playlist.name,
        description: playlist.description || "",
        creator: playlist.creator || "",
        isSlider: playlist.is_slider,
      });
    } else {
      setCurrentPlaylist(null);
      setFormData({
        playlistId: "",
        platform: "youtube",
        name: "",
        description: "",
        creator: "",
        isSlider: false,
      });
    }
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
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    if (formData.isSlider && formData.platform === 'youtube') {
      const currentSliderCount = playlists.filter(p => p.is_slider && p.platform === 'youtube').length;
      const isTurningOn = currentPlaylist ? !currentPlaylist.is_slider : true;

      if (isTurningOn && currentSliderCount >= 3) {
        alert("추천 노출(슬라이더)은 최대 3개까지만 가능합니다.\n다른 항목을 비활성화한 후 다시 시도해주세요.");
        return;
      }
    }

    setLoading(true);

    try {
      const url = currentPlaylist ? `/api/playlists/${currentPlaylist.id}` : "/api/playlists";
      const method = currentPlaylist ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error("Failed to save playlist");
      
      closeModal();
      router.refresh();
    } catch (error) {
      console.error(error);
      alert("저장에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMany = async () => {
    if (selectedIds.size === 0) return;
    if (!confirm(`${selectedIds.size}개의 항목을 정말로 삭제하시겠습니까?`)) return;
    if (loading) return;
    setLoading(true);

    try {
      const response = await fetch(`/api/playlists`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: Array.from(selectedIds) }),
      });

      if (!response.ok) throw new Error("Failed to delete playlists");

      setSelectedIds(new Set());
      router.refresh();
    } catch (error) {
      console.error(error);
      alert("삭제에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setPlaylists((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        
        const newItems = arrayMove(items, oldIndex, newIndex);
        setIsOrderChanged(true); // 순서 변경 감지
        return newItems;
      });
    }
  };

  const handleSaveOrder = async () => {
    if (loading) return;
    setLoading(true);

    try {
      // 현재 화면에 보이는 순서대로 order 값을 재할당
      const updatedPlaylists = playlists.map((item, index) => ({
        id: item.id,
        order: index,
      }));

      const response = await fetch("/api/playlists", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: updatedPlaylists }),
      });

      if (!response.ok) throw new Error("Failed to update order");
      
      // 저장 성공 시 알림
      alert("순서가 저장되었습니다.");
      
      // 서버 데이터 갱신 요청
      router.refresh();
      
    } catch (error) {
      console.error(error);
      alert("순서 저장에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) {
    return null;
  }

  return (
    <div>
      <div className="mb-6 flex justify-between items-center">
        <div className="flex items-center gap-3">
          {selectedIds.size > 0 && (
            <button
              onClick={handleDeleteMany}
              disabled={isOrderChanged} // 순서 변경 중에는 삭제 비활성화
              className="flex items-center gap-2 rounded-lg bg-red-500/20 px-4 py-2 font-bold text-red-700 dark:text-red-400 transition-colors hover:bg-red-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Trash2 size={16} />
              {isAllSelected ? '모두 제거' : '선택 삭제'}
            </button>
          )}
          {isOrderChanged && (
            <button
              onClick={handleSaveOrder}
              className="flex items-center gap-2 rounded-lg bg-[#39C5BB] px-4 py-2 font-bold text-[#04211e] transition-all hover:bg-[#2fa098]"
            >
              <Save size={16} />
              순서 저장
            </button>
          )}
        </div>
        <button
          onClick={() => openModal()}
          className="flex items-center gap-2 rounded-lg bg-[#39C5BB] px-4 py-2 font-bold text-[#04211e] transition-colors hover:bg-[#2fa098]"
        >
          <Plus size={20} />
          플레이리스트 추가
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border-[1.5px] border-[var(--line)] bg-[var(--bg)] shadow-sm">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <table className="min-w-full divide-y divide-[var(--line)] text-center">
            <thead className="bg-[var(--surface)]">
              <tr>
                <th scope="col" className="px-4 py-3 w-24 align-middle text-center">
                  <div className="flex flex-col items-center justify-center gap-1 pl-8"> {/* pl-6 -> pl-8로 수정 */}
                    <input
                      type="checkbox"
                      checked={isAllSelected}
                      onChange={handleSelectAll}
                      className="h-5 w-5 rounded border-[var(--line)] bg-[var(--bg)] text-[#0b6e66] dark:text-[#39C5BB] focus:ring-[#39C5BB] focus:ring-offset-0 cursor-pointer"
                    />
                    <span className="text-[10px] font-medium text-[var(--muted)] whitespace-nowrap">전체</span>
                  </div>
                </th>
                <th scope="col" className="px-6 py-5 text-center text-sm font-semibold text-[var(--ink)] w-40"> {/* w-32 -> w-40으로 수정 */}
                  플랫폼
                </th>
                <th scope="col" className="px-6 py-5 text-left text-sm font-semibold text-[var(--ink)]">
                  제목
                </th>
                <th scope="col" className="px-6 py-5 text-left text-sm font-semibold text-[var(--ink)] w-32">
                  제작자
                </th>
                <th scope="col" className="px-6 py-5 text-center text-sm font-semibold text-[var(--ink)] w-48">
                  추천표시
                </th>
                <th scope="col" className="px-6 py-5 text-center text-sm font-semibold text-[var(--ink)] w-24">
                  수정
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              <SortableContext
                items={playlists.map(p => p.id)}
                strategy={verticalListSortingStrategy}
              >
                {playlists.map((playlist) => (
                  <SortableRow
                    key={playlist.id}
                    playlist={playlist}
                    selectedIds={selectedIds}
                    handleSelectOne={handleSelectOne}
                    openModal={openModal}
                  />
                ))}
              </SortableContext>
            </tbody>
          </table>
        </DndContext>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-2xl border-[1.5px] border-[var(--line)] bg-[var(--bg)] p-6 shadow-2xl scale-100 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[var(--ink)]">
                {currentPlaylist ? "플레이리스트 수정" : "플레이리스트 추가"}
              </h2>
              <button onClick={closeModal} className="text-[var(--muted)] hover:text-[var(--ink)] transition-colors">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--muted)]">
                  플랫폼
                </label>
                <div className="flex gap-4">
                  <label className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border-[1.5px] cursor-pointer transition-all ${formData.platform === 'youtube' ? 'border-red-500 bg-red-500/10 text-[var(--ink)]' : 'border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] hover:bg-[var(--mint-band)]'}`}>
                    <input
                      type="radio"
                      name="platform"
                      value="youtube"
                      checked={formData.platform === 'youtube'}
                      onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                      className="hidden"
                    />
                    <FaYoutube className="text-xl" />
                    <span>YouTube</span>
                  </label>
                </div>
                {formData.platform !== 'youtube' && (
                  <p className="mt-2 text-xs text-amber-700 dark:text-amber-400">
                    스포티파이 항목은 정책상 곡 조회가 막혀 공개 페이지에 표시되지 않습니다. 값을 유지한 채 수정할 수 있고, YouTube를 선택하면 전환됩니다.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--muted)]">
                  플레이리스트 ID
                </label>
                <input
                  type="text"
                  value={formData.playlistId}
                  onChange={(e) => setFormData({ ...formData, playlistId: e.target.value })}
                  className="w-full rounded-xl border-[1.5px] border-[var(--line)] bg-[var(--surface)] px-4 py-3 text-[var(--ink)] placeholder-[var(--muted)] focus:border-[#39C5BB] focus:outline-none focus:ring-1 focus:ring-[#39C5BB] transition-all"
                  placeholder="예: PL4DYOoQTb3ib..."
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--muted)]">
                  제목
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full rounded-xl border-[1.5px] border-[var(--line)] bg-[var(--surface)] px-4 py-3 text-[var(--ink)] placeholder-[var(--muted)] focus:border-[#39C5BB] focus:outline-none focus:ring-1 focus:ring-[#39C5BB] transition-all"
                  placeholder="플레이리스트 제목"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--muted)]">
                  제작자 (선택)
                </label>
                <input
                  type="text"
                  value={formData.creator}
                  onChange={(e) => setFormData({ ...formData, creator: e.target.value })}
                  className="w-full rounded-xl border-[1.5px] border-[var(--line)] bg-[var(--surface)] px-4 py-3 text-[var(--ink)] placeholder-[var(--muted)] focus:border-[#39C5BB] focus:outline-none focus:ring-1 focus:ring-[#39C5BB] transition-all"
                  placeholder="제작자 이름"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--muted)]">
                  설명 (선택)
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full rounded-xl border-[1.5px] border-[var(--line)] bg-[var(--surface)] px-4 py-3 text-[var(--ink)] placeholder-[var(--muted)] focus:border-[#39C5BB] focus:outline-none focus:ring-1 focus:ring-[#39C5BB] transition-all"
                  rows={3}
                  placeholder="플레이리스트 설명"
                />
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl border-[1.5px] border-[var(--line)] bg-[var(--surface)]">
                <input
                  type="checkbox"
                  id="isSlider"
                  checked={formData.isSlider}
                  onChange={(e) => setFormData({ ...formData, isSlider: e.target.checked })}
                  className="h-5 w-5 rounded border-[var(--line)] bg-[var(--surface)] text-[#0b6e66] dark:text-[#39C5BB] focus:ring-[#39C5BB]"
                />
                <label htmlFor="isSlider" className="text-sm font-medium text-[var(--ink)] cursor-pointer select-none">
                  추천 플리(슬라이더)에 노출
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-xl px-5 py-2.5 text-sm font-medium text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)] transition-colors"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-xl bg-[#39C5BB] px-6 py-2.5 text-sm font-bold text-[#04211e] hover:bg-[#2fa098] disabled:opacity-50 transition-colors"
                >
                  {loading ? "저장 중..." : "저장"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
