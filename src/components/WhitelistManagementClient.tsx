"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import {
  AdminConfirmModal,
  AdminEmpty,
  AdminError,
  AdminField,
  AdminPager,
  AdminPanel,
  AdminSelectAllCheckbox,
  AdminRowActions,
  AdminToolbar,
  adminErrorMessage,
  useAdminList,
} from "@/components/admin/AdminUI";

interface WhiteListEntry {
  id: number;
  email: string;
  memo: string | null;
}

interface WhitelistManagementClientProps {
  initialWhitelist: WhiteListEntry[];
}

export default function WhitelistManagementClient({
  initialWhitelist,
}: WhitelistManagementClientProps) {
  const [whitelist, setWhitelist] = useState(initialWhitelist);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [formData, setFormData] = useState({ email: "", memo: "" });
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ ids: number[]; name: string } | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setWhitelist(initialWhitelist);
  }, [initialWhitelist]);

  const list = useAdminList(whitelist, (w) => `${w.email} ${w.memo ?? ""}`);

  const isAllSelected =
    list.filtered.length > 0 && list.filtered.every((w) => selectedIds.has(w.id));

  const isSomeSelected =
    list.filtered.some((w) => selectedIds.has(w.id)) && !isAllSelected;

  const handleSelectAll = (checked: boolean) => {
    setSelectedIds(checked ? new Set(list.filtered.map((w) => w.id)) : new Set());
  };

  const handleSelectOne = (id: number) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setFormError(null);
    try {
      const response = await fetch("/api/whitelist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (!response.ok) {
        setFormError(await adminErrorMessage(response, "저장에 실패했습니다."));
        return;
      }
      const saved = (await response.json()) as WhiteListEntry;
      setWhitelist((prev) => [saved, ...prev]);
      setFormData({ email: "", memo: "" });
      router.refresh();
    } catch (error) {
      console.error(error);
      setFormError("저장에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      const response = await fetch("/api/whitelist", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: deleteTarget.ids }),
      });
      if (!response.ok) {
        setDeleteError(await adminErrorMessage(response, "삭제에 실패했습니다."));
        return;
      }
      const removed = new Set(deleteTarget.ids);
      setWhitelist((prev) => prev.filter((w) => !removed.has(w.id)));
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
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
          <AdminField label="이메일">
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="admin-input"
              placeholder="example@email.com"
              required
            />
          </AdminField>
          <AdminField label="메모">
            <input
              type="text"
              value={formData.memo}
              onChange={(e) => setFormData({ ...formData, memo: e.target.value })}
              className="admin-input"
              placeholder="메모 입력"
            />
          </AdminField>
        </div>
        <AdminError error={formError} />
        <div className="mt-4 flex justify-end">
          <button type="submit" disabled={loading} className="admin-btn admin-btn-primary">
            <Plus className="h-4 w-4" aria-hidden />
            {loading ? "추가 중..." : "추가"}
          </button>
        </div>
      </form>

      <div className="mt-6">
        <AdminToolbar
          query={list.query}
          onQueryChange={list.setQuery}
          placeholder="이메일·메모 검색"
          total={list.filtered.length}
          selectedCount={selectedIds.size}
          onDeleteSelected={() => {
            setDeleteError(null);
            setDeleteTarget({ ids: [...selectedIds], name: `선택한 ${selectedIds.size}개 항목` });
          }}
        />
        <AdminPanel>
          {list.pageRows.length === 0 ? (
            <AdminEmpty message="등록된 화이트리스트가 없습니다" />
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
                  <th>이메일</th>
                  <th>메모</th>
                  <th className="text-right">관리</th>
                </tr>
              </thead>
              <tbody>
                {list.pageRows.map((entry) => (
                  <tr key={entry.id} data-selected={selectedIds.has(entry.id)}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedIds.has(entry.id)}
                        onChange={() => handleSelectOne(entry.id)}
                        aria-label={`${entry.email} 선택`}
                        className="h-[18px] w-[18px] cursor-pointer accent-miku-400"
                      />
                    </td>
                    <td>
                      <b className="font-bold">{entry.email}</b>
                    </td>
                    <td className="text-[var(--muted)]">{entry.memo || "—"}</td>
                    <td>
                      <AdminRowActions
                        onDelete={() => {
                          setDeleteError(null);
                          setDeleteTarget({ ids: [entry.id], name: entry.email });
                        }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </AdminPanel>
        <AdminPager page={list.page} totalPages={list.totalPages} onPageChange={list.setPage} />
      </div>

      <AdminConfirmModal
        open={deleteTarget !== null}
        title="화이트리스트 삭제"
        targetName={deleteTarget?.name}
        loading={deleting}
        error={deleteError}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
