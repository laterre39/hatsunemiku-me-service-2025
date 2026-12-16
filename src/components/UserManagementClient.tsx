"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AppUser } from "@/services/userService";
import { ListChecks } from "lucide-react";
import Image from "next/image";
import WhitelistManagementClient from "./WhitelistManagementClient";
import {
  AdminBadge,
  AdminConfirmModal,
  AdminEmpty,
  AdminError,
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

interface WhiteListEntry {
  id: number;
  email: string;
  memo: string | null;
}

interface UserManagementClientProps {
  initialUsers: AppUser[];
  initialWhitelist: WhiteListEntry[];
}

const ROLE_LABELS: Record<string, string> = {
  ADMIN: "관리자",
  STAFF: "에디터",
  USER: "비인가",
};

function roleLabel(role: string) {
  return ROLE_LABELS[role] ?? "비인가";
}

function RoleBadge({ role }: { role: string }) {
  const tone = role === "ADMIN" ? "mint" : role === "STAFF" ? "warn" : "neutral";
  return <AdminBadge tone={tone}>{roleLabel(role)}</AdminBadge>;
}

/** 이미지 없거나 로드 실패 시 이니셜 원으로 대체 */
function UserAvatar({ user }: { user: AppUser }) {
  const [failed, setFailed] = useState(false);
  const initial = (user.name?.trim() || user.email?.trim() || "U").charAt(0).toUpperCase();
  if (!user.image || failed) {
    return (
      <span
        className="grid h-10 w-10 flex-none place-items-center rounded-full bg-miku-400 text-sm font-bold text-miku-ink"
        aria-hidden
      >
        {initial}
      </span>
    );
  }
  return (
    <Image
      className="h-10 w-10 flex-none rounded-full object-cover"
      src={user.image}
      alt={user.name || "User"}
      width={40}
      height={40}
      onError={() => setFailed(true)}
    />
  );
}

export default function UserManagementClient({
  initialUsers,
  initialWhitelist,
}: UserManagementClientProps) {
  const [users, setUsers] = useState(initialUsers);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [isWhitelistModalOpen, setIsWhitelistModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [selectedRole, setSelectedRole] = useState<string>("USER");
  const [roleError, setRoleError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ ids: string[]; name: string } | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setUsers(initialUsers);
  }, [initialUsers]);

  const list = useAdminList(
    users,
    (u) => `${u.name ?? ""} ${u.email ?? ""}`,
    (u, filter) => filter === "전체" || roleLabel(u.role) === filter,
  );

  const isAllSelected =
    list.filtered.length > 0 && list.filtered.every((u) => selectedIds.has(u.id));

  const isSomeSelected =
    list.filtered.some((u) => selectedIds.has(u.id)) && !isAllSelected;

  const handleSelectAll = (checked: boolean) => {
    setSelectedIds(checked ? new Set(list.filtered.map((u) => u.id)) : new Set());
  };

  const handleSelectOne = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const openRoleModal = (user: AppUser) => {
    setCurrentUser(user);
    setSelectedRole(user.role);
    setRoleError(null);
    setIsRoleModalOpen(true);
  };

  const closeRoleModal = () => {
    setIsRoleModalOpen(false);
    setCurrentUser(null);
    setRoleError(null);
  };

  const handleRoleUpdate = async () => {
    if (loading || !currentUser) return;
    setLoading(true);
    setRoleError(null);
    try {
      const response = await fetch(`/api/users/${currentUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: selectedRole }),
      });
      if (!response.ok) {
        setRoleError(await adminErrorMessage(response, "역할 변경에 실패했습니다."));
        return;
      }
      setUsers((prev) =>
        prev.map((u) => (u.id === currentUser.id ? { ...u, role: selectedRole } : u)),
      );
      closeRoleModal();
      router.refresh();
    } catch (error) {
      console.error(error);
      setRoleError("역할 변경에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      const response = await fetch(`/api/users`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: deleteTarget.ids }),
      });
      if (!response.ok) {
        setDeleteError(await adminErrorMessage(response, "사용자 삭제에 실패했습니다."));
        return;
      }
      const removed = new Set(deleteTarget.ids);
      setUsers((prev) => prev.filter((u) => !removed.has(u.id)));
      setSelectedIds((prev) => new Set([...prev].filter((id) => !removed.has(id))));
      setDeleteTarget(null);
      router.refresh();
    } catch (error) {
      console.error(error);
      setDeleteError("사용자 삭제에 실패했습니다.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <AdminPageHead
        title="유저"
        description="로그인은 Google·네이버로 하며, 등록된 유저만 어드민에 접근할 수 있습니다."
      >
        <button
          type="button"
          onClick={() => setIsWhitelistModalOpen(true)}
          className="admin-btn admin-btn-primary"
        >
          <ListChecks className="h-4 w-4" aria-hidden />
          화이트리스트 관리
        </button>
      </AdminPageHead>
      <AdminToolbar
        query={list.query}
        onQueryChange={list.setQuery}
        placeholder="유저 검색"
        filters={[
          { value: "전체", label: "전체" },
          { value: "관리자", label: "관리자" },
          { value: "에디터", label: "에디터" },
          { value: "비인가", label: "비인가" },
        ]}
        filter={list.filter}
        onFilterChange={list.setFilter}
        total={list.filtered.length}
        selectedCount={selectedIds.size}
        onDeleteSelected={() => {
          setDeleteError(null);
          setDeleteTarget({ ids: [...selectedIds], name: `선택한 ${selectedIds.size}개 계정` });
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
                <th>유저</th>
                <th>권한</th>
                <th className="text-right">관리</th>
              </tr>
            </thead>
            <tbody>
              {list.pageRows.map((user) => (
                <tr key={user.id} data-selected={selectedIds.has(user.id)}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedIds.has(user.id)}
                      onChange={() => handleSelectOne(user.id)}
                      aria-label={`${user.name ?? user.email ?? "유저"} 선택`}
                      className="h-[18px] w-[18px] cursor-pointer accent-miku-400"
                    />
                  </td>
                  <td>
                    <div className="flex items-center gap-3">
                      <UserAvatar user={user} />
                      <div className="min-w-0">
                        <b className="block truncate font-bold">{user.name ?? "—"}</b>
                        <span className="block truncate text-[13px] text-[var(--muted)]">
                          {user.email ?? "—"}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <RoleBadge role={user.role} />
                  </td>
                  <td>
                    <AdminRowActions
                      editLabel="권한 수정"
                      onEdit={() => openRoleModal(user)}
                      onDelete={() => {
                        setDeleteError(null);
                        setDeleteTarget({
                          ids: [user.id],
                          name: user.name ?? user.email ?? "유저",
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
      <AdminPager page={list.page} totalPages={list.totalPages} onPageChange={list.setPage} />

      <AdminFormModal
        open={isRoleModalOpen && currentUser !== null}
        title="권한 수정"
        description={
          currentUser
            ? `${currentUser.name ?? currentUser.email ?? "유저"} 님의 새로운 권한을 선택하세요.`
            : undefined
        }
        onClose={closeRoleModal}
      >
        <div className="mt-4 space-y-2">
          {["USER", "STAFF", "ADMIN"].map((role) => (
            <label
              key={role}
              className={`flex cursor-pointer items-center justify-between rounded-[11px] border-[1.5px] px-[15px] py-[13px] transition-colors ${
                selectedRole === role
                  ? "border-miku-400 bg-[var(--mint-chip)]"
                  : "border-[var(--line)] hover:border-[var(--border-hover)]"
              }`}
            >
              <span className="flex items-center gap-3">
                <input
                  type="radio"
                  name="role"
                  value={role}
                  checked={selectedRole === role}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className="h-4 w-4 cursor-pointer accent-miku-400"
                />
                <span
                  className={`text-sm font-semibold ${
                    selectedRole === role ? "text-[var(--ink)]" : "text-[var(--muted)]"
                  }`}
                >
                  {roleLabel(role)}
                </span>
              </span>
              <RoleBadge role={role} />
            </label>
          ))}
        </div>
        <AdminError error={roleError} />
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={closeRoleModal} className="admin-btn">
            취소
          </button>
          <button
            type="button"
            onClick={handleRoleUpdate}
            disabled={loading}
            className="admin-btn admin-btn-primary"
          >
            {loading ? "저장 중..." : "저장"}
          </button>
        </div>
      </AdminFormModal>

      <AdminFormModal
        open={isWhitelistModalOpen}
        title="화이트리스트 관리"
        description="등록된 이메일만 어드민에 접근할 수 있습니다."
        onClose={() => setIsWhitelistModalOpen(false)}
        wide
      >
        <WhitelistManagementClient initialWhitelist={initialWhitelist} />
      </AdminFormModal>

      <AdminConfirmModal
        open={deleteTarget !== null}
        title="유저 삭제"
        targetName={deleteTarget?.name}
        description="삭제하시겠습니까? 삭제하면 계정이 바로 사라집니다."
        loading={deleting}
        error={deleteError}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
