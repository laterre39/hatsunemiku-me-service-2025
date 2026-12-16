"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink } from "lucide-react";
import Image from "next/image";
import { handleYouTubeThumbLoad } from "@/lib/youtubeThumbnail";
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

interface VocaPick {
  id: number;
  video_id: string;
  comment: string | null;
}

const checkboxClass = "h-[18px] w-[18px] cursor-pointer";

export default function PickManagementClient({
  initialPicks,
}: {
  initialPicks: VocaPick[];
}) {
  const router = useRouter();
  const [picks, setPicks] = useState(initialPicks);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPick, setCurrentPick] = useState<VocaPick | null>(null);
  const [formData, setFormData] = useState({ videoId: "", comment: "" });
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    ids: number[];
    name: string;
  } | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    setPicks(initialPicks);
  }, [initialPicks]);

  const list = useAdminList(
    picks,
    (pick) => `${pick.video_id} ${pick.comment ?? ""}`,
    (pick, filter) => {
      if (filter === "설명 있음") return Boolean(pick.comment?.trim());
      if (filter === "설명 없음") return !pick.comment?.trim();
      return true;
    },
  );

  const isAllSelected =
    list.pageRows.length > 0 &&
    list.pageRows.every((pick) => selectedIds.has(pick.id));

  const isSomeSelected =
    list.pageRows.some((pick) => selectedIds.has(pick.id)) && !isAllSelected;

  const handleSelectAll = (checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      list.pageRows.forEach((pick) =>
        checked ? next.add(pick.id) : next.delete(pick.id),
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

  const openModal = (pick?: VocaPick) => {
    setCurrentPick(pick ?? null);
    setFormData(
      pick
        ? { videoId: pick.video_id, comment: pick.comment ?? "" }
        : { videoId: "", comment: "" },
    );
    setFormError(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentPick(null);
    setFormData({ videoId: "", comment: "" });
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setFormError(null);
    try {
      const response = await fetch(
        currentPick ? `/api/picks/${currentPick.id}` : "/api/picks",
        {
          method: currentPick ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        },
      );
      if (!response.ok) {
        setFormError(await adminErrorMessage(response, "저장에 실패했습니다."));
        return;
      }
      const saved = (await response.json()) as Partial<VocaPick>;
      // 실제 API는 저장된 행(id·video_id·comment)을 반환한다. 응답에
      // 일부 필드가 없어도 입력값으로 채워 목록에 undefined가 뜨거나
      // 수정이 반영되지 않은 것처럼 보이지 않게 한다.
      const merged: VocaPick = {
        id: saved.id ?? currentPick?.id ?? 0,
        video_id: saved.video_id ?? formData.videoId,
        comment: saved.comment ?? (formData.comment || null),
      };
      setPicks((prev) =>
        currentPick
          ? prev.map((pick) => (pick.id === merged.id ? merged : pick))
          : [merged, ...prev.filter((pick) => pick.id !== merged.id)],
      );
      closeModal();
      router.refresh();
    } catch {
      setFormError("저장에 실패했습니다. 네트워크 상태를 확인해 주세요.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || deleteLoading) return;
    setDeleteLoading(true);
    setDeleteError(null);
    try {
      const response = await fetch("/api/picks", {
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
      setPicks((prev) => prev.filter((pick) => !removed.has(pick.id)));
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

  return (
    <div>
      <AdminPageHead
        title="추천곡"
        description="메인 상단 슬라이드 후보입니다. 무작위로 섞어 10곡이 표시되고, 삭제·비공개 영상은 다른 곡으로 교체됩니다."
        addLabel="추천곡 등록"
        onAdd={() => openModal()}
      />
      <AdminToolbar
        query={list.query}
        onQueryChange={list.setQuery}
        placeholder="유튜브 ID·설명 검색"
        filters={[
          { value: "전체", label: "전체" },
          { value: "설명 있음", label: "설명 있음" },
          { value: "설명 없음", label: "설명 없음" },
        ]}
        filter={list.filter}
        onFilterChange={list.setFilter}
        total={list.filtered.length}
        selectedCount={selectedIds.size}
        onDeleteSelected={() => {
          setDeleteError(null);
          setDeleteTarget({
            ids: Array.from(selectedIds),
            name: `선택한 ${selectedIds.size}개 항목`,
          });
        }}
      />
      <AdminPanel>
        {list.pageRows.length === 0 ? (
          <AdminEmpty message="표시할 추천곡이 없습니다" />
        ) : (
          <table className="admin-table min-w-[640px]">
            <thead>
              <tr>
                <th className="w-12">
                  <AdminSelectAllCheckbox
                    checked={isAllSelected}
                    indeterminate={isSomeSelected}
                    onChange={handleSelectAll}
                    ariaLabel="현재 페이지 전체 선택"
                    className={checkboxClass}
                  />
                </th>
                <th className="w-36">썸네일</th>
                <th className="w-48">유튜브 ID</th>
                <th>설명</th>
                <th className="w-32 text-right">관리</th>
              </tr>
            </thead>
            <tbody>
              {list.pageRows.map((pick) => (
                <tr
                  key={pick.id}
                  data-selected={selectedIds.has(pick.id) || undefined}
                >
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedIds.has(pick.id)}
                      onChange={() => handleSelectOne(pick.id)}
                      aria-label={`${pick.video_id} 선택`}
                      className={checkboxClass}
                      style={{ accentColor: "var(--accent)" }}
                    />
                  </td>
                  <td>
                    <div className="relative h-14 w-24 overflow-hidden rounded-lg border-[1.5px] border-[var(--line)] bg-black">
                      <Image
                        src={`https://img.youtube.com/vi/${pick.video_id}/mqdefault.jpg`}
                        alt=""
                        fill
                        onLoad={(e) => handleYouTubeThumbLoad(e, pick.video_id)}
                        className="object-cover"
                      />
                    </div>
                  </td>
                  <td className="font-mono">
                    <a
                      href={`https://www.youtube.com/watch?v=${pick.video_id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--accent)] hover:underline"
                    >
                      {pick.video_id}
                      <ExternalLink className="h-3.5 w-3.5 opacity-70" aria-hidden />
                    </a>
                  </td>
                  <td>
                    <p className="line-clamp-2 leading-relaxed">
                      {pick.comment || "-"}
                    </p>
                  </td>
                  <td>
                    <AdminRowActions
                      onEdit={() => openModal(pick)}
                      onDelete={() => {
                        setDeleteError(null);
                        setDeleteTarget({ ids: [pick.id], name: pick.video_id });
                      }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </AdminPanel>
      <AdminPager
        page={list.page}
        totalPages={list.totalPages}
        onPageChange={list.setPage}
      />

      <AdminFormModal
        open={isModalOpen}
        title={currentPick ? "추천곡 수정" : "추천곡 등록"}
        onClose={closeModal}
      >
        <form onSubmit={handleSubmit}>
          <AdminField label="유튜브 영상 ID">
            <input
              type="text"
              value={formData.videoId}
              onChange={(e) =>
                setFormData({ ...formData, videoId: e.target.value })
              }
              className="admin-input"
              placeholder="예: dQw4w9WgXcQ"
              required
            />
            {formData.videoId && (
              <div className="mt-3 aspect-video w-full overflow-hidden rounded-[11px] border-[1.5px] border-[var(--line)] bg-black">
                <Image
                  src={`https://img.youtube.com/vi/${formData.videoId}/mqdefault.jpg`}
                  alt="미리보기"
                  onLoad={(e) => handleYouTubeThumbLoad(e, formData.videoId)}
                  width={320}
                  height={180}
                  className="h-full w-full object-cover"
                />
              </div>
            )}
          </AdminField>
          <AdminField label="설명" hint="(선택)">
            <textarea
              value={formData.comment}
              onChange={(e) =>
                setFormData({ ...formData, comment: e.target.value })
              }
              className="admin-input"
              rows={3}
              placeholder="영상에 대한 설명을 입력하세요."
            />
          </AdminField>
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
        title="추천곡 삭제"
        targetName={deleteTarget?.name}
        loading={deleteLoading}
        error={deleteError}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
