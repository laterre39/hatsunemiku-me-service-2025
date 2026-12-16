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

interface VocaNews {
  id: number;
  category: string;
  date: string;
  url: string;
  title_jp: string;
  title_kr: string;
}

const checkboxClass = "h-[18px] w-[18px] cursor-pointer";

const CATEGORIES = [
  { value: "hatsuneMiku", label: "하츠네 미쿠" },
  { value: "vocaloid", label: "보컬로이드" },
] as const;

function categoryLabel(category: string): string {
  return CATEGORIES.find((c) => c.value === category)?.label ?? category;
}

export default function NewsManagementClient({
  initialNews,
}: {
  initialNews: VocaNews[];
}) {
  const router = useRouter();
  const [newsList, setNewsList] = useState(initialNews);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentNews, setCurrentNews] = useState<VocaNews | null>(null);
  const [formData, setFormData] = useState({
    category: "hatsuneMiku",
    date: "",
    url: "",
    title_jp: "",
    title_kr: "",
  });
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    ids: number[];
    name: string;
  } | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    setNewsList(initialNews);
  }, [initialNews]);

  const list = useAdminList(
    newsList,
    (news) =>
      `${news.title_kr} ${news.title_jp} ${news.url} ${categoryLabel(news.category)}`,
    (news, filter) => filter === "전체" || news.category === filter,
  );

  const isAllSelected =
    list.pageRows.length > 0 &&
    list.pageRows.every((news) => selectedIds.has(news.id));

  const isSomeSelected =
    list.pageRows.some((news) => selectedIds.has(news.id)) && !isAllSelected;

  const handleSelectAll = (checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      list.pageRows.forEach((news) =>
        checked ? next.add(news.id) : next.delete(news.id),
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

  const openModal = (news?: VocaNews) => {
    setCurrentNews(news ?? null);
    setFormData(
      news
        ? {
            category: news.category,
            date: new Date(news.date).toISOString().split("T")[0],
            url: news.url,
            title_jp: news.title_jp,
            title_kr: news.title_kr,
          }
        : {
            // 카테고리 필터가 걸려 있으면 그 카테고리로 기본 설정
            category:
              list.filter === "전체" ? "hatsuneMiku" : list.filter,
            date: new Date().toISOString().split("T")[0],
            url: "",
            title_jp: "",
            title_kr: "",
          },
    );
    setFormError(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentNews(null);
    setFormData({
      category: "hatsuneMiku",
      date: "",
      url: "",
      title_jp: "",
      title_kr: "",
    });
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setFormError(null);
    try {
      const response = await fetch(
        currentNews ? `/api/news/${currentNews.id}` : "/api/news",
        {
          method: currentNews ? "PATCH" : "POST",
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
      const saved = (await response.json()) as VocaNews;
      setNewsList((prev) =>
        currentNews
          ? prev.map((news) => (news.id === saved.id ? saved : news))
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
      const response = await fetch("/api/news", {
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
      setNewsList((prev) => prev.filter((news) => !removed.has(news.id)));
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
        title="뉴스"
        description="수집된 뉴스를 카테고리별로 관리합니다."
        addLabel="뉴스 등록"
        onAdd={() => openModal()}
      />
      <AdminToolbar
        query={list.query}
        onQueryChange={list.setQuery}
        placeholder="제목 검색"
        filters={[
          { value: "전체", label: "전체" },
          ...CATEGORIES.map((c) => ({ value: c.value, label: c.label })),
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
          <AdminEmpty message="표시할 뉴스가 없습니다" />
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
                <th className="w-32">날짜</th>
                <th className="w-32">카테고리</th>
                <th>제목</th>
                <th className="w-20">링크</th>
                <th className="w-32 text-right">관리</th>
              </tr>
            </thead>
            <tbody>
              {list.pageRows.map((news) => (
                <tr
                  key={news.id}
                  data-selected={selectedIds.has(news.id) || undefined}
                >
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedIds.has(news.id)}
                      onChange={() => handleSelectOne(news.id)}
                      aria-label={`${news.title_kr || news.title_jp} 선택`}
                      className={checkboxClass}
                      style={{ accentColor: "var(--accent)" }}
                    />
                  </td>
                  <td className="whitespace-nowrap font-mono text-[13px]">
                    {news.date.slice(0, 10).replaceAll("-", ".")}
                  </td>
                  <td>
                    <AdminBadge
                      tone={news.category === "hatsuneMiku" ? "mint" : "neutral"}
                    >
                      {categoryLabel(news.category)}
                    </AdminBadge>
                  </td>
                  <td>
                    <span className="line-clamp-2 font-medium">
                      {news.title_kr || news.title_jp}
                    </span>
                    {news.title_kr && news.title_kr !== news.title_jp && (
                      <span className="mt-0.5 line-clamp-1 text-xs text-[var(--muted)]">
                        {news.title_jp}
                      </span>
                    )}
                  </td>
                  <td>
                    <a
                      href={news.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="원문 열기"
                      className="admin-small-btn inline-flex items-center"
                    >
                      <ExternalLink className="h-4 w-4" aria-hidden />
                    </a>
                  </td>
                  <td>
                    <AdminRowActions
                      onEdit={() => openModal(news)}
                      onDelete={() => {
                        setDeleteError(null);
                        setDeleteTarget({
                          ids: [news.id],
                          name: news.title_kr || news.title_jp,
                        });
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
        title={currentNews ? "뉴스 수정" : "뉴스 등록"}
        onClose={closeModal}
      >
        <form onSubmit={handleSubmit}>
          <AdminField label="카테고리">
            <div className="flex gap-2">
              {CATEGORIES.map((category) => (
                <label
                  key={category.value}
                  className={`flex flex-1 cursor-pointer items-center justify-center rounded-[11px] border-[1.5px] p-3 text-sm font-semibold transition-colors ${
                    formData.category === category.value
                      ? "border-miku-400 bg-[var(--mint-chip)] text-[var(--ink)]"
                      : "border-[var(--line)] bg-[var(--card)] text-[var(--muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  <input
                    type="radio"
                    name="category"
                    value={category.value}
                    checked={formData.category === category.value}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    className="hidden"
                  />
                  {category.label}
                </label>
              ))}
            </div>
          </AdminField>

          <AdminField label="날짜">
            <input
              type="date"
              value={formData.date}
              onChange={(e) =>
                setFormData({ ...formData, date: e.target.value })
              }
              className="admin-input"
              required
            />
          </AdminField>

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

          <AdminField label="제목 (일본어)">
            <textarea
              value={formData.title_jp}
              onChange={(e) =>
                setFormData({ ...formData, title_jp: e.target.value })
              }
              className="admin-input"
              rows={2}
              placeholder="뉴스 원문 제목"
              required
            />
          </AdminField>

          <AdminField label="제목 (한국어)" hint="(선택)">
            <textarea
              value={formData.title_kr}
              onChange={(e) =>
                setFormData({ ...formData, title_kr: e.target.value })
              }
              className="admin-input"
              rows={2}
              placeholder="뉴스 번역 제목"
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
        title="뉴스 삭제"
        targetName={deleteTarget?.name}
        loading={deleteLoading}
        error={deleteError}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
