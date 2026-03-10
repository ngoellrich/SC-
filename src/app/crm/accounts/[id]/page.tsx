import { notFound } from "next/navigation";
import { getAccountById } from "@/lib/queries";
import AccountEditClient from "./account-edit-client";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function AccountPage({ params }: Props) {
  const { id } = await params;
  const account = await getAccountById(id);
  if (!account) notFound();

  const serialized = {
    id: account.id,
    firstName: account.firstName,
    lastName: account.lastName,
    email: account.email,
    phone: account.phone,
    altContactName: account.altContactName,
    altPhone: account.altPhone,
    altEmail: account.altEmail,
    addressLine1: account.addressLine1,
    addressLine2: account.addressLine2,
    city: account.city,
    state: account.state,
    zip: account.zip,
    source: account.source,
    notes: account.notes,
    utilityProvider: account.utilityProvider,
    utilityRate: account.utilityRate,
    owner: account.owner
      ? { firstName: account.owner.firstName, lastName: account.owner.lastName }
      : null,
    leads: account.leads,
    opportunities: account.opportunities,
    projects: account.projects,
    createdAt: account.createdAt.toISOString(),
    updatedAt: account.updatedAt.toISOString(),
  };

  return <AccountEditClient account={serialized} />;
}
