import { getLeads } from "@/lib/queries";
import LeadsClient from "./leads-client";

export default async function LeadsPage() {
  const leads = await getLeads();

  const serializedLeads = leads.map((l) => ({
    id: l.id,
    stage: l.stage,
    priority: l.priority,
    systemSizeKw: l.systemSizeKw,
    annualKwh: l.annualKwh,
    estimatedValue: l.estimatedValue,
    notes: l.notes,
    createdAt: l.createdAt.toISOString(),
    updatedAt: l.updatedAt.toISOString(),
    account: {
      id: l.account.id,
      firstName: l.account.firstName,
      lastName: l.account.lastName,
      email: l.account.email,
      phone: l.account.phone,
      altContactName: l.account.altContactName,
      altPhone: l.account.altPhone,
      altEmail: l.account.altEmail,
      addressLine1: l.account.addressLine1,
      city: l.account.city,
      state: l.account.state,
      zip: l.account.zip,
      source: l.account.source,
      updatedAt: l.account.updatedAt.toISOString(),
    },
    owner: l.owner
      ? { firstName: l.owner.firstName, lastName: l.owner.lastName }
      : null,
  }));

  return <LeadsClient initialLeads={serializedLeads} />;
}
