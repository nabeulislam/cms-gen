import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string; subtaskId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { subtaskId } = await params;
  const body = await req.json();
  const { id: _id, problemId: _pid, createdAt: _ca, updatedAt: _ua, testcases: _tc, ...data } = body;

  const subtask = await prisma.subtask.update({
    where: { id: subtaskId },
    data,
  });

  return NextResponse.json(subtask);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string; subtaskId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { subtaskId } = await params;
  await prisma.subtask.delete({ where: { id: subtaskId } });
  return NextResponse.json({ success: true });
}
