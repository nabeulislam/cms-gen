"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Trash2, Edit, ChevronDown, ChevronUp } from "lucide-react";
import toast from "react-hot-toast";

interface TestCasesTabProps {
  problem: any;
  onUpdate: () => void;
}

export function TestCasesTab({ problem, onUpdate }: TestCasesTabProps) {
  const [showAddTc, setShowAddTc] = useState(false);
  const [showAddSubtask, setShowAddSubtask] = useState(false);
  const [editingTc, setEditingTc] = useState<any>(null);
  const [expandedTc, setExpandedTc] = useState<string | null>(null);

  async function addTestCase(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      input: formData.get("input"),
      output: formData.get("output"),
      isExample: formData.get("isExample") === "on",
      generatorArgs: formData.get("generatorArgs") || null,
      subtaskId: formData.get("subtaskId") || null,
    };

    const res = await fetch(`/api/problems/${problem.id}/testcases`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (res.ok) {
      toast.success("Test case added");
      setShowAddTc(false);
      onUpdate();
    } else {
      toast.error("Failed to add test case");
    }
  }

  async function deleteTestCase(tcId: string) {
    if (!confirm("Delete this test case?")) return;
    const res = await fetch(`/api/problems/${problem.id}/testcases/${tcId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success("Test case deleted");
      onUpdate();
    }
  }

  async function updateTestCase(tcId: string, data: any) {
    const res = await fetch(`/api/problems/${problem.id}/testcases/${tcId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      toast.success("Test case updated");
      setEditingTc(null);
      onUpdate();
    }
  }

  async function addSubtask(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      maxScore: parseFloat(formData.get("maxScore") as string),
      description: formData.get("description"),
    };

    const res = await fetch(`/api/problems/${problem.id}/subtasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (res.ok) {
      toast.success("Subtask added");
      setShowAddSubtask(false);
      onUpdate();
    }
  }

  async function deleteSubtask(stId: string) {
    if (!confirm("Delete this subtask? Test cases will be unassigned.")) return;
    const res = await fetch(`/api/problems/${problem.id}/subtasks/${stId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success("Subtask deleted");
      onUpdate();
    }
  }

  const subtaskOptions = [
    { value: "", label: "No subtask" },
    ...problem.subtasks.map((st: any) => ({
      value: st.id,
      label: `Subtask ${st.number} (${st.maxScore} pts)`,
    })),
  ];

  return (
    <div className="space-y-6">
      {/* Subtasks Section */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between py-4">
          <CardTitle className="text-base">Subtasks</CardTitle>
          <Button size="sm" onClick={() => setShowAddSubtask(true)}>
            <Plus className="mr-1 h-3 w-3" />
            Add Subtask
          </Button>
        </CardHeader>
        <CardContent>
          {problem.subtasks.length === 0 ? (
            <p className="text-sm text-gray-500">No subtasks defined. All test cases will be treated equally.</p>
          ) : (
            <div className="space-y-2">
              {problem.subtasks.map((st: any) => (
                <div key={st.id} className="flex items-center justify-between rounded border p-3">
                  <div>
                    <span className="font-medium">Subtask {st.number}</span>
                    <span className="ml-2 text-sm text-gray-500">{st.maxScore} points</span>
                    {st.description && (
                      <span className="ml-2 text-sm text-gray-400">— {st.description}</span>
                    )}
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => deleteSubtask(st.id)}>
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              ))}
              <p className="text-xs text-gray-500 mt-2">
                Total: {problem.subtasks.reduce((s: number, st: any) => s + st.maxScore, 0)} points
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Test Cases Section */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between py-4">
          <CardTitle className="text-base">Test Cases ({problem.testcases.length})</CardTitle>
          <Button size="sm" onClick={() => setShowAddTc(true)}>
            <Plus className="mr-1 h-3 w-3" />
            Add Test Case
          </Button>
        </CardHeader>
        <CardContent>
          {problem.testcases.length === 0 ? (
            <p className="text-sm text-gray-500">No test cases yet.</p>
          ) : (
            <div className="space-y-2">
              {problem.testcases.map((tc: any) => (
                <div key={tc.id} className="rounded border">
                  <div
                    className="flex items-center justify-between p-3 cursor-pointer hover:bg-gray-50"
                    onClick={() => setExpandedTc(expandedTc === tc.id ? null : tc.id)}
                  >
                    <div className="flex items-center gap-2">
                      {expandedTc === tc.id ? (
                        <ChevronUp className="h-4 w-4 text-gray-400" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-gray-400" />
                      )}
                      <span className="font-mono text-sm">#{tc.number}</span>
                      {tc.isExample && <Badge variant="success">Example</Badge>}
                      {tc.subtask && (
                        <Badge variant="secondary">ST {tc.subtask.number}</Badge>
                      )}
                      {tc.generatorArgs && (
                        <Badge variant="outline">Generated</Badge>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => { e.stopPropagation(); setEditingTc(tc); }}
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => { e.stopPropagation(); deleteTestCase(tc.id); }}
                      >
                        <Trash2 className="h-3 w-3 text-red-500" />
                      </Button>
                    </div>
                  </div>
                  {expandedTc === tc.id && (
                    <div className="border-t p-3 grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs font-medium text-gray-500 mb-1">Input</p>
                        <pre className="text-xs bg-gray-50 p-2 rounded max-h-40 overflow-auto whitespace-pre-wrap">{tc.input || "(empty)"}</pre>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 mb-1">Output</p>
                        <pre className="text-xs bg-gray-50 p-2 rounded max-h-40 overflow-auto whitespace-pre-wrap">{tc.output || "(empty)"}</pre>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Test Case Dialog */}
      <Dialog open={showAddTc} onOpenChange={setShowAddTc}>
        <DialogHeader>
          <DialogTitle>Add Test Case</DialogTitle>
        </DialogHeader>
        <form onSubmit={addTestCase} className="space-y-4">
          <div className="space-y-2">
            <Label>Input</Label>
            <Textarea name="input" rows={4} placeholder="Test case input..." />
          </div>
          <div className="space-y-2">
            <Label>Output</Label>
            <Textarea name="output" rows={4} placeholder="Expected output..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Subtask</Label>
              <Select name="subtaskId" options={subtaskOptions} />
            </div>
            <div className="space-y-2">
              <Label>Generator Args</Label>
              <Input name="generatorArgs" placeholder="gen 100 42" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" name="isExample" id="isExample" />
            <Label htmlFor="isExample">Example test case</Label>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setShowAddTc(false)}>Cancel</Button>
            <Button type="submit">Add</Button>
          </div>
        </form>
      </Dialog>

      {/* Add Subtask Dialog */}
      <Dialog open={showAddSubtask} onOpenChange={setShowAddSubtask}>
        <DialogHeader>
          <DialogTitle>Add Subtask</DialogTitle>
        </DialogHeader>
        <form onSubmit={addSubtask} className="space-y-4">
          <div className="space-y-2">
            <Label>Max Score</Label>
            <Input name="maxScore" type="number" placeholder="100" required />
          </div>
          <div className="space-y-2">
            <Label>Description / Constraints</Label>
            <Input name="description" placeholder="N ≤ 100" />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setShowAddSubtask(false)}>Cancel</Button>
            <Button type="submit">Add Subtask</Button>
          </div>
        </form>
      </Dialog>

      {/* Edit Test Case Dialog */}
      <Dialog open={!!editingTc} onOpenChange={() => setEditingTc(null)}>
        <DialogHeader>
          <DialogTitle>Edit Test Case #{editingTc?.number}</DialogTitle>
        </DialogHeader>
        {editingTc && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              updateTestCase(editingTc.id, {
                input: fd.get("input"),
                output: fd.get("output"),
                isExample: fd.get("isExample") === "on",
                generatorArgs: fd.get("generatorArgs") || null,
                subtaskId: fd.get("subtaskId") || null,
              });
            }}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label>Input</Label>
              <Textarea name="input" rows={4} defaultValue={editingTc.input} />
            </div>
            <div className="space-y-2">
              <Label>Output</Label>
              <Textarea name="output" rows={4} defaultValue={editingTc.output} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Subtask</Label>
                <Select name="subtaskId" defaultValue={editingTc.subtaskId || ""} options={subtaskOptions} />
              </div>
              <div className="space-y-2">
                <Label>Generator Args</Label>
                <Input name="generatorArgs" defaultValue={editingTc.generatorArgs || ""} />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" name="isExample" id="editIsExample" defaultChecked={editingTc.isExample} />
              <Label htmlFor="editIsExample">Example test case</Label>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setEditingTc(null)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </div>
          </form>
        )}
      </Dialog>
    </div>
  );
}
