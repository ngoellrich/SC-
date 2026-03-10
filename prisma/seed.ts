import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { neonConfig } from "@neondatabase/serverless";
import ws from "ws";

neonConfig.webSocketConstructor = ws;

const dbUrl = (process.env.DATABASE_URL || "").replace(/^"|"$/g, "");
const adapter = new PrismaNeon({ connectionString: dbUrl });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  // Clean existing data
  await prisma.proposalLineItem.deleteMany();
  await prisma.proposal.deleteMany();
  await prisma.siteSurvey.deleteMany();
  await prisma.document.deleteMany();
  await prisma.task.deleteMany();
  await prisma.project.deleteMany();
  await prisma.opportunity.deleteMany();
  await prisma.lead.deleteMany();
  await prisma.account.deleteMany();
  await prisma.tenantConfig.deleteMany();
  await prisma.panelModel.deleteMany();
  await prisma.inverterModel.deleteMany();
  await prisma.user.deleteMany();
  await prisma.company.deleteMany();

  // ── Company ──────────────────────────────
  const company = await prisma.company.create({
    data: {
      clerkOrgId: "org_seed_solarconnect",
      name: "SolarConnect Demo",
      slug: "solarconnect-demo",
      phone: "(408) 555-0100",
      addressLine1: "100 Solar Way",
      city: "San Jose",
      state: "CA",
      zip: "95110",
      timezone: "America/Los_Angeles",
    },
  });

  // ── Tenant Config ────────────────────────
  await prisma.tenantConfig.create({
    data: {
      companyId: company.id,
      defaultDegradationRate: 0.005,
      defaultItcPct: 0.30,
      defaultSunHours: 5.5,
      defaultTsf: 0.77,
      defaultUtilityRate: 0.18,
      defaultEscalationRate: 0.03,
      proposalExpiryDays: 30,
    },
  });

  // ── Users ────────────────────────────────
  const jake = await prisma.user.create({
    data: {
      clerkUserId: "user_seed_jake",
      companyId: company.id,
      email: "jake@solarconnect.io",
      firstName: "Jake",
      lastName: "Dawson",
      role: "SALES",
    },
  });

  const emily = await prisma.user.create({
    data: {
      clerkUserId: "user_seed_emily",
      companyId: company.id,
      email: "emily@solarconnect.io",
      firstName: "Emily",
      lastName: "Tran",
      role: "SALES",
    },
  });

  const marcus = await prisma.user.create({
    data: {
      clerkUserId: "user_seed_marcus",
      companyId: company.id,
      email: "marcus@solarconnect.io",
      firstName: "Marcus",
      lastName: "Lee",
      role: "PM",
    },
  });

  const admin = await prisma.user.create({
    data: {
      clerkUserId: "user_seed_admin",
      companyId: company.id,
      email: "admin@solarconnect.io",
      firstName: "Ron",
      lastName: "Sherwood",
      role: "OWNER",
    },
  });

  const users = [jake, emily, marcus, admin];

  // ── Accounts ─────────────────────────────
  const accountData = [
    { firstName: "Maria", lastName: "Gonzalez", email: "maria.gonzalez@email.com", phone: "(408) 555-1201", altContactName: "Carlos Gonzalez", altPhone: "(408) 555-1202", altEmail: "carlos.g@email.com", addressLine1: "1247 Sunnyvale Dr", city: "San Jose", state: "CA", zip: "95134", source: "Google Ads", ownerId: jake.id },
    { firstName: "David", lastName: "Kim", email: "d.kim@email.com", phone: "(510) 555-3344", altContactName: "Susan Kim", altPhone: "(510) 555-3345", altEmail: "susan.kim@email.com", addressLine1: "890 Hillcrest Ave", city: "Oakland", state: "CA", zip: "94610", source: "Referral", ownerId: emily.id },
    { firstName: "Rachel", lastName: "O'Brien", email: "rachel.obrien@email.com", phone: "(925) 555-7721", addressLine1: "3340 Walnut Creek Blvd", city: "Walnut Creek", state: "CA", zip: "94596", source: "Website", ownerId: jake.id },
    { firstName: "James", lastName: "Washington", email: "jwash@email.com", phone: "(650) 555-9087", altContactName: "Lisa Washington", altPhone: "(650) 555-9088", altEmail: "lisa.w@email.com", addressLine1: "5512 Redwood Ct", city: "Redwood City", state: "CA", zip: "94063", source: "Door Knock", ownerId: marcus.id },
    { firstName: "Priya", lastName: "Sharma", email: "priya.s@email.com", phone: "(408) 555-4456", altContactName: "Raj Sharma", altPhone: "(408) 555-4457", altEmail: "raj.sharma@email.com", addressLine1: "2100 Almaden Expy", city: "San Jose", state: "CA", zip: "95125", source: "Solar Event", ownerId: emily.id },
    { firstName: "Tom", lastName: "Henderson", email: "tom.h@email.com", phone: "(831) 555-6612", altContactName: "Amy Henderson", altPhone: "(831) 555-6613", altEmail: "amy.h@email.com", addressLine1: "445 Pacific Grove Ln", city: "Monterey", state: "CA", zip: "93940", source: "Referral", ownerId: jake.id },
    { firstName: "Angela", lastName: "Foster", email: "angela.f@email.com", phone: "(916) 555-2290", altContactName: "Derek Foster", altPhone: "(916) 555-2291", altEmail: "derek.f@email.com", addressLine1: "7823 Fair Oaks Blvd", city: "Sacramento", state: "CA", zip: "95825", source: "Facebook", ownerId: marcus.id },
    { firstName: "Miguel", lastName: "Reyes", email: "miguel.r@email.com", phone: "(559) 555-8834", altContactName: "Elena Reyes", altPhone: "(559) 555-8835", altEmail: "elena.r@email.com", addressLine1: "1920 Herndon Ave", city: "Fresno", state: "CA", zip: "93720", source: "Google Ads", ownerId: emily.id },
    { firstName: "Sarah", lastName: "Chen", email: "sarah.chen@email.com", phone: "(408) 555-7100", altContactName: "Mike Chen", altPhone: "(408) 555-7101", altEmail: "mike.chen@email.com", addressLine1: "4821 Sunridge Dr", city: "San Jose", state: "CA", zip: "95138", source: "Website", ownerId: jake.id },
    { firstName: "Robert", lastName: "Nguyen", email: "r.nguyen@email.com", phone: "(714) 555-3320", altContactName: "Linh Nguyen", altPhone: "(714) 555-3321", altEmail: "linh.n@email.com", addressLine1: "3560 Harbor Blvd", city: "Costa Mesa", state: "CA", zip: "92626", source: "Referral", ownerId: marcus.id },
    { firstName: "Karen", lastName: "Patel", email: "karen.p@email.com", phone: "(209) 555-4410", altContactName: "Sanjay Patel", altPhone: "(209) 555-4411", altEmail: "sanjay.p@email.com", addressLine1: "2250 Oak Hollow Ct", city: "Sacramento", state: "CA", zip: "95833", source: "Door Knock", ownerId: jake.id },
    { firstName: "Brian", lastName: "Thompson", email: "b.thompson@email.com", phone: "(209) 555-8800", addressLine1: "8810 Industrial Park Blvd", city: "Stockton", state: "CA", zip: "95206", source: "Cold Call", ownerId: emily.id },
    { firstName: "Diana", lastName: "Lopez", email: "diana.l@email.com", phone: "(323) 555-1190", altContactName: "Fernando Lopez", altPhone: "(323) 555-1191", altEmail: "fernando.l@email.com", addressLine1: "1440 Sunset Blvd", city: "Los Angeles", state: "CA", zip: "90026", source: "Solar Event", ownerId: marcus.id },
    { firstName: "William", lastName: "Chang", email: "w.chang@email.com", phone: "(415) 555-2280", addressLine1: "720 Mission St", city: "San Francisco", state: "CA", zip: "94105", source: "Website", ownerId: jake.id },
    { firstName: "Laura", lastName: "Martinez", email: "laura.m@email.com", phone: "(818) 555-6640", altContactName: "Diego Martinez", altPhone: "(818) 555-6641", altEmail: "diego.m@email.com", addressLine1: "3200 Ventura Blvd", city: "Sherman Oaks", state: "CA", zip: "91403", source: "Referral", ownerId: emily.id },
  ];

  const accounts = [];
  for (const data of accountData) {
    const account = await prisma.account.create({
      data: { companyId: company.id, ...data },
    });
    accounts.push(account);
  }

  // ── Leads (accounts 0-7) ─────────────────
  const leadsData = [
    { accountIdx: 0, stage: "QUALIFIED" as const, priority: "HIGH" as const, systemSizeKw: 8.4, annualKwh: 10920, estimatedValue: 30000 },
    { accountIdx: 1, stage: "QUALIFIED" as const, priority: "MEDIUM" as const, systemSizeKw: 12.0, annualKwh: 15600, estimatedValue: 42000 },
    { accountIdx: 2, stage: "QUALIFIED" as const, priority: "LOW" as const, systemSizeKw: 6.8, annualKwh: 8840, estimatedValue: 25000 },
    { accountIdx: 3, stage: "CONTACTED" as const, priority: "HIGH" as const, systemSizeKw: 10.2, annualKwh: 13260, estimatedValue: 36000, notes: "Spoke with homeowner, interested in battery add-on" },
    { accountIdx: 4, stage: "CONTACTED" as const, priority: "MEDIUM" as const, systemSizeKw: 14.4, annualKwh: 18720, estimatedValue: 51000, notes: "Requested shade analysis" },
    { accountIdx: 5, stage: "CONTACTED" as const, priority: "HIGH" as const, systemSizeKw: 9.6, annualKwh: 12480, estimatedValue: 34000 },
    { accountIdx: 6, stage: "QUALIFIED" as const, priority: "MEDIUM" as const, systemSizeKw: 11.2, annualKwh: 14560, estimatedValue: 39000 },
    { accountIdx: 7, stage: "CONTACTED" as const, priority: "LOW" as const, systemSizeKw: 7.6, annualKwh: 9880, estimatedValue: 28000, notes: "Left voicemail, waiting callback" },
  ];

  const leads = [];
  for (const data of leadsData) {
    const account = accounts[data.accountIdx];
    const lead = await prisma.lead.create({
      data: {
        companyId: company.id,
        accountId: account.id,
        ownerId: account.ownerId,
        stage: data.stage,
        priority: data.priority,
        systemSizeKw: data.systemSizeKw,
        annualKwh: data.annualKwh,
        estimatedValue: data.estimatedValue,
        notes: data.notes,
      },
    });
    leads.push(lead);
  }

  // ── Opportunities (accounts 8-12) ────────
  const oppsData = [
    { accountIdx: 8, stage: "NEGOTIATION" as const, priority: "HIGH" as const, systemSizeKw: 10.2, annualKwh: 12850, grossPrice: 40571, itcAmount: 12171, netPrice: 28400, notes: "Discussing financing options" },
    { accountIdx: 9, stage: "CONTRACT_SENT" as const, priority: "MEDIUM" as const, systemSizeKw: 14.4, annualKwh: 19200, grossPrice: 56571, itcAmount: 16971, netPrice: 39600, notes: "Contract sent 3/5, awaiting signature" },
    { accountIdx: 10, stage: "APPT_BOOKED" as const, priority: "HIGH" as const, systemSizeKw: 8.5, annualKwh: 10540, grossPrice: 31571, itcAmount: 9471, netPrice: 22100, notes: "Site survey scheduled 3/12" },
    { accountIdx: 11, stage: "APPT_COMPLETE" as const, priority: "MEDIUM" as const, systemSizeKw: 48.0, annualKwh: 62400, grossPrice: 183571, itcAmount: 55071, netPrice: 128500, notes: "Commercial project, needs engineering review" },
    { accountIdx: 12, stage: "APPT_BOOKED" as const, priority: "LOW" as const, systemSizeKw: 7.2, annualKwh: 9360, grossPrice: 27000, itcAmount: 8100, netPrice: 18900 },
    { accountIdx: 13, stage: "NEGOTIATION" as const, priority: "HIGH" as const, systemSizeKw: 11.6, annualKwh: 15080, grossPrice: 43000, itcAmount: 12900, netPrice: 30100, notes: "Comparing with Tesla quote" },
  ];

  const opportunities = [];
  for (const data of oppsData) {
    const account = accounts[data.accountIdx];
    const opp = await prisma.opportunity.create({
      data: {
        companyId: company.id,
        accountId: account.id,
        ownerId: account.ownerId,
        stage: data.stage,
        priority: data.priority,
        systemSizeKw: data.systemSizeKw,
        annualKwh: data.annualKwh,
        grossPrice: data.grossPrice,
        itcAmount: data.itcAmount,
        netPrice: data.netPrice,
        notes: data.notes,
      },
    });
    opportunities.push(opp);
  }

  // ── Projects (accounts 5, 8, 9, 6, 12, 3, 14) ──
  const projectsData = [
    { accountIdx: 8, stage: "PERMITTING" as const, priority: "HIGH" as const, systemSizeKw: 10.2, annualKwh: 12850, grossPrice: 40571, netPrice: 28400, notes: "Permit submitted to Santa Clara County" },
    { accountIdx: 5, stage: "INSTALL" as const, priority: "HIGH" as const, systemSizeKw: 9.6, annualKwh: 12480, grossPrice: 34000, netPrice: 23800, notes: "Install crew scheduled 3/14-3/15" },
    { accountIdx: 9, stage: "SITE_SURVEY" as const, priority: "MEDIUM" as const, systemSizeKw: 14.4, annualKwh: 19200, grossPrice: 56571, netPrice: 39600, notes: "Survey tech assigned" },
    { accountIdx: 6, stage: "DESIGN" as const, priority: "MEDIUM" as const, systemSizeKw: 11.2, annualKwh: 14560, grossPrice: 39000, netPrice: 27300, notes: "Design revision requested — shade tree on south side" },
    { accountIdx: 12, stage: "INTAKE" as const, priority: "LOW" as const, systemSizeKw: 7.2, annualKwh: 9360, grossPrice: 27000, netPrice: 18900, notes: "Awaiting signed contract copy" },
    { accountIdx: 3, stage: "INSPECTION" as const, priority: "HIGH" as const, systemSizeKw: 10.2, annualKwh: 13260, grossPrice: 36000, netPrice: 25200, notes: "City inspection scheduled 3/11" },
    { accountIdx: 14, stage: "PTO" as const, priority: "MEDIUM" as const, systemSizeKw: 8.8, annualKwh: 11440, grossPrice: 32000, netPrice: 22400, notes: "PTO application submitted to PG&E" },
  ];

  const projects = [];
  for (const data of projectsData) {
    const account = accounts[data.accountIdx];
    const project = await prisma.project.create({
      data: {
        companyId: company.id,
        accountId: account.id,
        stage: data.stage,
        priority: data.priority,
        systemSizeKw: data.systemSizeKw,
        annualKwh: data.annualKwh,
        grossPrice: data.grossPrice,
        netPrice: data.netPrice,
        notes: data.notes,
      },
    });
    projects.push(project);
  }

  // ── Tasks ────────────────────────────────
  const now = new Date();
  const daysFromNow = (d: number) => new Date(now.getTime() + d * 86400000);

  const tasksData = [
    { title: "Send revised proposal to Chen family", category: "Proposals", priority: "URGENT" as const, status: "OPEN" as const, dueAt: daysFromNow(0), assigneeId: jake.id, opportunityId: opportunities[0].id },
    { title: "Schedule site survey — Patel residence", category: "Site Surveys", priority: "HIGH" as const, status: "OPEN" as const, dueAt: daysFromNow(1), assigneeId: emily.id, opportunityId: opportunities[2].id },
    { title: "Follow up on permit status — Washington project", category: "Permitting", priority: "MEDIUM" as const, status: "IN_PROGRESS" as const, dueAt: daysFromNow(2), assigneeId: marcus.id, projectId: projects[5].id },
    { title: "Review financing options — Thompson commercial", category: "Financing", priority: "MEDIUM" as const, status: "OPEN" as const, dueAt: daysFromNow(3), assigneeId: emily.id, opportunityId: opportunities[3].id },
    { title: "Upload interconnection docs — Henderson", category: "Documents", priority: "HIGH" as const, status: "DONE" as const, dueAt: daysFromNow(-2), completedAt: daysFromNow(-1), assigneeId: jake.id, projectId: projects[1].id },
    { title: "Call Maria Gonzalez — follow up on interest", category: "Outreach", priority: "HIGH" as const, status: "OPEN" as const, dueAt: daysFromNow(0), assigneeId: jake.id, leadId: leads[0].id },
    { title: "Prepare install materials list — Henderson", category: "Installation", priority: "HIGH" as const, status: "IN_PROGRESS" as const, dueAt: daysFromNow(1), assigneeId: marcus.id, projectId: projects[1].id },
    { title: "Submit PTO application — Martinez", category: "Permitting", priority: "MEDIUM" as const, status: "OPEN" as const, dueAt: daysFromNow(4), assigneeId: marcus.id, projectId: projects[6].id },
    { title: "Send contract to Nguyen — final version", category: "Contracts", priority: "HIGH" as const, status: "OPEN" as const, dueAt: daysFromNow(1), assigneeId: emily.id, opportunityId: opportunities[1].id },
    { title: "Order panels for Foster project", category: "Procurement", priority: "MEDIUM" as const, status: "OPEN" as const, dueAt: daysFromNow(5), assigneeId: marcus.id, projectId: projects[3].id },
    { title: "Schedule inspection — Washington", category: "Inspection", priority: "URGENT" as const, status: "OPEN" as const, dueAt: daysFromNow(0), assigneeId: marcus.id, projectId: projects[5].id },
    { title: "Email shade analysis to Sharma", category: "Outreach", priority: "LOW" as const, status: "DONE" as const, dueAt: daysFromNow(-3), completedAt: daysFromNow(-2), assigneeId: emily.id, leadId: leads[4].id },
    { title: "Design review meeting — Foster system", category: "Design", priority: "MEDIUM" as const, status: "OPEN" as const, dueAt: daysFromNow(2), assigneeId: jake.id, projectId: projects[3].id },
    { title: "Verify utility meter info — O'Brien", category: "Site Surveys", priority: "LOW" as const, status: "OPEN" as const, dueAt: daysFromNow(6), assigneeId: jake.id, leadId: leads[2].id },
    { title: "Request engineering review — Thompson", category: "Design", priority: "HIGH" as const, status: "IN_PROGRESS" as const, dueAt: daysFromNow(1), assigneeId: emily.id, opportunityId: opportunities[3].id },
  ];

  for (const data of tasksData) {
    await prisma.task.create({
      data: {
        companyId: company.id,
        creatorId: admin.id,
        ...data,
      },
    });
  }

  // ── Panel Models ─────────────────────────
  await prisma.panelModel.createMany({
    data: [
      { companyId: company.id, brand: "REC", modelName: "Alpha Pure 400W", wattage: 400, efficiencyPct: 21.6 },
      { companyId: company.id, brand: "Q CELLS", modelName: "Q.PEAK DUO 395W", wattage: 395, efficiencyPct: 20.4 },
      { companyId: company.id, brand: "Canadian Solar", modelName: "HiKu7 410W", wattage: 410, efficiencyPct: 21.3 },
    ],
  });

  // ── Inverter Models ──────────────────────
  await prisma.inverterModel.createMany({
    data: [
      { companyId: company.id, brand: "Enphase", modelName: "IQ8+", type: "MICRO", maxPowerKw: 0.3, efficiencyPct: 97.5 },
      { companyId: company.id, brand: "SolarEdge", modelName: "SE7600H", type: "OPTIMIZER", maxPowerKw: 7.6, efficiencyPct: 99.0 },
      { companyId: company.id, brand: "SMA", modelName: "Sunny Boy 7.7", type: "STRING", maxPowerKw: 7.7, efficiencyPct: 97.0 },
    ],
  });

  console.log("Seed complete!");
  console.log(`  Company: ${company.name} (${company.id})`);
  console.log(`  Users: ${users.length}`);
  console.log(`  Accounts: ${accounts.length}`);
  console.log(`  Leads: ${leads.length}`);
  console.log(`  Opportunities: ${opportunities.length}`);
  console.log(`  Projects: ${projects.length}`);
  console.log(`  Tasks: ${tasksData.length}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
