"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus, Edit, Trash2, X, ExternalLink } from "lucide-react";
import Image from "next/image";

interface VocaPick {
  id: number;
  video_id: string;
  comment: string | null;
}

interface PickManagementClientProps {
  initialPicks: VocaPick[];
}

export default function PickManagementClient({ initialPicks }: PickManagementClientProps) {
  const [picks, setPicks] = useState(initialPicks);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPick, setCurrentPick] = useState<VocaPick | null>(null);
  const [formData, setFormData] = useState({ videoId: "", comment: "" });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setPicks(initialPicks);
  }, [initialPicks]);

  const isAllSelected = useMemo(() => picks.length > 0 && selectedIds.size === picks.length, [selectedIds, picks]);

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(new Set(picks.map(p => p.id)));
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

  const openModal = (pick?: VocaPick) => {
    if (pick) {
      setCurrentPick(pick);
      setFormData({ videoId: pick.video_id, comment: pick.comment || "" });
    } else {
      setCurrentPick(null);
      setFormData({ videoId: "", comment: "" });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentPick(null);
    setFormData({ videoId: "", comment: "" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);

    try {
      const url = currentPick ? `/api/picks/${currentPick.id}` : "/api/picks";
      const method = currentPick ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error("Failed to save pick");
      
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
      const response = await fetch(`/api/picks`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: Array.from(selectedIds) }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.message || "Failed to delete picks");
      }

      // router.refresh() 반영을 기다리지 않고 로컬 목록에서도 바로 제거한다.
      // (refresh가 늦거나 실패하면 삭제됐는데도 화면에 남아 동작 안 한 것처럼 보였다)
      setPicks((prev) => prev.filter((pick) => !selectedIds.has(pick.id)));
      setSelectedIds(new Set());
      router.refresh();
    } catch (error) {
      console.error(error);
      alert(
        error instanceof Error && error.message !== "Failed to delete picks"
          ? `삭제에 실패했습니다. (${error.message})`
          : "삭제에 실패했습니다.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-6 flex justify-between items-center">
        <div>
          {selectedIds.size > 0 && (
            <button
              onClick={handleDeleteMany}
              className="flex items-center gap-2 rounded-lg bg-red-500/20 px-4 py-2 font-bold text-red-700 dark:text-red-400 transition-colors hover:bg-red-500/30"
            >
              <Trash2 size={16} />
              {isAllSelected ? '모두 제거' : '선택 삭제'}
            </button>
          )}
        </div>
        <button
          onClick={() => openModal()}
          className="flex items-center gap-2 rounded-lg bg-miku-400 px-4 py-2 font-bold text-miku-ink transition-colors hover:bg-miku-500"
        >
          <Plus size={20} />
          영상 추가
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border-[1.5px] border-[var(--line)] bg-[var(--bg)] shadow-sm">
        <table className="min-w-full divide-y divide-[var(--line)] text-center">
          <thead className="bg-[var(--surface)]">
            <tr>
              <th scope="col" className="px-4 py-3 w-20 align-middle">
                <div className="flex flex-col items-center justify-center gap-1">
                  <input
                    type="checkbox"
                    checked={isAllSelected}
                    onChange={handleSelectAll}
                    className="h-5 w-5 rounded border-[var(--line)] bg-[var(--bg)] text-[var(--accent)] focus:ring-miku-400 focus:ring-offset-0 cursor-pointer"
                  />
                  <span className="text-[10px] font-medium text-[var(--muted)] whitespace-nowrap">전체</span>
                </div>
              </th>
              <th scope="col" className="px-6 py-5 text-center text-sm font-semibold text-[var(--ink)] w-32">
                썸네일
              </th>
              <th scope="col" className="px-6 py-5 text-left text-sm font-semibold text-[var(--ink)] w-48">
                유튜브 ID
              </th>
              <th scope="col" className="px-6 py-5 text-left text-sm font-semibold text-[var(--ink)]">
                설명
              </th>
              <th scope="col" className="px-6 py-5 text-center text-sm font-semibold text-[var(--ink)] w-24">
                수정
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line)]">
            {picks.map((pick) => (
              <tr 
                key={pick.id} 
                className={`transition-colors duration-200 ${selectedIds.has(pick.id) ? 'bg-miku-400/10' : 'hover:bg-[var(--surface)]'}`}
              >
                <td className="px-4 py-4">
                  <div className="flex justify-center">
                    <input
                      type="checkbox"
                      checked={selectedIds.has(pick.id)}
                      onChange={() => handleSelectOne(pick.id)}
                      className="h-5 w-5 rounded border-[var(--line)] bg-[var(--bg)] text-[var(--accent)] focus:ring-miku-400 focus:ring-offset-0 cursor-pointer"
                    />
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="relative h-16 w-28 overflow-hidden rounded-lg bg-black shadow-md border-[1.5px] border-[var(--line)] mx-auto">
                    <Image
                      src={`https://img.youtube.com/vi/${pick.video_id}/mqdefault.jpg`}
                      alt="Thumbnail"
                      fill
                      className="object-cover"
                    />
                  </div>
                </td>
                <td className="px-6 py-4 text-left text-sm font-mono text-[var(--ink)]">
                  <a
                    href={`https://www.youtube.com/watch?v=${pick.video_id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-[var(--accent)] hover:underline transition-colors"
                  >
                    {pick.video_id}
                    <ExternalLink size={14} className="opacity-70" />
                  </a>
                </td>
                <td className="px-6 py-4 text-left text-sm text-[var(--ink)]">
                  <p className="line-clamp-2 leading-relaxed">{pick.comment || "-"}</p>
                </td>
                <td className="px-6 py-4 text-center">
                  <button
                    onClick={() => openModal(pick)}
                    className="rounded-lg p-2 text-[var(--muted)] transition-all hover:bg-[var(--mint-band)] hover:text-[var(--ink)] hover:scale-110 mx-auto"
                    title="수정"
                  >
                    <Edit size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border-[1.5px] border-[var(--line)] bg-[var(--bg)] p-6 shadow-2xl scale-100">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[var(--ink)]">
                {currentPick ? "영상 수정" : "영상 추가"}
              </h2>
              <button onClick={closeModal} className="text-[var(--muted)] hover:text-[var(--ink)] transition-colors">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--muted)]">
                  YouTube Video ID
                </label>
                <input
                  type="text"
                  value={formData.videoId}
                  onChange={(e) => setFormData({ ...formData, videoId: e.target.value })}
                  className="w-full rounded-xl border-[1.5px] border-[var(--line)] bg-[var(--surface)] px-4 py-3 text-[var(--ink)] placeholder-[var(--muted)] focus:border-miku-400 focus:outline-none focus:ring-1 focus:ring-miku-400 transition-all"
                  placeholder="예: dQw4w9WgXcQ"
                  required
                />
                {formData.videoId && (
                  <div className="mt-3 aspect-video w-full overflow-hidden rounded-xl bg-black border-[1.5px] border-[var(--line)] shadow-lg">
                    <Image
                      src={`https://img.youtube.com/vi/${formData.videoId}/mqdefault.jpg`}
                      alt="Preview"
                      width={320}
                      height={180}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--muted)]">
                  설명 (선택)
                </label>
                <textarea
                  value={formData.comment}
                  onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                  className="w-full rounded-xl border-[1.5px] border-[var(--line)] bg-[var(--surface)] px-4 py-3 text-[var(--ink)] placeholder-[var(--muted)] focus:border-miku-400 focus:outline-none focus:ring-1 focus:ring-miku-400 transition-all"
                  rows={3}
                  placeholder="영상에 대한 설명을 입력하세요."
                />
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
                  className="rounded-xl bg-miku-400 px-6 py-2.5 text-sm font-bold text-miku-ink hover:bg-miku-500 disabled:opacity-50 transition-colors"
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
