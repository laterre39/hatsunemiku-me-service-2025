"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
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

export interface VocaPromoPopup {
  id: number;
  title: string;
  description: string | null;
  image_url: string | null;
  link_url: string | null;
  button_label: string;
  is_active: boolean;
  display_scope: string;
  priority: number;
  starts_at: Date | string | null;
  ends_at: Date | string | null;
}

interface FormData {
  title: string;
  description: string;
  image_url: string;
  link_url: string;
  button_label: string;
  is_active: boolean;
  display_scope: string;
  priority: string;
  starts_at: string;
  ends_at: string;
}

const EMPTY_FORM: FormData = {
  title: "",
  description: "",
  image_url: "",
  link_url: "",
  button_label: "자세히 보기",
  is_active: true,
  display_scope: "all",
  priority: "0",
  starts_at: "",
  ends_at: "",
};

/** 저장된 시각을 datetime-local 입력값(로컬 시간)으로 변환 */
function toLocalInput(value: Date | string | null): string {
  if (!value) return "";
  const d = new Date(value);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatPeriod(popup: VocaPromoPopup): string {
  const fmt = (value: Date | string | null) => {
    if (!value) return null;
    const d = new Date(value);
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };
  const start = fmt(popup.starts_at);
  const end = fmt(popup.ends_at);
  if (!start && !end) return "상시";
  return `${start ?? "즉시"} ~ ${end ?? "무기한"}`;
}

function statusOf(popup: VocaPromoPopup): { label: string; tone: "mint" | "neutral" | "warn" } {
  if (!popup.is_active) return { label: "꺼짐", tone: "neutral" };
  const now = Date.now();
  if (popup.starts_at && new Date(popup.starts_at).getTime() > now) {
    return { label: "노출 전", tone: "warn" };
  }
  if (popup.ends_at && new Date(popup.ends_at).getTime() <= now) {
    return { label: "종료", tone: "neutral" };
  }
  return { label: "노출 중", tone: "mint" };
}

export default function PromoPopupManagementClient({
  initialPopups,
}: {
  initialPopups: VocaPromoPopup[];
}) {
  const [popups, setPopups] = useState(initialPopups);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPopup, setCurrentPopup] = useState<VocaPromoPopup | null>(null);
  const [formData, setFormData] = useState<FormData>(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ ids: number[]; name: string } | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setPopups(initialPopups);
  }, [initialPopups]);

  const list = useAdminList(
    popups,
    (p) => `${p.title} ${p.description ?? ""}`,
    (p, filter) => {
      if (filter === "노출 중") return statusOf(p).label === "노출 중";
      if (filter === "꺼짐") return !p.is_active;
      return true;
    },
  );

  const isAllSelected =
    list.filtered.length > 0 && list.filtered.every((p) => selectedIds.has(p.id));
  const isSomeSelected =
    list.filtered.some((p) => selectedIds.has(p.id)) && !isAllSelected;

  const handleSelectAll = (checked: boolean) => {
    setSelectedIds(checked ? new Set(list.filtered.map((p) => p.id)) : new Set());
  };

  const handleSelectOne = (id: number) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const openModal = (popup?: VocaPromoPopup) => {
    setFormError(null);
    if (popup) {
      setCurrentPopup(popup);
      setFormData({
        title: popup.title,
        description: popup.description ?? "",
        image_url: popup.image_url ?? "",
        link_url: popup.link_url ?? "",
        button_label: popup.button_label,
        is_active: popup.is_active,
        display_scope: popup.display_scope,
        priority: String(popup.priority),
        starts_at: toLocalInput(popup.starts_at),
        ends_at: toLocalInput(popup.ends_at),
      });
    } else {
      setCurrentPopup(null);
      setFormData(EMPTY_FORM);
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentPopup(null);
    setFormData(EMPTY_FORM);
    setFormError(null);
  };

  const toPayload = (form: FormData) => ({
    title: form.title,
    description: form.description,
    image_url: form.image_url,
    link_url: form.link_url,
    button_label: form.button_label,
    is_active: form.is_active,
    display_scope: form.display_scope,
    priority: Number.parseInt(form.priority, 10) || 0,
    starts_at: form.starts_at ? new Date(form.starts_at).toISOString() : "",
    ends_at: form.ends_at ? new Date(form.ends_at).toISOString() : "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setFormError(null);
    try {
      const url = currentPopup
        ? `/api/promo-popups/${currentPopup.id}`
        : "/api/promo-popups";
      const method = currentPopup ? "PATCH" : "POST";
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toPayload(formData)),
      });
      if (!response.ok) {
        setFormError(await adminErrorMessage(response, "저장에 실패했습니다."));
        return;
      }
      const saved = (await response.json()) as VocaPromoPopup;
      setPopups((prev) => {
        const next = currentPopup
          ? prev.map((p) => (p.id === saved.id ? saved : p))
          : [...prev, saved];
        return next.sort((a, b) => b.priority - a.priority || b.id - a.id);
      });
      closeModal();
      router.refresh();
    } catch (error) {
      console.error(error);
      setFormError("저장에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  /** 행에서 바로 켜기/끄기 */
  const handleToggleActive = async (popup: VocaPromoPopup, next: boolean) => {
    setPopups((prev) =>
      prev.map((p) => (p.id === popup.id ? { ...p, is_active: next } : p)),
    );
    try {
      const response = await fetch(`/api/promo-popups/${popup.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: popup.title,
          description: popup.description ?? "",
          image_url: popup.image_url ?? "",
          link_url: popup.link_url ?? "",
          button_label: popup.button_label,
          is_active: next,
          display_scope: popup.display_scope,
          priority: popup.priority,
          starts_at: popup.starts_at
            ? new Date(popup.starts_at).toISOString()
            : "",
          ends_at: popup.ends_at ? new Date(popup.ends_at).toISOString() : "",
        }),
      });
      if (!response.ok) throw new Error("toggle failed");
      router.refresh();
    } catch (error) {
      console.error(error);
      setPopups((prev) =>
        prev.map((p) =>
          p.id === popup.id ? { ...p, is_active: popup.is_active } : p,
        ),
      );
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      const response = await fetch("/api/promo-popups", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: deleteTarget.ids }),
      });
      if (!response.ok) {
        setDeleteError(await adminErrorMessage(response, "삭제에 실패했습니다."));
        return;
      }
      const removed = new Set(deleteTarget.ids);
      setPopups((prev) => prev.filter((p) => !removed.has(p.id)));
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

  return (
    <div>
      <AdminPageHead
        title="홍보 팝업"
        description="사이트 자체 홍보·공지 팝업입니다. 여러 개면 우선순위가 가장 높은 하나만 방문당 한 번 표시되고, 생일 팝업과는 별개로 각각 표시됩니다. 오늘 하루 그만보기를 누르면 그날은 홍보 팝업이 다시 뜨지 않습니다."
        addLabel="팝업 등록"
        onAdd={() => openModal()}
      />
      <AdminToolbar
        query={list.query}
        onQueryChange={list.setQuery}
        placeholder="팝업 검색"
        filters={[
          { value: "전체", label: "전체" },
          { value: "노출 중", label: "노출 중" },
          { value: "꺼짐", label: "꺼짐" },
        ]}
        filter={list.filter}
        onFilterChange={list.setFilter}
        total={list.filtered.length}
        selectedCount={selectedIds.size}
        onDeleteSelected={() => {
          setDeleteError(null);
          setDeleteTarget({
            ids: [...selectedIds],
            name: `선택한 ${selectedIds.size}개 항목`,
          });
        }}
      />

      <AdminPanel>
        {list.pageRows.length === 0 ? (
          <AdminEmpty />
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th className="w-12">
                  <AdminSelectAllCheckbox
                    checked={isAllSelected}
                    indeterminate={isSomeSelected}
                    onChange={handleSelectAll}
                    ariaLabel="전체 선택"
                    className="h-[18px] w-[18px] cursor-pointer accent-miku-400"
                  />
                </th>
                <th>제목</th>
                <th>상태</th>
                <th>노출 페이지</th>
                <th>노출 기간</th>
                <th>우선순위</th>
                <th>켜기</th>
                <th className="text-right">관리</th>
              </tr>
            </thead>
            <tbody>
              {list.pageRows.map((popup) => {
                const status = statusOf(popup);
                return (
                  <tr key={popup.id} data-selected={selectedIds.has(popup.id)}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedIds.has(popup.id)}
                        onChange={() => handleSelectOne(popup.id)}
                        aria-label={`${popup.title} 선택`}
                        className="h-[18px] w-[18px] cursor-pointer accent-miku-400"
                      />
                    </td>
                    <td>
                      <div className="flex items-center gap-2.5">
                        {popup.image_url && (
                          // 어드민 썸네일 미리보기 (임의 https 이미지)
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={popup.image_url}
                            alt=""
                            className="h-10 w-10 flex-none rounded-[8px] object-cover"
                          />
                        )}
                        <div className="min-w-0">
                          <b className="block truncate font-bold">{popup.title}</b>
                          {popup.description && (
                            <span className="block max-w-[320px] truncate text-xs text-[var(--muted)]">
                              {popup.description}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>
                      <AdminBadge tone={status.tone}>{status.label}</AdminBadge>
                    </td>
                    <td>{popup.display_scope === "home" ? "메인만" : "전체"}</td>
                    <td className="whitespace-nowrap text-[13px]">{formatPeriod(popup)}</td>
                    <td className="font-mono">{popup.priority}</td>
                    <td>
                      <AdminSwitch
                        checked={popup.is_active}
                        onChange={(next) => handleToggleActive(popup, next)}
                        label={`${popup.title} 켜기/끄기`}
                      />
                    </td>
                    <td>
                      <AdminRowActions
                        onEdit={() => openModal(popup)}
                        onDelete={() => {
                          setDeleteError(null);
                          setDeleteTarget({ ids: [popup.id], name: popup.title });
                        }}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </AdminPanel>
      <AdminPager page={list.page} totalPages={list.totalPages} onPageChange={list.setPage} />

      <AdminFormModal
        open={isModalOpen}
        title={currentPopup ? "홍보 팝업 수정" : "홍보 팝업 등록"}
        onClose={closeModal}
        wide
      >
        <form onSubmit={handleSubmit}>
          <AdminField label="제목">
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="admin-input"
              placeholder="팝업 제목"
              required
            />
          </AdminField>
          <AdminField label="설명" hint="선택">
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="admin-input"
              placeholder="팝업 설명"
              rows={3}
            />
          </AdminField>
          <AdminField label="이미지 URL" hint="선택 · https">
            <input
              type="url"
              value={formData.image_url}
              onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
              className="admin-input"
              placeholder="https://..."
            />
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
              권장 비율은 4:3~16:9 가로형(예: 1200×900)입니다. 그 외 비율도
              잘리지 않고 원본 비율 그대로 축소되어 표시됩니다.
            </p>
          </AdminField>
          <div className="grid gap-x-4 sm:grid-cols-2">
            <AdminField label="링크 URL" hint="선택 · 내부 경로 또는 https">
              <input
                type="text"
                value={formData.link_url}
                onChange={(e) => setFormData({ ...formData, link_url: e.target.value })}
                className="admin-input"
                placeholder="/event 또는 https://..."
              />
            </AdminField>
            <AdminField label="버튼 문구">
              <input
                type="text"
                value={formData.button_label}
                onChange={(e) => setFormData({ ...formData, button_label: e.target.value })}
                className="admin-input"
                placeholder="자세히 보기"
              />
            </AdminField>
            <AdminField label="노출 페이지">
              <select
                value={formData.display_scope}
                onChange={(e) => setFormData({ ...formData, display_scope: e.target.value })}
                className="admin-input"
              >
                <option value="all">전체 페이지</option>
                <option value="home">메인만</option>
              </select>
            </AdminField>
            <AdminField label="우선순위" hint="높을수록 먼저 · 하나만 표시">
              <input
                type="number"
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="admin-input"
              />
            </AdminField>
            <AdminField label="노출 시작" hint="비우면 즉시">
              <input
                type="datetime-local"
                value={formData.starts_at}
                onChange={(e) => setFormData({ ...formData, starts_at: e.target.value })}
                className="admin-input"
              />
            </AdminField>
            <AdminField label="노출 종료" hint="비우면 무기한">
              <input
                type="datetime-local"
                value={formData.ends_at}
                onChange={(e) => setFormData({ ...formData, ends_at: e.target.value })}
                className="admin-input"
              />
            </AdminField>
          </div>
          <AdminToggleField
            label="팝업 켜기"
            hint="끄면 기간 안이어도 표시되지 않습니다"
            checked={formData.is_active}
            onChange={(next) => setFormData({ ...formData, is_active: next })}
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
        title="홍보 팝업 삭제"
        targetName={deleteTarget?.name}
        loading={deleting}
        error={deleteError}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
