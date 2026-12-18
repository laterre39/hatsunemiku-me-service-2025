import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import PromoPopupManagementClient, {
  type VocaPromoPopup,
} from "@/components/PromoPopupManagementClient";
import AccessDenied from "@/components/AccessDenied";

export default async function PromoPopupManagementPage() {
  const session = await getServerSession(authOptions);

  // ADMIN 또는 STAFF 권한 체크
  if (!session || !["ADMIN", "STAFF"].includes(session.user.role)) {
    if (!session) {
      redirect("/auth/signin?callbackUrl=/admin/promo-popups");
    }
    return <AccessDenied />;
  }

  // 테이블이 아직 운영 DB에 없으면(마이그레이션 전) 빈 목록으로 연다
  let popups: VocaPromoPopup[] = [];
  try {
    popups = await prisma.vocaPromoPopup.findMany({
      orderBy: [{ priority: "desc" }, { id: "desc" }],
    });
  } catch (error) {
    console.error("Error fetching promo popups:", error);
  }

  return <PromoPopupManagementClient initialPopups={popups} />;
}
