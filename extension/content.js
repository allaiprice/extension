// AllAIPrice MV3 Content Script — Neutral Live Price Overlay on Official AI & Card-Shop Pages
(function () {
  "use strict";
  if (window.top !== window.self) return;
  if (document.getElementById("allaiprice-ext-host")) return;

  const API_BASE = "https://api.allaiprice.com";
  const WEB_BASE = "https://allaiprice.com";

  function detectCategory() {
    const host = location.hostname.toLowerCase();
    const hay = `${document.title || ""} ${(document.querySelector("h1")?.textContent || "").slice(0, 120)} ${location.pathname}`.toLowerCase();
    if (host.includes("claude.ai")) return hay.includes("max") ? "claude-max-5x" : "claude-pro";
    if (host.includes("gemini.google.com")) return "gemini-pro";
    if (host.includes("cursor.com")) return "grok-build-pro";
    if (host.includes("grok.com")) return "grok-super";
    if (host.includes("chatgpt.com")) return hay.includes("pro") ? "chatgpt-pro-200" : "chatgpt-plus";
    if (/claude|克劳德/.test(hay)) return /max|5x/.test(hay) ? "claude-max-5x" : "claude-pro";
    if (/gemini|google\s*ai/.test(hay)) return "gemini-pro";
    if (/cursor|grok\s*build/.test(hay)) return "grok-build-pro";
    if (/grok|supergrok/.test(hay)) return "grok-super";
    if (/midjourney/.test(hay)) return "midjourney";
    return "chatgpt-plus";
  }

  const cat = detectCategory();
  fetch(`${API_BASE}/api/v1/cards/${encodeURIComponent(cat)}?view=standard&page=1&page_size=4`)
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      if (!d || (!d.min_fen && !d.warranty_direct_min_fen)) return;
      const host = document.createElement("div");
      host.id = "allaiprice-ext-host";
      host.style.cssText = "position:fixed;right:18px;bottom:18px;z-index:2147483640;";
      const shadow = host.attachShadow({ mode: "open" });
      const floor = ((d.warranty_direct_min_fen || d.min_fen) / 100).toFixed(2);
      const med = d.median_fen > 0 ? ` · 中位 ¥${(d.median_fen / 100).toFixed(0)}` : "";
      shadow.innerHTML = `
        <style>
          a{display:inline-flex;align-items:center;gap:7px;padding:8px 13px;border-radius:999px;background:rgba(255,255,255,.96);border:1px solid rgba(15,23,42,.12);box-shadow:0 8px 24px rgba(15,23,42,.14);color:#0f172a;text-decoration:none;font:600 12px/1 -apple-system,BlinkMacSystemFont,sans-serif}
          .dot{width:7px;height:7px;border-radius:50%;background:#10b981}
          .p{font-family:ui-monospace,Menlo,monospace;color:#047857;font-weight:700}
        </style>
        <a href="${WEB_BASE}/zh/cards/${encodeURIComponent(cat)}" target="_blank" rel="noopener noreferrer">
          <span class="dot"></span>
          <span>AllAIPrice</span>
          <span class="p">¥${floor}起</span>
          <span style="color:#64748b;font-weight:500">${med}</span>
        </a>
      `;
      document.body.appendChild(host);
    })
    .catch(() => {});
})();
