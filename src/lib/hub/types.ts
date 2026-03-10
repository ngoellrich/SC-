// ── Hub Types ────────────────────────────────────────────────────────────────

export interface Installer {
  name: string;
  base_price_per_watt: number;
  second_system_cost: number;
  base_ppw: number;
}

export interface Territory {
  name: string;
  installers: string[];
}

export interface Panel {
  name: string;
  wattage: number;
  prices: Record<string, number>;
  installers: string[];
}

export interface Inverter {
  name: string;
  ppw: Record<string, number>;
  compatBatteries: string[];
}

export interface BatteryPricing {
  [installer: string]: { [qty: string]: number };
}

export interface MountingType {
  name: string;
  ppw: Record<string, number>;
}

export interface BackupType {
  name: string;
  prices: Record<string, number>;
  territories: string[];
  batteries: string[];
}

export interface FinanceType {
  name: string;
  multiplier: number;
  installers: string[];
  projectTypes: string[];
  ppw_min?: number | null;
  ppw_cap?: number | null;
}

export interface AdditionalWorkItem {
  name: string;
  prices: Record<string, number>;
  installers: string[];
}

export interface ReferralStatus {
  id: string;
  name: string;
  color: string;
  order: number;
  is_paid: boolean;
}

export interface Role {
  label: string;
  color: string;
}

export interface HubUser {
  id: string;
  name: string;
  email: string;
  role: string;
  repCode: string;
  display_id: string;
  min_ppw: Record<string, number> | null;
  linked_rep_ids?: string[];
}

export interface CommissionRep {
  rep_id: string;
  rep_name: string;
  commission_amount: number;
  is_primary: boolean;
}

export interface Commission {
  id: string;
  display_id: string;
  customer_name: string;
  installer: string;
  system_size_kw: number;
  total_price: number;
  ppw: number;
  reps: CommissionRep[];
  total_commission: number;
  status: string;
  created_at: string;
}

export interface Referral {
  id: string;
  display_id: string;
  customer_first_name: string;
  customer_last_name: string;
  customer_address: string;
  customer_email: string;
  customer_phone: string;
  affiliate_id: string;
  affiliate_name: string;
  linked_rep_ids: string[];
  linked_rep_names: string[];
  status: string;
  payout_amount: number;
  created_at: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  created_at: string;
  is_active: boolean;
}

export interface KBSection {
  h: string;
  c: string;
}

export interface KBItem {
  name: string;
  badge: string;
  sections: KBSection[];
}

export interface KBCategory {
  id: string;
  icon: string;
  color: string;
  title: string;
  desc: string;
  items: KBItem[];
}

export interface SavedQuote {
  id: string;
  display_id: string;
  customer_name: string;
  installer: string;
  territory: string;
  projectType: string;
  financeType: string;
  system_size_kw: number;
  total_price: number;
  ppw: number;
  panel: string;
  numPanels: number;
  inverter: string;
  battery: string;
  numBatteries: number;
  reps: CommissionRep[];
  total_commission: number;
  status: string;
  created_at: string;
}

export interface PriceBreakdown {
  panelCost: number;
  invCost: number;
  battCost: number;
  mountCost: number;
  backupCost: number;
  battOnlyAdder: number;
  addTotal: number;
  addBreak: { name: string; cost: number }[];
  secCost: number;
  commAmt: number;
  base: number;
  total: number;
  kw: number;
  watts: number;
  effPPW: number;
}
