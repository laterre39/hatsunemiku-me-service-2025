"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink } from "lucide-react";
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
  AdminToolbar,
  adminErrorMessage,
  useAdminList,
} from "@/components/admin/AdminUI";

interface VocaEvent {
  id: number;
  name: string;
  start_date: string;
  end_date: string;
  url: string;
  comment: string | null;
}

const checkboxClass = "h-[18px] w-[18px] cursor-pointer";

type EventStatus = "예정" | "진행 중" | "종료";

/** 한국 시간 기준 오늘 날짜 (YYYY-MM-DD) */
function todayKst(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function dateOnly(value: string): string {
  return value.slice(0, 10);
}

function diffDays(from: string, to: string): number {
  const [fy, fm, fd] = from.split("-").map(Number);
  const [ty, tm, td] = to.split("-").map(Number);
  return Math.round(
    (Date.UTC(ty, tm - 1, td) - Date.UTC(fy, fm - 1, fd)) / 86_400_000,
  );
}

function eventStatus(event: VocaEvent, today: string): EventStatus {
  if (today < dateOnly(event.start_date)) return "예정";
  if (today > dateOnly(event.end_date)) return "종료";
  return "진행 중";
}

function formatDate(value: string): string {
  return dateOnly(value).replaceAll("-", ".");
}

export default function EventManagementClient({
  initialEvents,
}: {
  initialEvents: VocaEvent[];
}) {
  const router = useRouter();
  const [events, setEvents] = useState(initialEvents);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentEvent, setCurrentEvent] = useState<VocaEvent | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    startDate: "",
    endDate: "",
    url: "",
    comment: "",
  });
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    ids: number[];
    name: string;
  } | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const today = todayKst();

  useEffect(() => {
    setEvents(initialEvents);
  }, [initialEvents]);

  const list = useAdminList(
    events,
    (event) => `${event.name} ${event.comment ?? ""} ${event.url}`,
    (event, filter) =>
      filter === "전체" || eventStatus(event, today) === filter,
  );

  const isAllSelected =
    list.pageRows.length > 0 &&
    list.pageRows.every((event) => selectedIds.has(event.id));

  const isSomeSelected =
    list.pageRows.some((event) => selectedIds.has(event.id)) && !isAllSelected;

  const handleSelectAll = (checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      list.pageRows.forEach((event) =>
        checked ? next.add(event.id) : next.delete(event.id),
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

  const openModal = (event?: VocaEvent) => {
    setCurrentEvent(event ?? null);
    setFormData(
      event
        ? {
            name: event.name,
            startDate: new Date(event.start_date).toISOString().split("T")[0],
            endDate: new Date(event.end_date).toISOString().split("T")[0],
            url: event.url,
            comment: event.comment ?? "",
          }
        : { name: "", startDate: "", endDate: "", url: "", comment: "" },
    );
    setFormError(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentEvent(null);
    setFormData({ name: "", startDate: "", endDate: "", url: "", comment: "" });
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setFormError(null);
    try {
      const response = await fetch(
        currentEvent ? `/api/events/${currentEvent.id}` : "/api/events",
        {
          method: currentEvent ? "PATCH" : "POST",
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
      const saved = (await response.json()) as VocaEvent;
      setEvents((prev) =>
        currentEvent
          ? prev.map((event) => (event.id === saved.id ? saved : event))
          : [saved, ...prev],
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
      const response = await fetch("/api/events", {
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
      setEvents((prev) => prev.filter((event) => !removed.has(event.id)));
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

  const ddayBadge = (event: VocaEvent) => {
    const status = eventStatus(event, today);
    if (status === "종료") return <AdminBadge>종료</AdminBadge>;
    if (dateOnly(event.start_date) === today)
      return <AdminBadge tone="pink">D-DAY</AdminBadge>;
    if (status === "진행 중")
      return <AdminBadge tone="mint">진행 중</AdminBadge>;
    const days = diffDays(today, dateOnly(event.start_date));
    return (
      <AdminBadge tone={days <= 30 ? "pink" : "mint"}>D-{days}</AdminBadge>
    );
  };

  return (
    <div>
      <AdminPageHead
        title="이벤트"
        description="메인에는 종료되지 않은 이벤트가 시작일 순으로 최대 5개 표시됩니다."
        addLabel="이벤트 등록"
        onAdd={() => openModal()}
      />
      <AdminToolbar
        query={list.query}
        onQueryChange={list.setQuery}
        placeholder="이벤트명·코멘트 검색"
        filters={[
          { value: "전체", label: "전체" },
          { value: "예정", label: "예정" },
          { value: "진행 중", label: "진행 중" },
          { value: "종료", label: "종료" },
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
          <AdminEmpty message="표시할 이벤트가 없습니다" />
        ) : (
          <table className="admin-table min-w-[760px]">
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
                <th>이벤트</th>
                <th className="w-52">날짜</th>
                <th className="w-24">D-day</th>
                <th className="w-20">링크</th>
                <th className="w-32 text-right">관리</th>
              </tr>
            </thead>
            <tbody>
              {list.pageRows.map((event) => (
                <tr
                  key={event.id}
                  data-selected={selectedIds.has(event.id) || undefined}
                >
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedIds.has(event.id)}
                      onChange={() => handleSelectOne(event.id)}
                      aria-label={`${event.name} 선택`}
                      className={checkboxClass}
                      style={{ accentColor: "var(--accent)" }}
                    />
                  </td>
                  <td>
                    <span className="line-clamp-2 font-medium">
                      {event.name}
                    </span>
                    {event.comment && (
                      <span className="mt-0.5 line-clamp-1 text-xs text-[var(--muted)]">
                        {event.comment}
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap font-mono text-[13px]">
                    {formatDate(event.start_date)}
                    <span className="text-[var(--muted)]">
                      {" "}
                      ~ {formatDate(event.end_date)}
                    </span>
                  </td>
                  <td>{ddayBadge(event)}</td>
                  <td>
                    <a
                      href={event.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${event.name} 링크 열기`}
                      className="admin-small-btn inline-flex items-center"
                    >
                      <ExternalLink className="h-4 w-4" aria-hidden />
                    </a>
                  </td>
                  <td>
                    <AdminRowActions
                      onEdit={() => openModal(event)}
                      onDelete={() => {
                        setDeleteError(null);
                        setDeleteTarget({ ids: [event.id], name: event.name });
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
        title={currentEvent ? "이벤트 수정" : "이벤트 등록"}
        onClose={closeModal}
      >
        <form onSubmit={handleSubmit}>
          <AdminField label="이벤트명">
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="admin-input"
              placeholder="이벤트 이름"
              required
            />
          </AdminField>
          <div className="grid grid-cols-2 gap-3">
            <AdminField label="시작일">
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) =>
                  setFormData({ ...formData, startDate: e.target.value })
                }
                className="admin-input"
                required
              />
            </AdminField>
            <AdminField label="종료일">
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) =>
                  setFormData({ ...formData, endDate: e.target.value })
                }
                className="admin-input"
                required
              />
            </AdminField>
          </div>
          <AdminField label="URL">
            <input
              type="url"
              value={formData.url}
              onChange={(e) =>
                setFormData({ ...formData, url: e.target.value })
              }
              className="admin-input"
              placeholder="https://example.com"
              required
            />
          </AdminField>
          <AdminField label="코멘트" hint="(선택)">
            <textarea
              value={formData.comment}
              onChange={(e) =>
                setFormData({ ...formData, comment: e.target.value })
              }
              className="admin-input"
              rows={3}
              placeholder="이벤트 관련 메모"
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
        title="이벤트 삭제"
        targetName={deleteTarget?.name}
        loading={deleteLoading}
        error={deleteError}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
