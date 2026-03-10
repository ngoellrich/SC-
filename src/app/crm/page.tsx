import { getDashboardStats, getRecentlyUpdatedAccounts, getLeadStageCounts, getOpportunityStageCounts, getTasks } from "@/lib/queries";
import DashboardClient from "./dashboard-client";

export default async function CRMDashboard() {
  const [stats, recentAccounts, leadCounts, oppCounts, tasks] = await Promise.all([
    getDashboardStats(),
    getRecentlyUpdatedAccounts(8),
    getLeadStageCounts(),
    getOpportunityStageCounts(),
    getTasks(),
  ]);

  const serializedAccounts = recentAccounts.map((a) => ({
    id: a.id,
    firstName: a.firstName,
    lastName: a.lastName,
    email: a.email,
    phone: a.phone,
    addressLine1: a.addressLine1,
    city: a.city,
    state: a.state,
    zip: a.zip,
    source: a.source,
    updatedAt: a.updatedAt.toISOString(),
    owner: a.owner ? { firstName: a.owner.firstName, lastName: a.owner.lastName } : null,
  }));

  const serializedTasks = tasks
    .filter((t) => t.status === "OPEN" || t.status === "IN_PROGRESS")
    .slice(0, 6)
    .map((t) => ({
      id: t.id,
      title: t.title,
      status: t.status,
      priority: t.priority,
      dueAt: t.dueAt?.toISOString() ?? null,
      completedAt: t.completedAt?.toISOString() ?? null,
    }));

  return (
    <DashboardClient
      stats={{
        activeLeads: stats.activeLeads,
        activeOpportunities: stats.activeOpportunities,
        activeProjects: stats.activeProjects,
        openTasks: stats.openTasks,
        totalPipeline: Number(stats.totalPipeline),
      }}
      leadCounts={leadCounts}
      oppCounts={oppCounts}
      recentAccounts={serializedAccounts}
      upcomingTasks={serializedTasks}
    />
  );
}
