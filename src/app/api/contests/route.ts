import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const contests = await prisma.contest.findMany({
    include: {
      author: { select: { id: true, username: true, name: true } },
      _count: { select: { problems: true, users: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json(contests);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { name, title, description, tokenMode, startTime, endTime } = body;

  if (!name || !title) {
    return NextResponse.json({ error: "Name and title are required" }, { status: 400 });
  }

  const existing = await prisma.contest.findUnique({ where: { name } });
  if (existing) {
    return NextResponse.json({ error: "Contest with this name already exists" }, { status: 409 });
  }

  const contest = await prisma.contest.create({
    data: {
      name,
      title,
      description: description || "",
      tokenMode: tokenMode || "infinite",
      startTime: startTime ? new Date(startTime) : null,
      endTime: endTime ? new Date(endTime) : null,
      authorId: session.user.id,
    },
  });

  return NextResponse.json(contest, { status: 201 });
}
