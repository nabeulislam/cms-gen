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

  const problem = await prisma.problem.findUnique({
    where: { id },
    include: {
      author: { select: { id: true, username: true, name: true } },
      testcases: { orderBy: { number: "asc" }, include: { subtask: true } },
      subtasks: { orderBy: { number: "asc" } },
      attachments: { orderBy: { filename: "asc" } },
    },
  });

  if (!problem) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(problem);
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();

  // Remove fields that shouldn't be directly updated
  const { id: _id, authorId: _aid, author: _a, testcases: _tc, subtasks: _st, attachments: _att, createdAt: _ca, updatedAt: _ua, ...data } = body;

  const problem = await prisma.problem.update({
    where: { id },
    data,
  });

  return NextResponse.json(problem);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  await prisma.problem.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
