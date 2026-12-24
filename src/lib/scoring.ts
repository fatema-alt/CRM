export function calculateLeadScore(lead: {
  phone?: string | null;
  company?: string | null;
  channel?: string | null;
  utmSource?: string | null;
  notes?: string | null;
}): number {
  let score = 40; // baseline

  // Direct phone number increases intent drastically
  if (lead.phone && lead.phone.length > 6) score += 25;

  // Company / B2B identifier
  if (lead.company && lead.company.trim().length > 0) score += 15;

  // High-conversion channels
  if (lead.channel === "WHATSAPP") score += 20;
  if (lead.channel === "WEBSITE") score += 10;
  if (lead.channel === "FACEBOOK") score += 15;

  // Paid or high intent campaigns
  if (lead.utmSource?.toLowerCase().includes("google")) score += 10;
  if (lead.utmSource?.toLowerCase().includes("ad") || lead.utmSource?.toLowerCase().includes("cpc")) score += 10;

  // Detailed notes/inquiry text
  if (lead.notes && lead.notes.length > 20) score += 10;

  return Math.min(score, 100);
}

export const WIN_POINTS = {
  SPEED_LEAD_UNDER_5_MIN: 25,
  SPEED_LEAD_UNDER_15_MIN: 10,
  TASK_COMPLETED_ON_TIME: 15,
  STAGE_QUALIFIED: 20,
  PROPOSAL_SENT: 35,
  DEAL_WON: 100,
  MISSED_SLA_PENALTY: -20,
};
