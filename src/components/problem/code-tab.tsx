"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Trash2, Edit, FileCode, Upload, Star } from "lucide-react";
import toast from "react-hot-toast";
import dynamic from "next/dynamic";

const MonacoEditor = dynamic(() => import("@monaco-editor/react").then(m => m.default), {
  ssr: false,
  loading: () => <div className="h-64 bg-gray-50 flex items-center justify-center text-gray-400">Loading editor...</div>,
});

interface CodeTabProps {
  problem: any;
  onUpdate: () => void;
}

const attachmentTypes = [
  { value: "solution", label: "Solution" },
  { value: "generator", label: "Generator" },
  { value: "checker", label: "Checker" },
  { value: "grader", label: "Grader" },
  { value: "manager", label: "Manager (Communication)" },
  { value: "stub", label: "Stub (Communication)" },
  { value: "header", label: "Header File" },
  { value: "attachment", label: "Contestant Attachment" },
];

const languages = [
  { value: "cpp", label: "C++" },
  { value: "c", label: "C" },
  { value: "py", label: "Python" },
  { value: "java", label: "Java" },
  { value: "pas", label: "Pascal" },
];

const monacoLangMap: Record<string, string> = {
  cpp: "cpp", c: "c", py: "python", java: "java", pas: "pascal",
};

export function CodeTab({ problem, onUpdate }: CodeTabProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [newContent, setNewContent] = useState("");
  const [editContent, setEditContent] = useState("");

  async function addAttachment(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      filename: formData.get("filename"),
      type: formData.get("type"),
      language: formData.get("language"),
      content: newContent,
      isMain: formData.get("isMain") === "on",
    };

    const res = await fetch(`/api/problems/${problem.id}/attachments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (res.ok) {
      toast.success("File added");
      setShowAdd(false);
      setNewContent("");
      onUpdate();
    } else {
      const err = await res.json();
      toast.error(err.error || "Failed to add file");
    }
  }

  async function updateAttachment(attId: string) {
    const res = await fetch(`/api/problems/${problem.id}/attachments/${attId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: editContent }),
    });

    if (res.ok) {
      toast.success("File updated");
      setEditing(null);
      onUpdate();
    }
  }

  async function deleteAttachment(attId: string) {
    if (!confirm("Delete this file?")) return;
    const res = await fetch(`/api/problems/${problem.id}/attachments/${attId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success("File deleted");
      onUpdate();
    }
  }

  function handleFileUpload(setter: (content: string) => void) {
    const input = document.createElement("input");
    input.type = "file";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const text = await file.text();
        setter(text);
      }
    };
    input.click();
  }

  const typeColors: Record<string, "default" | "success" | "warning" | "secondary" | "destructive"> = {
    solution: "success",
    generator: "default",
    checker: "warning",
    grader: "secondary",
    manager: "destructive",
    stub: "secondary",
    header: "outline" as any,
    attachment: "outline" as any,
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" onClick={() => setShowAdd(true)}>
          <Plus className="mr-1 h-3 w-3" />
          Add File
        </Button>
      </div>

      {problem.attachments.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-gray-500">
            <FileCode className="mx-auto h-8 w-8 mb-2 text-gray-300" />
            <p>No code files yet. Add solutions, generators, checkers, etc.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {problem.attachments.map((att: any) => (
            <Card key={att.id}>
              <CardHeader className="flex flex-row items-center justify-between py-3 px-4">
                <div className="flex items-center gap-2">
                  <FileCode className="h-4 w-4 text-gray-400" />
                  <span className="font-mono text-sm font-medium">{att.filename}</span>
                  <Badge variant={typeColors[att.type] || "secondary"}>{att.type}</Badge>
                  <Badge variant="outline">{att.language}</Badge>
                  {att.isMain && (
                    <Badge variant="success">
                      <Star className="mr-1 h-3 w-3" />
                      Main
                    </Badge>
                  )}
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setEditing(att);
                      setEditContent(att.content);
                    }}
                  >
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => deleteAttachment(att.id)}>
                    <Trash2 className="h-3 w-3 text-red-500" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="px-4 pb-3">
                <pre className="text-xs bg-gray-50 p-3 rounded max-h-32 overflow-auto">
                  {att.content ? att.content.slice(0, 500) + (att.content.length > 500 ? "\n..." : "") : "(empty)"}
                </pre>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add File Dialog */}
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogHeader>
          <DialogTitle>Add Code File</DialogTitle>
        </DialogHeader>
        <form onSubmit={addAttachment} className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Filename</Label>
              <Input name="filename" placeholder="solution.cpp" required />
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <Select name="type" options={attachmentTypes} />
            </div>
            <div className="space-y-2">
              <Label>Language</Label>
              <Select name="language" options={languages} />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" name="isMain" id="isMain" />
            <Label htmlFor="isMain">Main/Official solution</Label>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Content</Label>
              <Button type="button" variant="outline" size="sm" onClick={() => handleFileUpload(setNewContent)}>
                <Upload className="mr-1 h-3 w-3" />
                Upload File
              </Button>
            </div>
            <div className="h-64 border rounded-md overflow-hidden">
              <MonacoEditor
                height="100%"
                language="cpp"
                value={newContent}
                onChange={(v) => setNewContent(v || "")}
                theme="vs-light"
                options={{ minimap: { enabled: false }, fontSize: 13, lineNumbers: "on" }}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => { setShowAdd(false); setNewContent(""); }}>Cancel</Button>
            <Button type="submit">Add File</Button>
          </div>
        </form>
      </Dialog>

      {/* Edit File Dialog */}
      <Dialog open={!!editing} onOpenChange={() => setEditing(null)}>
        <DialogHeader>
          <DialogTitle>Edit {editing?.filename}</DialogTitle>
        </DialogHeader>
        {editing && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <Button variant="outline" size="sm" onClick={() => handleFileUpload(setEditContent)}>
                <Upload className="mr-1 h-3 w-3" />
                Upload File
              </Button>
            </div>
            <div className="h-80 border rounded-md overflow-hidden">
              <MonacoEditor
                height="100%"
                language={monacoLangMap[editing.language] || "plaintext"}
                value={editContent}
                onChange={(v) => setEditContent(v || "")}
                theme="vs-light"
                options={{ minimap: { enabled: false }, fontSize: 13, lineNumbers: "on" }}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
              <Button onClick={() => updateAttachment(editing.id)}>Save</Button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
