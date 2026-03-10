import type {
  Territory, Installer, Panel, Inverter, BatteryPricing,
  MountingType, BackupType, FinanceType, AdditionalWorkItem,
  ReferralStatus, Role, HubUser, Commission, Referral, Announcement,
  KBCategory,
} from "./types";

// ── Territories ──────────────────────────────────────────────────────────────
export const TERRITORIES: Territory[] = [
  { name: "NorCal", installers: ["ACDC"] },
  { name: "SoCal", installers: ["ACDC", "Sun Capital"] },
];

// ── Installers ───────────────────────────────────────────────────────────────
export const INSTALLERS: Record<string, Installer> = {
  ACDC: { name: "ACDC", base_price_per_watt: 2.50, second_system_cost: 500, base_ppw: 2.65 },
  "Sun Capital": { name: "Sun Capital", base_price_per_watt: 2.75, second_system_cost: 600, base_ppw: 2.45 },
};

// ── Panels ───────────────────────────────────────────────────────────────────
export const PANELS: Panel[] = [
  { name: "QCELL Q.PEAK 410", wattage: 410, prices: { ACDC: 0.45, "Sun Capital": 0.48 }, installers: ["ACDC", "Sun Capital"] },
  { name: "Hyundai HiN 435", wattage: 435, prices: { ACDC: 0.48 }, installers: ["ACDC"] },
  { name: "JA 440", wattage: 440, prices: { ACDC: 0.50, "Sun Capital": 0.52 }, installers: ["ACDC", "Sun Capital"] },
  { name: "QCELL Q.TRON 420", wattage: 420, prices: { "Sun Capital": 0.55 }, installers: ["Sun Capital"] },
];

// ── Inverters ────────────────────────────────────────────────────────────────
export const INVERTERS: Inverter[] = [
  { name: "Enphase IQ8HC", ppw: { ACDC: 0.15, "Sun Capital": 0.18 }, compatBatteries: ["Enphase 10C", "Enphase 5P"] },
  { name: "Tesla Powerwall 3", ppw: { ACDC: 0.20, "Sun Capital": 0.22 }, compatBatteries: ["Tesla Powerwall 3"] },
];

// ── Batteries ────────────────────────────────────────────────────────────────
export const BATTERIES: Record<string, BatteryPricing> = {
  "Enphase 10C": {
    ACDC: { "1": 6500, "2": 12500, "3": 18000, "4": 23000, "5": 28000, "6": 33000 },
    "Sun Capital": { "1": 6800, "2": 13000, "3": 18800, "4": 24000, "5": 29500, "6": 35000 },
  },
  "Enphase 5P": {
    ACDC: { "1": 4500, "2": 8500, "3": 12000, "4": 15500, "5": 19000, "6": 22500 },
    "Sun Capital": { "1": 4700, "2": 9000, "3": 13000, "4": 16500, "5": 20000, "6": 24000 },
  },
  "Tesla Powerwall 3": {
    ACDC: { "1": 8500, "2": 16000, "3": 23000, "4": 30000, "5": 37000, "6": 44000 },
    "Sun Capital": { "1": 8800, "2": 17000, "3": 24500, "4": 32000, "5": 39500, "6": 47000 },
  },
};

// ── Mounting Types ───────────────────────────────────────────────────────────
export const MOUNTING_TYPES: MountingType[] = [
  { name: "Comp Shingle", ppw: { ACDC: 0.00, "Sun Capital": 0.00 } },
  { name: "Concrete Tile", ppw: { ACDC: 0.08, "Sun Capital": 0.09 } },
  { name: "Metal", ppw: { ACDC: 0.05, "Sun Capital": 0.06 } },
  { name: "Flat", ppw: { ACDC: 0.06, "Sun Capital": 0.07 } },
  { name: "Ground Mount", ppw: { ACDC: 0.40, "Sun Capital": 0.45 } },
];

// ── Backup Types ─────────────────────────────────────────────────────────────
export const BACKUP_TYPES: BackupType[] = [
  { name: "No back-up", prices: { ACDC: 0, "Sun Capital": 0 }, territories: ["NorCal", "SoCal"], batteries: ["Enphase 5P", "Enphase 10C"] },
  { name: "Meter Collar (PGE)", prices: { ACDC: 800, "Sun Capital": 850 }, territories: ["NorCal"], batteries: ["Enphase 5P", "Enphase 10C"] },
  { name: "System Controller", prices: { ACDC: 1200, "Sun Capital": 1300 }, territories: ["NorCal", "SoCal"], batteries: ["Enphase 5P", "Enphase 10C"] },
  { name: "Meter Collar (SCE, SDGE)", prices: { ACDC: 800, "Sun Capital": 850 }, territories: ["SoCal"], batteries: ["Enphase 5P", "Enphase 10C"] },
  { name: "Back-up switch (PGE, SMUD)", prices: { ACDC: 600, "Sun Capital": 650 }, territories: ["NorCal"], batteries: ["Tesla Powerwall 3"] },
  { name: "Gateway (All other NorCal)", prices: { ACDC: 1500, "Sun Capital": 1600 }, territories: ["NorCal"], batteries: ["Tesla Powerwall 3"] },
  { name: "Back-up switch (SCE, SDGE)", prices: { ACDC: 600, "Sun Capital": 650 }, territories: ["SoCal"], batteries: ["Tesla Powerwall 3"] },
  { name: "Gateway (All other SoCal)", prices: { ACDC: 1500, "Sun Capital": 1600 }, territories: ["SoCal"], batteries: ["Tesla Powerwall 3"] },
];

// ── Finance Types ────────────────────────────────────────────────────────────
export const FINANCE_TYPES: FinanceType[] = [
  { name: "Cash", multiplier: 1.00, installers: ["ACDC", "Sun Capital"], projectTypes: ["Solar + Battery", "Solar Only", "Battery Only"] },
  { name: "Concert Finance", multiplier: 1.15, installers: ["ACDC"], projectTypes: ["Solar + Battery"] },
  { name: "Lightreach", multiplier: 1.12, installers: ["ACDC"], projectTypes: ["Solar + Battery", "Solar Only"] },
  { name: "ELN", multiplier: 1.10, installers: ["ACDC"], projectTypes: ["Solar + Battery", "Solar Only"] },
  { name: "GoGreen", multiplier: 1.08, installers: ["ACDC"], projectTypes: ["Solar + Battery", "Solar Only"] },
  { name: "Goodleap Finance", multiplier: 1.14, installers: ["Sun Capital"], projectTypes: ["Solar + Battery", "Solar Only", "Battery Only"] },
  { name: "Climate First", multiplier: 1.11, installers: ["Sun Capital"], projectTypes: ["Solar + Battery", "Solar Only", "Battery Only"] },
  { name: "Wheelhouse", multiplier: 1.09, installers: ["Sun Capital"], projectTypes: ["Solar + Battery", "Solar Only", "Battery Only"] },
  { name: "Sunrun PPA", multiplier: 1.20, installers: ["Sun Capital"], projectTypes: ["Solar + Battery", "Solar Only"] },
];

// ── Additional Work ──────────────────────────────────────────────────────────
export const ADDITIONAL_WORK: AdditionalWorkItem[] = [
  { name: "MPU", prices: { ACDC: 2500, "Sun Capital": 2800 }, installers: ["ACDC", "Sun Capital"] },
  { name: "Subpanel", prices: { ACDC: 1500, "Sun Capital": 1700 }, installers: ["ACDC", "Sun Capital"] },
  { name: "Derate", prices: { ACDC: 800, "Sun Capital": 900 }, installers: ["ACDC", "Sun Capital"] },
  { name: "Bollards", prices: { ACDC: 600, "Sun Capital": 700 }, installers: ["ACDC", "Sun Capital"] },
  { name: "Tesla EV Charger", prices: { "Sun Capital": 1500 }, installers: ["Sun Capital"] },
  { name: "Enphase EV Charger", prices: { ACDC: 1200 }, installers: ["ACDC"] },
  { name: "EV Outlet", prices: { ACDC: 400, "Sun Capital": 450 }, installers: ["ACDC", "Sun Capital"] },
  { name: "EV Level 2", prices: { ACDC: 800, "Sun Capital": 900 }, installers: ["ACDC", "Sun Capital"] },
];

// ── Project Types ────────────────────────────────────────────────────────────
export const PROJECT_TYPES = ["Solar + Battery", "Solar Only", "Battery Only"];

// ── Battery Only Adder ───────────────────────────────────────────────────────
export const BATTERY_ONLY_ADDER: Record<string, number> = { ACDC: 4000, "Sun Capital": 2500 };

// ── Referral Statuses ────────────────────────────────────────────────────────
export const REFERRAL_STATUSES: ReferralStatus[] = [
  { id: "s1", name: "Pending", color: "yellow", order: 0, is_paid: false },
  { id: "s2", name: "Contacted", color: "blue", order: 1, is_paid: false },
  { id: "s3", name: "Qualified", color: "purple", order: 2, is_paid: false },
  { id: "s4", name: "Sold", color: "green", order: 3, is_paid: false },
  { id: "s5", name: "Paid", color: "emerald", order: 4, is_paid: true },
  { id: "s6", name: "Cancelled", color: "red", order: 5, is_paid: false },
];

// ── Roles ────────────────────────────────────────────────────────────────────
export const ROLES: Record<string, Role> = {
  super_admin: { label: "Super Admin", color: "#7c3aed" },
  admin: { label: "Admin", color: "#2563eb" },
  sales_rep: { label: "Sales Rep", color: "#0891b2" },
  customer_affiliate: { label: "Customer Affiliate", color: "#16a34a" },
  non_customer_affiliate: { label: "Non-Customer Affiliate", color: "#d97706" },
};

// ── Users ────────────────────────────────────────────────────────────────────
export const USERS: HubUser[] = [
  { id: "rep1", name: "Noah Goellrich", email: "noah@solarconnect.solar", role: "sales_rep", repCode: "REP-001", display_id: "0042", min_ppw: { ACDC: 2.65, "Sun Capital": 2.45 } },
  { id: "rep2", name: "Jamie Chen", email: "jamie@solarconnect.solar", role: "sales_rep", repCode: "REP-002", display_id: "0117", min_ppw: { ACDC: 2.65, "Sun Capital": 2.45 } },
  { id: "sadmin", name: "Morgan Solis", email: "superadmin@solarconnect.solar", role: "super_admin", repCode: "SA-001", display_id: "0001", min_ppw: null },
  { id: "admin1", name: "Casey Park", email: "admin@solarconnect.solar", role: "admin", repCode: "ADM-001", display_id: "0002", min_ppw: null },
  { id: "caff1", name: "Jordan Lee", email: "jordan@example.com", role: "customer_affiliate", repCode: "SC-00001", display_id: "SC-00001", min_ppw: null, linked_rep_ids: ["rep1"] },
  { id: "aff1", name: "Alex Rivera", email: "alex@example.com", role: "non_customer_affiliate", repCode: "A-0023", display_id: "A-0001", min_ppw: null, linked_rep_ids: ["rep1"] },
];

// ── Seed Commissions ─────────────────────────────────────────────────────────
export const SEED_COMMISSIONS: Commission[] = [
  { id: "c1", display_id: "SC-00123", customer_name: "John Crandall", installer: "ACDC", system_size_kw: 8.2, total_price: 29520, ppw: 3.60, reps: [{ rep_id: "rep1", rep_name: "Noah Goellrich", commission_amount: 2000, is_primary: true }], total_commission: 2000, status: "pending", created_at: "2025-02-10" },
  { id: "c2", display_id: "SC-00456", customer_name: "Sarah Mills", installer: "Sun Capital", system_size_kw: 10.56, total_price: 38016, ppw: 3.60, reps: [{ rep_id: "rep1", rep_name: "Noah Goellrich", commission_amount: 2200, is_primary: true }, { rep_id: "rep2", rep_name: "Jamie Chen", commission_amount: 900, is_primary: false }], total_commission: 3100, status: "pending", created_at: "2025-02-20" },
  { id: "c3", display_id: "SC-00789", customer_name: "Derek Hsu", installer: "ACDC", system_size_kw: 6.15, total_price: 19680, ppw: 3.20, reps: [{ rep_id: "rep2", rep_name: "Jamie Chen", commission_amount: 1500, is_primary: true }, { rep_id: "rep1", rep_name: "Noah Goellrich", commission_amount: 500, is_primary: false }], total_commission: 2000, status: "paid", created_at: "2025-01-15" },
  { id: "c4", display_id: "SC-00321", customer_name: "Tina Walsh", installer: "Sun Capital", system_size_kw: 12.1, total_price: 45980, ppw: 3.80, reps: [{ rep_id: "rep2", rep_name: "Jamie Chen", commission_amount: 3100, is_primary: true }], total_commission: 3100, status: "paid", created_at: "2025-01-28" },
  { id: "c5", display_id: "SC-00555", customer_name: "Luis Moreno", installer: "ACDC", system_size_kw: 9.84, total_price: 35424, ppw: 3.60, reps: [{ rep_id: "rep1", rep_name: "Noah Goellrich", commission_amount: 2800, is_primary: true }], total_commission: 2800, status: "pending", created_at: "2025-03-01" },
];

// ── Seed Referrals ───────────────────────────────────────────────────────────
export const SEED_REFERRALS: Referral[] = [
  { id: "r1", display_id: "SC-00011", customer_first_name: "Maria", customer_last_name: "Lopez", customer_address: "400 Oak St, Fresno CA", customer_email: "maria@email.com", customer_phone: "559-555-0001", affiliate_id: "aff1", affiliate_name: "Alex Rivera", linked_rep_ids: ["rep1"], linked_rep_names: ["Noah Goellrich"], status: "Sold", payout_amount: 300, created_at: "2025-02-01" },
  { id: "r2", display_id: "SC-00012", customer_first_name: "James", customer_last_name: "Carter", customer_address: "88 Pine Ave, Sacramento", customer_email: "jc@email.com", customer_phone: "916-555-0002", affiliate_id: "aff1", affiliate_name: "Alex Rivera", linked_rep_ids: ["rep1"], linked_rep_names: ["Noah Goellrich"], status: "Pending", payout_amount: 300, created_at: "2025-02-15" },
  { id: "r3", display_id: "SC-00013", customer_first_name: "Priya", customer_last_name: "Sharma", customer_address: "1220 Elm Dr, San Jose CA", customer_email: "priya@email.com", customer_phone: "408-555-0003", affiliate_id: "caff1", affiliate_name: "Jordan Lee", linked_rep_ids: ["rep1"], linked_rep_names: ["Noah Goellrich"], status: "Contacted", payout_amount: 300, created_at: "2025-02-22" },
  { id: "r4", display_id: "SC-00014", customer_first_name: "Tom", customer_last_name: "Nguyen", customer_address: "555 Vista Ln, Los Angeles CA", customer_email: "tom@email.com", customer_phone: "310-555-0004", affiliate_id: "caff1", affiliate_name: "Jordan Lee", linked_rep_ids: ["rep2"], linked_rep_names: ["Jamie Chen"], status: "Paid", payout_amount: 300, created_at: "2025-01-10" },
];

// ── Announcements ────────────────────────────────────────────────────────────
export const INIT_ANNOUNCEMENTS: Announcement[] = [
  { id: "a1", title: "New SolarConnect+ Features!", content: "Updated calculator with second system support and improved commission tracking.", created_at: "2025-03-01", is_active: true },
  { id: "a2", title: "Q2 Spiff Program is LIVE", content: "Earn an extra $200/kW on all SoCal deals closed before June 30.", created_at: "2025-02-28", is_active: true },
  { id: "a3", title: "Welcome to SolarConnect+", content: "Your solar sales command center is ready. Explore the hub, calculator, and knowledge base.", created_at: "2025-02-15", is_active: true },
];

// ── Knowledge Base Categories ────────────────────────────────────────────────
export const KB_CATEGORIES: KBCategory[] = [
  {
    id: "installers", icon: "inst", color: "#3b82f6", title: "Installers", desc: "ACDC Power \u00b7 Sun Capital \u00b7 Solar Tech",
    items: [
      { name: "ACDC Power", badge: "NorCal \u00b7 SoCal", sections: [{ h: "About", c: "Full-service residential installer covering NorCal and SoCal." }, { h: "Finance Options", c: "Cash \u00b7 Concert Finance (\u00d71.15) \u00b7 Lightreach (\u00d71.12) \u00b7 ELN (\u00d71.10) \u00b7 GoGreen (\u00d71.08)" }, { h: "Base PPW Floor", c: "$2.65/W minimum. Second system add-on: $500." }, { h: "Battery Only Adder", c: "$4,000 flat cost added to all Battery Only projects." }] },
      { name: "Sun Capital", badge: "SoCal", sections: [{ h: "About", c: "Residential and commercial installer focused on SoCal." }, { h: "Finance Options", c: "Cash \u00b7 Goodleap (\u00d71.14) \u00b7 Climate First (\u00d71.11) \u00b7 Wheelhouse (\u00d71.09) \u00b7 Sunrun PPA (\u00d71.20)" }, { h: "Base PPW Floor", c: "$2.45/W minimum. Second system add-on: $600." }, { h: "Battery Only Adder", c: "$2,500 flat cost added to all Battery Only projects." }] },
      { name: "Solar Tech", badge: "Coming Soon", sections: [{ h: "About", c: "Installer profile coming soon." }] },
    ],
  },
  {
    id: "finance", icon: "fin", color: "#16a34a", title: "Finance Companies", desc: "9 lenders \u00b7 Cash to PPA",
    items: [
      { name: "Concert Finance", badge: "ACDC \u00b7 \u00d71.15", sections: [{ h: "Available For", c: "ACDC \u00b7 Solar + Battery only" }, { h: "Multiplier", c: "\u00d71.15 applied to total project cost" }] },
      { name: "Lightreach", badge: "ACDC \u00b7 \u00d71.12", sections: [{ h: "Available For", c: "ACDC \u00b7 Solar + Battery & Solar Only" }, { h: "Multiplier", c: "\u00d71.12 applied to total project cost" }] },
      { name: "ELN", badge: "ACDC \u00b7 \u00d71.10", sections: [{ h: "Available For", c: "ACDC \u00b7 Solar + Battery & Solar Only" }, { h: "Multiplier", c: "\u00d71.10 applied to total project cost" }] },
      { name: "GoGreen", badge: "ACDC \u00b7 \u00d71.08", sections: [{ h: "Available For", c: "ACDC \u00b7 Solar + Battery & Solar Only" }, { h: "Multiplier", c: "\u00d71.08 applied to total project cost" }] },
      { name: "Goodleap Finance", badge: "Sun Capital \u00b7 \u00d71.14", sections: [{ h: "Available For", c: "Sun Capital \u00b7 All project types" }, { h: "Multiplier", c: "\u00d71.14 applied to total project cost" }] },
      { name: "Climate First", badge: "Sun Capital \u00b7 \u00d71.11", sections: [{ h: "Available For", c: "Sun Capital \u00b7 All project types" }, { h: "Multiplier", c: "\u00d71.11 applied to total project cost" }] },
      { name: "Wheelhouse", badge: "Sun Capital \u00b7 \u00d71.09", sections: [{ h: "Available For", c: "Sun Capital \u00b7 All project types" }, { h: "Multiplier", c: "\u00d71.09 applied to total project cost" }] },
      { name: "Sunrun PPA", badge: "Sun Capital \u00b7 \u00d71.20", sections: [{ h: "Available For", c: "Sun Capital \u00b7 Solar + Battery & Solar Only" }, { h: "Multiplier", c: "\u00d71.20 applied to total project cost" }] },
    ],
  },
  {
    id: "programs", icon: "prog", color: "#FFB300", title: "Programs & Incentives", desc: "State \u00b7 Utility \u00b7 Spiffs",
    items: [
      { name: "Federal ITC (30%)", badge: "Federal", sections: [{ h: "About", c: "30% Investment Tax Credit on installed solar cost. Applies to residential and commercial." }, { h: "Eligibility", c: "Must own the system (not a lease/PPA). Applied to federal taxes owed." }] },
      { name: "NEM 3.0 (California)", badge: "State \u00b7 CPUC", sections: [{ h: "About", c: "Net Energy Metering 3.0 \u2014 new rate structure for California solar customers." }, { h: "Key Point", c: "Export rates are lower than NEM 2.0. Battery storage becomes more valuable under NEM 3.0." }] },
      { name: "Q2 2025 SoCal Spiff", badge: "Internal", sections: [{ h: "Offer", c: "+$200/kW on all SoCal deals closed before June 30, 2025." }, { h: "How to Qualify", c: "Register deal with admin before closing. NorCal excluded." }] },
      { name: "Top Rep Quarterly Bonus", badge: "Internal", sections: [{ h: "Offer", c: "$2,500 bonus for top rep by kW closed each quarter." }, { h: "Tracking", c: "Leaderboard updated weekly by admin." }] },
    ],
  },
];
