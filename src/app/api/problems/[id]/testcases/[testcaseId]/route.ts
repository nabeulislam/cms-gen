import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string; testcaseId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { testcaseId } = await params;
  const body = await req.json();
  const { id: _id, problemId: _pid, createdAt: _ca, updatedAt: _ua, subtask: _st, ...data } = body;

  const testcase = await prisma.testCase.update({
    where: { id: testcaseId },
    data,
  });

  return NextResponse.json(testcase);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string; testcaseId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { testcaseId } = await params;
  await prisma.testCase.delete({ where: { id: testcaseId } });
  return NextResponse.json({ success: true });
}
