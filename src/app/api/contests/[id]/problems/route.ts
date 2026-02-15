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
  const { problemId, order } = body;

  if (!problemId) {
    return NextResponse.json({ error: "problemId is required" }, { status: 400 });
  }

  const existing = await prisma.contestProblem.findUnique({
    where: { contestId_problemId: { contestId, problemId } },
  });
  if (existing) {
    return NextResponse.json({ error: "Problem already in contest" }, { status: 409 });
  }

  const contestProblem = await prisma.contestProblem.create({
    data: {
      contestId,
      problemId,
      order: order ?? 0,
    },
    include: { problem: { select: { id: true, name: true, title: true } } },
  });

  return NextResponse.json(contestProblem, { status: 201 });
}
