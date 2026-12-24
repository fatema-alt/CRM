"use client";

import { useState } from "react";
import {
  Share2,
  Copy,
  Check,
  Code,
  Globe,
  MessageCircle,
  Zap,
  CheckCircle2,
  Send,
  Sparkles,
} from "lucide-react";

export default function IntegrationsPage() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleTestIngest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/v1/leads/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Omnichannel Test Contact",
          email: "test.lead@digislashagency.com",
          phone: "+1 (555) 789-0123",
          company: "DigiSlash Test Client",
          channel: "WEBSITE",
          source: "Live Integrations Test Button",
          utm_source: "in_app_test",
          deal_value: 3500,
          notes: "Testing automated webhook ingestion and task dispatching.",
        }),
      });
      const data = await res.json();
      setTestResult(`Success! Created Lead ID: ${data.leadId} with intent score ${data.score}/100.`);
    } catch (err: any) {
      setTestResult(`Failed: ${err.message}`);
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <Share2 className="w-6 h-6 text-rose-400" />
            <span>Omnichannel Ingestion Connectors</span>
          </h1>
          <span className="text-xs font-mono-num font-semibold text-emerald-400 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
            CORS Enabled
          </span>
        </div>
        <p className="text-xs text-zinc-400 mt-1">
          Connect your website forms, landing pages, WhatsApp Cloud API, and Meta Lead Ads to route deals in real-time.
        </p>
      </div>

      {/* Integration 1: Website Embed Tracker */}
      <div className="glass-panel rounded-3xl p-7 space-y-4 border border-white/[0.08] shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-2xl">
              <Globe className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                Website Form Auto-Tracker (digislashagency.com)
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Drop this script tag into your Next.js `layout.tsx` or HTML header. Automatically intercepts form submissions and preserves UTM marketing tags.
              </p>
            </div>
          </div>
          <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-md border border-emerald-500/20">
            Recommended
          </span>
        </div>

        <div className="bg-[#0b0c13] border border-white/[0.08] rounded-2xl p-4 relative font-mono-num text-xs text-zinc-300">
          <button
            onClick={() =>
              copyToClipboard(
                `<script src="https://crm.digislashagency.com/tracker.js" defer></script>`,
                "tracker"
              )
            }
            className="absolute right-3.5 top-3.5 bg-white/[0.06] hover:bg-white/[0.1] text-zinc-300 p-2 rounded-xl border border-white/[0.08] transition"
          >
            {copiedKey === "tracker" ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>
          <code className="text-indigo-300">{`<script src="https://crm.digislashagency.com/tracker.js" defer></script>`}</code>
        </div>
      </div>

      {/* Integration 2: WhatsApp Cloud API & Meta Graph Webhook */}
      <div className="glass-panel rounded-3xl p-7 space-y-4 border border-white/[0.08] shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-2xl">
            <MessageCircle className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">WhatsApp & Meta Lead Ads Webhook</h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Configure in your Meta Developer App (developers.facebook.com) under WhatsApp / Webhooks.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
              Webhook Callback URL
            </label>
            <div className="bg-[#0b0c13] border border-white/[0.08] rounded-2xl p-3.5 flex items-center justify-between font-mono-num text-xs text-zinc-300">
              <span className="truncate text-emerald-300">https://crm.digislashagency.com/api/v1/webhooks/meta</span>
              <button
                onClick={() =>
                  copyToClipboard(
                    "https://crm.digislashagency.com/api/v1/webhooks/meta",
                    "webhook_url"
                  )
                }
                className="ml-2 text-zinc-400 hover:text-white p-1"
              >
                {copiedKey === "webhook_url" ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
              Verify Token
            </label>
            <div className="bg-[#0b0c13] border border-white/[0.08] rounded-2xl p-3.5 flex items-center justify-between font-mono-num text-xs text-zinc-300">
              <span className="text-indigo-300">digislash_meta_crm_verify_token</span>
              <button
                onClick={() =>
                  copyToClipboard("digislash_meta_crm_verify_token", "verify_token")
                }
                className="ml-2 text-zinc-400 hover:text-white p-1"
              >
                {copiedKey === "verify_token" ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Integration 3: Custom REST API Endpoint with One-Click Test */}
      <div className="glass-panel rounded-3xl p-7 space-y-4 border border-white/[0.08] shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-2xl">
              <Code className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Universal Ingestion REST API</h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                POST raw JSON from any custom React form, WordPress, Zapier, or backend service.
              </p>
            </div>
          </div>

          <button
            onClick={handleTestIngest}
            disabled={testing}
            className="flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-indigo-500/25 transition-all hover:scale-[1.02]"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{testing ? "Simulating..." : "Test Ingest Now"}</span>
          </button>
        </div>

        {testResult && (
          <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-xs text-emerald-300 flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="font-medium">{testResult}</span>
          </div>
        )}

        <div className="bg-[#0b0c13] border border-white/[0.08] rounded-2xl p-4 font-mono-num text-xs text-zinc-300 overflow-x-auto">
          <pre>{`curl -X POST https://crm.digislashagency.com/api/v1/leads/ingest \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "Jane Smith",
    "email": "jane@example.com",
    "phone": "+1 (555) 456-7890",
    "company": "Tech Horizons",
    "channel": "WEBSITE",
    "source": "Hero Contact Form",
    "utm_source": "google",
    "deal_value": 7500,
    "notes": "Interested in agency conversion package."
  }'`}</pre>
        </div>
      </div>
    </div>
  );
}
