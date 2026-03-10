"use client";

import { useState, useMemo, useRef, useCallback } from "react";
import {
  Search,
  ArrowUpDown,
  CheckCircle2,
  Circle,
  Clock,
  AlertCircle,
  XCircle,
  Filter,
  Table2,
  Calendar,
  Undo2,
} from "lucide-react";
import {
  ownerName,
  accountFullName,
  type SerializedTask,
} from "@/lib/crm-data";
import { cycleTaskStatus, undoTaskCompletion } from "@/lib/task-actions";

type ViewMode = "table" | "calendar";
type SortKey = "title" | "status" | "priority" | "dueAt" | "assignee" | "related";
type SortDir = "asc" | "desc";
type StatusFilter = "all" | "OPEN" | "IN_PROGRESS" | "DONE" | "CANCELLED";
type PriorityFilter = "all" | "URGENT" | "HIGH" | "MEDIUM" | "LOW";

const STATUS_CONFIG: Record<string, { label: string; color: string; bgColor: string; icon: typeof Circle }> = {
  OPEN: { label: "Open", color: "#3B82F6", bgColor: "#3B82F620", icon: Circle },
  IN_PROGRESS: { label: "In Progress", color: "#E8A020", bgColor: "#E8A02020", icon: Clock },
  DONE: { label: "Done", color: "#16A34A", bgColor: "#16A34A20", icon: CheckCircle2 },
  CANCELLED: { label: "Cancelled", color: "#6B7280", bgColor: "#6B728020", icon: XCircle },
};

const PRIORITY_CONFIG: Record<string, { label: string; color: string }> = {
  URGENT: { label: "Urgent", color: "#DC2626" },
  HIGH: { label: "High", color: "#F59E0B" },
  MEDIUM: { label: "Medium", color: "#3B82F6" },
  LOW: { label: "Low", color: "#6B7280" },
};

function relatedEntity(task: SerializedTask): string {
  if (task.lead) return `Lead: ${accountFullName(task.lead.account)}`;
  if (task.opportunity) return `Opp: ${accountFullName(task.opportunity.account)}`;
  if (task.project) return `Project: ${accountFullName(task.project.account)}`;
  return "—";
}

function formatDue(dueAt: string | null): { label: string; urgent: boolean; overdue: boolean } {
  if (!dueAt) return { label: "No due date", urgent: false, overdue: false };
  const due = new Date(dueAt);
  const now = new Date();
  const diffDays = Math.floor((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return { label: `${Math.abs(diffDays)}d overdue`, urgent: true, overdue: true };
  if (diffDays === 0) return { label: "Today", urgent: true, overdue: false };
  if (diffDays === 1) return { label: "Tomorrow", urgent: false, overdue: false };
  if (diffDays <= 7) return { label: `${diffDays}d`, urgent: false, overdue: false };
  return { label: due.toLocaleDateString("en-US", { month: "short", day: "numeric" }), urgent: false, overdue: false };
}

const PRIORITY_ORDER: Record<string, number> = { URGENT: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
const STATUS_ORDER: Record<string, number> = { OPEN: 0, IN_PROGRESS: 1, DONE: 2, CANCELLED: 3 };

/** Get start of day in local time */
function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function dayKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function formatDayHeading(date: Date, today: Date): string {
  const todayKey = dayKey(today);
  const dateKey = dayKey(date);

  if (dateKey === todayKey) return "Today";

  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (dateKey === dayKey(tomorrow)) return "Tomorrow";

  return date.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
}

interface Props {
  initialTasks: SerializedTask[];
}

export default function TasksClient({ initialTasks }: Props) {
  const [tasks, setTasks] = useState(initialTasks);
  const [view, setView] = useState<ViewMode>(() => {
    if (typeof window !== "undefined") {
      return (localStorage.getItem("tasks-view") as ViewMode) || "table";
    }
    return "table";
  });
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("dueAt");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>("all");

  // Undo: track which task just completed, auto-dismiss after 1s
  const [undoTaskId, setUndoTaskId] = useState<string | null>(null);
  const undoTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const showUndo = useCallback((taskId: string) => {
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    setUndoTaskId(taskId);
    undoTimerRef.current = setTimeout(() => setUndoTaskId(null), 1500);
  }, []);

  async function handleUndo(taskId: string) {
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    setUndoTaskId(null);
    const result = await undoTaskCompletion(taskId);
    setTasks((prev) => prev.map((t) => t.id === taskId ? { ...t, status: result.status, completedAt: result.completedAt } : t));
  }

  const filtered = useMemo(() => {
    let result = tasks;
    if (statusFilter !== "all") result = result.filter((t) => t.status === statusFilter);
    if (priorityFilter !== "all") result = result.filter((t) => t.priority === priorityFilter);
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          (t.description || "").toLowerCase().includes(q) ||
          relatedEntity(t).toLowerCase().includes(q) ||
          ownerName(t.assignee).toLowerCase().includes(q)
      );
    }
    return result;
  }, [tasks, search, statusFilter, priorityFilter]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case "title": cmp = a.title.localeCompare(b.title); break;
        case "status": cmp = (STATUS_ORDER[a.status] ?? 9) - (STATUS_ORDER[b.status] ?? 9); break;
        case "priority": cmp = (PRIORITY_ORDER[a.priority] ?? 9) - (PRIORITY_ORDER[b.priority] ?? 9); break;
        case "dueAt": {
          const da = a.dueAt ? new Date(a.dueAt).getTime() : Infinity;
          const db2 = b.dueAt ? new Date(b.dueAt).getTime() : Infinity;
          cmp = da - db2;
          break;
        }
        case "assignee": cmp = ownerName(a.assignee).localeCompare(ownerName(b.assignee)); break;
        case "related": cmp = relatedEntity(a).localeCompare(relatedEntity(b)); break;
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [filtered, sortKey, sortDir]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("asc"); }
  };

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { OPEN: 0, IN_PROGRESS: 0, DONE: 0, CANCELLED: 0 };
    tasks.forEach((t) => { if (counts[t.status] !== undefined) counts[t.status]++; });
    return counts;
  }, [tasks]);

  const urgentCount = useMemo(() => tasks.filter((t) => t.priority === "URGENT" && t.status !== "DONE" && t.status !== "CANCELLED").length, [tasks]);

  async function handleCycleStatus(taskId: string) {
    const result = await cycleTaskStatus(taskId);
    setTasks((prev) => prev.map((t) => t.id === taskId ? { ...t, status: result.status, completedAt: result.completedAt } : t));
    if (result.status === "DONE") showUndo(taskId);
  }

  // Calendar grouping: active tasks only (not done/cancelled), grouped by day
  const calendarGroups = useMemo(() => {
    const today = startOfDay(new Date());
    const todayStr = dayKey(today);

    // Only show active tasks in calendar view
    const activeTasks = filtered.filter((t) => t.status !== "DONE" && t.status !== "CANCELLED");

    const groups = new Map<string, { date: Date; heading: string; tasks: SerializedTask[] }>();

    // Ensure "Today" always exists
    groups.set(todayStr, { date: today, heading: "Today", tasks: [] });

    for (const task of activeTasks) {
      if (!task.dueAt) {
        // Tasks with no due date go to today
        groups.get(todayStr)!.tasks.push(task);
        continue;
      }

      const dueDate = startOfDay(new Date(task.dueAt));
      const dueDateKey = dayKey(dueDate);

      // Overdue tasks go to today
      if (dueDate < today) {
        groups.get(todayStr)!.tasks.push(task);
        continue;
      }

      if (!groups.has(dueDateKey)) {
        groups.set(dueDateKey, {
          date: dueDate,
          heading: formatDayHeading(dueDate, today),
          tasks: [],
        });
      }
      groups.get(dueDateKey)!.tasks.push(task);
    }

    // Sort by date, prioritize tasks within each group by priority
    return Array.from(groups.values())
      .sort((a, b) => a.date.getTime() - b.date.getTime())
      .map((g) => ({
        ...g,
        tasks: g.tasks.sort(
          (a, b) => (PRIORITY_ORDER[a.priority] ?? 9) - (PRIORITY_ORDER[b.priority] ?? 9)
        ),
      }));
  }, [filtered]);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-gray-900 dark:text-white font-bold text-2xl font-[family-name:var(--font-heading)]">
            Tasks
          </h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {tasks.length} total · {statusCounts.OPEN + statusCounts.IN_PROGRESS} active
            {urgentCount > 0 && <span className="text-amber-500 ml-1">· {urgentCount} urgent</span>}
          </p>
        </div>
        <div className="flex bg-gray-100 dark:bg-white/10 rounded-xl p-0.5">
          <button
            onClick={() => { setView("table"); localStorage.setItem("tasks-view", "table"); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              view === "table" ? "bg-white dark:bg-[#161B22] text-gray-900 dark:text-white shadow-sm" : "text-gray-500"
            }`}
          >
            <Table2 className="w-3.5 h-3.5" /> Table
          </button>
          <button
            onClick={() => { setView("calendar"); localStorage.setItem("tasks-view", "calendar"); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              view === "calendar" ? "bg-white dark:bg-[#161B22] text-gray-900 dark:text-white shadow-sm" : "text-gray-500"
            }`}
          >
            <Calendar className="w-3.5 h-3.5" /> Calendar
          </button>
        </div>
      </div>

      {/* Status summary cards */}
      <div className="grid grid-cols-4 gap-3">
        {Object.entries(STATUS_CONFIG).map(([key, cfg]) => {
          const Icon = cfg.icon;
          const isActive = statusFilter === key;
          return (
            <button
              key={key}
              onClick={() => setStatusFilter(isActive ? "all" : key as StatusFilter)}
              className={`flex items-center gap-3 p-3.5 rounded-xl border transition-colors text-left ${
                isActive
                  ? "border-gray-400 dark:border-gray-500 bg-white dark:bg-[#161B22] shadow-sm"
                  : "border-gray-200 dark:border-[#30363D] bg-white dark:bg-[#161B22] hover:border-gray-300"
              }`}
            >
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: cfg.bgColor }}>
                <Icon className="w-4 h-4" style={{ color: cfg.color }} />
              </div>
              <div>
                <p className="font-mono text-lg font-bold text-gray-900 dark:text-white">{statusCounts[key]}</p>
                <p className="text-[11px] text-gray-500">{cfg.label}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Filters + Search */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 dark:border-[#30363D] bg-white dark:bg-[#161B22] text-sm text-gray-700 dark:text-gray-300 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#E8A020]/40"
          />
        </div>
        <div className="flex items-center gap-1.5">
          <Filter className="w-3.5 h-3.5 text-gray-400" />
          <span className="text-xs text-gray-400 mr-1">Priority:</span>
          {(["all", "URGENT", "HIGH", "MEDIUM", "LOW"] as PriorityFilter[]).map((p) => (
            <button
              key={p}
              onClick={() => setPriorityFilter(p)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                priorityFilter === p
                  ? "bg-gray-900 dark:bg-white text-white dark:text-gray-900"
                  : "bg-gray-100 dark:bg-white/10 text-gray-500 hover:text-gray-700"
              }`}
            >
              {p === "all" ? "All" : PRIORITY_CONFIG[p].label}
            </button>
          ))}
        </div>
      </div>

      {/* Table View */}
      {view === "table" && (
        <div className="bg-white dark:bg-[#161B22] rounded-2xl border border-gray-200 dark:border-[#30363D] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 dark:border-[#30363D]">
                  {[
                    { key: "title" as SortKey, label: "Task" },
                    { key: "status" as SortKey, label: "Status" },
                    { key: "priority" as SortKey, label: "Priority" },
                    { key: "dueAt" as SortKey, label: "Due" },
                    { key: "assignee" as SortKey, label: "Assignee" },
                    { key: "related" as SortKey, label: "Related To" },
                  ].map((col) => (
                    <th key={col.key} className="text-left text-gray-400 text-[11px] uppercase tracking-wide px-4 py-3 font-medium">
                      <button onClick={() => toggleSort(col.key)} className="flex items-center gap-1 hover:text-gray-600">
                        {col.label} <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-[#30363D]">
                {sorted.map((task) => {
                  const sc = STATUS_CONFIG[task.status] || STATUS_CONFIG.OPEN;
                  const pc = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.MEDIUM;
                  const StatusIcon = sc.icon;
                  const due = formatDue(task.dueAt);
                  const isDone = task.status === "DONE" || task.status === "CANCELLED";

                  return (
                    <tr key={task.id} className={`group hover:bg-gray-50 dark:hover:bg-white/[0.03] transition-colors ${isDone ? "opacity-50" : ""}`}>
                      <td className="px-4 py-3 max-w-[300px]">
                        <p className={`text-sm font-medium ${isDone ? "line-through text-gray-400" : "text-gray-900 dark:text-white"}`}>
                          {task.title}
                        </p>
                        {task.description && (
                          <p className="text-xs text-gray-400 mt-0.5 truncate">{task.description}</p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {task.status === "OPEN" || task.status === "IN_PROGRESS" ? (
                          <button
                            onClick={() => handleCycleStatus(task.id)}
                            className="flex items-center gap-1.5 hover:opacity-80 transition-opacity cursor-pointer"
                            title={task.status === "OPEN" ? "Mark in progress" : "Mark done"}
                          >
                            <StatusIcon className="w-3.5 h-3.5" style={{ color: sc.color }} />
                            <span className="text-xs font-medium" style={{ color: sc.color }}>{sc.label}</span>
                          </button>
                        ) : (
                          <span className="flex items-center gap-1.5">
                            <StatusIcon className="w-3.5 h-3.5" style={{ color: sc.color }} />
                            <span className="text-xs font-medium" style={{ color: sc.color }}>{sc.label}</span>
                            {task.status === "DONE" && undoTaskId === task.id && (
                              <button
                                onClick={() => handleUndo(task.id)}
                                className="ml-1 p-0.5 rounded text-amber-500 hover:text-amber-400 hover:bg-amber-500/10 transition-all animate-in fade-in duration-200"
                                title="Undo"
                              >
                                <Undo2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide"
                          style={{ backgroundColor: `${pc.color}18`, color: pc.color }}
                        >
                          {pc.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-medium ${due.overdue ? "text-red-500" : due.urgent ? "text-amber-500" : "text-gray-500"}`}>
                          {due.overdue && <AlertCircle className="w-3 h-3 inline mr-1" />}
                          {due.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs text-gray-600 dark:text-gray-400">{ownerName(task.assignee)}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs text-gray-500">{relatedEntity(task)}</span>
                      </td>
                    </tr>
                  );
                })}
                {sorted.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-sm text-gray-400">
                      No tasks match your filters
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Calendar View */}
      {view === "calendar" && (
        <div className="space-y-4">
          {calendarGroups.map((group) => {
            const isToday = group.heading === "Today";
            return (
              <div key={group.heading}>
                {/* Day heading */}
                <div className={`flex items-center gap-3 mb-2 ${isToday ? "" : "mt-2"}`}>
                  <h3 className={`text-sm font-bold ${isToday ? "text-gray-900 dark:text-white" : "text-gray-600 dark:text-gray-400"}`}>
                    {group.heading}
                  </h3>
                  <span className="text-[11px] text-gray-400 font-mono">
                    {group.tasks.length} {group.tasks.length === 1 ? "task" : "tasks"}
                  </span>
                  <div className="flex-1 h-px bg-gray-200 dark:bg-[#30363D]" />
                </div>

                {group.tasks.length === 0 ? (
                  <div className="px-4 py-6 text-center rounded-xl border border-dashed border-gray-200 dark:border-[#30363D]">
                    <p className="text-xs text-gray-400">No tasks for {group.heading.toLowerCase()}</p>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {group.tasks.map((task) => {
                      const sc = STATUS_CONFIG[task.status] || STATUS_CONFIG.OPEN;
                      const pc = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.MEDIUM;
                      const StatusIcon = sc.icon;
                      const due = formatDue(task.dueAt);

                      return (
                        <div
                          key={task.id}
                          className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white dark:bg-[#161B22] border border-gray-200 dark:border-[#30363D] hover:shadow-sm transition-shadow"
                        >
                          <button
                            onClick={() => handleCycleStatus(task.id)}
                            className="shrink-0 hover:opacity-70 transition-opacity cursor-pointer"
                            title={task.status === "OPEN" ? "Mark in progress" : "Mark done"}
                          >
                            <StatusIcon className="w-4 h-4" style={{ color: sc.color }} />
                          </button>

                          {undoTaskId === task.id && (
                            <button
                              onClick={() => handleUndo(task.id)}
                              className="shrink-0 p-0.5 rounded text-amber-500 hover:text-amber-400 hover:bg-amber-500/10 transition-all animate-in fade-in duration-200"
                              title="Undo"
                            >
                              <Undo2 className="w-3.5 h-3.5" />
                            </button>
                          )}

                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                              {task.title}
                            </p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-[11px] text-gray-500">{relatedEntity(task)}</span>
                              {task.assignee && (
                                <span className="text-[11px] text-gray-400">· {ownerName(task.assignee)}</span>
                              )}
                            </div>
                          </div>

                          <span
                            className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide shrink-0"
                            style={{ backgroundColor: `${pc.color}18`, color: pc.color }}
                          >
                            {pc.label}
                          </span>

                          {due.overdue && (
                            <span className="flex items-center gap-1 text-[11px] text-red-500 font-medium shrink-0">
                              <AlertCircle className="w-3 h-3" />
                              {due.label}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
          {calendarGroups.every((g) => g.tasks.length === 0) && (
            <div className="px-4 py-12 text-center">
              <Calendar className="w-8 h-8 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
              <p className="text-sm text-gray-400">No upcoming tasks</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
