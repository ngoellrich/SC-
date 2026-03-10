// ──────────────────────────────────────────
// Shared CRM types, stage configs, helpers
// Stage keys match Prisma enum values (uppercase)
// ──────────────────────────────────────────

// ── Stages ───────────────────────────────

export type LeadStage = "QUALIFIED" | "CONTACTED" | "CLOSED_WON" | "CLOSED_LOST";
export type OpportunityStage = "APPT_BOOKED" | "APPT_COMPLETE" | "NEGOTIATION" | "CONTRACT_SENT" | "CLOSED_WON" | "CLOSED_LOST";
export type ProjectStage = "INTAKE" | "SITE_SURVEY" | "DESIGN" | "PERMITTING" | "INSTALL" | "INSPECTION" | "PTO" | "COMPLETE";

export type CloseOutcome = "won" | "lost";
export type LostReason = "BUDGET" | "COMPETITOR" | "TIMING" | "NO_RESPONSE" | "NOT_QUALIFIED" | "OTHER";

// ── Stage Configs ────────────────────────

export interface StageConfig {
  key: string;
  label: string;
  color: string;
  bgColor: string;
}

export const LEAD_STAGES: StageConfig[] = [
  { key: "QUALIFIED", label: "Qualified", color: "#3B82F6", bgColor: "#3B82F620" },
  { key: "CONTACTED", label: "Contacted", color: "#8B5CF6", bgColor: "#8B5CF620" },
  { key: "CLOSED", label: "Closed", color: "#6B7280", bgColor: "#6B728020" },
];

export const OPPORTUNITY_STAGES: StageConfig[] = [
  { key: "APPT_BOOKED", label: "Appt. Booked", color: "#E8A020", bgColor: "#E8A02020" },
  { key: "APPT_COMPLETE", label: "Appt. Complete", color: "#F59E0B", bgColor: "#F59E0B20" },
  { key: "NEGOTIATION", label: "Negotiation", color: "#8B5CF6", bgColor: "#8B5CF620" },
  { key: "CONTRACT_SENT", label: "Contract Sent", color: "#3B82F6", bgColor: "#3B82F620" },
  { key: "CLOSED", label: "Closed", color: "#6B7280", bgColor: "#6B728020" },
];

export const PROJECT_STAGES: StageConfig[] = [
  { key: "INTAKE", label: "Intake", color: "#3B82F6", bgColor: "#3B82F620" },
  { key: "SITE_SURVEY", label: "Site Survey", color: "#8B5CF6", bgColor: "#8B5CF620" },
  { key: "DESIGN", label: "Design", color: "#E8A020", bgColor: "#E8A02020" },
  { key: "PERMITTING", label: "Permitting", color: "#F59E0B", bgColor: "#F59E0B20" },
  { key: "INSTALL", label: "Install", color: "#16A34A", bgColor: "#16A34A20" },
  { key: "INSPECTION", label: "Inspection", color: "#EA580C", bgColor: "#EA580C20" },
  { key: "PTO", label: "PTO", color: "#0EA5E9", bgColor: "#0EA5E920" },
  { key: "COMPLETE", label: "Complete", color: "#16A34A", bgColor: "#16A34A20" },
];

export const LOST_REASONS: { value: LostReason; label: string }[] = [
  { value: "BUDGET", label: "Budget / Too Expensive" },
  { value: "COMPETITOR", label: "Went With Competitor" },
  { value: "TIMING", label: "Bad Timing / Not Ready" },
  { value: "NO_RESPONSE", label: "No Response" },
  { value: "NOT_QUALIFIED", label: "Not Qualified" },
  { value: "OTHER", label: "Other" },
];

// ── Serialized DB Types (for client components) ──

export interface SerializedAccount {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  altContactName: string | null;
  altPhone: string | null;
  altEmail: string | null;
  addressLine1: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  source: string | null;
  updatedAt: string;
  owner?: { firstName: string | null; lastName: string | null } | null;
}

export interface SerializedLead {
  id: string;
  stage: LeadStage;
  priority: string;
  systemSizeKw: number | null;
  annualKwh: number | null;
  estimatedValue: number | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  account: SerializedAccount;
  owner: { firstName: string | null; lastName: string | null } | null;
}

export interface SerializedOpportunity {
  id: string;
  stage: OpportunityStage;
  priority: string;
  systemSizeKw: number | null;
  annualKwh: number | null;
  grossPrice: number | null;
  itcAmount: number | null;
  netPrice: number | null;
  financingType: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  account: SerializedAccount;
  owner: { firstName: string | null; lastName: string | null } | null;
}

export interface SerializedProject {
  id: string;
  stage: ProjectStage;
  priority: string;
  systemSizeKw: number | null;
  annualKwh: number | null;
  grossPrice: number | null;
  netPrice: number | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  account: SerializedAccount;
}

export interface SerializedTask {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  category: string | null;
  dueAt: string | null;
  completedAt: string | null;
  createdAt: string;
  assignee: { firstName: string | null; lastName: string | null } | null;
  creator: { firstName: string | null; lastName: string | null };
  lead: { id: string; account: { firstName: string; lastName: string } } | null;
  opportunity: { id: string; account: { firstName: string; lastName: string } } | null;
  project: { id: string; account: { firstName: string; lastName: string } } | null;
}

// ── Helpers ──────────────────────────────

export function getStageConfig(stages: StageConfig[], key: string): StageConfig {
  return stages.find((s) => s.key === key) || stages[0];
}

export function accountFullName(account: { firstName: string; lastName: string }): string {
  return `${account.firstName} ${account.lastName}`;
}

export function accountAddress(account: { addressLine1?: string | null; city?: string | null; state?: string | null; zip?: string | null }): string {
  const parts = [account.addressLine1, account.city, account.state, account.zip].filter(Boolean);
  return parts.join(", ") || "No address";
}

export function ownerName(owner: { firstName: string | null; lastName: string | null } | null | undefined): string {
  if (!owner) return "Unassigned";
  return [owner.firstName, owner.lastName].filter(Boolean).join(" ") || "Unassigned";
}

export function daysOpen(createdAt: string): number {
  const created = new Date(createdAt);
  const now = new Date();
  return Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
}

export function priorityLabel(p: string): "high" | "medium" | "low" | "urgent" {
  const map: Record<string, "high" | "medium" | "low" | "urgent"> = {
    URGENT: "urgent", HIGH: "high", MEDIUM: "medium", LOW: "low",
  };
  return map[p] || "medium";
}
