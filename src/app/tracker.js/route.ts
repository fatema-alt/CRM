import { NextResponse } from "next/server";

export async function GET() {
  const script = `
(function() {
  // DigiSlash Universal Conversion Tracker v1.0
  console.log("⚡ [DigiSlash CRM] Tracker active");

  // 1. Capture and persist UTM parameters across page navigation
  var urlParams = new URLSearchParams(window.location.search);
  var utmKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "fbclid"];
  var utmData = {};

  utmKeys.forEach(function(key) {
    var val = urlParams.get(key);
    if (val) {
      sessionStorage.setItem("ds_" + key, val);
      utmData[key] = val;
    } else {
      var stored = sessionStorage.getItem("ds_" + key);
      if (stored) utmData[key] = stored;
    }
  });

  // 2. Global helper for Next.js or custom JS code
  window.DigiSlashCRM = {
    captureLead: function(payload) {
      var data = Object.assign({}, utmData, payload, {
        source: payload.source || window.location.hostname + " (Custom JS)",
        referrer: document.referrer || window.location.href,
        pageUrl: window.location.href
      });

      return fetch("/api/v1/leads/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      }).then(function(res) { return res.json(); });
    }
  };

  // 3. Auto-intercept standard HTML forms
  document.addEventListener("submit", function(e) {
    try {
      var form = e.target;
      if (!form || form.tagName !== "FORM") return;

      var formData = new FormData(form);
      var lead = {
        name: formData.get("name") || formData.get("fullName") || formData.get("your-name") || "",
        email: formData.get("email") || formData.get("your-email") || "",
        phone: formData.get("phone") || formData.get("tel") || formData.get("mobile") || "",
        company: formData.get("company") || formData.get("organization") || "",
        notes: formData.get("message") || formData.get("comment") || formData.get("notes") || "",
        source: window.location.hostname + " Form: " + (form.id || form.className || "Standard Form"),
        pageUrl: window.location.href,
        utm_source: utmData.utm_source || "direct",
        utm_medium: utmData.utm_medium,
        utm_campaign: utmData.utm_campaign,
        utm_content: utmData.utm_content
      };

      if (lead.name || lead.email || lead.phone) {
        var endpoint = (window.location.origin.indexOf("crm.digislashagency.com") !== -1)
          ? "/api/v1/leads/ingest"
          : "https://crm.digislashagency.com/api/v1/leads/ingest";

        fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          mode: "cors",
          body: JSON.stringify(lead)
        }).catch(function(err) {
          console.warn("[DigiSlash CRM] Ingest background error:", err);
        });
      }
    } catch(err) {
      console.warn("[DigiSlash CRM] Form handler error:", err);
    }
  }, true);
})();
`;

  return new NextResponse(script, {
    status: 200,
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
