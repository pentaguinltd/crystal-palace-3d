import { chromium } from 'playwright-core';

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-sandbox'],
});
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });
await page.waitForTimeout(1200);
await page.locator('.nav-item', { hasText: '3D Walkthrough' }).first().evaluate((el) => el.click());
await page.waitForTimeout(2600);
await page.screenshot({ path: 'shots/walk-1-start.png' });

const here = () => page.locator('.walk-here strong').first().textContent();
console.log('start room:', await here());

// open map, read marker transform
await page.locator('.walk-actions .btn', { hasText: 'Map' }).click();
await page.waitForSelector('.walk-map', { timeout: 8000 });
await page.waitForTimeout(500);
const marker = () => page.evaluate(() => {
  const g = [...document.querySelectorAll('.walk-map svg g[transform]')].find((el) => /^translate\([-\d.]+\s[-\d.]+\)$/.test(el.getAttribute('transform') || ''));
  return g?.getAttribute('transform') ?? null;
});
console.log('marker start:', await marker());

// close map, click canvas center to focus, then hold W for 1.2s
await page.locator('.walk-map .icon-btn').click();
const box = await page.locator('.walk-viewer canvas').boundingBox();
await page.mouse.move(box.x + box.width * 0.55, box.y + box.height * 0.55);
await page.mouse.down();
await page.mouse.move(box.x + box.width * 0.62, box.y + box.height * 0.58, { steps: 8 });
await page.mouse.up();
await page.waitForTimeout(300);
await page.screenshot({ path: 'shots/walk-2-look.png' });
await page.keyboard.down('KeyW');
await page.waitForTimeout(1400);
await page.keyboard.up('KeyW');
await page.waitForTimeout(400);
console.log('room after walking forward:', await here());
await page.screenshot({ path: 'shots/walk-3-moved.png' });

// reopen map & read marker
await page.locator('.walk-actions .btn', { hasText: 'Map' }).click();
await page.waitForSelector('.walk-map', { timeout: 8000 });
await page.waitForTimeout(500);
console.log('marker after walk:', await marker());
await page.screenshot({ path: 'shots/walk-4-map.png' });
await page.locator('.walk-map .icon-btn').click();

// teleport panel → Unit A Living Room
await page.locator('.walk-actions .btn', { hasText: 'Rooms' }).click();
await page.waitForTimeout(450);
await page.locator('.walk-room-btn', { hasText: 'Living Room' }).first().click();
await page.waitForTimeout(1400);
console.log('after teleport:', await here());
await page.locator('.walk-panel .icon-btn').click();
await page.waitForTimeout(400);
await page.screenshot({ path: 'shots/walk-5-living.png' });

// walk forward inside the living room (check collision keeps inside)
await page.keyboard.down('KeyW');
await page.waitForTimeout(1800);
await page.keyboard.up('KeyW');
await page.waitForTimeout(300);
console.log('after walking in living:', await here());
await page.screenshot({ path: 'shots/walk-6-living-moved.png' });

console.log('errors:', errors.length ? errors.slice(0, 10) : 'none');
await browser.close();
