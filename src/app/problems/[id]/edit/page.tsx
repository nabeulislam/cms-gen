"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Download, FileDown } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";
import { MetadataTab } from "@/components/problem/metadata-tab";
import { StatementTab } from "@/components/problem/statement-tab";
import { TestCasesTab } from "@/components/problem/testcases-tab";
import { CodeTab } from "@/components/problem/code-tab";
import { exportProblemPDF } from "@/lib/pdf-export";
import { QuickNav } from "@/components/quick-nav";

interface ProblemFull {
  id: string;
  name: string;
  title: string;
  taskType: string;
  scoreMode: string;
  scoreType: string;
  timeLimit: number;
  memoryLimit: number;
  statement: string;
  statementFormat: string;
  statementPdf: string | null;
  statementTex: string | null;
  feedbackLevel: string;
  numProcesses: number;
  status: string;
  testcases: any[];
  subtasks: any[];
  attachments: any[];
  author: { id: string; username: string; name: string | null };
}

export default function ProblemEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [problem, setProblem] = useState<ProblemFull | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("metadata");

  useEffect(() => {
    fetchProblem();
  }, [id]);

  async function fetchProblem() {
    setLoading(true);
    const res = await fetch(`/api/problems/${id}`);
    if (res.ok) {
      setProblem(await res.json());
    } else {
      toast.error("Problem not found");
      router.push("/problems");
    }
    setLoading(false);
  }

  async function exportProblem() {
    const res = await fetch(`/api/problems/${id}/export`);
    if (res.ok) {
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${problem!.name}.zip`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Problem exported as ZIP");
    } else {
      toast.error("Export failed");
    }
  }

  async function handleExportPDF() {
    // Render the statement to HTML using a hidden preview element
    const previewEl = document.getElementById("pdf-statement-preview");
    if (!previewEl) {
      toast.error("Statement preview not available");
      return;
    }
    try {
      await exportProblemPDF({
        title: problem!.title,
        name: problem!.name,
        taskType: problem!.taskType,
        timeLimit: problem!.timeLimit,
        memoryLimit: problem!.memoryLimit,
        statementHtml: previewEl.innerHTML,
      });
      toast.success("PDF exported");
    } catch {
      toast.error("PDF export failed");
    }
  }

  if (loading || !problem) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-500/30 border-t-indigo-400 mx-auto mb-3" />
          <p className="text-[#5a5e73] text-sm">Loading problem...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8">
      <QuickNav />
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4 min-w-0">
          <Link href="/problems">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-bold text-[#f0f0f5] tracking-tight truncate">{problem.title}</h1>
              <Badge>{problem.taskType}</Badge>
              <Badge variant={
                problem.status === "ready" ? "success" :
                problem.status === "exported" ? "secondary" : "warning"
              }>
                {problem.status}
              </Badge>
            </div>
            <p className="text-sm text-[#5a5e73] mt-0.5">{problem.name}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleExportPDF}>
            <FileDown className="mr-2 h-4 w-4" />
            Export PDF
          </Button>
          <Button variant="outline" onClick={exportProblem}>
            <Download className="mr-2 h-4 w-4" />
            Export ZIP
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} defaultValue="metadata">
        <TabsList className="mb-5">
          <TabsTrigger value="metadata">Metadata</TabsTrigger>
          <TabsTrigger value="statement">Statement</TabsTrigger>
          <TabsTrigger value="testcases">
            Tests ({problem.testcases.length})
          </TabsTrigger>
          <TabsTrigger value="code">
            Code ({problem.attachments.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="metadata">
          <MetadataTab problem={problem} onUpdate={fetchProblem} />
        </TabsContent>
        <TabsContent value="statement">
          <StatementTab problem={problem} onUpdate={fetchProblem} />
        </TabsContent>
        <TabsContent value="testcases">
          <TestCasesTab problem={problem} onUpdate={fetchProblem} />
        </TabsContent>
        <TabsContent value="code">
          <CodeTab problem={problem} onUpdate={fetchProblem} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
