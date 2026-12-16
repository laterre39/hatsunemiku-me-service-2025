import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { revalidateTag } from "next/cache";
import { isEmail, isValidIds } from "@/lib/validation";

// 목록 조회
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
  }

  try {
    const whitelist = await prisma.whiteList.findMany({
      orderBy: { id: 'desc' },
    });
    return NextResponse.json(whitelist);
  } catch (error) {
    console.error("Error fetching whitelist:", error);
    return NextResponse.json({ message: "Error fetching whitelist" }, { status: 500 });
  }
}

// 이메일 추가
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { email, memo } = body;

    if (!email) {
      return NextResponse.json({ message: "Email is required" }, { status: 400 });
    }
    if (!isEmail(email)) {
      return NextResponse.json({ message: "Invalid email" }, { status: 400 });
    }

    const newEntry = await prisma.whiteList.create({
      data: {
        email: email.trim().toLowerCase(),
        memo,
      },
    });

    revalidateTag("whitelist");

    return NextResponse.json(newEntry);
  } catch (error) {
    console.error("Error creating whitelist entry:", error);
    return NextResponse.json({ message: "Error creating whitelist entry" }, { status: 500 });
  }
}

// 다중 삭제
export async function DELETE(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { ids } = body;

    if (!isValidIds(ids, "int")) {
      return NextResponse.json({ message: "IDs array is required" }, { status: 400 });
    }

    await prisma.whiteList.deleteMany({
      where: {
        id: { in: ids },
      },
    });

    revalidateTag("whitelist");

    return NextResponse.json({ message: "Whitelist entries deleted successfully" });
  } catch (error) {
    console.error("Error deleting whitelist entries:", error);
    return NextResponse.json({ message: "Error deleting whitelist entries" }, { status: 500 });
  }
}
