"use client";

import { useState, useEffect, useRef } from "react";
import { X, Search, Loader2 } from "lucide-react";
import { createTask, searchRelatedEntities } from "@/lib/task-actions";

interface RelatedEntity {
  type: "lead" | "opportunity" | "project";
  id: string;
  label: string;
}

interface NewTaskFormProps {
  /** Pre-fill the related entity (when creating from a detail page) */
  defaultRelated?: RelatedEntity;
  onCreated: (task: {
    id: string;
    title: string;
    status: string;
    priority: string;
    dueAt: string | null;
    completedAt: string | null;
    assignee: { firstName: string | null; lastName: string | null } | null;
  }) => void;
  onCancel: () => void;
}

export default function NewTaskForm({ defaultRelated, onCreated, onCancel }: NewTaskFormProps) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [dueAt, setDueAt] = useState("");
  const [related, setRelated] = useState<RelatedEntity | null>(defaultRelated || null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<RelatedEntity[]>([]);
  const [searching, setSearching] = useState(false);
  const [showSearch, setShowSearch] = useState(!defaultRelated);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const searchTimeout = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (!searchQuery || searchQuery.length < 2) {
      setSearchResults([]);
      return;
    }

    if (searchTimeout.current) clearTimeout(searchTimeout.current);

    searchTimeout.current = setTimeout(async () => {
      setSearching(true);
      try {
        const results = await searchRelatedEntities(searchQuery);
        setSearchResults(results);
      } catch {
        setSearchResults([]);
      }
      setSearching(false);
    }, 300);

    return () => {
      if (searchTimeout.current) clearTimeout(searchTimeout.current);
    };
  }, [searchQuery]);

  async function handleSubmit() {
    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const task = await createTask({
        title: title.trim(),
        priority: priority as "URGENT" | "HIGH" | "MEDIUM" | "LOW",
        leadId: related?.type === "lead" ? related.id : undefined,
        opportunityId: related?.type === "opportunity" ? related.id : undefined,
        projectId: related?.type === "project" ? related.id : undefined,
        dueAt: dueAt || undefined,
      });
      onCreated(task);
    } catch (err) {
      setError("Failed to create task");
    }
    setSaving(false);
  }

  return (
    <div className="rounded-xl bg-white/[0.04] border border-white/[0.08] p-4 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-white">New Task</span>
        <button onClick={onCancel} className="text-[#616161] hover:text-white transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Title */}
      <input
        autoFocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Task title..."
        className="w-full rounded-lg bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-[#424242] px-3 py-2 focus:outline-none focus:border-[#2E7D32]/50"
      />

      {/* Priority */}
      <div>
        <label className="text-[11px] text-[#616161] uppercase tracking-wide font-semibold mb-1 block">Priority</label>
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="w-full rounded-lg bg-white/[0.04] border border-white/[0.08] text-white text-sm px-3 py-2 focus:outline-none focus:border-[#2E7D32]/50 appearance-none"
        >
          <option value="URGENT" className="bg-[#161B22]">Urgent</option>
          <option value="HIGH" className="bg-[#161B22]">High</option>
          <option value="MEDIUM" className="bg-[#161B22]">Medium</option>
          <option value="LOW" className="bg-[#161B22]">Low</option>
        </select>
      </div>

      {/* Due Date */}
      <div>
        <label className="text-[11px] text-[#616161] uppercase tracking-wide font-semibold mb-1 block">Due Date</label>
        <input
          type="date"
          value={dueAt}
          onChange={(e) => setDueAt(e.target.value)}
          className="w-full rounded-lg bg-white/[0.04] border border-white/[0.08] text-white text-sm px-3 py-2 focus:outline-none focus:border-[#2E7D32]/50"
        />
      </div>

      {/* Related To */}
      <div>
        <label className="text-[11px] text-[#616161] uppercase tracking-wide font-semibold mb-1 block">Related To</label>
        {related && !showSearch ? (
          <div className="flex items-center justify-between bg-white/[0.04] border border-white/[0.08] rounded-lg px-3 py-2">
            <span className="text-xs text-[#E0E0E0]">{related.label}</span>
            {!defaultRelated && (
              <button
                onClick={() => { setRelated(null); setShowSearch(true); setSearchQuery(""); }}
                className="text-[#616161] hover:text-white ml-2"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        ) : (
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#424242]" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search leads, opportunities, projects..."
              className="w-full rounded-lg bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-[#424242] pl-8 pr-3 py-2 focus:outline-none focus:border-[#2E7D32]/50"
            />
            {searching && (
              <Loader2 className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#616161] animate-spin" />
            )}
            {searchResults.length > 0 && (
              <div className="absolute z-20 top-full mt-1 w-full bg-[#161B22] border border-white/[0.1] rounded-lg shadow-xl max-h-40 overflow-y-auto">
                {searchResults.map((r) => (
                  <button
                    key={`${r.type}-${r.id}`}
                    onClick={() => {
                      setRelated(r);
                      setShowSearch(false);
                      setSearchQuery("");
                      setSearchResults([]);
                    }}
                    className="w-full text-left px-3 py-2 text-xs text-[#E0E0E0] hover:bg-white/[0.06] transition-colors"
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}

      <button
        onClick={handleSubmit}
        disabled={saving || !title.trim()}
        className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#2E7D32] text-white text-xs font-bold hover:bg-[#1B5E20] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
        Create Task
      </button>
    </div>
  );
}
