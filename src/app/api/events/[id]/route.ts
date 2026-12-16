import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { revalidateTag, revalidatePath } from "next/cache";
import { isHttpsUrl, isValidDateValue } from "@/lib/validation";

// 이벤트 수정
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session || !["ADMIN", "STAFF"].includes(session.user.role)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const { name, startDate, endDate, url, comment } = body;

    if (
      (name !== undefined && (typeof name !== "string" || !name.trim())) ||
      (startDate !== undefined && !isValidDateValue(startDate)) ||
      (endDate !== undefined && !isValidDateValue(endDate)) ||
      (startDate !== undefined &&
        endDate !== undefined &&
        new Date(endDate).getTime() < new Date(startDate).getTime()) ||
      (url !== undefined && !isHttpsUrl(url))
    ) {
      return NextResponse.json({ message: "Invalid event fields" }, { status: 400 });
    }

    const updatedEvent = await prisma.vocaEvent.update({
      where: { id: Number(id) },
      data: {
        name,
        start_date: new Date(startDate),
        end_date: new Date(endDate),
        url,
        comment,
      },
    });

    revalidateTag("voca-events");
    revalidatePath("/");

    return NextResponse.json(updatedEvent);
  } catch (error) {
    console.error("Error updating event:", error);
    return NextResponse.json({ message: "Error updating event" }, { status: 500 });
  }
}

// 단일 삭제
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session || !["ADMIN", "STAFF"].includes(session.user.role)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
  }

  try {
    const { id } = await params;

    await prisma.vocaEvent.delete({
      where: { id: Number(id) },
    });

    revalidateTag("voca-events");
    revalidatePath("/");

    return NextResponse.json({ message: "Event deleted successfully" });
  } catch (error) {
    console.error("Error deleting event:", error);
    return NextResponse.json({ message: "Error deleting event" }, { status: 500 });
  }
}
