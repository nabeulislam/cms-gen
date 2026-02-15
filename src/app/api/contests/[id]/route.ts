import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const contest = await prisma.contest.findUnique({
    where: { id },
    include: {
      author: { select: { id: true, username: true, name: true } },
      problems: {
        orderBy: { order: "asc" },
        include: { problem: { select: { id: true, name: true, title: true, taskType: true } } },
      },
      users: { orderBy: { username: "asc" } },
    },
  });

  if (!contest) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(contest);
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();

  const { id: _id, authorId: _aid, author: _a, problems: _p, users: _u, createdAt: _ca, updatedAt: _ua, ...data } = body;

  if (data.startTime) data.startTime = new Date(data.startTime);
  if (data.endTime) data.endTime = new Date(data.endTime);

  const contest = await prisma.contest.update({
    where: { id },
    data,
  });

  return NextResponse.json(contest);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  await prisma.contest.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
