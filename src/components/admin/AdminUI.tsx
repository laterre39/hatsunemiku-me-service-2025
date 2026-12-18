"use client";

/**
 * 어드민 공통 UI — 승인된 어드민 목업 수치 이식.
 * 색은 사이트 토큰, 테두리는 1.5px 기준을 따른다.
 */

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Plus, Search, Trash2, X } from "lucide-react";
import { useModalFocusTrap } from "@/hooks/useModalFocusTrap";
import { AnimatePresence } from "motion/react";
import { AnimatedOverlay } from "@/components/motion";

export const ADMIN_PAGE_SIZE = 10;

export function AdminPageHead({
  title,
  description,
  addLabel,
  onAdd,
  children,
}: {
  title: string;
  description: string;
  addLabel?: string;
  onAdd?: () => void;
  children?: ReactNode;
}) {
  return (
    <div className="mb-[18px] flex flex-wrap items-end gap-4">
      <div>
        <h1 className="flex items-center gap-2.5 text-[23px] font-extrabold tracking-[-0.03em] text-[var(--ink)] sm:text-[27px]">
          <span className="h-[9px] w-[9px] flex-none rounded-full bg-miku-400" aria-hidden />
          {title}
        </h1>
        <p className="ml-[19px] mt-[5px] text-sm text-[var(--muted)]">{description}</p>
      </div>
      {(addLabel || children) && (
        <div className="ml-[19px] flex flex-wrap gap-2 sm:ml-auto">
          {children}
          {addLabel && onAdd && (
            <button type="button" onClick={onAdd} className="admin-btn admin-btn-primary">
              <Plus className="h-4 w-4" aria-hidden />
              {addLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export interface AdminFilterOption {
  value: string;
  label: string;
}

export function AdminToolbar({
  query,
  onQueryChange,
  placeholder,
  filters,
  filter,
  onFilterChange,
  total,
  selectedCount,
  onDeleteSelected,
  deleteLabel,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  placeholder: string;
  filters?: AdminFilterOption[];
  filter?: string;
  onFilterChange?: (value: string) => void;
  total: number;
  selectedCount?: number;
  onDeleteSelected?: () => void;
  deleteLabel?: string;
}) {
  return (
    <div className="mb-3.5 flex flex-wrap items-center gap-2.5">
      <div className="relative min-w-[200px] max-w-[360px] flex-1">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]"
          aria-hidden
        />
        <input
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder={placeholder}
          aria-label="검색"
          className="admin-input pl-9"
        />
      </div>
      {filters && filters.length > 1 && (
        <div className="flex flex-wrap gap-1.5">
          {filters.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => onFilterChange?.(f.value)}
              className={`min-h-9 rounded-full border-[1.5px] px-[13px] text-[13px] font-semibold transition-colors ${
                filter === f.value
                  ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                  : "border-[var(--line)] bg-[var(--card)] text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}
      <span className="text-[13.5px] text-[var(--muted)]">
        총 <b className="text-[var(--ink)]">{total}</b>건
      </span>
      {selectedCount !== undefined && selectedCount > 0 && onDeleteSelected && (
        <button
          type="button"
          onClick={onDeleteSelected}
          className="admin-btn ml-auto !border-red-500/40 text-red-700 hover:!border-red-500 dark:text-red-400"
        >
          <Trash2 className="h-4 w-4" aria-hidden />
          {deleteLabel ?? `선택 삭제 (${selectedCount})`}
        </button>
      )}
    </div>
  );
}

export function AdminPanel({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-[14px] border-[1.5px] border-[var(--line)] bg-[var(--card)]">
      {children}
    </div>
  );
}

export function AdminEmpty({ message = "표시할 항목이 없습니다" }: { message?: string }) {
  return (
    <div className="px-5 py-[52px] text-center text-[14.5px] text-[var(--muted)]">
      <b className="mb-1.5 block text-base text-[var(--ink)]">{message}</b>
      검색어나 필터를 바꿔 보거나 새 항목을 등록하세요.
    </div>
  );
}

export function AdminPager({
  page,
  totalPages,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  const btn =
    "grid h-[38px] w-[38px] place-items-center rounded-full border-[1.5px] border-[var(--line)] bg-[var(--card)] text-sm font-semibold text-[var(--muted)] transition-colors hover:border-miku-400 hover:text-[var(--accent)] disabled:opacity-35 disabled:hover:border-[var(--line)] disabled:hover:text-[var(--muted)]";
  return (
    <nav className="flex items-center justify-center gap-1.5 pb-0.5 pt-4" aria-label="페이지">
      <button
        type="button"
        className={btn}
        disabled={page === 1}
        onClick={() => onPageChange(page - 1)}
        aria-label="이전 페이지"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden />
      </button>
      {pages.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onPageChange(p)}
          aria-current={p === page ? "page" : undefined}
          className={
            p === page
              ? "grid h-[38px] w-[38px] place-items-center rounded-full border-[1.5px] border-miku-400 bg-miku-400 text-sm font-bold text-miku-ink"
              : btn
          }
        >
          {p}
        </button>
      ))}
      <button
        type="button"
        className={btn}
        disabled={page === totalPages}
        onClick={() => onPageChange(page + 1)}
        aria-label="다음 페이지"
      >
        <ChevronRight className="h-4 w-4" aria-hidden />
      </button>
    </nav>
  );
}

export function AdminBadge({
  tone = "neutral",
  children,
}: {
  tone?: "neutral" | "mint" | "pink" | "warn" | "danger";
  children: ReactNode;
}) {
  const tones: Record<string, string> = {
    neutral: "bg-[var(--chip-bg)] text-[var(--muted)]",
    mint: "bg-[var(--mint-chip)] text-[var(--accent)]",
    pink: "bg-[var(--mint-chip)] text-miku-pink-deep dark:text-miku-pink",
    warn: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
    danger: "bg-red-500/10 text-red-700 dark:text-red-400",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-[3px] text-xs font-bold ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export function AdminSwitch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative h-[26px] w-11 flex-none rounded-full transition-colors disabled:opacity-50 ${
        checked ? "bg-miku-400" : "bg-[var(--line)]"
      }`}
    >
      <span
        className={`absolute left-[3px] top-[3px] h-5 w-5 rounded-full bg-white shadow transition-transform ${
          checked ? "translate-x-[18px]" : ""
        }`}
      />
    </button>
  );
}

export function AdminRowActions({
  onEdit,
  onDelete,
  editLabel = "수정",
  deleteLabel = "삭제",
}: {
  onEdit?: () => void;
  onDelete?: () => void;
  editLabel?: string;
  deleteLabel?: string;
}) {
  return (
    <div className="flex justify-end gap-1.5">
      {onEdit && (
        <button type="button" onClick={onEdit} className="admin-small-btn">
          {editLabel}
        </button>
      )}
      {onDelete && (
        <button type="button" onClick={onDelete} className="admin-small-btn admin-small-btn-danger">
          {deleteLabel}
        </button>
      )}
    </div>
  );
}


/** 전체선택 체크박스: 일부만 선택되면 indeterminate(—) 표시 */
export function AdminSelectAllCheckbox({
  checked,
  indeterminate,
  onChange,
  ariaLabel = "현재 페이지 전체 선택",
  className = "h-[18px] w-[18px] cursor-pointer",
}: {
  checked: boolean;
  indeterminate: boolean;
  onChange: (checked: boolean) => void;
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <input
      type="checkbox"
      ref={(el) => {
        if (el) el.indeterminate = indeterminate && !checked;
      }}
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      aria-label={ariaLabel}
      className={className}
      style={{ accentColor: "var(--accent)" }}
    />
  );
}

function objectParticle(name: string): string {
  const last = name.trim().slice(-1);
  const code = last.charCodeAt(0);
  if (code >= 0xac00 && code <= 0xd7a3) {
    return (code - 0xac00) % 28 !== 0 ? "을" : "를";
  }
  return "를";
}

/** 삭제 확인 모달 (브라우저 confirm 대체) */
export function AdminConfirmModal({
  open,
  title,
  targetName,
  description,
  loading,
  error,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  targetName?: string;
  description?: string;
  loading?: boolean;
  error?: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <AdminConfirmModalPanel
          key="admin-confirm-modal"
          title={title}
          targetName={targetName}
          description={description}
          loading={loading}
          error={error}
          onCancel={onCancel}
          onConfirm={onConfirm}
        />
      )}
    </AnimatePresence>
  );
}

function AdminConfirmModalPanel({
  title,
  targetName,
  description,
  loading,
  error,
  onCancel,
  onConfirm,
}: {
  title: string;
  targetName?: string;
  description?: string;
  loading?: boolean;
  error?: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const trapRef = useModalFocusTrap<HTMLDivElement>();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <AnimatedOverlay
      panelRef={trapRef}
      onBackdropClick={onCancel}
      backdropClassName="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-5"
      panelRole="dialog"
      panelAriaLabel={title}
      panelClassName="w-full max-w-[560px] rounded-t-[18px] border-[1.5px] border-[var(--line)] bg-[var(--card)] p-6 shadow-2xl sm:rounded-[18px]"
    >
        <h2 className="text-xl font-bold tracking-[-0.02em] text-[var(--ink)]">{title}</h2>
        <p className="mt-2 text-[14.5px] leading-relaxed text-[var(--muted)]">
          {targetName && (
            <>
              <b className="text-[var(--ink)]">{targetName}</b>
              {objectParticle(targetName)}{" "}
            </>
          )}
          {description ??
            "삭제하시겠습니까? 삭제하면 사이트에서도 바로 사라집니다."}
        </p>
        {error && (
          <p className="mt-3 rounded-[10px] bg-red-500/10 px-3.5 py-2.5 text-sm font-medium text-red-700 dark:text-red-400">
            {error}
          </p>
        )}
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onCancel} className="admin-btn" disabled={loading}>
            취소
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="admin-btn admin-btn-danger"
          >
            {loading ? "삭제 중..." : "삭제"}
          </button>
        </div>
    </AnimatedOverlay>
  );
}

/** 등록/수정 모달 껍데기 */
export function AdminFormModal({
  open,
  title,
  description,
  onClose,
  children,
  wide,
}: {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <AnimatePresence>
      {open && (
        <AdminFormModalPanel
          key="admin-form-modal"
          title={title}
          description={description}
          onClose={onClose}
          wide={wide}
        >
          {children}
        </AdminFormModalPanel>
      )}
    </AnimatePresence>
  );
}

function AdminFormModalPanel({
  title,
  description,
  onClose,
  children,
  wide,
}: {
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  const trapRef = useModalFocusTrap<HTMLDivElement>({ initialFocus: "firstField" });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <AnimatedOverlay
      panelRef={trapRef}
      onBackdropClick={onClose}
      backdropClassName="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-5"
      panelRole="dialog"
      panelAriaLabel={title}
      panelClassName={`max-h-[92dvh] w-full overflow-y-auto rounded-t-[18px] border-[1.5px] border-[var(--line)] bg-[var(--card)] p-6 shadow-2xl sm:rounded-[18px] ${
        wide ? "max-w-2xl" : "max-w-[560px]"
      }`}
    >
        <div className="mb-1.5 flex items-start gap-3">
          <div className="flex-1">
            <h2 className="text-xl font-bold tracking-[-0.02em] text-[var(--ink)]">{title}</h2>
            {description && <p className="mt-1 text-[13.5px] text-[var(--muted)]">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="grid h-10 w-10 flex-none place-items-center rounded-[10px] border-[1.5px] border-[var(--line)] bg-[var(--card)] text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
          >
            <X className="h-[19px] w-[19px]" aria-hidden />
          </button>
        </div>
        {children}
    </AnimatedOverlay>
  );
}

export function AdminField({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="mt-4">
      <label className="mb-[7px] block text-[13px] font-bold text-[var(--ink)]">
        {label}
        {hint && <span className="ml-1.5 font-medium text-[var(--muted)]">{hint}</span>}
      </label>
      {children}
    </div>
  );
}

export function AdminToggleField({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="mt-4 flex items-center gap-3 rounded-[11px] border-[1.5px] border-[var(--line)] px-[15px] py-[13px]">
      <div className="flex-1">
        <b className="block text-sm text-[var(--ink)]">{label}</b>
        {hint && <span className="text-[12.5px] text-[var(--muted)]">{hint}</span>}
      </div>
      <AdminSwitch checked={checked} onChange={onChange} label={label} />
    </div>
  );
}

export function AdminError({ error }: { error: string | null }) {
  if (!error) return null;
  return (
    <p className="mt-4 rounded-[10px] bg-red-500/10 px-3.5 py-2.5 text-sm font-medium text-red-700 dark:text-red-400">
      {error}
    </p>
  );
}

/**
 * 검색·필터·페이지네이션 상태 훅.
 * searchText: 행에서 검색 대상 문자열을 뽑는 함수.
 * passFilter: 필터 값 기준 통과 여부 (없으면 전체).
 */
export function useAdminList<T>(
  rows: T[],
  searchText: (row: T) => string,
  passFilter?: (row: T, filter: string) => boolean,
) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("전체");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (passFilter && !passFilter(row, filter)) return false;
      if (!q) return true;
      return searchText(row).toLowerCase().includes(q);
    });
    // searchText/passFilter는 렌더마다 새로 만들어질 수 있어 의존성에서 제외
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, query, filter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ADMIN_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice(
    (safePage - 1) * ADMIN_PAGE_SIZE,
    safePage * ADMIN_PAGE_SIZE,
  );

  return {
    query,
    setQuery: (value: string) => {
      setQuery(value);
      setPage(1);
    },
    filter,
    setFilter: (value: string) => {
      setFilter(value);
      setPage(1);
    },
    page: safePage,
    setPage,
    totalPages,
    filtered,
    pageRows,
  };
}

/** API 에러 메시지 추출 */
export async function adminErrorMessage(
  response: Response,
  fallback: string,
): Promise<string> {
  const data = await response.json().catch(() => null);
  return data?.message ? `${fallback} (${data.message})` : fallback;
}
