import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileCode2, CheckCircle2, Clock, Download, Trophy } from "lucide-react";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  const [totalProblems, draftCount, readyCount, exportedCount, totalContests] = await Promise.all([
    prisma.problem.count(),
    prisma.problem.count({ where: { status: "draft" } }),
    prisma.problem.count({ where: { status: "ready" } }),
    prisma.problem.count({ where: { status: "exported" } }),
    prisma.contest.count(),
  ]);

  const recentProblems = await prisma.problem.findMany({
    take: 5,
    orderBy: { updatedAt: "desc" },
    include: {
      author: { select: { username: true, name: true } },
      _count: { select: { testcases: true } },
    },
  });

  const stats = [
    { label: "Total Problems", value: totalProblems, icon: FileCode2, iconColor: "text-indigo-400", bgColor: "bg-indigo-500/12 border-indigo-500/15", glowColor: "shadow-indigo-500/5" },
    { label: "Drafts", value: draftCount, icon: Clock, iconColor: "text-amber-400", bgColor: "bg-amber-500/12 border-amber-500/15", glowColor: "shadow-amber-500/5" },
    { label: "Ready", value: readyCount, icon: CheckCircle2, iconColor: "text-emerald-400", bgColor: "bg-emerald-500/12 border-emerald-500/15", glowColor: "shadow-emerald-500/5" },
    { label: "Exported", value: exportedCount, icon: Download, iconColor: "text-purple-400", bgColor: "bg-purple-500/12 border-purple-500/15", glowColor: "shadow-purple-500/5" },
    { label: "Contests", value: totalContests, icon: Trophy, iconColor: "text-rose-400", bgColor: "bg-rose-500/12 border-rose-500/15", glowColor: "shadow-rose-500/5" },
  ];

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#f0f0f5] tracking-tight">Dashboard</h1>
        <p className="text-[#5a5e73] mt-1">Welcome back, {session?.user?.name}</p>
      </div>

      {/* Stats grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardContent className="p-5">
                <div className="flex items-center gap-4">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl border ${stat.bgColor} shadow-sm ${stat.glowColor}`}>
                    <Icon className={`h-5 w-5 ${stat.iconColor}`} />
                  </div>
                  <div>
                    <p className="text-xs text-[#5a5e73] font-medium uppercase tracking-wider">{stat.label}</p>
                    <p className="text-2xl font-bold text-[#f0f0f5]">{stat.value}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent problems */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Problems</CardTitle>
        </CardHeader>
        <CardContent>
          {recentProblems.length === 0 ? (
            <div className="text-center py-10">
              <FileCode2 className="mx-auto h-10 w-10 text-[#5a5e73]/50 mb-3" />
              <p className="text-[#5a5e73]">
                No problems yet.{" "}
                <Link href="/problems/new" className="text-indigo-400 hover:text-indigo-300 underline underline-offset-2">
                  Create your first problem
                </Link>
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentProblems.map((p) => (
                <Link
                  key={p.id}
                  href={`/problems/${p.id}/edit`}
                  className="flex items-center justify-between rounded-xl border border-white/[0.04] p-3.5 hover:bg-white/[0.03] hover:border-white/[0.08] transition-all duration-200 group"
                >
                  <div>
                    <p className="font-medium text-[#f0f0f5] group-hover:text-indigo-300 transition-colors">{p.title}</p>
                    <p className="text-xs text-[#5a5e73] mt-0.5">
                      {p.name} · {p.taskType} · {p._count.testcases} tests
                    </p>
                  </div>
                  <span className={`rounded-lg px-2.5 py-1 text-xs font-medium border ${
                    p.status === "ready"
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                      : p.status === "exported"
                      ? "bg-purple-500/10 text-purple-400 border-purple-500/20"
                      : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                  }`}>
                    {p.status}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
