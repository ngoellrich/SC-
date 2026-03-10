"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Search,
  Kanban,
  Table2,
  ChevronRight,
  Phone,
  Mail,
  ArrowUpDown,
} from "lucide-react";
import CloseModal from "@/components/crm/CloseModal";
import { closeOpportunityWon, closeOpportunityLost } from "@/lib/crm-actions";
import {
  OPPORTUNITY_STAGES,
  getStageConfig,
  accountFullName,
  accountAddress,
  ownerName,
  daysOpen,
  priorityLabel,
  type SerializedOpportunity,
  type CloseOutcome,
  type LostReason,
} from "@/lib/crm-data";

type ViewMode = "kanban" | "table";
type SortKey = "name" | "stage" | "daysOpen" | "grossPrice" | "netPrice" | "systemKw";
type SortDir = "asc" | "desc";

interface Props {
  initialOpportunities: SerializedOpportunity[];
}

export default function OpportunitiesClient({ initialOpportunities }: Props) {
  const router = useRouter();
  const [opportunities, setOpportunities] = useState(initialOpportunities);
  const [view, setView] = useState<ViewMode>(() => {
    if (typeof window !== "undefined") {
      return (localStorage.getItem("opportunities-view") as ViewMode) || "kanban";
    }
    return "kanban";
  });
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("daysOpen");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [closeTarget, setCloseTarget] = useState<SerializedOpportunity | null>(null);

  const totalPipeline = useMemo(
    () => opportunities.reduce((sum, o) => sum + (o.grossPrice || 0), 0),
    [opportunities]
  );

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return opportunities.filter(
      (o) =>
        accountFullName(o.account).toLowerCase().includes(q) ||
        accountAddress(o.account).toLowerCase().includes(q) ||
        (o.account.email || "").toLowerCase().includes(q)
    );
  }, [opportunities, search]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case "name": cmp = accountFullName(a.account).localeCompare(accountFullName(b.account)); break;
        case "stage": cmp = a.stage.localeCompare(b.stage); break;
        case "daysOpen": cmp = daysOpen(a.createdAt) - daysOpen(b.createdAt); break;
        case "grossPrice": cmp = (a.grossPrice || 0) - (b.grossPrice || 0); break;
        case "netPrice": cmp = (a.netPrice || 0) - (b.netPrice || 0); break;
        case "systemKw": cmp = (a.systemSizeKw || 0) - (b.systemSizeKw || 0); break;
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [filtered, sortKey, sortDir]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("asc"); }
  };

  const handleClose = async (outcome: CloseOutcome, lostReason?: LostReason, notes?: string) => {
    if (!closeTarget) return;
    if (outcome === "won") {
      const { projectId } = await closeOpportunityWon(closeTarget.id);
      setOpportunities((prev) => prev.filter((o) => o.id !== closeTarget.id));
      setCloseTarget(null);
      router.push(`/crm/projects/${projectId}`);
    } else {
      await closeOpportunityLost(closeTarget.id, lostReason!, notes);
      setOpportunities((prev) => prev.filter((o) => o.id !== closeTarget.id));
      setCloseTarget(null);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-gray-900 dark:text-white font-bold text-2xl font-[family-name:var(--font-heading)]">
            Opportunities
          </h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {opportunities.length} active · ${(totalPipeline / 1000).toFixed(0)}K pipeline
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search opportunities..."
              className="pl-9 pr-4 py-2 rounded-xl border border-gray-200 dark:border-[#30363D] bg-white dark:bg-[#161B22] text-sm text-gray-700 dark:text-gray-300 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#E8A020]/40 w-56"
            />
          </div>
          <div className="flex bg-gray-100 dark:bg-white/10 rounded-xl p-0.5">
            <button
              onClick={() => { setView("kanban"); localStorage.setItem("opportunities-view", "kanban"); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                view === "kanban" ? "bg-white dark:bg-[#161B22] text-gray-900 dark:text-white shadow-sm" : "text-gray-500"
              }`}
            >
              <Kanban className="w-3.5 h-3.5" /> Board
            </button>
            <button
              onClick={() => { setView("table"); localStorage.setItem("opportunities-view", "table"); }}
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
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${OPPORTUNITY_STAGES.length}, 1fr)` }}>
          {OPPORTUNITY_STAGES.map((stage) => {
            const items = filtered.filter((o) => o.stage === stage.key);
            const stageValue = items.reduce((sum, o) => sum + (o.grossPrice || 0), 0);
            return (
              <div key={stage.key} className="space-y-3">
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: stage.color }} />
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{stage.label}</span>
                  </div>
                  <span className="text-xs text-gray-400 font-mono">{items.length}</span>
                </div>
                {stageValue > 0 && (
                  <p className="text-xs text-gray-400 px-1 -mt-1 font-mono">${(stageValue / 1000).toFixed(0)}K</p>
                )}
                <div className="space-y-2">
                  {items.map((opp) => (
                    <OppCard
                      key={opp.id}
                      opp={opp}
                      stageColor={stage.color}
                      onMoveToClose={() => setCloseTarget(opp)}
                    />
                  ))}
                  {items.length === 0 && (
                    <div className="p-4 rounded-xl border-2 border-dashed border-gray-200 dark:border-[#30363D] text-center text-xs text-gray-400">
                      No opportunities
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Table */}
      {view === "table" && (
        <div className="bg-white dark:bg-[#161B22] rounded-2xl border border-gray-200 dark:border-[#30363D] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 dark:border-[#30363D]">
                  {[
                    { key: "name" as SortKey, label: "Opportunity" },
                    { key: null, label: "Phone" },
                    { key: null, label: "Email" },
                    { key: "stage" as SortKey, label: "Stage" },
                    { key: "systemKw" as SortKey, label: "System" },
                    { key: "grossPrice" as SortKey, label: "Gross Price" },
                    { key: "netPrice" as SortKey, label: "Net Price" },
                    { key: "daysOpen" as SortKey, label: "Days" },
                    { key: null, label: "Owner" },
                    { key: null, label: "" },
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
                {sorted.map((opp) => {
                  const sc = getStageConfig(OPPORTUNITY_STAGES, opp.stage);
                  const days = daysOpen(opp.createdAt);
                  return (
                    <tr key={opp.id} className="group hover:bg-gray-50 dark:hover:bg-white/[0.03] transition-colors">
                      <td className="px-4 py-3">
                        <Link href={`/crm/pipeline/${opp.id}`} className="text-sm font-semibold text-gray-900 dark:text-white hover:text-[#E8A020] transition-colors">{accountFullName(opp.account)}</Link>
                        <p className="text-xs text-gray-400 mt-0.5 truncate max-w-[180px]">{accountAddress(opp.account)}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
                          <Phone className="w-3 h-3" /> {opp.account.phone || "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
                          <Mail className="w-3 h-3" /> {opp.account.email || "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-full text-xs font-semibold" style={{ backgroundColor: sc.bgColor, color: sc.color }}>
                          {sc.label}
                        </span>
                      </td>
                      <td className="px-4 py-3"><span className="font-mono text-sm text-gray-700 dark:text-gray-300">{opp.systemSizeKw || "—"} kW</span></td>
                      <td className="px-4 py-3"><span className="font-mono text-sm text-gray-700 dark:text-gray-300">{opp.grossPrice ? `$${opp.grossPrice.toLocaleString()}` : "—"}</span></td>
                      <td className="px-4 py-3"><span className="font-mono text-sm text-green-600 font-semibold">{opp.netPrice ? `$${opp.netPrice.toLocaleString()}` : "—"}</span></td>
                      <td className="px-4 py-3"><span className={`font-mono text-sm ${days > 21 ? "text-amber-500" : "text-gray-500"}`}>{days}d</span></td>
                      <td className="px-4 py-3"><span className="text-xs text-gray-600 dark:text-gray-400">{ownerName(opp.owner)}</span></td>
                      <td className="px-4 py-3">
                        <Link href={`/crm/pipeline/${opp.id}`} className="opacity-0 group-hover:opacity-100 text-[#E8A020] text-xs hover:underline flex items-center gap-1 font-medium transition-opacity">
                          Open <ChevronRight className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {closeTarget && (
        <CloseModal
          type="opportunity"
          account={closeTarget.account}
          onClose={() => setCloseTarget(null)}
          onSubmit={handleClose}
        />
      )}
    </div>
  );
}

function OppCard({
  opp,
  stageColor,
  onMoveToClose,
}: {
  opp: SerializedOpportunity;
  stageColor: string;
  onMoveToClose: () => void;
}) {
  const days = daysOpen(opp.createdAt);
  const priority = priorityLabel(opp.priority);

  return (
    <div className="bg-white dark:bg-[#161B22] rounded-xl border border-gray-200 dark:border-[#30363D] shadow-sm p-3.5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1 min-w-0">
          <Link href={`/crm/pipeline/${opp.id}`} className="text-sm font-semibold text-gray-900 dark:text-white truncate hover:text-[#E8A020] transition-colors block">{accountFullName(opp.account)}</Link>
          <p className="text-xs text-gray-400 mt-0.5 truncate">{accountAddress(opp.account)}</p>
        </div>
        {priority === "high" && <div className="w-2 h-2 rounded-full bg-amber-400 shrink-0 mt-1.5 ml-2" title="High priority" />}
        {priority === "urgent" && <div className="w-2 h-2 rounded-full bg-red-500 shrink-0 mt-1.5 ml-2" title="Urgent" />}
      </div>

      <div className="flex items-center gap-3 text-xs text-gray-500 mb-1">
        <span className="font-mono">{opp.systemSizeKw || "—"} kW</span>
        {opp.netPrice && <span className="font-mono text-green-600 font-semibold">${opp.netPrice.toLocaleString()}</span>}
      </div>
      {opp.grossPrice && <p className="text-[10px] text-gray-400 font-mono mb-3">${opp.grossPrice.toLocaleString()} gross</p>}

      <div className="flex items-center justify-between">
        <span className="text-[10px] text-gray-400">{days}d open · {ownerName(opp.owner)}</span>
        <button onClick={onMoveToClose} className="text-[10px] text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
          Close &rarr;
        </button>
      </div>

      <div className="mt-2.5 h-0.5 rounded-full" style={{ backgroundColor: stageColor }} />
    </div>
  );
}
