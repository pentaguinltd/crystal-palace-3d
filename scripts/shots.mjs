import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.resolve('shots');
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-sandbox'],
});
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') { errors.push(`[console] ${m.text()}`); } });
page.on('pageerror', (e) => errors.push(`[pageerror] ${e.message}`));
await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });
await page.waitForTimeout(3500);

const views = [
  ['overview', 'Building Overview'],
  ['dollhouse', 'Dollhouse View'],
  ['walkthrough', '3D Walkthrough'],
  ['residential', 'Residential Units'],
  ['explorer', 'Room Explorer'],
  ['compare', 'Empty vs Furnished'],
  ['furniture', 'Furniture Library'],
  ['exterior', 'Exterior View'],
  ['customize', 'Customization Settings'],
];

for (const [id, label] of views) {
  if (id === 'customize') {
    // navigate by opening drawer not needed at desktop
  }
  await page.locator('.nav-item', { hasText: label }).first().evaluate((el) => el.click());
  await page.waitForTimeout(id === 'compare' ? 4200 : 2600);
  await page.screenshot({ path: path.join(OUT, `${id}.png`) });
  const canvases = await page.locator('canvas').count();
  console.log(`${id}: shot saved, canvases=${canvases}`);
}

console.log('errors:', errors.length);
for (const e of errors.slice(0, 30)) console.log(e);
await browser.close();
