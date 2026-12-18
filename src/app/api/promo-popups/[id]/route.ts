import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { revalidateTag, revalidatePath } from "next/cache";
import { parsePromoPopupInput } from "@/lib/promoPopup";

// 팝업 수정 (켜기/끄기 토글도 전체 필드를 받아 같은 경로로 처리)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getServerSession(authOptions);
  if (!session || !["ADMIN", "STAFF"].includes(session.user.role)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const popupId = Number(id);
    if (!Number.isInteger(popupId) || popupId <= 0) {
      return NextResponse.json({ message: "Invalid id" }, { status: 400 });
    }

    const body = await request.json();
    const parsed = parsePromoPopupInput(body);
    if ("error" in parsed) {
      return NextResponse.json({ message: parsed.error }, { status: 400 });
    }

    const updatedPopup = await prisma.vocaPromoPopup.update({
      where: { id: popupId },
      data: parsed.data,
    });

    revalidateTag("voca-promo-popups");
    revalidatePath("/", "layout");

    return NextResponse.json(updatedPopup);
  } catch (error) {
    console.error("Error updating promo popup:", error);
    return NextResponse.json(
      { message: "Error updating promo popup" },
      { status: 500 },
    );
  }
}
