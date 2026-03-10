import { getOpportunities } from "@/lib/queries";
import OpportunitiesClient from "./opportunities-client";

export default async function OpportunitiesPage() {
  const opportunities = await getOpportunities();

  const serialized = opportunities.map((o) => ({
    id: o.id,
    stage: o.stage,
    priority: o.priority,
    systemSizeKw: o.systemSizeKw,
    annualKwh: o.annualKwh,
    grossPrice: o.grossPrice,
    itcAmount: o.itcAmount,
    netPrice: o.netPrice,
    financingType: o.financingType,
    notes: o.notes,
    createdAt: o.createdAt.toISOString(),
    updatedAt: o.updatedAt.toISOString(),
    account: {
      id: o.account.id,
      firstName: o.account.firstName,
      lastName: o.account.lastName,
      email: o.account.email,
      phone: o.account.phone,
      altContactName: o.account.altContactName,
      altPhone: o.account.altPhone,
      altEmail: o.account.altEmail,
      addressLine1: o.account.addressLine1,
      city: o.account.city,
      state: o.account.state,
      zip: o.account.zip,
      source: o.account.source,
      updatedAt: o.account.updatedAt.toISOString(),
    },
    owner: o.owner
      ? { firstName: o.owner.firstName, lastName: o.owner.lastName }
      : null,
  }));

  return <OpportunitiesClient initialOpportunities={serialized} />;
}
