"use server";

import { z } from "zod";
import { db } from "@/lib/db";

const SEED_COMPANY_SLUG = "solarconnect-demo";

async function getCompanyId(): Promise<string> {
  const company = await db.company.findFirst({
    where: { slug: SEED_COMPANY_SLUG },
    select: { id: true },
  });
  if (!company) throw new Error("No company found. Run the seed script.");
  return company.id;
}

async function getFirstUserId(companyId: string): Promise<string> {
  const user = await db.user.findFirst({
    where: { companyId },
    select: { id: true },
  });
  if (!user) throw new Error("No user found.");
  return user.id;
}

const createTaskSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  priority: z.enum(["URGENT", "HIGH", "MEDIUM", "LOW"]),
  leadId: z.string().optional(),
  opportunityId: z.string().optional(),
  projectId: z.string().optional(),
  dueAt: z.string().optional(),
});

export async function createTask(data: z.infer<typeof createTaskSchema>) {
  const parsed = createTaskSchema.parse(data);
  const companyId = await getCompanyId();
  const creatorId = await getFirstUserId(companyId);

  const task = await db.task.create({
    data: {
      companyId,
      creatorId,
      title: parsed.title,
      priority: parsed.priority,
      leadId: parsed.leadId || null,
      opportunityId: parsed.opportunityId || null,
      projectId: parsed.projectId || null,
      dueAt: parsed.dueAt ? new Date(parsed.dueAt) : null,
    },
    include: {
      assignee: true,
    },
  });

  return {
    id: task.id,
    title: task.title,
    status: task.status,
    priority: task.priority,
    dueAt: task.dueAt?.toISOString() || null,
    completedAt: null,
    assignee: task.assignee
      ? { firstName: task.assignee.firstName, lastName: task.assignee.lastName }
      : null,
  };
}

/**
 * Cycle task status: OPEN → IN_PROGRESS → DONE
 * Returns the new status and completedAt.
 */
export async function cycleTaskStatus(taskId: string) {
  const companyId = await getCompanyId();

  const task = await db.task.findFirst({
    where: { id: taskId, companyId },
    select: { status: true },
  });
  if (!task) throw new Error("Task not found");

  let newStatus: "OPEN" | "IN_PROGRESS" | "DONE";
  let completedAt: Date | null = null;

  if (task.status === "OPEN") {
    newStatus = "IN_PROGRESS";
  } else if (task.status === "IN_PROGRESS") {
    newStatus = "DONE";
    completedAt = new Date();
  } else {
    // Already DONE or CANCELLED — no change
    return { status: task.status, completedAt: null };
  }

  await db.task.update({
    where: { id: taskId },
    data: { status: newStatus, completedAt },
  });

  return {
    status: newStatus,
    completedAt: completedAt?.toISOString() || null,
  };
}

/**
 * Revert a DONE task back to IN_PROGRESS (undo completion).
 */
export async function undoTaskCompletion(taskId: string) {
  const companyId = await getCompanyId();

  const task = await db.task.findFirst({
    where: { id: taskId, companyId },
    select: { status: true },
  });
  if (!task) throw new Error("Task not found");
  if (task.status !== "DONE") return { status: task.status, completedAt: null };

  await db.task.update({
    where: { id: taskId },
    data: { status: "IN_PROGRESS", completedAt: null },
  });

  return { status: "IN_PROGRESS" as const, completedAt: null };
}

export async function searchRelatedEntities(query: string) {
  if (!query || query.length < 2) return [];

  const companyId = await getCompanyId();
  const q = query.toLowerCase();

  const [leads, opportunities, projects] = await Promise.all([
    db.lead.findMany({
      where: {
        companyId,
        stage: { notIn: ["CLOSED_WON", "CLOSED_LOST"] },
        account: {
          OR: [
            { firstName: { contains: q, mode: "insensitive" } },
            { lastName: { contains: q, mode: "insensitive" } },
          ],
        },
      },
      include: { account: { select: { firstName: true, lastName: true } } },
      take: 5,
    }),
    db.opportunity.findMany({
      where: {
        companyId,
        stage: { notIn: ["CLOSED_WON", "CLOSED_LOST"] },
        account: {
          OR: [
            { firstName: { contains: q, mode: "insensitive" } },
            { lastName: { contains: q, mode: "insensitive" } },
          ],
        },
      },
      include: { account: { select: { firstName: true, lastName: true } } },
      take: 5,
    }),
    db.project.findMany({
      where: {
        companyId,
        account: {
          OR: [
            { firstName: { contains: q, mode: "insensitive" } },
            { lastName: { contains: q, mode: "insensitive" } },
          ],
        },
      },
      include: { account: { select: { firstName: true, lastName: true } } },
      take: 5,
    }),
  ]);

  return [
    ...leads.map((l) => ({
      type: "lead" as const,
      id: l.id,
      label: `Lead: ${l.account.firstName} ${l.account.lastName}`,
    })),
    ...opportunities.map((o) => ({
      type: "opportunity" as const,
      id: o.id,
      label: `Opp: ${o.account.firstName} ${o.account.lastName}`,
    })),
    ...projects.map((p) => ({
      type: "project" as const,
      id: p.id,
      label: `Project: ${p.account.firstName} ${p.account.lastName}`,
    })),
  ];
}
