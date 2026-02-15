"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Save, Eye, Edit } from "lucide-react";
import toast from "react-hot-toast";
import dynamic from "next/dynamic";

const MarkdownPreview = dynamic(() => import("@/components/editor/markdown-preview"), {
  ssr: false,
  loading: () => <div className="p-4 text-[#5a5e73]">Loading preview...</div>,
});

interface StatementTabProps {
  problem: any;
  onUpdate: () => void;
}

export function StatementTab({ problem, onUpdate }: StatementTabProps) {
  const [statement, setStatement] = useState(problem.statement || "");
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  async function handleSave() {
    setSaving(true);
    const res = await fetch(`/api/problems/${problem.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ statement }),
    });

    if (res.ok) {
      toast.success("Statement saved");
      onUpdate();
    } else {
      toast.error("Failed to save statement");
    }
    setSaving(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <Button
            variant={showPreview ? "ghost" : "secondary"}
            size="sm"
            onClick={() => setShowPreview(false)}
          >
            <Edit className="mr-1 h-3 w-3" />
            Edit
          </Button>
          <Button
            variant={showPreview ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setShowPreview(true)}
          >
            <Eye className="mr-1 h-3 w-3" />
            Preview
          </Button>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          <Save className="mr-2 h-4 w-4" />
          {saving ? "Saving..." : "Save Statement"}
        </Button>
      </div>

      {showPreview ? (
        <Card>
          <CardContent id="pdf-statement-preview" className="p-6 prose max-w-none">
            <MarkdownPreview content={statement} />
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-2 gap-4 h-[600px]">
          <Card className="flex flex-col overflow-hidden">
            <CardHeader className="py-3 px-4 border-b border-white/[0.06]">
              <CardTitle className="text-xs uppercase tracking-wider text-[#5a5e73]">Markdown + LaTeX</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 p-0">
              <textarea
                value={statement}
                onChange={(e) => setStatement(e.target.value)}
                className="w-full h-full p-4 font-mono text-sm resize-none border-0 bg-transparent text-[#f0f0f5] placeholder:text-[#5a5e73] focus:outline-none"
                placeholder={"# Problem Title\n\nWrite your problem statement here.\n\nUse $x^2$ for inline math and $$\\sum_{i=1}^{n} a_i$$ for display math."}
              />
            </CardContent>
          </Card>
          <Card className="flex flex-col overflow-hidden">
            <CardHeader className="py-3 px-4 border-b border-white/[0.06]">
              <CardTitle className="text-xs uppercase tracking-wider text-[#5a5e73]">Preview</CardTitle>
            </CardHeader>
            <CardContent id="pdf-statement-preview" className="flex-1 overflow-auto p-4 prose max-w-none">
              <MarkdownPreview content={statement} />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
