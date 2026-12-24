const { PrismaClient } = require("@prisma/client");
const crypto = require("crypto");
const prisma = new PrismaClient();

function hashPassword(password, salt) {
  const chosenSalt = salt || crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, chosenSalt, 64).toString("hex");
  return { hash, salt: chosenSalt };
}

async function main() {
  console.log("Seeding database with advanced conversion features and multi-tenancy...");

  // 0. Master Organization (DigiSlash Agency)
  const masterOrg = await prisma.organization.upsert({
    where: { slug: "digislash" },
    update: {
      name: "DigiSlash Agency",
      plan: "DFY_LIFETIME",
      billingStatus: "ACTIVE",
    },
    create: {
      id: "org_digislash_master",
      name: "DigiSlash Agency",
      slug: "digislash",
      website: "https://digislashagency.com",
      plan: "DFY_LIFETIME",
      billingStatus: "ACTIVE",
      primaryColor: "#6366f1",
      currency: "USD",
      timezone: "Asia/Dhaka (GMT+6)",
    },
  });

  // 1. Api Key
  await prisma.apiKey.upsert({
    where: { key: "live_ds_crm_master_key_99" },
    update: { organizationId: masterOrg.id },
    create: {
      name: "DigiSlash Website Default Key",
      key: "live_ds_crm_master_key_99",
      organizationId: masterOrg.id,
      active: true,
    },
  });

  // 2. Users with Passwords
  const rep1Pass = hashPassword("Alex@Digi2026!");
  const rep1 = await prisma.user.upsert({
    where: { email: "alex@digislashagency.com" },
    update: {
      passwordHash: rep1Pass.hash,
      passwordSalt: rep1Pass.salt,
      organizationId: masterOrg.id,
    },
    create: {
      name: "Alex Vance",
      email: "alex@digislashagency.com",
      passwordHash: rep1Pass.hash,
      passwordSalt: rep1Pass.salt,
      organizationId: masterOrg.id,
      role: "REP",
      points: 420,
      dealsWonCount: 8,
      totalRevenueWon: 24500.0,
      avgResponseMin: 3.2,
    },
  });

  const rep2Pass = hashPassword("Sarah@Digi2026!");
  const rep2 = await prisma.user.upsert({
    where: { email: "sarah@digislashagency.com" },
    update: {
      passwordHash: rep2Pass.hash,
      passwordSalt: rep2Pass.salt,
      organizationId: masterOrg.id,
    },
    create: {
      name: "Sarah Jenkins",
      email: "sarah@digislashagency.com",
      passwordHash: rep2Pass.hash,
      passwordSalt: rep2Pass.salt,
      organizationId: masterOrg.id,
      role: "REP",
      points: 580,
      dealsWonCount: 12,
      totalRevenueWon: 39800.0,
      avgResponseMin: 2.1,
    },
  });

  const adminPass = hashPassword("DigiSlash#2026!AdminKey99");
  const admin = await prisma.user.upsert({
    where: { email: "digislashagency@gmail.com" },
    update: {
      name: "DigiSlash Super Admin",
      role: "ADMIN",
      passwordHash: adminPass.hash,
      passwordSalt: adminPass.salt,
      organizationId: masterOrg.id,
      active: true,
    },
    create: {
      name: "DigiSlash Super Admin",
      email: "digislashagency@gmail.com",
      passwordHash: adminPass.hash,
      passwordSalt: adminPass.salt,
      organizationId: masterOrg.id,
      role: "ADMIN",
      points: 850,
      dealsWonCount: 18,
      totalRevenueWon: 74000.0,
      avgResponseMin: 1.5,
      active: true,
    },
  });

  // Assign existing orphaned records to masterOrg
  await prisma.user.updateMany({
    where: { organizationId: null },
    data: { organizationId: masterOrg.id },
  });
  await prisma.lead.updateMany({
    where: { organizationId: null },
    data: { organizationId: masterOrg.id },
  });
  await prisma.apiKey.updateMany({
    where: { organizationId: null },
    data: { organizationId: masterOrg.id },
  });
  await prisma.task.updateMany({
    where: { organizationId: null },
    data: { organizationId: masterOrg.id },
  });
  await prisma.proposal.updateMany({
    where: { organizationId: null },
    data: { organizationId: masterOrg.id },
  });
  await prisma.message.updateMany({
    where: { organizationId: null },
    data: { organizationId: masterOrg.id },
  });

  // 2.1 System Settings Defaults
  const defaultSettings = [
    { key: "agency_name", value: "DigiSlash Agency", category: "GENERAL" },
    { key: "admin_email", value: "digislashagency@gmail.com", category: "GENERAL" },
    { key: "agency_website", value: "https://digislashagency.com", category: "GENERAL" },
    { key: "currency", value: "USD", category: "GENERAL" },
    { key: "timezone", value: "Asia/Dhaka (GMT+6)", category: "GENERAL" },
    { key: "sla_target_minutes", value: "5", category: "SLA" },
    { key: "sla_bonus_points", value: "25", category: "SLA" },
    { key: "won_bonus_points", value: "100", category: "SLA" },
    { key: "bonus_multiplier", value: "5", category: "COMMISSION" },
    { key: "tier1_rate", value: "12", category: "COMMISSION" },
    { key: "tier2_rate", value: "10", category: "COMMISSION" },
    { key: "tier3_rate", value: "8", category: "COMMISSION" },
  ];

  for (const s of defaultSettings) {
    await prisma.systemSetting.upsert({
      where: { key: s.key },
      update: {},
      create: s,
    });
  }

  // 3. Leads with Checklists
  const lead1 = await prisma.lead.upsert({
    where: { id: "seed_lead_elena" },
    update: {},
    create: {
      id: "seed_lead_elena",
      name: "Elena Rostova",
      email: "elena@nordicfashion.de",
      phone: "+49 170 9876543",
      company: "Nordic Wear GmbH",
      channel: "WHATSAPP",
      source: "WhatsApp Cloud Click",
      stage: "QUALIFIED",
      dealValue: 6200,
      score: 92,
      notes: "E-commerce agency client looking for full CRO & landing page overhaul.",
      assignedToId: rep1.id,
      stageChecklist: {
        budgetConfirmed: true,
        decisionMakerIdentified: true,
        timelineAgreed: true,
      },
    },
  });

  const lead2 = await prisma.lead.upsert({
    where: { id: "seed_lead_david" },
    update: {},
    create: {
      id: "seed_lead_david",
      name: "David Chen",
      email: "david@chenlogistics.com",
      phone: "+1 (415) 890-1234",
      company: "Chen Logistics Group",
      channel: "WEBSITE",
      source: "Landing Page Hero Form",
      stage: "PROPOSAL_SENT",
      dealValue: 12500,
      score: 95,
      notes: "Logistics SaaS marketing & inbound SEO contract.",
      assignedToId: rep2.id,
      stageChecklist: {
        budgetConfirmed: true,
        decisionMakerIdentified: true,
        timelineAgreed: true,
        proposalCreated: true,
      },
    },
  });

  // Seed sample 2-way inbox messages for Elena
  const msgCount = await prisma.message.count({ where: { leadId: lead1.id } });
  if (msgCount === 0) {
    await prisma.message.createMany({
      data: [
        {
          leadId: lead1.id,
          sender: "CLIENT",
          channel: "WHATSAPP",
          text: "Hello! We are looking to redesign our checkout funnel and need an agency proposal.",
          createdAt: new Date(Date.now() - 1000 * 60 * 60),
        },
        {
          leadId: lead1.id,
          sender: "AGENT",
          channel: "WHATSAPP",
          text: "Hi Elena! Alex from DigiSlash Agency here. Thanks for reaching out. We can definitely help increase your checkout conversion rate.",
          userId: rep1.id,
          createdAt: new Date(Date.now() - 1000 * 60 * 45),
        },
        {
          leadId: lead1.id,
          sender: "CLIENT",
          channel: "WHATSAPP",
          text: "Sounds great. What is the estimated timeline for the discovery audit?",
          createdAt: new Date(Date.now() - 1000 * 60 * 10),
        },
      ],
    });
  }

  // Seed sample proposal for David Chen
  const proposalCount = await prisma.proposal.count({ where: { leadId: lead2.id } });
  if (proposalCount === 0) {
    await prisma.proposal.create({
      data: {
        title: "Growth Acceleration & High-Conversion Funnel Package",
        leadId: lead2.id,
        publicToken: "quote_chen_growth_2026",
        totalAmount: 12500,
        status: "SENT",
        items: [
          { description: "Omnichannel Funnel Architecture & CRO Redesign", qty: 1, unitPrice: 5500, total: 5500 },
          { description: "Multi-Source Lead Generation & Meta/Google Ad Campaigns", qty: 1, unitPrice: 4500, total: 4500 },
          { description: "ClickUp Team SLA & Conversion CRM Integration", qty: 1, unitPrice: 2500, total: 2500 },
        ],
      },
    });
  }

  console.log("Database seeded successfully with advanced models!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
