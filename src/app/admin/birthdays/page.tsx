import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import BirthdayManagementClient from "@/components/BirthdayManagementClient";
import AccessDenied from "@/components/AccessDenied";

export default async function BirthdayManagementPage() {
  const session = await getServerSession(authOptions);

  // ADMIN 또는 STAFF 권한 체크
  if (!session || !["ADMIN", "STAFF"].includes(session.user.role)) {
    if (!session) {
      redirect("/auth/signin?callbackUrl=/admin/birthdays");
    }
    return <AccessDenied />;
  }

  const birthdays = await prisma.vocaBirthday.findMany({
    orderBy: { date: 'asc' },
  });

  return <BirthdayManagementClient initialBirthdays={birthdays} />;
}
