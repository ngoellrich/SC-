"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  Kanban,
  Table2,
  Phone,
  Mail,
  ArrowUpDown,
} from "lucide-react";
import {
  PROJECT_STAGES,
  getStageConfig,
  accountFullName,
  accountAddress,
  daysOpen,
  priorityLabel,
  type SerializedProject,
} from "@/lib/crm-data";

type ViewMode = "kanban" | "table";
type SortKey = "name" | "stage" | "daysOpen" | "grossPrice" | "systemKw";
type SortDir = "asc" | "desc";

interface Props {
  initialProjects: SerializedProject[];
}

export default function ProjectsClient({ initialProjects }: Props) {
  const [projects] = useState(initialProjects);
  const [view, setView] = useState<ViewMode>(() => {
    if (typeof window !== "undefined") {
      return (localStorage.getItem("projects-view") as ViewMode) || "kanban";
    }
    return "kanban";
  });
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("daysOpen");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return projects.filter(
      (p) =>
        accountFullName(p.account).toLowerCase().includes(q) ||
        accountAddress(p.account).toLowerCase().includes(q) ||
        (p.account.email || "").toLowerCase().includes(q)
    );
  }, [projects, search]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case "name": cmp = accountFullName(a.account).localeCompare(accountFullName(b.account)); break;
        case "stage": cmp = a.stage.localeCompare(b.stage); break;
        case "daysOpen": cmp = daysOpen(a.createdAt) - daysOpen(b.createdAt); break;
        case "grossPrice": cmp = (a.grossPrice || 0) - (b.grossPrice || 0); break;
        case "systemKw": cmp = (a.systemSizeKw || 0) - (b.systemSizeKw || 0); break;
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [filtered, sortKey, sortDir]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("asc"); }
  };

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between max-w-7xl mx-auto">
        <div>
          <h1 className="text-gray-900 dark:text-white font-bold text-2xl font-[family-name:var(--font-heading)]">
            Projects
          </h1>
          <p className="text-gray-500 text-sm mt-0.5">{projects.length} active projects</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects..."
              className="pl-9 pr-4 py-2 rounded-xl border border-gray-200 dark:border-[#30363D] bg-white dark:bg-[#161B22] text-sm text-gray-700 dark:text-gray-300 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#E8A020]/40 w-56"
            />
          </div>
          <div className="flex bg-gray-100 dark:bg-white/10 rounded-xl p-0.5">
            <button
              onClick={() => { setView("kanban"); localStorage.setItem("projects-view", "kanban"); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                view === "kanban" ? "bg-white dark:bg-[#161B22] text-gray-900 dark:text-white shadow-sm" : "text-gray-500"
              }`}
            >
              <Kanban className="w-3.5 h-3.5" /> Board
            </button>
            <button
              onClick={() => { setView("table"); localStorage.setItem("projects-view", "table"); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                view === "table" ? "bg-white dark:bg-[#161B22] text-gray-900 dark:text-white shadow-sm" : "text-gray-500"
              }`}
            >
              <Table2 className="w-3.5 h-3.5" /> Table
            </button>
          </div>
        </div>
      </div>

      {/* Kanban */}
      {view === "kanban" && (
        <div className="overflow-x-auto pb-2">
          <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${PROJECT_STAGES.length}, minmax(180px, 1fr))`, minWidth: `${PROJECT_STAGES.length * 190}px` }}>
            {PROJECT_STAGES.map((stage) => {
              const items = filtered.filter((p) => p.stage === stage.key);
              return (
                <div key={stage.key} className="space-y-3">
                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: stage.color }} />
                      <span className="text-xs font-semibold text-gray-700 dark:text-gray-300 truncate">{stage.label}</span>
                    </div>
                    <span className="text-xs text-gray-400 font-mono">{items.length}</span>
                  </div>
                  <div className="space-y-2">
                    {items.map((project) => (
                      <ProjectCard key={project.id} project={project} stageColor={stage.color} />
                    ))}
                    {items.length === 0 && (
                      <div className="p-3 rounded-xl border-2 border-dashed border-gray-200 dark:border-[#30363D] text-center text-[10px] text-gray-400">
                        Empty
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Table */}
      {view === "table" && (
        <div className="max-w-7xl mx-auto bg-white dark:bg-[#161B22] rounded-2xl border border-gray-200 dark:border-[#30363D] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 dark:border-[#30363D]">
                  {[
                    { key: "name" as SortKey, label: "Project" },
                    { key: null, label: "Phone" },
                    { key: null, label: "Email" },
                    { key: "stage" as SortKey, label: "Stage" },
                    { key: "systemKw" as SortKey, label: "System" },
                    { key: "grossPrice" as SortKey, label: "Gross Price" },
                    { key: "daysOpen" as SortKey, label: "Days" },
                  ].map((col, i) => (
                    <th key={i} className="text-left text-gray-400 text-[11px] uppercase tracking-wide px-4 py-3 font-medium">
                      {col.key ? (
                        <button onClick={() => toggleSort(col.key as SortKey)} className="flex items-center gap-1 hover:text-gray-600">
                          {col.label} <ArrowUpDown className="w-3 h-3" />
                        </button>
                      ) : col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-[#30363D]">
                {sorted.map((project) => {
                  const sc = getStageConfig(PROJECT_STAGES, project.stage);
                  const days = daysOpen(project.createdAt);
                  return (
                    <tr key={project.id} className="group hover:bg-gray-50 dark:hover:bg-white/[0.03] transition-colors">
                      <td className="px-4 py-3">
                        <Link href={`/crm/projects/${project.id}`} className="text-sm font-semibold text-gray-900 dark:text-white hover:text-[#E8A020] transition-colors">{accountFullName(project.account)}</Link>
                        <p className="text-xs text-gray-400 mt-0.5 truncate max-w-[180px]">{accountAddress(project.account)}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
                          <Phone className="w-3 h-3" /> {project.account.phone || "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
                          <Mail className="w-3 h-3" /> {project.account.email || "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-full text-xs font-semibold" style={{ backgroundColor: sc.bgColor, color: sc.color }}>
                          {sc.label}
                        </span>
                      </td>
                      <td className="px-4 py-3"><span className="font-mono text-sm text-gray-700 dark:text-gray-300">{project.systemSizeKw || "—"} kW</span></td>
                      <td className="px-4 py-3"><span className="font-mono text-sm text-gray-700 dark:text-gray-300">{project.grossPrice ? `$${project.grossPrice.toLocaleString()}` : "—"}</span></td>
                      <td className="px-4 py-3"><span className={`font-mono text-sm ${days > 60 ? "text-amber-500" : "text-gray-500"}`}>{days}d</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function ProjectCard({ project, stageColor }: { project: SerializedProject; stageColor: string }) {
  const days = daysOpen(project.createdAt);
  const priority = priorityLabel(project.priority);

  return (
    <div className="bg-white dark:bg-[#161B22] rounded-xl border border-gray-200 dark:border-[#30363D] shadow-sm p-3 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-1.5">
        <Link href={`/crm/projects/${project.id}`} className="text-xs font-semibold text-gray-900 dark:text-white truncate flex-1 hover:text-[#E8A020] transition-colors block">
          {accountFullName(project.account)}
        </Link>
        {priority === "high" && <div className="w-2 h-2 rounded-full bg-amber-400 shrink-0 mt-0.5 ml-1" />}
        {priority === "urgent" && <div className="w-2 h-2 rounded-full bg-red-500 shrink-0 mt-0.5 ml-1" />}
      </div>
      <p className="text-[10px] text-gray-400 truncate mb-2">{accountAddress(project.account)}</p>

      <div className="flex items-center gap-2 text-[10px] text-gray-500 mb-2">
        <span className="font-mono">{project.systemSizeKw || "—"} kW</span>
        {project.netPrice && <span className="font-mono text-green-600 font-semibold">${(project.netPrice / 1000).toFixed(0)}K</span>}
      </div>

      <span className="text-[10px] text-gray-400">{days}d</span>

      <div className="mt-2 h-0.5 rounded-full" style={{ backgroundColor: stageColor }} />
    </div>
  );
}
