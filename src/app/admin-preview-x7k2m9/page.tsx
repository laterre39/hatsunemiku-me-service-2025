import type { Metadata } from "next";
import AdminPreviewClient from "./AdminPreviewClient";

/**
 * ⚠️ 임시 어드민 미리보기 (브랜치 프리뷰 전용)
 *
 * 어드민은 OAuth 로그인 뒤에 있어 실화면 점검을 못 하므로, 실제 관리
 * 컴포넌트를 샘플 데이터로 렌더링해 UI·동작을 확인하기 위한 페이지다.
 * - main(프로덕션)에 절대 머지하지 말 것. 점검 끝나면 이 폴더 통째로 삭제.
 * - 실제 API는 AdminPreviewClient가 가로채 샘플 응답으로 대체하므로
 *   DB에는 아무 영향이 없다.
 */
export const metadata: Metadata = {
  title: "어드민 미리보기 (임시)",
  robots: { index: false, follow: false },
};

export default function AdminPreviewPage() {
  return <AdminPreviewClient />;
}
