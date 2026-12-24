import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { calculateLeadScore } from "@/lib/scoring";

const VERIFY_TOKEN = process.env.META_VERIFY_TOKEN || "digislash_meta_crm_verify_token";

// Verification handshake with Meta (WhatsApp / FB Lead Ads)
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    console.log("Meta Webhook verified successfully");
    return new NextResponse(challenge, { status: 200 });
  }

  return new NextResponse("Forbidden", { status: 403 });
}

// Ingestion from incoming WhatsApp message or Facebook Lead
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Check if WhatsApp message event
    if (body.object === "whatsapp_business_account") {
      const entries = body.entry || [];
      for (const entry of entries) {
        const changes = entry.changes || [];
        for (const change of changes) {
          const value = change.value;
          if (value?.messages && value.messages.length > 0) {
            const message = value.messages[0];
            const senderPhone = message.from;
            const messageText = message.text?.body || `Message type: ${message.type}`;
            const contactName = value.contacts?.[0]?.profile?.name || `WhatsApp User ${senderPhone}`;

            const defaultOrgId = "org_digislash_master";

            // Check if lead already exists by phone in this org
            let lead = await prisma.lead.findFirst({
              where: { phone: senderPhone, organizationId: defaultOrgId },
            });

            if (!lead) {
              const activeRep = await prisma.user.findFirst({
                where: { active: true, role: "REP", organizationId: defaultOrgId },
              });

              lead = await prisma.lead.create({
                data: {
                  name: contactName,
                  phone: senderPhone,
                  channel: "WHATSAPP",
                  source: "WhatsApp Cloud API",
                  stage: "NEW_LEAD",
                  score: 85,
                  notes: messageText,
                  assignedToId: activeRep?.id,
                  organizationId: defaultOrgId,
                },
              });

              await prisma.task.create({
                data: {
                  title: `📲 WhatsApp Chat: ${contactName}`,
                  description: `Inbound text: "${messageText}". Reply in WhatsApp or CRM.`,
                  priority: "URGENT",
                  dueDate: new Date(Date.now() + 1000 * 60 * 5),
                  leadId: lead.id,
                  assignedToId: activeRep?.id,
                  organizationId: defaultOrgId,
                },
              });
            }

            // Save inbound WhatsApp text into Message table so it appears in Unified Inbox
            await prisma.message.create({
              data: {
                leadId: lead.id,
                sender: "CLIENT",
                channel: "WHATSAPP",
                text: messageText,
                organizationId: lead.organizationId || defaultOrgId,
              },
            });

            // Log activity
            await prisma.activity.create({
              data: {
                type: "WHATSAPP",
                title: "Inbound WhatsApp Message",
                description: messageText,
                leadId: lead.id,
              },
            });
          }
        }
      }
      return NextResponse.json({ status: "EVENT_RECEIVED" });
    }

    // Facebook Lead Gen Ad Event
    if (body.object === "page") {
      const leadEntry = body.entry?.[0]?.changes?.[0]?.value;
      if (leadEntry?.leadgen_id) {
        // Facebook Lead ID received
        await prisma.lead.create({
          data: {
            name: `FB Lead #${leadEntry.leadgen_id}`,
            channel: "FACEBOOK",
            source: `Meta Ad Form (${leadEntry.form_id || "LeadGen"})`,
            stage: "NEW_LEAD",
            score: 80,
            notes: `Ad ID: ${leadEntry.ad_id || "Unknown"}`,
            organizationId: "org_digislash_master",
          },
        });
      }
      return NextResponse.json({ status: "EVENT_RECEIVED" });
    }

    return NextResponse.json({ status: "IGNORED" });
  } catch (error: any) {
    console.error("Meta Webhook error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
