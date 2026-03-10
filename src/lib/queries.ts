import { db } from "@/lib/db";
import type { LeadStage, OpportunityStage, ProjectStage, TaskStatus, TaskPriority } from "@prisma/client";

// For now, use the seed company. When Clerk is fully wired,
// replace with auth-based company lookup.
const SEED_COMPANY_SLUG = "solarconnect-demo";

async function getCompanyId(): Promise<string> {
  const company = await db.company.findFirst({
    where: { slug: SEED_COMPANY_SLUG },
    select: { id: true },
  });
  if (!company) throw new Error("No company found. Run the seed script.");
  return company.id;
}

// ── Leads ────────────────────────────────

export async function getLeads() {
  const companyId = await getCompanyId();
  return db.lead.findMany({
    where: { companyId, stage: { notIn: ["CLOSED_WON", "CLOSED_LOST"] } },
    include: { account: true, owner: true },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getLeadStageCounts() {
  const companyId = await getCompanyId();
  const leads = await db.lead.groupBy({
    by: ["stage"],
    where: { companyId },
    _count: { stage: true },
  });
  const counts: Record<string, number> = {};
  for (const l of leads) counts[l.stage] = l._count.stage;
  return counts;
}

export async function getLeadById(id: string) {
  const companyId = await getCompanyId();
  return db.lead.findFirst({
    where: { id, companyId },
    include: {
      account: { include: { owner: true } },
      owner: true,
      tasks: { include: { assignee: true }, orderBy: { dueAt: "asc" } },
    },
  });
}

// ── Opportunities ────────────────────────

export async function getOpportunities() {
  const companyId = await getCompanyId();
  return db.opportunity.findMany({
    where: { companyId, stage: { notIn: ["CLOSED_WON", "CLOSED_LOST"] } },
    include: { account: true, owner: true },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getOpportunityStageCounts() {
  const companyId = await getCompanyId();
  const opps = await db.opportunity.groupBy({
    by: ["stage"],
    where: { companyId },
    _count: { stage: true },
  });
  const counts: Record<string, number> = {};
  for (const o of opps) counts[o.stage] = o._count.stage;
  return counts;
}

export async function getOpportunityById(id: string) {
  const companyId = await getCompanyId();
  return db.opportunity.findFirst({
    where: { id, companyId },
    include: {
      account: { include: { owner: true } },
      owner: true,
      siteSurvey: true,
      proposals: { orderBy: { version: "desc" } },
      tasks: { include: { assignee: true }, orderBy: { dueAt: "asc" } },
    },
  });
}

// ── Projects ─────────────────────────────

export async function getProjects() {
  const companyId = await getCompanyId();
  return db.project.findMany({
    where: { companyId },
    include: { account: true },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getProjectStageCounts() {
  const companyId = await getCompanyId();
  const projects = await db.project.groupBy({
    by: ["stage"],
    where: { companyId },
    _count: { stage: true },
  });
  const counts: Record<string, number> = {};
  for (const p of projects) counts[p.stage] = p._count.stage;
  return counts;
}

export async function getProjectById(id: string) {
  const companyId = await getCompanyId();
  return db.project.findFirst({
    where: { id, companyId },
    include: {
      account: { include: { owner: true } },
      tasks: { include: { assignee: true }, orderBy: { dueAt: "asc" } },
      documents: { orderBy: { createdAt: "desc" } },
    },
  });
}

// ── Tasks ────────────────────────────────

export async function getTasks() {
  const companyId = await getCompanyId();
  return db.task.findMany({
    where: { companyId },
    include: {
      assignee: true,
      creator: true,
      lead: { include: { account: true } },
      opportunity: { include: { account: true } },
      project: { include: { account: true } },
    },
    orderBy: { dueAt: "asc" },
  });
}

// ── Accounts (recently updated) ──────────

export async function getRecentlyUpdatedAccounts(limit = 8) {
  const companyId = await getCompanyId();
  return db.account.findMany({
    where: { companyId },
    include: { owner: true },
    orderBy: { updatedAt: "desc" },
    take: limit,
  });
}

// ── Account by ID ───────────────────────

export async function getAccountById(id: string) {
  const companyId = await getCompanyId();
  return db.account.findFirst({
    where: { id, companyId },
    include: {
      owner: true,
      leads: { select: { id: true, stage: true }, orderBy: { createdAt: "desc" } },
      opportunities: { select: { id: true, stage: true }, orderBy: { createdAt: "desc" } },
      projects: { select: { id: true, stage: true }, orderBy: { createdAt: "desc" } },
    },
  });
}

// ── Dashboard Stats ──────────────────────

export async function getDashboardStats() {
  const companyId = await getCompanyId();

  const [leadCount, oppCount, projectCount, taskCount, totalPipelineResult] = await Promise.all([
    db.lead.count({ where: { companyId, stage: { notIn: ["CLOSED_WON", "CLOSED_LOST"] } } }),
    db.opportunity.count({ where: { companyId, stage: { notIn: ["CLOSED_WON", "CLOSED_LOST"] } } }),
    db.project.count({ where: { companyId, stage: { not: "COMPLETE" } } }),
    db.task.count({ where: { companyId, status: { in: ["OPEN", "IN_PROGRESS"] } } }),
    db.opportunity.aggregate({
      where: { companyId, stage: { notIn: ["CLOSED_WON", "CLOSED_LOST"] } },
      _sum: { grossPrice: true },
    }),
  ]);

  return {
    activeLeads: leadCount,
    activeOpportunities: oppCount,
    activeProjects: projectCount,
    openTasks: taskCount,
    totalPipeline: totalPipelineResult._sum.grossPrice || 0,
  };
}

// ── Documents ───────────────────────────

export async function getDocumentsByAccount(accountId: string) {
  const companyId = await getCompanyId();
  return db.document.findMany({
    where: { companyId, accountId },
    orderBy: { createdAt: "desc" },
  });
}

export async function getDocumentsByProject(projectId: string) {
  const companyId = await getCompanyId();
  return db.document.findMany({
    where: { companyId, projectId },
    orderBy: { createdAt: "desc" },
  });
}
