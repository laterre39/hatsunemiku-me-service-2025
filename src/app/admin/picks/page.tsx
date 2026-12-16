import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import PickManagementClient from "@/components/PickManagementClient";
import AccessDenied from "@/components/AccessDenied";

export default async function PickManagementPage() {
  const session = await getServerSession(authOptions);

  // ADMIN 또는 STAFF 권한 체크
  if (!session || !["ADMIN", "STAFF"].includes(session.user.role)) {
    if (!session) {
      redirect("/auth/signin?callbackUrl=/admin/picks");
    }
    return <AccessDenied />;
  }

  const picks = await prisma.vocaPick.findMany({
    orderBy: { id: 'desc' },
  });

  return <PickManagementClient initialPicks={picks} />;
}
