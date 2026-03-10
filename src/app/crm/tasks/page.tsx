import { getTasks } from "@/lib/queries";
import TasksClient from "./tasks-client";

export default async function TasksPage() {
  const tasks = await getTasks();

  const serialized = tasks.map((t) => ({
    id: t.id,
    title: t.title,
    description: t.description,
    status: t.status,
    priority: t.priority,
    category: t.category,
    dueAt: t.dueAt?.toISOString() ?? null,
    completedAt: t.completedAt?.toISOString() ?? null,
    createdAt: t.createdAt.toISOString(),
    assignee: t.assignee
      ? { firstName: t.assignee.firstName, lastName: t.assignee.lastName }
      : null,
    creator: { firstName: t.creator.firstName, lastName: t.creator.lastName },
    lead: t.lead
      ? { id: t.lead.id, account: { firstName: t.lead.account.firstName, lastName: t.lead.account.lastName } }
      : null,
    opportunity: t.opportunity
      ? { id: t.opportunity.id, account: { firstName: t.opportunity.account.firstName, lastName: t.opportunity.account.lastName } }
      : null,
    project: t.project
      ? { id: t.project.id, account: { firstName: t.project.account.firstName, lastName: t.project.account.lastName } }
      : null,
  }));

  return <TasksClient initialTasks={serialized} />;
}
