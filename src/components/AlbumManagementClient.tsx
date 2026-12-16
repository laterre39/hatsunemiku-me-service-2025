"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Edit, Trash2, X, Search } from "lucide-react";

export interface AlbumRow {
  id: number;
  vocadb_id: number;
  comment: string | null;
  is_featured: boolean;
  order: number;
}

interface SearchResult {
  vocadbId: number;
  name: string;
  artistString: string;
  discType: string;
  releaseYear: number | null;
  coverUrl: string | null;
}

const inputClass =
  "w-full rounded-xl border-[1.5px] border-[var(--line)] bg-[var(--surface)] px-4 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[#39C5BB] focus:outline-none";

export default function AlbumManagementClient({
  initialAlbums,
}: {
  initialAlbums: AlbumRow[];
}) {
  const router = useRouter();
  const [albums, setAlbums] = useState(initialAlbums);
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
  const [error, setError] = useState("");

  const refresh = async () => {
    const res = await fetch("/api/albums");
    if (res.ok) setAlbums(await res.json());
    router.refresh();
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ vocadbId: "", label: "", comment: "", isFeatured: false, order: "" });
    setResults([]);
    setQuery("");
    setError("");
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
    setError("");
    setIsModalOpen(true);
  };

  const search = async () => {
    if (!query.trim()) return;
    setSearching(true);
    try {
      const res = await fetch(`/api/albums/search?q=${encodeURIComponent(query.trim())}`);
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
    setError("");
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
        const data = await res.json().catch(() => null);
        setError(data?.message ?? "저장에 실패했습니다.");
        return;
      }
      setIsModalOpen(false);
      await refresh();
    } finally {
      setSaving(false);
    }
  };

  const remove = async (album: AlbumRow) => {
    if (!confirm(`VocaDB #${album.vocadb_id} 앨범 큐레이션을 삭제할까요?`)) return;
    const res = await fetch(`/api/albums/${album.id}`, { method: "DELETE" });
    if (res.ok) await refresh();
  };

  const toggleFeatured = async (album: AlbumRow) => {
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
    if (res.ok) await refresh();
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm text-[var(--muted)]">
          메타데이터는 VocaDB에서 가져오고, 여기서는 코멘트와 노출만 관리합니다.
        </p>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[#39C5BB] px-4 py-2.5 text-sm font-bold text-[#04211e] transition hover:bg-[#4fd0c6]"
        >
          <Plus size={16} /> 앨범 추가
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border-[1.5px] border-[var(--line)]">
        <table className="w-full text-left text-sm">
          <thead className="bg-[var(--surface)] text-[var(--muted)]">
            <tr>
              <th className="px-4 py-3 font-medium">순서</th>
              <th className="px-4 py-3 font-medium">VocaDB ID</th>
              <th className="px-4 py-3 font-medium">추천 코멘트</th>
              <th className="px-4 py-3 text-center font-medium">추천 노출</th>
              <th className="px-4 py-3 text-center font-medium">관리</th>
            </tr>
          </thead>
          <tbody>
            {albums.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-[var(--muted)]">
                  등록된 앨범이 없습니다.
                </td>
              </tr>
            )}
            {albums.map((album) => (
              <tr key={album.id} className="border-t border-[var(--line)] hover:bg-[var(--surface)]">
                <td className="px-4 py-3 text-[var(--ink)]">{album.order}</td>
                <td className="px-4 py-3 font-mono text-[var(--ink)]">
                  <a
                    href={`https://vocadb.net/Al/${album.vocadb_id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#0b6e66] dark:hover:text-[#39C5BB]"
                  >
                    #{album.vocadb_id}
                  </a>
                </td>
                <td className="max-w-md px-4 py-3 text-[var(--ink)]">
                  <span className="line-clamp-2">{album.comment || "-"}</span>
                </td>
                <td className="px-4 py-3 text-center">
                  <button
                    onClick={() => toggleFeatured(album)}
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      album.is_featured
                        ? "bg-green-500/10 text-green-700 dark:text-green-400"
                        : "bg-[var(--surface)] text-[var(--muted)]"
                    }`}
                    title="추천 노출 토글"
                  >
                    {album.is_featured ? "ON" : "OFF"}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-center gap-1">
                    <button
                      onClick={() => openEdit(album)}
                      className="rounded-lg p-2 text-[var(--muted)] transition hover:bg-[var(--mint-band)] hover:text-[var(--ink)]"
                      title="수정"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={() => remove(album)}
                      className="rounded-lg p-2 text-[var(--muted)] transition hover:bg-red-500/10 hover:text-red-700 dark:text-red-400"
                      title="삭제"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border-[1.5px] border-[var(--line)] bg-[var(--bg)] p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[var(--ink)]">
                {editing ? "앨범 수정" : "앨범 추가"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-[var(--mint-band)] hover:text-[var(--ink)]"
                aria-label="닫기"
              >
                <X size={18} />
              </button>
            </div>

            <label className="mb-2 block text-sm font-medium text-[var(--ink)]">
              VocaDB 앨범 검색
            </label>
            <div className="flex gap-2">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && search()}
                placeholder="앨범명 검색"
                className={inputClass}
              />
              <button
                onClick={search}
                disabled={searching}
                className="inline-flex flex-none items-center gap-1.5 rounded-xl bg-[var(--surface)] px-4 text-sm font-medium text-[var(--ink)] transition hover:bg-[var(--mint-band)] disabled:opacity-50"
              >
                <Search size={15} /> {searching ? "검색 중" : "검색"}
              </button>
            </div>
            {results.length > 0 && (
              <ul className="mt-3 max-h-56 divide-y divide-[var(--line)] overflow-y-auto rounded-xl border-[1.5px] border-[var(--line)]">
                {results.map((result) => (
                  <li key={result.vocadbId}>
                    <button
                      onClick={() =>
                        setForm((f) => ({
                          ...f,
                          vocadbId: String(result.vocadbId),
                          label: `${result.name} — ${result.artistString}`,
                        }))
                      }
                      className={`flex w-full items-center gap-3 px-3 py-2.5 text-left transition hover:bg-[var(--surface)] ${
                        form.vocadbId === String(result.vocadbId) ? "bg-[#39C5BB]/10" : ""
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

            <label className="mt-5 mb-2 block text-sm font-medium text-[var(--ink)]">
              VocaDB 앨범 ID {form.label && <span className="text-[var(--muted)]">({form.label})</span>}
            </label>
            <input
              value={form.vocadbId}
              onChange={(e) => setForm((f) => ({ ...f, vocadbId: e.target.value, label: "" }))}
              placeholder="예: 47"
              inputMode="numeric"
              className={inputClass}
            />

            <label className="mt-5 mb-2 block text-sm font-medium text-[var(--ink)]">
              추천 코멘트
            </label>
            <textarea
              value={form.comment}
              onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))}
              placeholder="왜 이 앨범을 추천하는지 한국어로 적어주세요"
              rows={4}
              className={inputClass}
            />

            <div className="mt-5 flex items-center gap-6">
              <label className="flex items-center gap-2 text-sm text-[var(--ink)]">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm((f) => ({ ...f, isFeatured: e.target.checked }))}
                  className="h-5 w-5 rounded border-[var(--line)] bg-[var(--bg)] text-[#0b6e66] dark:text-[#39C5BB] focus:ring-[#39C5BB]"
                />
                추천 노출
              </label>
              <label className="flex items-center gap-2 text-sm text-[var(--ink)]">
                순서
                <input
                  value={form.order}
                  onChange={(e) => setForm((f) => ({ ...f, order: e.target.value }))}
                  placeholder="자동"
                  inputMode="numeric"
                  className="w-20 rounded-xl border-[1.5px] border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[#39C5BB] focus:outline-none"
                />
              </label>
            </div>

            {error && <p className="mt-4 text-sm text-red-700 dark:text-red-400">{error}</p>}

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-xl bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--ink)] transition hover:bg-[var(--mint-band)]"
              >
                취소
              </button>
              <button
                onClick={save}
                disabled={saving}
                className="rounded-xl bg-[#39C5BB] px-4 py-2.5 text-sm font-bold text-[#04211e] transition hover:bg-[#4fd0c6] disabled:opacity-50"
              >
                {saving ? "저장 중" : "저장"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
