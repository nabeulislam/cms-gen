import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: contestId } = await params;
  const body = await req.json();
  const { username, password, firstName, lastName } = body;

  if (!username || !password) {
    return NextResponse.json({ error: "username and password are required" }, { status: 400 });
  }

  const existing = await prisma.contestUser.findUnique({
    where: { contestId_username: { contestId, username } },
  });
  if (existing) {
    return NextResponse.json({ error: "Username already exists in this contest" }, { status: 409 });
  }

  const contestUser = await prisma.contestUser.create({
    data: {
      contestId,
      username,
      password,
      firstName: firstName || "",
      lastName: lastName || "",
    },
  });

  return NextResponse.json(contestUser, { status: 201 });
}
