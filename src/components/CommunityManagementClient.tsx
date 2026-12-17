"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpDown } from "lucide-react";
import { AdminOrderMode } from "@/components/admin/AdminOrderMode";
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

function CommunityRow({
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
  return (
    <tr data-selected={selected}>
      <td>
        <input
            type="checkbox"
          checked={selected}
          onChange={() => onSelect(community.id)}
          aria-label={`${community.name} 선택`}
          className="h-[18px] w-[18px] cursor-pointer accent-miku-400"
        />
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
  const [orderMode, setOrderMode] = useState(false);
  const [orderSaving, setOrderSaving] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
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

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (prevInitialRef.current !== initialCommunities) {
      setCommunities(initialCommunities);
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

  const handleSaveOrder = async (orderedIds: number[]) => {
    if (orderSaving) return;
    setOrderSaving(true);
    setOrderError(null);
    try {
      const response = await fetch("/api/communities", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: orderedIds.map((id, index) => ({ id, order: index })),
        }),
      });
      if (!response.ok) {
        setOrderError(await adminErrorMessage(response, "순서 저장에 실패했습니다."));
        return;
      }
      const byId = new Map(communities.map((c) => [c.id, c]));
      setCommunities(
        orderedIds
          .map((id, index) => {
            const community = byId.get(id);
            return community ? { ...community, order: index } : null;
          })
          .filter((c): c is VocaCommunity => c !== null),
      );
      setOrderMode(false);
      router.refresh();
    } catch (error) {
      console.error(error);
      setOrderError("순서 저장에 실패했습니다.");
    } finally {
      setOrderSaving(false);
    }
  };

  if (!mounted) {
    return null;
  }

  if (orderMode) {
    return (
      <AdminOrderMode
        title="커뮤니티 순서 조정"
        description="전체 목록을 펼쳐 드래그로 순서를 바꿉니다. 저장하면 메인 커뮤니티 섹션에 바로 반영됩니다."
        items={communities.map((c) => ({
          id: c.id,
          title: c.name,
          subtitle: c.description || c.url.replace(/^https?:\/\//, ""),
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
        title="커뮤니티"
        description="메인 커뮤니티 섹션에 표시되는 링크입니다."
        addLabel="커뮤니티 등록"
        onAdd={() => openModal()}
      >
        <button
          type="button"
          onClick={() => setOrderMode(true)}
          disabled={communities.length < 2}
          className="admin-btn"
        >
          <ArrowUpDown className="h-4 w-4" aria-hidden />
          순서 조정
        </button>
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
                  <th>이름</th>
                  <th>링크</th>
                  <th>순서</th>
                  <th className="text-right">관리</th>
                </tr>
              </thead>
              <tbody>
                  {list.pageRows.map((community) => (
                    <CommunityRow
                      key={community.id}
                      community={community}
                      position={communities.findIndex((c) => c.id === community.id) + 1}
                      selected={selectedIds.has(community.id)}
                      onSelect={handleSelectOne}
                      onEdit={openModal}
                      onDelete={(c) => requestDelete([c.id], c.name)}
                    />
                  ))}
              </tbody>
          </table>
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
