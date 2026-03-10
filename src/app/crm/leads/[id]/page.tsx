import { notFound } from "next/navigation";
import { getLeadById, getDocumentsByAccount } from "@/lib/queries";
import LeadDetailClient from "./lead-detail-client";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function LeadDetailPage({ params }: Props) {
  const { id } = await params;
  const lead = await getLeadById(id);
  if (!lead) notFound();

  const documents = await getDocumentsByAccount(lead.accountId);

  const daysOpen = Math.floor(
    (Date.now() - lead.createdAt.getTime()) / (1000 * 60 * 60 * 24)
  );

  const serialized = {
    id: lead.id,
    stage: lead.stage,
    priority: lead.priority,
    systemSizeKw: lead.systemSizeKw,
    annualKwh: lead.annualKwh,
    estimatedValue: lead.estimatedValue,
    notes: lead.notes,
    daysOpen,
    createdAt: lead.createdAt.toISOString(),
    updatedAt: lead.updatedAt.toISOString(),
    account: {
      id: lead.account.id,
      firstName: lead.account.firstName,
      lastName: lead.account.lastName,
      email: lead.account.email,
      phone: lead.account.phone,
      altContactName: lead.account.altContactName,
      altPhone: lead.account.altPhone,
      altEmail: lead.account.altEmail,
      addressLine1: lead.account.addressLine1,
      city: lead.account.city,
      state: lead.account.state,
      zip: lead.account.zip,
      source: lead.account.source,
      updatedAt: lead.account.updatedAt.toISOString(),
    },
    owner: lead.owner
      ? { firstName: lead.owner.firstName, lastName: lead.owner.lastName }
      : null,
    tasks: lead.tasks.map((t) => ({
      id: t.id,
      title: t.title,
      status: t.status,
      priority: t.priority,
      dueAt: t.dueAt?.toISOString() ?? null,
      completedAt: t.completedAt?.toISOString() ?? null,
      assignee: t.assignee
        ? { firstName: t.assignee.firstName, lastName: t.assignee.lastName }
        : null,
    })),
  };

  const serializedDocs = documents.map((d) => ({
    id: d.id,
    name: d.name,
    type: d.type,
    status: d.status,
    fileUrl: d.fileUrl,
    fileSize: d.fileSize,
    mimeType: d.mimeType,
    notes: d.notes,
    createdAt: d.createdAt.toISOString(),
    submittedAt: d.submittedAt?.toISOString() ?? null,
    approvedAt: d.approvedAt?.toISOString() ?? null,
  }));

  return (
    <LeadDetailClient lead={serialized} initialDocuments={serializedDocs} />
  );
}
