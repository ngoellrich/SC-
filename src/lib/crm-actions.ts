"use server";

import { db } from "@/lib/db";
import type { LostReason } from "@/lib/crm-data";

const SEED_COMPANY_SLUG = "solarconnect-demo";

async function getCompanyId(): Promise<string> {
  const company = await db.company.findFirst({
    where: { slug: SEED_COMPANY_SLUG },
    select: { id: true },
  });
  if (!company) throw new Error("No company found. Run the seed script.");
  return company.id;
}

/**
 * Close a Lead as WON → creates an Opportunity with the same account and metrics.
 * Returns the new Opportunity ID for redirect.
 */
export async function closeLeadWon(leadId: string) {
  const companyId = await getCompanyId();

  const lead = await db.lead.findFirst({
    where: { id: leadId, companyId },
    select: {
      id: true,
      accountId: true,
      ownerId: true,
      priority: true,
      systemSizeKw: true,
      annualKwh: true,
      estimatedValue: true,
      notes: true,
    },
  });
  if (!lead) throw new Error("Lead not found");

  const [, opportunity] = await db.$transaction([
    db.lead.update({
      where: { id: leadId },
      data: { stage: "CLOSED_WON", closedAt: new Date() },
    }),
    db.opportunity.create({
      data: {
        companyId,
        accountId: lead.accountId,
        ownerId: lead.ownerId,
        convertedFromId: lead.id,
        stage: "APPT_BOOKED",
        priority: lead.priority,
        systemSizeKw: lead.systemSizeKw,
        annualKwh: lead.annualKwh,
        grossPrice: lead.estimatedValue,
        notes: lead.notes,
      },
    }),
  ]);

  return { opportunityId: opportunity.id };
}

/**
 * Close a Lead as LOST → update stage, record reason.
 */
export async function closeLeadLost(
  leadId: string,
  lostReason: string,
  notes?: string
) {
  const companyId = await getCompanyId();

  const lead = await db.lead.findFirst({
    where: { id: leadId, companyId },
    select: { id: true },
  });
  if (!lead) throw new Error("Lead not found");

  await db.lead.update({
    where: { id: leadId },
    data: {
      stage: "CLOSED_LOST",
      closedAt: new Date(),
      lostReason: lostReason as LostReason,
      lostNotes: notes || null,
    },
  });

  return { success: true };
}

/**
 * Close an Opportunity as WON → creates a Project with the same account and metrics.
 * Returns the new Project ID for redirect.
 */
export async function closeOpportunityWon(opportunityId: string) {
  const companyId = await getCompanyId();

  const opp = await db.opportunity.findFirst({
    where: { id: opportunityId, companyId },
  });
  if (!opp) throw new Error("Opportunity not found");

  const [, project] = await db.$transaction([
    db.opportunity.update({
      where: { id: opportunityId },
      data: { stage: "CLOSED_WON", closedAt: new Date() },
    }),
    db.project.create({
      data: {
        companyId,
        accountId: opp.accountId,
        convertedFromId: opp.id,
        stage: "INTAKE",
        priority: opp.priority,
        leadSource: opp.leadSource,
        bookedBy: opp.bookedBy,
        isReferral: opp.isReferral,
        utilityCompany: opp.utilityCompany,
        utilityBill: opp.utilityBill,
        annualKwh: opp.annualKwh,
        systemSizeKw: opp.systemSizeKw,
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
        grossPrice: opp.grossPrice,
        netPrice: opp.netPrice,
        solarAmount: opp.solarAmount,
        batteryAmount: opp.batteryAmount,
        roofAmount: opp.roofAmount,
        contractAmount: opp.contractAmount,
        prepaidAmount: opp.prepaidAmount,
        totalRevenue: opp.totalRevenue,
        notes: opp.notes,
        contractSignedAt: new Date(),
      },
    }),
  ]);

  return { projectId: project.id };
}

/**
 * Update opportunity detail/contract fields.
 */
export async function updateOpportunity(
  opportunityId: string,
  data: Record<string, unknown>
) {
  const companyId = await getCompanyId();

  const opp = await db.opportunity.findFirst({
    where: { id: opportunityId, companyId },
    select: { id: true },
  });
  if (!opp) throw new Error("Opportunity not found");

  // Whitelist allowed fields
  const allowed = new Set([
    "leadSource", "bookedBy", "isReferral", "appointmentAt", "designLink",
    "utilityCompany", "utilityBill", "annualKwh", "systemSizeKw", "notes",
    "solarPanelBrand", "solarPanelModel", "inverterBrand", "inverterModel",
    "panelQty", "batteryBrand", "batteryModel", "primaryBatteryQty",
    "expansionBatteryQty", "isBackup", "backupType", "roofType", "stories",
    "mainPanelAmps", "grossPrice", "itcAmount", "netPrice", "solarAmount",
    "batteryAmount", "roofAmount", "contractAmount", "prepaidAmount",
    "totalRevenue", "financingType", "priority",
  ]);

  const safeData: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if (allowed.has(key)) safeData[key] = value;
  }

  await db.opportunity.update({
    where: { id: opportunityId },
    data: safeData,
  });

  return { success: true };
}

/**
 * Update account fields.
 */
export async function updateAccount(
  accountId: string,
  data: Record<string, unknown>
) {
  const companyId = await getCompanyId();

  const account = await db.account.findFirst({
    where: { id: accountId, companyId },
    select: { id: true },
  });
  if (!account) throw new Error("Account not found");

  const allowed = new Set([
    "firstName", "lastName", "email", "phone",
    "altContactName", "altPhone", "altEmail",
    "addressLine1", "addressLine2", "city", "state", "zip",
    "utilityProvider", "utilityRate", "source", "notes",
  ]);

  const safeData: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if (allowed.has(key)) safeData[key] = value;
  }

  const updated = await db.account.update({
    where: { id: accountId },
    data: safeData,
  });

  return { success: true, account: updated };
}

/**
 * Close an Opportunity as LOST → update stage, record reason.
 */
export async function closeOpportunityLost(
  opportunityId: string,
  lostReason: string,
  notes?: string
) {
  const companyId = await getCompanyId();

  const opp = await db.opportunity.findFirst({
    where: { id: opportunityId, companyId },
    select: { id: true },
  });
  if (!opp) throw new Error("Opportunity not found");

  await db.opportunity.update({
    where: { id: opportunityId },
    data: {
      stage: "CLOSED_LOST",
      closedAt: new Date(),
      lostReason: lostReason as LostReason,
      lostNotes: notes || null,
    },
  });

  return { success: true };
}
