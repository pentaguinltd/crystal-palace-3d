import { chromium } from 'playwright-core';

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-sandbox'],
});
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true,
  userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
});
const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
const results = [];
const ok = (name, cond, extra = '') => { results.push(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? ' — ' + extra : ''}`); };
const sleep = (ms) => page.waitForTimeout(ms);

const overflow = async (label) => {
  const o = await page.evaluate(() => {
    const vh = document.querySelector('.view-host');
    const de = document.documentElement;
    return { doc: de.scrollWidth - de.clientWidth, host: vh ? vh.scrollWidth - vh.clientWidth : 0, win: window.innerWidth };
  });
  ok(`${label}: no horizontal overflow`, o.doc <= 1 && o.host <= 2, `doc=${o.doc} host=${o.host} win=${o.win}`);
};
const openMenu = async () => {
  await page.evaluate(() => document.querySelector('.menu-btn')?.click());
  await sleep(450);
};
const nav = async (label) => {
  await openMenu();
  await page.evaluate((label) => {
    const el = [...document.querySelectorAll('.nav-item')].find((e) => (e.textContent || '').includes(label));
    el?.click();
  }, label);
  await sleep(500);
};
const touchDrag = async (x0, y0, x1, y1, holdMs = 60, steps = 6) => {
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0, id: 1 }] });
  for (let i = 1; i <= steps; i++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + ((x1 - x0) * i) / steps, y: y0 + ((y1 - y0) * i) / steps, id: 1 }] });
    await sleep(30);
  }
  await sleep(holdMs);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
};

await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });
await sleep(2600);
await page.screenshot({ path: 'shots/m01-overview.png' });
await overflow('overview');
const menuVisible = await page.locator('.menu-btn').isVisible();
const sbBox = await page.locator('.sidebar').boundingBox();
ok('mobile menu button visible & sidebar off-canvas', menuVisible && sbBox !== null && sbBox.x + sbBox.width <= 1, `menu=${menuVisible} sidebarRight=${sbBox ? (sbBox.x + sbBox.width).toFixed(0) : 'n/a'}`);

// open nav drawer
await openMenu();
await sleep(450);
const navOpen = await page.evaluate(() => document.querySelector('.app')?.classList.contains('nav-open'));
ok('hamburger opens navigation drawer', navOpen === true);
await page.screenshot({ path: 'shots/m02-nav.png' });

// go to Dollhouse from drawer
await page.evaluate(() => [...document.querySelectorAll('.nav-item')].find((e) => e.textContent.includes('Dollhouse View'))?.click());
await sleep(2600);
const navClosed = await page.evaluate(() => !document.querySelector('.app')?.classList.contains('nav-open'));
ok('choosing a view closes the drawer', navClosed);
await page.screenshot({ path: 'shots/m03-dollhouse.png' });
await overflow('dollhouse');
const layoutD = await page.evaluate(() => {
  const r = (sel) => { const el = document.querySelector(sel); if (!el) return null; const b = el.getBoundingClientRect(); const top = b.top + (document.querySelector('.view-host')?.scrollTop || 0); return { top, h: b.height, w: b.width }; };
  return { stage: r('.stage'), right: r('.side-panel.right'), left: r('.side-panel.left') };
});
ok('dollhouse stacks stage → right panel → left panel', layoutD.stage && layoutD.right && layoutD.left && layoutD.stage.h >= 350 && layoutD.right.top >= layoutD.stage.top + layoutD.stage.h - 2 && layoutD.left.top >= layoutD.right.top + layoutD.right.h - 2, JSON.stringify(layoutD));
// scroll into the right panel
await page.evaluate(() => { const vh = document.querySelector('.view-host'); vh.scrollTop = 360; });
await sleep(600);
await page.screenshot({ path: 'shots/m04-dollhouse-cards.png' });

// Compare on mobile
await nav('Empty vs Furnished');
await sleep(4200);
await page.screenshot({ path: 'shots/m05-compare.png' });
await overflow('compare');
const cmp = await page.evaluate(() => {
  const panes = [...document.querySelectorAll('.pane')].map((p) => { const b = p.getBoundingClientRect(); return { w: b.width, h: b.height, top: b.top }; });
  const bar = document.querySelector('.compare-bar')?.getBoundingClientRect();
  return { panes, barH: bar?.height, canv: document.querySelectorAll('canvas').length };
});
ok('mobile compare keeps two panes side by side', cmp.panes.length === 2 && cmp.panes.every((p) => p.w >= 160 && p.h >= 300) && Math.abs(cmp.panes[0].top - cmp.panes[1].top) < 2, JSON.stringify(cmp));
await page.evaluate(() => { const vh = document.querySelector('.view-host'); vh.scrollTop = 620; });
await sleep(500);
await page.screenshot({ path: 'shots/m06-compare-scroll.png' });

// Walkthrough on mobile
await nav('3D Walkthrough');
await sleep(3200);
await page.screenshot({ path: 'shots/m07-walk.png' });
const joy = await page.evaluate(() => { const j = document.querySelector('.joystick'); const cs = getComputedStyle(j); const b = j.getBoundingClientRect(); return { display: cs.display, w: b.width, x: b.x, y: b.y }; });
ok('touch joystick is shown on mobile', joy.display === 'block' && joy.w > 80, JSON.stringify(joy));
const touchHint = await page.evaluate(() => getComputedStyle(document.querySelector('.walk-hint .touch-only')).display);
ok('touch hint replaces keyboard hint', touchHint !== 'none', touchHint);

// open live map, record marker, push joystick up, see marker move
await page.locator('.walk-actions .btn', { hasText: 'Map' }).tap();
await sleep(600);
const markerT = () => page.evaluate(() => document.querySelector('.walk-map svg circle animate')?.parentElement?.parentElement?.getAttribute('transform') || null);
const m0 = await markerT();
const jx = joy.x + joy.w / 2, jy = joy.y + joy.w / 2;
await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: jx, y: jy, id: 2 }] });
await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: jx, y: jy - 42, id: 2 }] });
await sleep(1500);
await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
await sleep(500);
const m1 = await markerT();
ok('joystick moves the player', m0 !== null && m1 !== null && m0 !== m1, `${m0} -> ${m1}`);
await page.screenshot({ path: 'shots/m08-walk-map.png' });

// drag on canvas to look around (avoid HUD): right side mid height
await touchDrag(300, 430, 240, 440, 60, 6);
await sleep(600);
await page.screenshot({ path: 'shots/m09-walk-look.png' });

// teleport panel
await page.locator('.walk-actions .btn', { hasText: 'Rooms' }).tap();
await sleep(700);
await page.screenshot({ path: 'shots/m10-walk-panel.png' });
await page.evaluate(() => [...document.querySelectorAll('.walk-room-btn')].find((b) => b.textContent.includes('Master Bedroom'))?.click());
await sleep(1500);
const walkTitle = await page.locator('.walk-here strong').textContent();
ok('mobile teleport works', walkTitle === 'Master Bedroom', walkTitle || '');
await page.locator('.walk-panel .icon-btn').tap();
await sleep(500);
await page.screenshot({ path: 'shots/m11-walk-room.png' });

// Furniture on mobile
await nav('Furniture Library');
await sleep(2600);
await page.screenshot({ path: 'shots/m12-furniture.png' });
await overflow('furniture');
await page.evaluate(() => document.querySelectorAll('.lib-item')[0]?.click());
await sleep(700);
await page.evaluate(() => { const vh = document.querySelector('.view-host'); vh.scrollTop = 560; });
await sleep(600);
await page.screenshot({ path: 'shots/m13-furniture-insp.png' });

// Exterior on mobile
await nav('Exterior View');
await sleep(3200);
await page.screenshot({ path: 'shots/m14-exterior.png' });
await overflow('exterior');

// Customize on mobile
await nav('Customization Settings');
await sleep(3200);
await page.screenshot({ path: 'shots/m15-customize.png' });
await overflow('customize');
await page.evaluate(() => { const vh = document.querySelector('.view-host'); vh.scrollTop = 520; });
await sleep(600);
await page.screenshot({ path: 'shots/m16-customize-panel.png' });

// Explorer + Units quick shots
await nav('Residential Units');
await sleep(2700);
await page.screenshot({ path: 'shots/m17-units.png' });
await overflow('units');
await nav('Room Explorer');
await sleep(2700);
await page.screenshot({ path: 'shots/m18-explorer.png' });
await overflow('explorer');

console.log(results.join('\n'));
console.log('console errors:', errors.length ? errors.slice(0, 8) : 'none');
await browser.close();
