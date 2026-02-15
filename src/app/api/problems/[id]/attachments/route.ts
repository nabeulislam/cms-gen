import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();

  const attachment = await prisma.attachment.create({
    data: {
      filename: body.filename,
      type: body.type || "solution",
      language: body.language || "cpp",
      content: body.content || "",
      isMain: body.isMain || false,
      problemId: id,
    },
  });

  return NextResponse.json(attachment, { status: 201 });
}
