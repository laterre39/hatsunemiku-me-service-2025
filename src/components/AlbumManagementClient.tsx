"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpDown, Search } from "lucide-react";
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
  AdminSwitch,
  AdminToggleField,
  AdminToolbar,
  adminErrorMessage,
  useAdminList,
} from "@/components/admin/AdminUI";

export interface AlbumRow {
  id: number;
  vocadb_id: number;
  comment: string | null;
  is_featured: boolean;
  order: number;
  // 순서 조정 화면 표시용 메타데이터 (VocaDB 조회 실패 시 없음)
  name?: string;
  artistString?: string;
  coverUrl?: string | null;
}

interface SearchResult {
  vocadbId: number;
  name: string;
  artistString: string;
  discType: string;
  releaseYear: number | null;
  coverUrl: string | null;
}

const checkboxClass = "h-[18px] w-[18px] cursor-pointer";

export default function AlbumManagementClient({
  initialAlbums,
}: {
  initialAlbums: AlbumRow[];
}) {
  const router = useRouter();
  const [albums, setAlbums] = useState(initialAlbums);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [editing, setEditing] = useState<AlbumRow | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [form, setForm] = useState({
    vocadbId: "",
    label: "",
    comment: "",
    isFeatured: false,
    order: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pageError, setPageError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    ids: number[];
    name: string;
  } | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [orderMode, setOrderMode] = useState(false);
  const [orderSaving, setOrderSaving] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);

  const list = useAdminList(
    albums,
    (album) => `#${album.vocadb_id} ${album.vocadb_id} ${album.comment ?? ""}`,
    (album, filter) => {
      if (filter === "추천 노출") return album.is_featured;
      if (filter === "미노출") return !album.is_featured;
      return true;
    },
  );

  const isAllSelected =
    list.pageRows.length > 0 &&
    list.pageRows.every((album) => selectedIds.has(album.id));

  const isSomeSelected =
    list.pageRows.some((album) => selectedIds.has(album.id)) && !isAllSelected;

  const handleSelectAll = (checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      list.pageRows.forEach((album) =>
        checked ? next.add(album.id) : next.delete(album.id),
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

  const refresh = async () => {
    const res = await fetch("/api/albums");
    if (res.ok) {
      const rows = (await res.json()) as AlbumRow[];
      setAlbums((prev) => {
        const metaById = new Map(prev.map((album) => [album.id, album]));
        return rows.map((row) => ({ ...metaById.get(row.id), ...row }));
      });
    }
    router.refresh();
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ vocadbId: "", label: "", comment: "", isFeatured: false, order: "" });
    setResults([]);
    setQuery("");
    setError(null);
    setIsModalOpen(true);
  };

  const openEdit = (album: AlbumRow) => {
    setEditing(album);
    setForm({
      vocadbId: String(album.vocadb_id),
      label: `VocaDB #${album.vocadb_id}`,
      comment: album.comment ?? "",
      isFeatured: album.is_featured,
      order: String(album.order),
    });
    setResults([]);
    setQuery("");
    setError(null);
    setIsModalOpen(true);
  };

  const search = async () => {
    if (!query.trim()) return;
    setSearching(true);
    try {
      const res = await fetch(
        `/api/albums/search?q=${encodeURIComponent(query.trim())}`,
      );
      setResults(res.ok ? await res.json() : []);
    } finally {
      setSearching(false);
    }
  };

  const save = async () => {
    const vocadbId = Number(form.vocadbId);
    if (!Number.isInteger(vocadbId) || vocadbId <= 0) {
      setError("앨범을 검색해 선택하거나 VocaDB ID를 입력해 주세요.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const body = {
        vocadbId,
        comment: form.comment,
        isFeatured: form.isFeatured,
        order: form.order === "" ? undefined : Number(form.order),
      };
      const res = editing
        ? await fetch(`/api/albums/${editing.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...body, order: body.order ?? editing.order }),
          })
        : await fetch("/api/albums", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          });
      if (!res.ok) {
        setError(await adminErrorMessage(res, "저장에 실패했습니다."));
        return;
      }
      const saved = (await res.json()) as AlbumRow;
      setAlbums((prev) =>
        (editing
          ? prev.map((album) =>
              album.id === saved.id ? { ...album, ...saved } : album,
            )
          : [...prev, saved]
        ).sort((a, b) => a.order - b.order || b.id - a.id),
      );
      setIsModalOpen(false);
      await refresh();
    } catch {
      setError("저장에 실패했습니다. 네트워크 상태를 확인해 주세요.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || deleteLoading) return;
    setDeleteLoading(true);
    setDeleteError(null);
    // 앨범은 일괄 삭제 API가 없어 단건 삭제를 항목별로 호출한다.
    const results = await Promise.all(
      deleteTarget.ids.map(async (id) => {
        try {
          const res = await fetch(`/api/albums/${id}`, { method: "DELETE" });
          return {
            id,
            ok: res.ok,
            message: res.ok
              ? null
              : await adminErrorMessage(res, "삭제에 실패했습니다."),
          };
        } catch {
          return {
            id,
            ok: false,
            message: "삭제에 실패했습니다. 네트워크 상태를 확인해 주세요.",
          };
        }
      }),
    );
    const removed = new Set(results.filter((r) => r.ok).map((r) => r.id));
    if (removed.size > 0) {
      setAlbums((prev) => prev.filter((album) => !removed.has(album.id)));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        removed.forEach((id) => next.delete(id));
        return next;
      });
      router.refresh();
    }
    const failed = results.filter((r) => !r.ok);
    if (failed.length > 0) {
      setDeleteError(
        `${failed.length}개 항목 삭제에 실패했습니다. (${failed[0].message})`,
      );
      setDeleteTarget((prev) =>
        prev ? { ...prev, ids: failed.map((r) => r.id) } : prev,
      );
    } else {
      setDeleteTarget(null);
    }
    setDeleteLoading(false);
  };

  const toggleFeatured = async (album: AlbumRow) => {
    if (togglingId !== null) return;
    setTogglingId(album.id);
    setPageError(null);
    // 낙관적 반영 후 실패하면 되돌린다.
    setAlbums((prev) =>
      prev.map((a) =>
        a.id === album.id ? { ...a, is_featured: !a.is_featured } : a,
      ),
    );
    try {
      const res = await fetch(`/api/albums/${album.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vocadbId: album.vocadb_id,
          comment: album.comment ?? "",
          isFeatured: !album.is_featured,
          order: album.order,
        }),
      });
      if (!res.ok) {
        setAlbums((prev) =>
          prev.map((a) => (a.id === album.id ? album : a)),
        );
        setPageError(
          await adminErrorMessage(res, "추천 노출 변경에 실패했습니다."),
        );
        return;
      }
      router.refresh();
    } catch {
      setAlbums((prev) => prev.map((a) => (a.id === album.id ? album : a)));
      setPageError(
        "추천 노출 변경에 실패했습니다. 네트워크 상태를 확인해 주세요.",
      );
    } finally {
      setTogglingId(null);
    }
  };

  const featuredAlbums = albums.filter((album) => album.is_featured);

  const handleSaveOrder = async (orderedIds: number[]) => {
    if (orderSaving) return;
    setOrderSaving(true);
    setOrderError(null);
    try {
      const res = await fetch("/api/albums", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: orderedIds.map((id, index) => ({ id, order: index })),
        }),
      });
      if (!res.ok) {
        setOrderError(
          await adminErrorMessage(res, "순서 저장에 실패했습니다."),
        );
        return;
      }
      const orderById = new Map(orderedIds.map((id, index) => [id, index]));
      setAlbums((prev) =>
        prev
          .map((album) =>
            orderById.has(album.id)
              ? { ...album, order: orderById.get(album.id) as number }
              : album,
          )
          .sort((a, b) => a.order - b.order || b.id - a.id),
      );
      setOrderMode(false);
      router.refresh();
    } catch {
      setOrderError("순서 저장에 실패했습니다. 네트워크 상태를 확인해 주세요.");
    } finally {
      setOrderSaving(false);
    }
  };

  if (orderMode) {
    return (
      <AdminOrderMode
        title="추천 앨범 순서 조정"
        description="추천 노출 앨범만 드래그로 순서를 바꿉니다. 메인 앞 4장과 앨범 페이지 쇼케이스 앞 5장의 순서가 됩니다. 전체 앨범 목록은 등록순으로 표시됩니다."
        items={featuredAlbums.map((album) => ({
          id: album.id,
          title: album.name ?? `VocaDB #${album.vocadb_id}`,
          subtitle:
            [album.artistString, album.comment].filter(Boolean).join(" · ") ||
            `#${album.vocadb_id}`,
          badge: "추천",
          thumbnailUrl: album.coverUrl,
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
        title="앨범"
        description="VocaDB 앨범 ID와 추천 코멘트를 등록합니다. 추천 노출은 메인 앞 4장과 앨범 페이지 쇼케이스 앞 5장을 결정합니다."
        addLabel="앨범 등록"
        onAdd={openCreate}
      >
        <button
          type="button"
          onClick={() => setOrderMode(true)}
          disabled={featuredAlbums.length < 2}
          className="admin-btn"
        >
          <ArrowUpDown className="h-4 w-4" aria-hidden />
          추천 순서 조정
        </button>
      </AdminPageHead>
      <AdminToolbar
        query={list.query}
        onQueryChange={list.setQuery}
        placeholder="VocaDB ID·추천 코멘트 검색"
        filters={[
          { value: "전체", label: "전체" },
          { value: "추천 노출", label: "추천 노출" },
          { value: "미노출", label: "미노출" },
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
      <AdminError error={pageError} />
      <div className={pageError ? "mt-3.5" : undefined}>
        <AdminPanel>
          {list.pageRows.length === 0 ? (
            <AdminEmpty message="표시할 앨범이 없습니다" />
          ) : (
            <table className="admin-table min-w-[680px]">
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
                  <th className="w-20">순서</th>
                  <th className="w-32">VocaDB ID</th>
                  <th>추천 코멘트</th>
                  <th className="w-28">추천 노출</th>
                  <th className="w-32 text-right">관리</th>
                </tr>
              </thead>
              <tbody>
                {list.pageRows.map((album) => (
                  <tr
                    key={album.id}
                    data-selected={selectedIds.has(album.id) || undefined}
                  >
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedIds.has(album.id)}
                        onChange={() => handleSelectOne(album.id)}
                        aria-label={`VocaDB #${album.vocadb_id} 선택`}
                        className={checkboxClass}
                        style={{ accentColor: "var(--accent)" }}
                      />
                    </td>
                    <td className="font-mono">{album.order}</td>
                    <td className="font-mono">
                      <a
                        href={`https://vocadb.net/Al/${album.vocadb_id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="transition-colors hover:text-[var(--accent)] hover:underline"
                      >
                        #{album.vocadb_id}
                      </a>
                    </td>
                    <td>
                      <span className="line-clamp-2">{album.comment || "-"}</span>
                    </td>
                    <td>
                      <AdminSwitch
                        checked={album.is_featured}
                        onChange={() => toggleFeatured(album)}
                        label={`VocaDB #${album.vocadb_id} 추천 노출`}
                        disabled={togglingId === album.id}
                      />
                    </td>
                    <td>
                      <AdminRowActions
                        onEdit={() => openEdit(album)}
                        onDelete={() => {
                          setDeleteError(null);
                          setDeleteTarget({
                            ids: [album.id],
                            name: `VocaDB #${album.vocadb_id} 앨범`,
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
      </div>
      <AdminPager
        page={list.page}
        totalPages={list.totalPages}
        onPageChange={list.setPage}
      />

      <AdminFormModal
        open={isModalOpen}
        title={editing ? "앨범 수정" : "앨범 등록"}
        description="메타데이터는 VocaDB에서 가져오고, 여기서는 코멘트와 노출만 관리합니다."
        onClose={() => setIsModalOpen(false)}
      >
        <AdminField label="VocaDB 앨범 검색">
          <div className="flex gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && search()}
              placeholder="앨범명 검색"
              className="admin-input"
            />
            <button
              type="button"
              onClick={search}
              disabled={searching}
              className="admin-btn flex-none"
            >
              <Search className="h-4 w-4" aria-hidden />
              {searching ? "검색 중" : "검색"}
            </button>
          </div>
          {results.length > 0 && (
            <ul className="mt-3 max-h-56 divide-y divide-[var(--line)] overflow-y-auto rounded-[11px] border-[1.5px] border-[var(--line)]">
              {results.map((result) => (
                <li key={result.vocadbId}>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        vocadbId: String(result.vocadbId),
                        label: `${result.name} — ${result.artistString}`,
                      }))
                    }
                    className={`flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-[var(--hover-surface)] ${
                      form.vocadbId === String(result.vocadbId)
                        ? "bg-[var(--mint-chip)]"
                        : ""
                    }`}
                  >
                    {result.coverUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={result.coverUrl}
                        alt=""
                        className="h-10 w-10 flex-none rounded-md object-cover"
                      />
                    )}
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-[var(--ink)]">
                        {result.name}
                      </span>
                      <span className="block truncate text-xs text-[var(--muted)]">
                        {result.artistString}
                        {result.releaseYear ? ` · ${result.releaseYear}` : ""} · #
                        {result.vocadbId}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </AdminField>

        <AdminField
          label="VocaDB 앨범 ID"
          hint={form.label ? `(${form.label})` : undefined}
        >
          <input
            value={form.vocadbId}
            onChange={(e) =>
              setForm((f) => ({ ...f, vocadbId: e.target.value, label: "" }))
            }
            placeholder="예: 47"
            inputMode="numeric"
            className="admin-input"
          />
        </AdminField>

        <AdminField label="추천 코멘트">
          <textarea
            value={form.comment}
            onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))}
            placeholder="왜 이 앨범을 추천하는지 한국어로 적어주세요"
            rows={4}
            className="admin-input"
          />
        </AdminField>

        <AdminToggleField
          label="추천 노출"
          hint="메인 앞 4장·앨범 페이지 쇼케이스 앞 5장에 노출"
          checked={form.isFeatured}
          onChange={(next) => setForm((f) => ({ ...f, isFeatured: next }))}
        />

        <AdminField label="순서" hint="(비우면 자동)">
          <input
            value={form.order}
            onChange={(e) => setForm((f) => ({ ...f, order: e.target.value }))}
            placeholder="자동"
            inputMode="numeric"
            className="admin-input"
          />
        </AdminField>

        <AdminError error={error} />
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setIsModalOpen(false)}
            className="admin-btn"
          >
            취소
          </button>
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="admin-btn admin-btn-primary"
          >
            {saving ? "저장 중..." : "저장"}
          </button>
        </div>
      </AdminFormModal>

      <AdminConfirmModal
        open={deleteTarget !== null}
        title="앨범 삭제"
        targetName={deleteTarget?.name}
        loading={deleteLoading}
        error={deleteError}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
