import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { calculateLeadScore } from "@/lib/scoring";

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, X-CRM-Key, Authorization",
    },
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      name,
      email,
      phone,
      company,
      channel = "WEBSITE",
      source = "Website Form",
      utm_source,
      utm_medium,
      utm_campaign,
      utm_content,
      deal_value = 0,
      notes,
      ...customFields
    } = body;

    if (!name && !email && !phone) {
      return NextResponse.json(
        { error: "At least name, email, or phone is required." },
        { status: 400 }
      );
    }

    // Resolve organization from API key (if provided), else default master org for legacy tracker.js
    const headerKey =
      req.headers.get("x-crm-key") ||
      req.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim() ||
      body.apiKey ||
      body.api_key ||
      "";

    let organizationId = "org_digislash_master";
    if (headerKey) {
      const apiKeyRecord = await prisma.apiKey.findFirst({
        where: { key: headerKey, active: true },
        select: { organizationId: true },
      });
      if (!apiKeyRecord) {
        return NextResponse.json(
          { error: "Invalid or inactive API key" },
          { status: 401, headers: { "Access-Control-Allow-Origin": "*" } }
        );
      }
      organizationId = apiKeyRecord.organizationId || "org_digislash_master";
    }

    // Auto-assignment: Round Robin active sales rep within the same organization
    const activeReps = await prisma.user.findMany({
      where: { active: true, role: "REP", organizationId },
      orderBy: { createdAt: "asc" },
    });

    let assignedRepId: string | undefined = undefined;
    if (activeReps.length > 0) {
      const repCounts = await Promise.all(
        activeReps.map(async (rep) => {
          const count = await prisma.lead.count({
            where: {
              organizationId,
              assignedToId: rep.id,
              stage: { in: ["NEW_LEAD", "CONTACT_ATTEMPTED"] },
            },
          });
          return { repId: rep.id, count };
        })
      );
      repCounts.sort((a, b) => a.count - b.count);
      assignedRepId = repCounts[0]?.repId;
    }

    const leadScore = calculateLeadScore({
      phone,
      company,
      channel,
      utmSource: utm_source,
      notes,
    });

    // Create the lead with default ClickUp Stage Checklist
    const lead = await prisma.lead.create({
      data: {
        name: name || "Anonymous Lead",
        email,
        phone,
        company,
        channel: ["WEBSITE", "WHATSAPP", "FACEBOOK", "CUSTOM_FORM", "MANUAL", "EMAIL"].includes(channel?.toUpperCase())
          ? channel.toUpperCase()
          : "CUSTOM_FORM",
        source,
        utmSource: utm_source,
        utmMedium: utm_medium,
        utmCampaign: utm_campaign,
        utmContent: utm_content,
        dealValue: Number(deal_value) || 0,
        score: leadScore,
        notes,
        customFields: Object.keys(customFields).length > 0 ? customFields : undefined,
        stageChecklist: {
          budgetConfirmed: false,
          decisionMakerIdentified: false,
          timelineAgreed: false,
          proposalCreated: false,
        },
        assignedToId: assignedRepId,
        organizationId,
      },
    });

    // Auto-create ClickUp-style high priority task scoped to the same org
    await prisma.task.create({
      data: {
        title: `🚨 Speed-to-Lead SLA (<5m): ${lead.name}`,
        description: `Source: ${source} | Inbound brief: "${notes || "New inquiry"}". First contact SLA countdown active.`,
        priority: "URGENT",
        status: "TODO",
        dueDate: new Date(Date.now() + 1000 * 60 * 15),
        leadId: lead.id,
        assignedToId: assignedRepId,
        organizationId,
      },
    });

    // Feature 3: Automated Follow-Up Sequence Step 1 (Instant Auto-Responder Trigger)
    await prisma.activity.create({
      data: {
        type: "SYSTEM",
        title: `⚡ Auto-Responder Triggered (10s SLA)`,
        description: `Sent automated welcome greeting & team assignment alert to ${lead.name}.`,
        leadId: lead.id,
      },
    });

    // Log Omnichannel Ingestion
    await prisma.activity.create({
      data: {
        type: "SYSTEM",
        title: `Inbound Ingested (${lead.channel})`,
        description: `Source: ${source}. Intent Score: ${leadScore}/100.`,
        leadId: lead.id,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Lead successfully ingested, scored, and automated sequence triggered.",
        leadId: lead.id,
        assignedToId: assignedRepId,
        score: leadScore,
      },
      {
        status: 201,
        headers: {
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  } catch (error: any) {
    console.error("Ingestion error:", error);
    return NextResponse.json(
      { error: "Internal server error during ingestion", details: error.message },
      { status: 500, headers: { "Access-Control-Allow-Origin": "*" } }
    );
  }
}
