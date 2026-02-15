"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Trash2, Edit, Download, Trophy } from "lucide-react";
import { QuickNav } from "@/components/quick-nav";
import { formatDate } from "@/lib/utils";
import toast from "react-hot-toast";

interface Contest {
  id: string;
  name: string;
  title: string;
  tokenMode: string;
  createdAt: string;
  author: { username: string; name: string | null };
  _count: { problems: number; users: number };
}

const tokenModeColors: Record<string, "default" | "success" | "warning" | "secondary"> = {
  infinite: "success",
  finite: "warning",
  disabled: "secondary",
};

export default function ContestsPage() {
  const [contests, setContests] = useState<Contest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchContests();
  }, []);

  async function fetchContests() {
    setLoading(true);
    const res = await fetch("/api/contests");
    if (res.ok) {
      setContests(await res.json());
    }
    setLoading(false);
  }

  async function deleteContest(id: string) {
    if (!confirm("Are you sure you want to delete this contest?")) return;
    const res = await fetch(`/api/contests/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Contest deleted");
      fetchContests();
    } else {
      toast.error("Failed to delete contest");
    }
  }

  async function exportContest(id: string, name: string) {
    const res = await fetch(`/api/contests/${id}/export`);
    if (res.ok) {
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${name}.zip`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Contest exported");
    } else {
      toast.error("Failed to export contest");
    }
  }

  return (
    <div className="p-6 lg:p-8">
      <QuickNav />
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#f0f0f5] tracking-tight">Contests</h1>
          <p className="text-[#5a5e73] mt-1">Manage your CMS contests</p>
        </div>
        <Link href="/contests/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New Contest
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-16">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-500/30 border-t-indigo-400 mx-auto mb-3" />
          <p className="text-[#5a5e73] text-sm">Loading...</p>
        </div>
      ) : contests.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Trophy className="mx-auto h-12 w-12 text-[#5a5e73]/40 mb-4" />
            <p className="text-[#5a5e73] mb-4">No contests found</p>
            <Link href="/contests/new">
              <Button>Create your first contest</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {contests.map((contest) => (
            <Card key={contest.id} className="hover:border-white/[0.12] transition-all duration-200 group">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <Link
                        href={`/contests/${contest.id}/edit`}
                        className="font-semibold text-[#f0f0f5] hover:text-indigo-300 transition-colors truncate"
                      >
                        {contest.title}
                      </Link>
                      <Badge variant={tokenModeColors[contest.tokenMode]}>
                        {contest.tokenMode}
                      </Badge>
                    </div>
                    <p className="text-xs text-[#5a5e73]">
                      {contest.name} · {contest._count.problems} problems · {contest._count.users} users ·{" "}
                      {formatDate(contest.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 ml-4 opacity-60 group-hover:opacity-100 transition-opacity">
                    <Link href={`/contests/${contest.id}/edit`}>
                      <Button variant="ghost" size="icon" title="Edit">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Export as ZIP"
                      onClick={() => exportContest(contest.id, contest.name)}
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Delete"
                      onClick={() => deleteContest(contest.id)}
                      className="hover:!text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
