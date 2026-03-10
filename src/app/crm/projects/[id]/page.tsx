import { notFound } from "next/navigation";
import { getProjectById } from "@/lib/queries";
import ProjectDetailClient from "./project-detail-client";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ProjectDetailPage({ params }: Props) {
  const { id } = await params;
  const project = await getProjectById(id);
  if (!project) notFound();

  const serialized = {
    id: project.id,
    stage: project.stage,
    priority: project.priority,
    systemSizeKw: project.systemSizeKw,
    annualKwh: project.annualKwh,
    grossPrice: project.grossPrice,
    netPrice: project.netPrice,
    notes: project.notes,
    // Detail fields from opportunity
    leadSource: project.leadSource,
    bookedBy: project.bookedBy,
    isReferral: project.isReferral,
    utilityCompany: project.utilityCompany,
    utilityBill: project.utilityBill,
    // Contract fields
    solarPanelBrand: project.solarPanelBrand,
    solarPanelModel: project.solarPanelModel,
    inverterBrand: project.inverterBrand,
    inverterModel: project.inverterModel,
    panelQty: project.panelQty,
    batteryBrand: project.batteryBrand,
    batteryModel: project.batteryModel,
    primaryBatteryQty: project.primaryBatteryQty,
    expansionBatteryQty: project.expansionBatteryQty,
    isBackup: project.isBackup,
    backupType: project.backupType,
    roofType: project.roofType,
    stories: project.stories,
    mainPanelAmps: project.mainPanelAmps,
    solarAmount: project.solarAmount,
    batteryAmount: project.batteryAmount,
    roofAmount: project.roofAmount,
    contractAmount: project.contractAmount,
    prepaidAmount: project.prepaidAmount,
    totalRevenue: project.totalRevenue,
    contractSignedAt: project.contractSignedAt?.toISOString() ?? null,
    permittingStartAt: project.permittingStartAt?.toISOString() ?? null,
    permittingApprovedAt: project.permittingApprovedAt?.toISOString() ?? null,
    installScheduledAt: project.installScheduledAt?.toISOString() ?? null,
    installCompletedAt: project.installCompletedAt?.toISOString() ?? null,
    inspectionAt: project.inspectionAt?.toISOString() ?? null,
    ptoSubmittedAt: project.ptoSubmittedAt?.toISOString() ?? null,
    ptoGrantedAt: project.ptoGrantedAt?.toISOString() ?? null,
    completedAt: project.completedAt?.toISOString() ?? null,
    createdAt: project.createdAt.toISOString(),
    updatedAt: project.updatedAt.toISOString(),
    account: {
      id: project.account.id,
      firstName: project.account.firstName,
      lastName: project.account.lastName,
      email: project.account.email,
      phone: project.account.phone,
      altContactName: project.account.altContactName,
      altPhone: project.account.altPhone,
      altEmail: project.account.altEmail,
      addressLine1: project.account.addressLine1,
      city: project.account.city,
      state: project.account.state,
      zip: project.account.zip,
      source: project.account.source,
      updatedAt: project.account.updatedAt.toISOString(),
    },
    tasks: project.tasks.map((t) => ({
      id: t.id,
      title: t.title,
      status: t.status,
      priority: t.priority,
      dueAt: t.dueAt?.toISOString() ?? null,
      completedAt: t.completedAt?.toISOString() ?? null,
      assignee: t.assignee ? { firstName: t.assignee.firstName, lastName: t.assignee.lastName } : null,
    })),
    documents: project.documents.map((d) => ({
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
    })),
  };

  return <ProjectDetailClient project={serialized} />;
}
