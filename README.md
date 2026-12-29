# AllAIPrice Browser Extension & Userscript

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Manifest V3](https://img.shields.io/badge/Chrome%20%2F%20Edge%20%2F%20Firefox-MV3-2563eb.svg)](extension/manifest.json)
[![Zero Permissions](https://img.shields.io/badge/permissions-0-success.svg)](extension/manifest.json)

Open-source **Browser Extension (MV3)** and **GreasyFork / Tampermonkey Userscript** from [AllAIPrice](https://allaiprice.com). Shows real-time de-noised warranty-direct floor prices, Tukey IQR fair price bands, and median market prices when browsing official AI subscription pages or major CN/RU card-shop marketplaces.

> **完全开源、零敏感权限的浏览器比价扩展 & 油猴脚本**。代码透明可审计，不读取 Cookie / 密码 / 订单、不劫持返佣链接、不注入广告，所有商品直链原店。

---

## Security & Privacy Guarantee

- **`permissions: []`** in [`extension/manifest.json`](extension/manifest.json) — requests **zero** cookies, tabs, history, or storage permissions.
- Only fetches public, read-only JSON endpoints on `https://api.allaiprice.com`.
- Isolated inside a closed-style Shadow DOM pill so it never mutates host page styles or checkout forms.

---

## Install Option 1: Browser Extension (Chrome / Edge / Brave / Firefox)

1. Download or clone this repository.
2. Open `chrome://extensions` (or `edge://extensions`).
3. Enable **Developer mode**, click **Load unpacked**, and select the `extension/` folder.

## Install Option 2: Userscript (Tampermonkey / Violentmonkey / GreasyFork)

- Direct install URL: [`https://allaiprice.com/tools/allaiprice.user.js`](https://allaiprice.com/tools/allaiprice.user.js)
- Source file in this repo: [`userscript/allaiprice.user.js`](userscript/allaiprice.user.js)

---

## Supported Sites

- **Official AI sites**: ChatGPT, Claude, Gemini, Grok, Cursor
- **Card-shop & cross-border marketplaces**: 16688, wzyp / CatFK, kmdian, Plati.market, GGSEL

## Related Open-Source Repositories

- [`allaiprice/cli`](https://github.com/allaiprice/cli) — Zero-dependency CLI & 100%-local zero-trust relay verifier
- [`allaiprice/skill`](https://github.com/allaiprice/skill) — Official Agent `SKILL.md`, 20-tool MCP bridge & `bigejia.v1` schema
- [`allaiprice/open-data`](https://github.com/allaiprice/open-data) — Daily CC-BY-4.0 AI pricing & startup credits snapshots

## License

[MIT](LICENSE) © 2026 AllAIPrice Contributors
