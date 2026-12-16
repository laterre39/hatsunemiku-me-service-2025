import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
// import prisma from "@/lib/prisma";
import NewsManagementClient from "@/components/NewsManagementClient";
import AccessDenied from "@/components/AccessDenied";

export default async function NewsManagementPage() {
  const session = await getServerSession(authOptions);

  // ADMIN 또는 STAFF 권한 체크
  if (!session || !["ADMIN", "STAFF"].includes(session.user.role)) {
    if (!session) {
      redirect("/auth/signin?callbackUrl=/admin/news");
    }
    return <AccessDenied />;
  }

  // [점검 중] DB Egress 과다 발생 방지를 위해 일시적으로 빈 배열 전달
  // 추후 관리자 페이지도 DB 레벨 페이징 처리 예정
  const serializedNews: Array<{
    id: number;
    external_id: string;
    category: string;
    created_at: Date;
    date: string;
    url: string;
    title_jp: string;
    title_kr: string;
  }> = [];

  /* 기존 코드 보존 (추후 개발 시 복구)
  const news = await prisma.vocaNews.findMany({
    orderBy: { date: 'desc' },
  });

  const serializedNews = news.map(item => ({
    ...item,
    date: item.date.toISOString(),
  }));
  */

  return <NewsManagementClient initialNews={serializedNews} />;
}
