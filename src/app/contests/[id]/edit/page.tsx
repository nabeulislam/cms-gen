"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  ArrowLeft,
  Download,
  Save,
  Trash2,
  Plus,
  X,
  UserPlus,
  GripVertical,
} from "lucide-react";
import toast from "react-hot-toast";
import { QuickNav } from "@/components/quick-nav";

interface ContestProblem {
  id: string;
  order: number;
  problemId: string;
  problem: { id: string; name: string; title: string; taskType: string };
}

interface ContestUser {
  id: string;
  username: string;
  password: string;
  firstName: string;
  lastName: string;
}

interface ContestFull {
  id: string;
  name: string;
  title: string;
  description: string;
  tokenMode: string;
  problems: ContestProblem[];
  users: ContestUser[];
  author: { id: string; username: string; name: string | null };
}

interface AvailableProblem {
  id: string;
  name: string;
  title: string;
  taskType: string;
}

const tokenModes = [
  { value: "infinite", label: "Infinite" },
  { value: "finite", label: "Finite" },
  { value: "disabled", label: "Disabled" },
];

const taskTypeColors: Record<string, "default" | "secondary" | "success" | "warning"> = {
  Batch: "default",
  OutputOnly: "secondary",
  Communication: "warning",
  TwoSteps: "success",
};

export default function ContestEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [contest, setContest] = useState<ContestFull | null>(null);
  const [loading, setLoading] = useState(true);

  // Settings form state
  const [title, setTitle] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [tokenMode, setTokenMode] = useState("infinite");
  const [saving, setSaving] = useState(false);

  // Problems state
  const [allProblems, setAllProblems] = useState<AvailableProblem[]>([]);
  const [showProblemPicker, setShowProblemPicker] = useState(false);
  const [problemSearch, setProblemSearch] = useState("");

  // User form state
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newFirstName, setNewFirstName] = useState("");
  const [newLastName, setNewLastName] = useState("");

  useEffect(() => {
    fetchContest();
  }, [id]);

  async function fetchContest() {
    setLoading(true);
    const res = await fetch(`/api/contests/${id}`);
    if (res.ok) {
      const data = await res.json();
      setContest(data);
      setTitle(data.title);
      setName(data.name);
      setDescription(data.description);
      setTokenMode(data.tokenMode);
    } else {
      toast.error("Contest not found");
      router.push("/contests");
    }
    setLoading(false);
  }

  async function saveSettings() {
    setSaving(true);
    const res = await fetch(`/api/contests/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, name, description, tokenMode }),
    });
    if (res.ok) {
      const updated = await res.json();
      setContest((prev) => prev ? { ...prev, ...updated } : prev);
      toast.success("Settings saved");
    } else {
      const err = await res.json();
      toast.error(err.error || "Failed to save");
    }
    setSaving(false);
  }

  async function fetchAllProblems() {
    const res = await fetch("/api/problems");
    if (res.ok) {
      setAllProblems(await res.json());
    }
  }

  function handleOpenProblemPicker() {
    setShowProblemPicker(true);
    setProblemSearch("");
    fetchAllProblems();
  }

  function availableProblems() {
    const addedIds = new Set(contest?.problems.map((p) => p.problemId) || []);
    return allProblems
      .filter((p) => !addedIds.has(p.id))
      .filter(
        (p) =>
          !problemSearch ||
          p.title.toLowerCase().includes(problemSearch.toLowerCase()) ||
          p.name.toLowerCase().includes(problemSearch.toLowerCase())
      );
  }

  async function addProblem(problemId: string) {
    const order = (contest?.problems.length || 0) + 1;
    const res = await fetch(`/api/contests/${id}/problems`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ problemId, order }),
    });
    if (res.ok) {
      toast.success("Problem added");
      setShowProblemPicker(false);
      fetchContest();
    } else {
      const err = await res.json();
      toast.error(err.error || "Failed to add problem");
    }
  }

  async function removeProblem(problemId: string) {
    const res = await fetch(`/api/contests/${id}/problems/${problemId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success("Problem removed");
      fetchContest();
    } else {
      toast.error("Failed to remove problem");
    }
  }

  async function addUser(e: React.FormEvent) {
    e.preventDefault();
    if (!newUsername || !newPassword) {
      toast.error("Username and password are required");
      return;
    }
    const res = await fetch(`/api/contests/${id}/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: newUsername,
        password: newPassword,
        firstName: newFirstName,
        lastName: newLastName,
      }),
    });
    if (res.ok) {
      toast.success("User added");
      setNewUsername("");
      setNewPassword("");
      setNewFirstName("");
      setNewLastName("");
      fetchContest();
    } else {
      const err = await res.json();
      toast.error(err.error || "Failed to add user");
    }
  }

  async function removeUser(userId: string) {
    const res = await fetch(`/api/contests/${id}/users/${userId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success("User removed");
      fetchContest();
    } else {
      toast.error("Failed to remove user");
    }
  }

  async function exportContest() {
    const res = await fetch(`/api/contests/${id}/export`);
    if (res.ok) {
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${contest?.name || "contest"}.zip`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Contest exported");
    } else {
      toast.error("Failed to export contest");
    }
  }

  if (loading) {
    return (
      <div className="p-6 lg:p-8">
        <div className="text-center py-16">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-500/30 border-t-indigo-400 mx-auto mb-3" />
          <p className="text-[#5a5e73] text-sm">Loading contest...</p>
        </div>
      </div>
    );
  }

  if (!contest) return null;

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <QuickNav />
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link href="/contests">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-[#f0f0f5] tracking-tight">{contest.title}</h1>
            <p className="text-[#5a5e73] text-sm">{contest.name}</p>
          </div>
        </div>
        <Button variant="outline" onClick={exportContest}>
          <Download className="mr-2 h-4 w-4" />
          Export Contest
        </Button>
      </div>

      <div className="space-y-6">
        {/* Section 1: Contest Settings */}
        <Card>
          <CardContent className="p-6">
            <h2 className="text-lg font-semibold text-[#f0f0f5] mb-4">Contest Settings</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-title">Title</Label>
                  <Input
                    id="edit-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-name">Short Name</Label>
                  <Input
                    id="edit-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-description">Description</Label>
                <Textarea
                  id="edit-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                />
              </div>
              <div className="max-w-xs space-y-2">
                <Label htmlFor="edit-tokenMode">Token Mode</Label>
                <Select
                  id="edit-tokenMode"
                  value={tokenMode}
                  onChange={(e) => setTokenMode(e.target.value)}
                  options={tokenModes}
                />
              </div>
              <div className="flex justify-end pt-3 border-t border-white/[0.06]">
                <Button onClick={saveSettings} disabled={saving}>
                  <Save className="mr-2 h-4 w-4" />
                  {saving ? "Saving..." : "Save Settings"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 2: Problems */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-[#f0f0f5]">Problems</h2>
              <Button size="sm" onClick={handleOpenProblemPicker}>
                <Plus className="mr-2 h-4 w-4" />
                Add Problem
              </Button>
            </div>

            {contest.problems.length === 0 ? (
              <p className="text-[#5a5e73] text-sm py-6 text-center">
                No problems added yet. Click &quot;Add Problem&quot; to get started.
              </p>
            ) : (
              <div className="space-y-2">
                {contest.problems.map((cp) => (
                  <div
                    key={cp.id}
                    className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.03] px-4 py-3"
                  >
                    <GripVertical className="h-4 w-4 text-[#5a5e73] shrink-0" />
                    <span className="text-[#5a5e73] text-sm font-mono w-6 text-center shrink-0">
                      {cp.order}
                    </span>
                    <div className="flex-1 min-w-0">
                      <span className="text-[#f0f0f5] font-medium">{cp.problem.title}</span>
                      <span className="text-[#5a5e73] text-sm ml-2">{cp.problem.name}</span>
                    </div>
                    <Badge variant={taskTypeColors[cp.problem.taskType] || "secondary"}>
                      {cp.problem.taskType}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeProblem(cp.problemId)}
                      className="hover:!text-red-400 shrink-0"
                      title="Remove problem"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {/* Problem Picker Dropdown */}
            {showProblemPicker && (
              <div className="mt-4 rounded-xl border border-white/[0.08] bg-black/20 p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-[#f0f0f5]">Select a Problem</h3>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowProblemPicker(false)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <Input
                  placeholder="Search problems..."
                  value={problemSearch}
                  onChange={(e) => setProblemSearch(e.target.value)}
                  className="mb-3"
                />
                <div className="max-h-60 overflow-y-auto space-y-1">
                  {availableProblems().length === 0 ? (
                    <p className="text-[#5a5e73] text-sm text-center py-4">
                      No available problems found
                    </p>
                  ) : (
                    availableProblems().map((p) => (
                      <button
                        key={p.id}
                        onClick={() => addProblem(p.id)}
                        className="w-full flex items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-white/[0.06] transition-colors"
                      >
                        <span className="text-[#f0f0f5] text-sm font-medium">{p.title}</span>
                        <span className="text-[#5a5e73] text-xs">{p.name}</span>
                        <Badge variant={taskTypeColors[p.taskType] || "secondary"} className="ml-auto">
                          {p.taskType}
                        </Badge>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Section 3: Contest Users */}
        <Card>
          <CardContent className="p-6">
            <h2 className="text-lg font-semibold text-[#f0f0f5] mb-4">Contest Users</h2>

            {contest.users.length > 0 && (
              <div className="rounded-xl border border-white/[0.06] overflow-hidden mb-4">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/[0.06] bg-white/[0.03]">
                      <th className="text-left px-4 py-2.5 text-[#8b8fa3] font-medium">Username</th>
                      <th className="text-left px-4 py-2.5 text-[#8b8fa3] font-medium">Password</th>
                      <th className="text-left px-4 py-2.5 text-[#8b8fa3] font-medium">First Name</th>
                      <th className="text-left px-4 py-2.5 text-[#8b8fa3] font-medium">Last Name</th>
                      <th className="w-10"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {contest.users.map((user) => (
                      <tr key={user.id} className="border-b border-white/[0.04] last:border-0">
                        <td className="px-4 py-2.5 text-[#f0f0f5] font-mono">{user.username}</td>
                        <td className="px-4 py-2.5 text-[#8b8fa3] font-mono">{user.password}</td>
                        <td className="px-4 py-2.5 text-[#f0f0f5]">{user.firstName}</td>
                        <td className="px-4 py-2.5 text-[#f0f0f5]">{user.lastName}</td>
                        <td className="px-2 py-2.5">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeUser(user.id)}
                            className="hover:!text-red-400"
                            title="Remove user"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Add User Form */}
            <form onSubmit={addUser} className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-4">
              <h3 className="text-sm font-medium text-[#8b8fa3] mb-3 flex items-center gap-2">
                <UserPlus className="h-4 w-4" />
                Add User
              </h3>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div className="space-y-1.5">
                  <Label htmlFor="new-username" className="text-xs">Username</Label>
                  <Input
                    id="new-username"
                    placeholder="contestant01"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="new-password" className="text-xs">Password</Label>
                  <Input
                    id="new-password"
                    placeholder="password123"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="new-firstname" className="text-xs">First Name</Label>
                  <Input
                    id="new-firstname"
                    placeholder="John"
                    value={newFirstName}
                    onChange={(e) => setNewFirstName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="new-lastname" className="text-xs">Last Name</Label>
                  <Input
                    id="new-lastname"
                    placeholder="Doe"
                    value={newLastName}
                    onChange={(e) => setNewLastName(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <Button type="submit" size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  Add User
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
