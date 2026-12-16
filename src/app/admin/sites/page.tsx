import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import SiteManagementClient from "@/components/SiteManagementClient";
import AccessDenied from "@/components/AccessDenied";

export default async function SiteManagementPage() {
  const session = await getServerSession(authOptions);

  // ADMIN 또는 STAFF 권한 체크
  if (!session || !["ADMIN", "STAFF"].includes(session.user.role)) {
    if (!session) {
      redirect("/auth/signin?callbackUrl=/admin/sites");
    }
    return <AccessDenied />;
  }

  const sites = await prisma.vocaSite.findMany({
    orderBy: [
      { order: 'asc' },
      { id: 'desc' }
    ],
  });

  return <SiteManagementClient initialSites={sites} />;
}
