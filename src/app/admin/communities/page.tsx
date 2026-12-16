import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import CommunityManagementClient from "@/components/CommunityManagementClient";
import AccessDenied from "@/components/AccessDenied";

export default async function CommunityManagementPage() {
  const session = await getServerSession(authOptions);

  // ADMIN 또는 STAFF 권한 체크
  if (!session || !["ADMIN", "STAFF"].includes(session.user.role)) {
    if (!session) {
      redirect("/auth/signin?callbackUrl=/admin/communities");
    }
    return <AccessDenied />;
  }

  const communities = await prisma.vocaCommunity.findMany({
    orderBy: [
      { order: 'asc' }, // 순서 기준 정렬
      { id: 'desc' }    // 같은 순서일 경우 최신순
    ],
  });

  return <CommunityManagementClient initialCommunities={communities} />;
}
