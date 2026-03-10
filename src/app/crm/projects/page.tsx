import { getProjects } from "@/lib/queries";
import ProjectsClient from "./projects-client";

export default async function ProjectsPage() {
  const projects = await getProjects();

  const serialized = projects.map((p) => ({
    id: p.id,
    stage: p.stage,
    priority: p.priority,
    systemSizeKw: p.systemSizeKw,
    annualKwh: p.annualKwh,
    grossPrice: p.grossPrice,
    netPrice: p.netPrice,
    notes: p.notes,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
    account: {
      id: p.account.id,
      firstName: p.account.firstName,
      lastName: p.account.lastName,
      email: p.account.email,
      phone: p.account.phone,
      altContactName: p.account.altContactName,
      altPhone: p.account.altPhone,
      altEmail: p.account.altEmail,
      addressLine1: p.account.addressLine1,
      city: p.account.city,
      state: p.account.state,
      zip: p.account.zip,
      source: p.account.source,
      updatedAt: p.account.updatedAt.toISOString(),
    },
  }));

  return <ProjectsClient initialProjects={serialized} />;
}
