// ==UserScript==
// @name         AllAIPrice — AI 会员与卡网实时比价助手 (16688 / 链动 / 云猫 / 官网)
// @name:en      AllAIPrice — Live AI Subscription & Card-Shop Price Overlay
// @namespace    https://allaiprice.com/
// @version      1.0.0
// @description  浏览 ChatGPT/Claude/Gemini/Grok/Cursor 官网或 16688/链动小铺/云猫寄售/卡密小店/Plati 商品页时，自动悬浮显示 AllAIPrice 独立第三方全网质保底价、IQR 合理价带与在售数。零返佣、无广告、不经手交易。
// @description:en Shows neutral AllAIPrice floor prices, 15d+ warranted direct top-up floor, and Tukey IQR fair price band on official AI sites, CN card malls, and Plati.market. Zero ads, zero affiliate hijack.
// @author       AllAIPrice (https://allaiprice.com)
// @license      MIT
// @homepageURL  https://allaiprice.com
// @supportURL   https://allaiprice.com/zh/feedback
// @downloadURL  https://allaiprice.com/tools/allaiprice.user.js
// @updateURL    https://allaiprice.com/tools/allaiprice.user.js
// @match        https://chatgpt.com/*
// @match        https://chat.openai.com/*
// @match        https://openai.com/chatgpt/pricing*
// @match        https://claude.ai/*
// @match        https://www.anthropic.com/pricing*
// @match        https://gemini.google.com/*
// @match        https://grok.com/*
// @match        https://www.cursor.com/*
// @match        https://cursor.com/*
// @match        https://www.16688.com.cn/*
// @match        https://16688.com.cn/*
// @match        https://16688.store/*
// @match        https://www.16688.store/*
// @match        https://wzyp.cn/*
// @match        https://catfk.com/*
// @match        https://www.kmdian.com/*
// @match        https://kmdian.com/*
// @match        https://plati.market/*
// @match        https://ggsel.net/*
// @connect      allaiprice.com
// @connect      api.allaiprice.com
// @grant        GM_xmlhttpRequest
// @run-at       document-idle
// ==/UserScript==

(function () {
  "use strict";
  if (window.top !== window.self) return;
  if (document.getElementById("allaiprice-overlay-host")) return;

  const API_BASE = "https://api.allaiprice.com";
  const WEB_BASE = "https://allaiprice.com";

  function detectCategory() {
    const host = location.hostname.toLowerCase();
    const hay = `${document.title || ""} ${(document.querySelector("h1")?.textContent || "").slice(0, 120)} ${location.pathname}`.toLowerCase();

    if (host.includes("claude.ai") || host.includes("anthropic.com")) {
      return hay.includes("max") ? "claude-max-5x" : "claude-pro";
    }
    if (host.includes("gemini.google.com")) return "gemini-pro";
    if (host.includes("cursor.com")) return "grok-build-pro";
    if (host.includes("grok.com")) return "grok-super";
    if (host.includes("chatgpt.com") || host.includes("openai.com")) {
      return hay.includes("pro") ? "chatgpt-pro-200" : "chatgpt-plus";
    }

    // Mall / marketplace page heuristic
    if (/claude|克劳德|anthropic/.test(hay)) {
      if (/ultra|20x|200/.test(hay)) return "claude-ultra";
      if (/max|5x|100/.test(hay)) return "claude-max-5x";
      return "claude-pro";
    }
    if (/gemini|google\s*ai|google\s*one/.test(hay)) {
      return /ultra/.test(hay) ? "gemini-ultra-20x" : "gemini-pro";
    }
    if (/cursor|grok\s*build/.test(hay)) return "grok-build-pro";
    if (/grok|supergrok/.test(hay)) return "grok-super";
    if (/midjourney/.test(hay)) return "midjourney";
    if (/perplexity/.test(hay)) return "perplexity";
    if (/chatgpt|gpt|openai|codex/.test(hay)) {
      if (/pro\s*200|20x/.test(hay)) return "chatgpt-pro-200";
      if (/pro\s*100|5x|10x/.test(hay)) return "chatgpt-pro-100";
      if (/team|business/.test(hay)) return "chatgpt-team";
      return "chatgpt-plus";
    }
    return "chatgpt-plus";
  }

  function fetchJSON(url) {
    return new Promise((resolve, reject) => {
      if (typeof GM_xmlhttpRequest === "function") {
        GM_xmlhttpRequest({
          method: "GET",
          url,
          timeout: 8000,
          onload: (res) => {
            if (res.status >= 200 && res.status < 300) {
              try {
                resolve(JSON.parse(res.responseText));
              } catch (e) {
                reject(e);
              }
            } else {
              reject(new Error("HTTP " + res.status));
            }
          },
          onerror: reject,
          ontimeout: () => reject(new Error("timeout")),
        });
        return;
      }
      fetch(url, { mode: "cors" })
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error("HTTP " + r.status))))
        .then(resolve)
        .catch(reject);
    });
  }

  function fmtFen(fen) {
    if (!Number.isFinite(fen) || fen <= 0) return "—";
    return "¥" + (fen / 100).toFixed(2);
  }

  function escHtml(s) {
    return String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  const host = document.createElement("div");
  host.id = "allaiprice-overlay-host";
  host.style.cssText = "position:fixed;right:18px;bottom:18px;z-index:2147483640;font-family:-apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',sans-serif;";
  const shadow = host.attachShadow({ mode: "open" });

  const style = document.createElement("style");
  style.textContent = `
    .ap-wrap{display:flex;flex-direction:column;align-items:flex-end;gap:8px;color:#0f172a}
    .ap-pill{display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;background:rgba(255,255,255,0.96);backdrop-filter:blur(12px);border:1px solid rgba(15,23,42,0.12);box-shadow:0 8px 24px rgba(15,23,42,0.14);cursor:pointer;font-size:12.5px;font-weight:600;color:#0f172a;transition:transform .15s ease}
    .ap-pill:hover{transform:translateY(-1px)}
    .ap-dot{width:8px;height:8px;border-radius:50%;background:#10b981;flex-shrink:0}
    .ap-price{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:#047857;font-weight:700}
    .ap-card{width:320px;max-width:calc(100vw - 32px);background:rgba(255,255,255,0.98);backdrop-filter:blur(16px);border:1px solid rgba(15,23,42,0.12);border-radius:18px;box-shadow:0 16px 40px rgba(15,23,42,0.18);padding:14px;font-size:12px;line-height:1.45}
    .ap-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}
    .ap-brand{font-weight:700;font-size:13px;color:#0f172a}
    .ap-close{border:none;background:#f1f5f9;color:#475569;border-radius:999px;width:24px;height:24px;cursor:pointer;font-size:13px}
    .ap-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px}
    .ap-kpi{background:#f8fafc;border-radius:10px;padding:7px 8px}
    .ap-kpi-l{font-size:10px;color:#64748b}
    .ap-kpi-v{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px;font-weight:700;color:#0f172a;margin-top:2px}
    .ap-kpi-v.g{color:#047857}
    .ap-band{background:#eff6ff;color:#1d4ed8;border-radius:10px;padding:7px 9px;font-size:11px;margin-bottom:10px}
    .ap-list{display:flex;flex-direction:column;gap:6px;margin-bottom:10px}
    .ap-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 8px;border-radius:10px;background:#f8fafc;text-decoration:none;color:inherit}
    .ap-row:hover{background:#f1f5f9}
    .ap-row-t{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:210px;font-weight:500}
    .ap-row-s{font-size:10.5px;color:#64748b}
    .ap-cta{display:block;text-align:center;padding:8px 12px;border-radius:999px;background:#0f172a;color:#fff;text-decoration:none;font-weight:600;font-size:12px}
    .ap-cta:hover{background:#1e293b}
    .ap-foot{margin-top:8px;text-align:center;font-size:10px;color:#94a3b8}
  `;
  shadow.appendChild(style);

  const wrap = document.createElement("div");
  wrap.className = "ap-wrap";
  shadow.appendChild(wrap);
  document.body.appendChild(host);

  let expanded = false;
  let state = { loading: true, category: detectCategory(), data: null, error: "" };

  function render() {
    wrap.innerHTML = "";
    const cat = state.category;
    const d = state.data;

    if (expanded) {
      const card = document.createElement("div");
      card.className = "ap-card";
      if (state.loading) {
        card.innerHTML = `<div class="ap-head"><span class="ap-brand">AllAIPrice · ${escHtml(cat)}</span><button class="ap-close" id="ap-x">×</button></div><div>正在拉取实时去噪行情…</div>`;
      } else if (state.error || !d) {
        card.innerHTML = `<div class="ap-head"><span class="ap-brand">AllAIPrice</span><button class="ap-close" id="ap-x">×</button></div><div>行情暂不可达 (${escHtml(state.error)})</div>`;
      } else {
        const pb = d.price_band || {};
        const groups = Array.isArray(d.collapsed_groups) ? d.collapsed_groups.slice(0, 4) : [];
        const rowsHtml = groups
          .map((g) => {
            const rep = g.representative || {};
            const title = rep.display_title || rep.title || g.normalized_name;
            const href = rep.product_url && /^https?:\/\//i.test(rep.product_url) ? rep.product_url : `${WEB_BASE}/zh/cards/${encodeURIComponent(cat)}`;
            return `<a class="ap-row" href="${escHtml(href)}" target="_blank" rel="noopener noreferrer">
              <div style="min-width:0">
                <div class="ap-row-t">${escHtml(title)}</div>
                <div class="ap-row-s">${escHtml(rep.shop_name || "")} · ${escHtml(rep.platform || "")}${rep.warranty_days > 0 ? " · 质保" + rep.warranty_days + "天" : ""}</div>
              </div>
              <span class="ap-price">${fmtFen(rep.landed_price_fen)}</span>
            </a>`;
          })
          .join("");

        card.innerHTML = `
          <div class="ap-head">
            <span class="ap-brand">AllAIPrice · ${escHtml(cat)}</span>
            <button class="ap-close" id="ap-x" title="收起">×</button>
          </div>
          <div class="ap-grid">
            <div class="ap-kpi"><div class="ap-kpi-l">质保直充底价</div><div class="ap-kpi-v g">${fmtFen(d.warranty_direct_min_fen || d.min_fen)}</div></div>
            <div class="ap-kpi"><div class="ap-kpi-l">市场中位价</div><div class="ap-kpi-v">${fmtFen(d.median_fen)}</div></div>
            <div class="ap-kpi"><div class="ap-kpi-l">在售去噪</div><div class="ap-kpi-v">${Number(d.valid_offers || 0)} 款</div></div>
          </div>
          ${pb.lower_fence_fen > 0 ? `<div class="ap-band">合理价带 (IQR): <strong>${fmtFen(pb.lower_fence_fen)} – ${fmtFen(pb.upper_fence_fen)}</strong> · 超出即异常</div>` : ""}
          <div class="ap-list">${rowsHtml || "<div class='ap-row-s'>暂无同规格在售报价</div>"}</div>
          <a class="ap-cta" href="${WEB_BASE}/zh/cards/${encodeURIComponent(cat)}" target="_blank" rel="noopener noreferrer">打开 AllAIPrice 完整比价与防坑箱体 →</a>
          <div class="ap-foot">独立中立 · 无买榜 · 直链原店 · allaiprice.com</div>
        `;
      }
      wrap.appendChild(card);
      const x = shadow.getElementById("ap-x");
      if (x) x.onclick = () => { expanded = false; render(); };
    }

    const pill = document.createElement("button");
    pill.className = "ap-pill";
    const floorText = d ? fmtFen(d.warranty_direct_min_fen || d.min_fen) : (state.loading ? "…" : "比价");
    pill.innerHTML = `<span class="ap-dot"></span><span>AllAIPrice</span><span class="ap-price">${floorText}</span>`;
    pill.onclick = () => {
      expanded = !expanded;
      render();
    };
    wrap.appendChild(pill);
  }

  render();
  fetchJSON(`${API_BASE}/api/v1/cards/${encodeURIComponent(state.category)}?view=standard&page=1&page_size=6`)
    .then((data) => {
      state = { ...state, loading: false, data };
      render();
    })
    .catch((err) => {
      state = { ...state, loading: false, error: err?.message || "err" };
      render();
    });
})();
