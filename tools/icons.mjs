// Draws the app icons: node tools/icons.mjs
import { chromium } from 'playwright';
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="100%" height="100%" style="display:block">
<rect width="512" height="512" fill="#b7793f"/><path d="M0 128H512M0 256H512M0 384H512" stroke="#a2682f" stroke-width="8"/>
<rect x="112" y="112" width="288" height="288" rx="32" fill="#7a4a1f" opacity=".35" transform="translate(0 12)"/>
<rect x="112" y="112" width="288" height="288" rx="32" fill="#fffdf6"/>
<g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="20">
<path d="M344 338c-28-42-56-42-84 0s-56 42-84 0" stroke="#2f7de1"/>
<circle cx="214" cy="214" r="34" stroke="#ff8a1f" fill="#ffd23f" stroke-width="16"/></g>
<g transform="translate(344 338) rotate(38)"><path d="M0 0l-25-48h50z" fill="#f6d3ab"/><path d="M0 0l-11-21h22z" fill="#2f7de1"/>
<rect x="-25" y="-158" width="50" height="112" fill="#e8402f"/><rect x="-25" y="-158" width="17" height="112" fill="#ff7a5c"/><rect x="-25" y="-180" width="50" height="28" rx="9" fill="#3b2a1a"/></g></svg>`;
const b = await chromium.launch({ channel: 'chrome' });
for (const [name, size] of [['icon-512', 512], ['icon-192', 192], ['apple-touch-icon', 180]]) {
  const p = await b.newPage({ viewport: { width: size, height: size } });
  await p.setContent(`<body style="margin:0">${svg}`);
  await p.screenshot({ path: `public/icons/${name}.png` });
}
await b.close();
