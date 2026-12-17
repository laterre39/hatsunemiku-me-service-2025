/**
 * 어드민 로딩 스켈레톤.
 * layout의 사이드바 셸은 유지되고 본문만 이 스켈레톤으로 교체된다.
 * 대시보드(카드)와 관리 화면(표) 모두에 자연스러운 형태로,
 * 공개 페이지 스켈레톤과 같은 animate-pulse + 테마 토큰을 쓴다.
 */

function Bar({ className }: { className: string }) {
  return (
    <div
      className={`animate-pulse rounded bg-[var(--line-soft)] ${className}`}
      aria-hidden
    />
  );
}

export default function AdminLoading() {
  return (
    <div role="status" aria-label="관리자 페이지를 불러오는 중">
      {/* 페이지 제목 (AdminPageHead 형태) */}
      <div className="mb-[18px] flex flex-wrap items-end gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="h-[9px] w-[9px] flex-none rounded-full bg-miku-400" aria-hidden />
            <Bar className="h-[27px] w-44" />
          </div>
          <Bar className="ml-[19px] mt-[9px] h-4 w-64 max-w-[70vw]" />
        </div>
        <Bar className="ml-[19px] h-10 w-28 rounded-[10px] sm:ml-auto" />
      </div>

      {/* 통계 카드 (대시보드) */}
      <div className="mb-[26px] grid grid-cols-2 gap-[9px] sm:gap-3 min-[1021px]:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="rounded-[14px] border-[1.5px] border-[var(--line)] bg-[var(--card)] p-[15px] sm:p-[18px]"
          >
            <Bar className="h-3.5 w-16" />
            <Bar className="mt-2.5 h-7 w-12" />
          </div>
        ))}
      </div>

      {/* 검색·필터 툴바 */}
      <div className="mb-3.5 flex flex-wrap items-center gap-2.5">
        <Bar className="h-10 min-w-[200px] max-w-[360px] flex-1 rounded-[10px]" />
        <Bar className="h-10 w-24 rounded-full" />
        <Bar className="h-10 w-24 rounded-full" />
      </div>

      {/* 표 (관리 화면) */}
      <div className="overflow-hidden rounded-[14px] border-[1.5px] border-[var(--line)] bg-[var(--card)]">
        <div className="flex items-center gap-4 border-b border-[var(--line)] px-4 py-3">
          <Bar className="h-4 w-4" />
          <Bar className="h-3.5 w-24" />
          <Bar className="hidden h-3.5 w-32 sm:block" />
          <Bar className="ml-auto h-3.5 w-16" />
        </div>
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-4 border-b border-[var(--line)] px-4 py-3.5 last:border-b-0"
          >
            <Bar className="h-4 w-4" />
            <Bar className="h-10 w-10 rounded-lg" />
            <div className="min-w-0 flex-1">
              <Bar className="h-4 w-2/5 min-w-24" />
              <Bar className="mt-1.5 h-3.5 w-1/4 min-w-16" />
            </div>
            <Bar className="hidden h-8 w-14 rounded-lg sm:block" />
            <Bar className="hidden h-8 w-14 rounded-lg sm:block" />
          </div>
        ))}
      </div>
    </div>
  );
}
