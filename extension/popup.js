const API = "https://api.allaiprice.com";
const WEB = "https://allaiprice.com";

let activeTab = "cards";
const catEl = document.getElementById("cat-select");
const railEl = document.getElementById("rail-select");
const ctrlCards = document.getElementById("ctrl-cards");
const kpiEl = document.getElementById("kpi-row");
const listEl = document.getElementById("list");
const moreEl = document.getElementById("more-link");

function fmtFen(fen) {
  return fen > 0 ? `¥${(fen / 100).toFixed(2)}` : "—";
}
function esc(s) {
  return String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

async function loadCards() {
  const cat = catEl.value;
  const rail = railEl.value;
  moreEl.href = `${WEB}/zh/cards/${encodeURIComponent(cat)}`;
  listEl.textContent = "正在拉取实时去噪行情…";
  const qs = new URLSearchParams({ view: "standard", page: "1", page_size: "10" });
  if (rail !== "all") qs.set("payment_rail", rail);
  const res = await fetch(`${API}/api/v1/cards/${encodeURIComponent(cat)}?${qs.toString()}`);
  const d = await res.json();
  kpiEl.innerHTML = `
    <div class="kpi"><div class="kpi-l">质保直充底价</div><div class="kpi-v pass">${fmtFen(d.warranty_direct_min_fen || d.min_fen)}</div></div>
    <div class="kpi"><div class="kpi-l">中位基准</div><div class="kpi-v">${fmtFen(d.median_fen)}</div></div>
    <div class="kpi"><div class="kpi-l">有效报价</div><div class="kpi-v">${Number(d.matched_offers || d.valid_offers || 0)}</div></div>
  `;
  const groups = d.collapsed_groups || [];
  if (!groups.length) {
    listEl.textContent = "当前通道暂无在售报价，请切换支付通道或分类。";
    return;
  }
  listEl.innerHTML = groups.map((g) => {
    const r = g.representative || {};
    const href = r.product_url && /^https?:\/\//i.test(r.product_url) ? r.product_url : moreEl.href;
    return `<a class="row" href="${esc(href)}" target="_blank" rel="noopener noreferrer">
      <div style="min-width:0">
        <div class="row-title">${esc(r.display_title || r.title || g.normalized_name)}</div>
        <div class="row-sub">${esc(r.shop_name)} · ${esc(r.platform)}${r.warranty_days > 0 ? ` · 质保${r.warranty_days}天` : ""}</div>
      </div>
      <div class="price">${fmtFen(r.landed_price_fen)}</div>
    </a>`;
  }).join("");
}

async function loadRelays() {
  moreEl.href = `${WEB}/zh/relays`;
  listEl.textContent = "正在拉取 API 中转站榜…";
  const res = await fetch(`${API}/api/v1/relays?status=active&sort=recommended&page=1&page_size=10`);
  const d = await res.json();
  const sum = d.summary || {};
  kpiEl.innerHTML = `
    <div class="kpi"><div class="kpi-l">在线中转站</div><div class="kpi-v pass">${sum.active_relays || 0}</div></div>
    <div class="kpi"><div class="kpi-l">公开 API</div><div class="kpi-v">${sum.public_api_relays || 0}</div></div>
    <div class="kpi"><div class="kpi-l">鉴真站点</div><div class="kpi-v">${sum.verified_relays || 0}</div></div>
  `;
  const relays = d.relays || [];
  listEl.innerHTML = relays.map((rl) => `
    <a class="row" href="${WEB}/zh/relays/${encodeURIComponent(rl.host)}" target="_blank" rel="noopener noreferrer">
      <div style="min-width:0">
        <div class="row-title">${esc(rl.name || rl.host)}</div>
        <div class="row-sub">${esc(rl.protocol)} · ${rl.model_count || 0} 模型 · 在线 ${(rl.ewma_uptime || 0).toFixed(1)}%</div>
      </div>
      <div class="price">${rl.min_group_micro > 0 ? (rl.min_group_micro / 1e6).toFixed(2) + "x" : "—"}</div>
    </a>
  `).join("");
}

async function loadOfficial() {
  moreEl.href = `${WEB}/zh/official/chatgpt`;
  listEl.textContent = "正在拉取全球跨区官价…";
  const res = await fetch(`${API}/api/v1/official-prices?product=chatgpt&plan=plus&limit=30`);
  const d = await res.json();
  const rows = (d.prices || []).filter((p) => p.price_cny > 0 && p.fx_warning !== "parallel_fx_spread").sort((a, b) => a.price_cny - b.price_cny).slice(0, 10);
  kpiEl.innerHTML = `
    <div class="kpi"><div class="kpi-l">全球最低区</div><div class="kpi-v pass">${rows[0] ? rows[0].region_code : "—"}</div></div>
    <div class="kpi"><div class="kpi-l">折合人民币</div><div class="kpi-v">${rows[0] ? "¥" + rows[0].price_cny.toFixed(2) : "—"}</div></div>
    <div class="kpi"><div class="kpi-l">汇率基准</div><div class="kpi-v">${(d.fx_usd_cny || 6.69).toFixed(3)}</div></div>
  `;
  listEl.innerHTML = rows.map((p) => `
    <a class="row" href="${WEB}/zh/official/chatgpt" target="_blank" rel="noopener noreferrer">
      <div style="min-width:0">
        <div class="row-title">${esc(p.region_code)} · ${esc(p.channel)}</div>
        <div class="row-sub">${p.local_price} ${esc(p.currency)} · 相对美区 ${p.us_index}%</div>
      </div>
      <div class="price">¥${p.price_cny.toFixed(2)}</div>
    </a>
  `).join("");
}

async function refresh() {
  ctrlCards.style.display = activeTab === "cards" ? "grid" : "none";
  try {
    if (activeTab === "cards") await loadCards();
    else if (activeTab === "relays") await loadRelays();
    else await loadOfficial();
  } catch (e) {
    listEl.textContent = "加载失败，请检查网络连接。";
  }
}

document.querySelectorAll(".tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeTab = btn.dataset.tab;
    refresh();
  });
});
catEl.addEventListener("change", refresh);
railEl.addEventListener("change", refresh);
refresh();
