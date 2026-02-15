"use client";

import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Save, Eye, Edit, FileText, Upload, Trash2, FileCode, FileUp, PenLine } from "lucide-react";
import toast from "react-hot-toast";
import dynamic from "next/dynamic";

const MarkdownPreview = dynamic(() => import("@/components/editor/markdown-preview"), {
  ssr: false,
  loading: () => <div className="p-4 text-[#5a5e73]">Loading preview...</div>,
});

type StatementFormat = "markdown" | "pdf" | "tex";

const FORMAT_OPTIONS: { value: StatementFormat; label: string; icon: typeof FileText }[] = [
  { value: "markdown", label: "Markdown", icon: PenLine },
  { value: "pdf", label: "PDF", icon: FileText },
  { value: "tex", label: "TeX", icon: FileCode },
];

interface StatementTabProps {
  problem: any;
  onUpdate: () => void;
}

export function StatementTab({ problem, onUpdate }: StatementTabProps) {
  const [format, setFormat] = useState<StatementFormat>(problem.statementFormat || "markdown");
  const [statement, setStatement] = useState(problem.statement || "");
  const [texContent, setTexContent] = useState(problem.statementTex || "");
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [pdfUploaded, setPdfUploaded] = useState(!!problem.statementPdf);
  const [dragging, setDragging] = useState(false);
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const texInputRef = useRef<HTMLInputElement>(null);

  async function patchProblem(body: Record<string, unknown>) {
    setSaving(true);
    const res = await fetch(`/api/problems/${problem.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      toast.success("Statement saved");
      onUpdate();
    } else {
      toast.error("Failed to save statement");
    }
    setSaving(false);
    return res.ok;
  }

  async function handleSaveMarkdown() {
    await patchProblem({ statement, statementFormat: "markdown" });
  }

  async function handleSaveTex() {
    await patchProblem({ statementFormat: "tex", statementTex: texContent });
  }

  function readFileAsBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result.split(",")[1]);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async function handlePdfUpload(file: File) {
    if (file.type !== "application/pdf") {
      toast.error("Please upload a PDF file");
      return;
    }
    const base64 = await readFileAsBase64(file);
    const ok = await patchProblem({ statementFormat: "pdf", statementPdf: base64 });
    if (ok) setPdfUploaded(true);
  }

  async function handleRemovePdf() {
    const ok = await patchProblem({ statementFormat: "pdf", statementPdf: null });
    if (ok) setPdfUploaded(false);
  }

  function handleTexFileUpload(file: File) {
    const reader = new FileReader();
    reader.onload = () => setTexContent(reader.result as string);
    reader.readAsText(file);
  }

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  }, []);

  const onDragLeave = useCallback(() => setDragging(false), []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handlePdfUpload(file);
  }, []);

  return (
    <div className="space-y-4">
      {/* Format Selector */}
      <div className="flex items-center gap-1 p-1 rounded-lg bg-white/[0.03] border border-white/[0.06] w-fit">
        {FORMAT_OPTIONS.map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            onClick={() => setFormat(value)}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
              format === value
                ? "bg-indigo-500/20 text-indigo-400 border border-indigo-500/30"
                : "text-[#8b8fa3] hover:text-[#f0f0f5] hover:bg-white/[0.03] border border-transparent"
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Markdown Mode */}
      {format === "markdown" && (
        <>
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
            <Button onClick={handleSaveMarkdown} disabled={saving}>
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
        </>
      )}

      {/* PDF Mode */}
      {format === "pdf" && (
        <Card>
          <CardHeader className="py-3 px-4 border-b border-white/[0.06]">
            <CardTitle className="text-xs uppercase tracking-wider text-[#5a5e73]">PDF Upload</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <input
              ref={pdfInputRef}
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handlePdfUpload(file);
              }}
            />

            {pdfUploaded ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 rounded-lg bg-white/[0.03] border border-white/[0.06]">
                  <FileText className="h-8 w-8 text-indigo-400" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-[#f0f0f5]">PDF uploaded</p>
                    <p className="text-xs text-[#8b8fa3]">
                      This will be included in the CMS export as statement/statement.pdf
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => pdfInputRef.current?.click()}
                    disabled={saving}
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    Replace PDF
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleRemovePdf}
                    disabled={saving}
                    className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Remove PDF
                  </Button>
                </div>
              </div>
            ) : (
              <div
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
                onClick={() => pdfInputRef.current?.click()}
                className={`flex flex-col items-center justify-center gap-3 p-12 rounded-lg border-2 border-dashed cursor-pointer transition-all ${
                  dragging
                    ? "border-indigo-400 bg-indigo-500/10"
                    : "border-white/[0.06] bg-black/20 hover:border-white/[0.12] hover:bg-white/[0.03]"
                }`}
              >
                <Upload className="h-10 w-10 text-[#5a5e73]" />
                <div className="text-center">
                  <p className="text-sm font-medium text-[#f0f0f5]">
                    Drop a PDF here or click to upload
                  </p>
                  <p className="text-xs text-[#8b8fa3] mt-1">
                    For OI-style problems with pre-made statement PDFs
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* TeX Mode */}
      {format === "tex" && (
        <>
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              <input
                ref={texInputRef}
                type="file"
                accept=".tex"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleTexFileUpload(file);
                }}
              />
              <Button
                variant="secondary"
                size="sm"
                onClick={() => texInputRef.current?.click()}
              >
                <FileUp className="mr-1 h-3 w-3" />
                Upload .tex file
              </Button>
            </div>
            <Button onClick={handleSaveTex} disabled={saving}>
              <Save className="mr-2 h-4 w-4" />
              {saving ? "Saving..." : "Save TeX"}
            </Button>
          </div>

          <Card className="flex flex-col overflow-hidden h-[600px]">
            <CardHeader className="py-3 px-4 border-b border-white/[0.06]">
              <CardTitle className="text-xs uppercase tracking-wider text-[#5a5e73]">TeX Source</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 p-0">
              <textarea
                value={texContent}
                onChange={(e) => setTexContent(e.target.value)}
                className="w-full h-full p-4 font-mono text-sm resize-none border-0 bg-black/20 text-[#f0f0f5] placeholder:text-[#5a5e73] focus:outline-none"
                placeholder={"\\documentclass{article}\n\\usepackage{amsmath}\n\\begin{document}\n\n% Write your TeX source here\n\n\\end{document}"}
              />
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
