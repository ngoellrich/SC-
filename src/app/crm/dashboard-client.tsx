"use client";

import Link from "next/link";
import {
  TrendingUp,
  Zap,
  DollarSign,
  FolderKanban,
  ListChecks,
  ArrowUpRight,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Clock,
  User,
} from "lucide-react";
import { accountFullName, accountAddress, ownerName } from "@/lib/crm-data";

interface DashboardStats {
  activeLeads: number;
  activeOpportunities: number;
  activeProjects: number;
  openTasks: number;
  totalPipeline: number;
}

interface RecentAccount {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  addressLine1: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  source: string | null;
  updatedAt: string;
  owner: { firstName: string | null; lastName: string | null } | null;
}

interface DashboardTask {
  id: string;
  title: string;
  status: string;
  priority: string;
  dueAt: string | null;
  completedAt: string | null;
}

interface Props {
  stats: DashboardStats;
  leadCounts: Record<string, number>;
  oppCounts: Record<string, number>;
  recentAccounts: RecentAccount[];
  upcomingTasks: DashboardTask[];
}

function formatDue(dueAt: string | null): { label: string; urgent: boolean } {
  if (!dueAt) return { label: "No due date", urgent: false };
  const due = new Date(dueAt);
  const now = new Date();
  const diffDays = Math.floor((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { label: `${Math.abs(diffDays)}d overdue`, urgent: true };
  if (diffDays === 0) return { label: "Today", urgent: true };
  if (diffDays === 1) return { label: "Tomorrow", urgent: false };
  return { label: due.toLocaleDateString("en-US", { month: "short", day: "numeric" }), urgent: false };
}

function timeAgo(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays === 1) return "yesterday";
  return `${diffDays}d ago`;
}

export default function DashboardClient({ stats, leadCounts, oppCounts, recentAccounts, upcomingTasks }: Props) {
  const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  const urgentTasks = upcomingTasks.filter((t) => t.priority === "URGENT").length;

  const kpiCards = [
    {
      label: "Active Pipeline",
      value: `$${(stats.totalPipeline / 1000).toFixed(0)}K`,
      sub: `${stats.activeOpportunities} open opportunities`,
      icon: DollarSign,
      valueColor: "text-[#16A34A]",
      href: "/crm/pipeline",
    },
    {
      label: "Active Leads",
      value: String(stats.activeLeads),
      sub: `${leadCounts["QUALIFIED"] || 0} qualified, ${leadCounts["CONTACTED"] || 0} contacted`,
      icon: TrendingUp,
      valueColor: "text-[#3B82F6]",
      href: "/crm/leads",
    },
    {
      label: "Active Projects",
      value: String(stats.activeProjects),
      sub: "In progress",
      icon: FolderKanban,
      valueColor: "text-[#8B5CF6]",
      href: "/crm/projects",
    },
    {
      label: "Open Tasks",
      value: String(stats.openTasks),
      sub: urgentTasks > 0 ? `${urgentTasks} urgent` : "All on track",
      icon: ListChecks,
      valueColor: "text-[#E8A020]",
      href: "/crm/tasks",
    },
  ];

  const pipelineStages = [
    { label: "Appt. Booked", count: oppCounts["APPT_BOOKED"] || 0, color: "#E8A020" },
    { label: "Appt. Complete", count: oppCounts["APPT_COMPLETE"] || 0, color: "#F59E0B" },
    { label: "Negotiation", count: oppCounts["NEGOTIATION"] || 0, color: "#8B5CF6" },
    { label: "Contract Sent", count: oppCounts["CONTRACT_SENT"] || 0, color: "#3B82F6" },
  ];
  const maxCount = Math.max(...pipelineStages.map((s) => s.count), 1);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-gray-900 dark:text-white font-bold text-2xl font-[family-name:var(--font-heading)]">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-0.5">{today}</p>
        </div>
        <Link
          href="/crm/pipeline"
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1C1C1C] text-white text-sm font-semibold hover:bg-black transition-colors"
        >
          View Pipeline <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4">
        {kpiCards.map((card) => (
          <Link key={card.label} href={card.href} className="block">
            <div className="bg-white dark:bg-[#161B22] rounded-xl border border-gray-200 dark:border-[#30363D] shadow-sm p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <p className="text-gray-500 text-xs font-medium uppercase tracking-wide">{card.label}</p>
                <div className="w-7 h-7 rounded-lg bg-amber-50 dark:bg-[#E8A020]/10 flex items-center justify-center">
                  <card.icon className="w-3.5 h-3.5 text-[#E8A020]" />
                </div>
              </div>
              <p className={`font-mono text-2xl font-bold ${card.valueColor}`}>{card.value}</p>
              <p className="text-gray-400 text-xs mt-1">{card.sub}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Pipeline funnel + Tasks */}
      <div className="grid grid-cols-3 gap-4">
        {/* Pipeline Funnel */}
        <div className="col-span-2 bg-white dark:bg-[#161B22] rounded-xl border border-gray-200 dark:border-[#30363D] shadow-sm p-5">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-gray-900 dark:text-white font-semibold text-base">Pipeline Stages</h2>
            <Link href="/crm/pipeline" className="text-[#E8A020] text-xs hover:underline flex items-center gap-1 font-medium">
              Full board <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {pipelineStages.map((stage) => (
              <div key={stage.label} className="flex items-center gap-3">
                <span className="text-gray-500 text-xs w-28 shrink-0">{stage.label}</span>
                <div className="flex-1 h-5 rounded-md bg-gray-100 dark:bg-white/5 overflow-hidden">
                  <div
                    className="h-full rounded-md transition-all duration-500"
                    style={{ width: `${(stage.count / maxCount) * 100}%`, backgroundColor: stage.color }}
                  />
                </div>
                <span className="font-mono text-xs text-gray-700 dark:text-gray-300 font-semibold w-6 text-right">{stage.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Tasks */}
        <div className="bg-white dark:bg-[#161B22] rounded-xl border border-gray-200 dark:border-[#30363D] shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-gray-900 dark:text-white font-semibold text-base">My Tasks</h2>
            <Link href="/crm/tasks" className="text-[#E8A020] text-xs hover:underline flex items-center gap-1 font-medium">
              All tasks <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-2">
            {upcomingTasks.map((task) => {
              const due = formatDue(task.dueAt);
              const isDone = task.status === "DONE";
              return (
                <div key={task.id} className={`flex items-start gap-2.5 py-1.5 ${isDone ? "opacity-40" : ""}`}>
                  {isDone ? (
                    <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                  ) : task.priority === "URGENT" ? (
                    <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  ) : task.priority === "HIGH" ? (
                    <AlertCircle className="w-4 h-4 text-[#E8A020] shrink-0 mt-0.5" />
                  ) : task.status === "IN_PROGRESS" ? (
                    <Clock className="w-4 h-4 text-[#E8A020] shrink-0 mt-0.5" />
                  ) : (
                    <div className="w-4 h-4 rounded-full border-2 border-gray-300 shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs ${isDone ? "line-through text-gray-400" : "text-gray-700 dark:text-gray-300"}`}>
                      {task.title}
                    </p>
                    <p className={`text-[11px] mt-0.5 ${due.urgent ? "text-red-500 font-medium" : "text-gray-400"}`}>
                      {due.label}
                    </p>
                  </div>
                </div>
              );
            })}
            {upcomingTasks.length === 0 && (
              <p className="text-xs text-gray-400 py-4 text-center">No active tasks</p>
            )}
          </div>
        </div>
      </div>

      {/* Recently Updated Accounts */}
      <div className="bg-white dark:bg-[#161B22] rounded-xl border border-gray-200 dark:border-[#30363D] shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-gray-900 dark:text-white font-semibold text-base">Recently Updated Accounts</h2>
        </div>
        <div className="grid grid-cols-4 gap-3">
          {recentAccounts.map((account) => (
            <div
              key={account.id}
              className="p-3.5 rounded-xl border border-gray-200 dark:border-[#30363D] hover:shadow-sm transition-shadow"
            >
              <div className="flex items-center gap-2.5 mb-2">
                <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-white/10 flex items-center justify-center">
                  <User className="w-4 h-4 text-gray-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                    {accountFullName(account)}
                  </p>
                  <p className="text-[10px] text-gray-400">{timeAgo(account.updatedAt)}</p>
                </div>
              </div>
              <p className="text-xs text-gray-400 truncate mb-1">
                {accountAddress(account)}
              </p>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-gray-400">{ownerName(account.owner)}</span>
                {account.source && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 dark:bg-white/5 text-gray-500">{account.source}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
