import { notFound } from "next/navigation";
import { getOpportunityById, getDocumentsByAccount } from "@/lib/queries";
import OpportunityDetailClient from "./opportunity-detail-client";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function OpportunityDetailPage({ params }: Props) {
  const { id } = await params;
  const opp = await getOpportunityById(id);
  if (!opp) notFound();

  const documents = await getDocumentsByAccount(opp.accountId);

  const serialized = {
    id: opp.id,
    stage: opp.stage,
    priority: opp.priority,
    systemSizeKw: opp.systemSizeKw,
    annualKwh: opp.annualKwh,
    grossPrice: opp.grossPrice,
    itcAmount: opp.itcAmount,
    netPrice: opp.netPrice,
    financingType: opp.financingType,
    notes: opp.notes,
    createdAt: opp.createdAt.toISOString(),
    updatedAt: opp.updatedAt.toISOString(),
    // Detail fields
    leadSource: opp.leadSource,
    bookedBy: opp.bookedBy,
    isReferral: opp.isReferral,
    appointmentAt: opp.appointmentAt?.toISOString() ?? null,
    designLink: opp.designLink,
    utilityCompany: opp.utilityCompany,
    utilityBill: opp.utilityBill,
    // Contract fields
    solarPanelBrand: opp.solarPanelBrand,
    solarPanelModel: opp.solarPanelModel,
    inverterBrand: opp.inverterBrand,
    inverterModel: opp.inverterModel,
    panelQty: opp.panelQty,
    batteryBrand: opp.batteryBrand,
    batteryModel: opp.batteryModel,
    primaryBatteryQty: opp.primaryBatteryQty,
    expansionBatteryQty: opp.expansionBatteryQty,
    isBackup: opp.isBackup,
    backupType: opp.backupType,
    roofType: opp.roofType,
    stories: opp.stories,
    mainPanelAmps: opp.mainPanelAmps,
    solarAmount: opp.solarAmount,
    batteryAmount: opp.batteryAmount,
    roofAmount: opp.roofAmount,
    contractAmount: opp.contractAmount,
    prepaidAmount: opp.prepaidAmount,
    totalRevenue: opp.totalRevenue,
    account: {
      id: opp.account.id,
      firstName: opp.account.firstName,
      lastName: opp.account.lastName,
      email: opp.account.email,
      phone: opp.account.phone,
      altContactName: opp.account.altContactName,
      altPhone: opp.account.altPhone,
      altEmail: opp.account.altEmail,
      addressLine1: opp.account.addressLine1,
      city: opp.account.city,
      state: opp.account.state,
      zip: opp.account.zip,
      source: opp.account.source,
      updatedAt: opp.account.updatedAt.toISOString(),
    },
    owner: opp.owner ? { firstName: opp.owner.firstName, lastName: opp.owner.lastName } : null,
    tasks: opp.tasks.map((t) => ({
      id: t.id,
      title: t.title,
      status: t.status,
      priority: t.priority,
      dueAt: t.dueAt?.toISOString() ?? null,
      completedAt: t.completedAt?.toISOString() ?? null,
      assignee: t.assignee ? { firstName: t.assignee.firstName, lastName: t.assignee.lastName } : null,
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

  return <OpportunityDetailClient opportunity={serialized} initialDocuments={serializedDocs} />;
}
