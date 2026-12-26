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

const results = [];
const ok = (name, cond, extra = '') => { results.push(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? ' — ' + extra : ''}`); };
const sleep = (ms) => page.waitForTimeout(ms);
const clickText = async (sel, text, idx = 0) => {
  const okc = await page.evaluate(({ sel, text, idx }) => {
    const els = [...document.querySelectorAll(sel)].filter((e) => (e.textContent || '').replace(/\s+/g, ' ').includes(text));
    if (!els[idx]) return false;
    els[idx].click();
    return true;
  }, { sel, text, idx });
  return okc;
};
const nav = async (label) => {
  await page.evaluate((label) => {
    const el = [...document.querySelectorAll('.nav-item')].find((e) => (e.textContent || '').includes(label));
    el?.click();
  }, label);
};
const clickPlanRoom = async (prefix, container = '.plan2d') => {
  return page.evaluate(({ prefix, container }) => {
    const root = document.querySelector(container);
    if (!root) return false;
    const p = [...root.querySelectorAll('polygon')].find((el) => (el.querySelector('title')?.textContent || '').startsWith(prefix));
    if (!p) return false;
    p.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
    return true;
  }, { prefix, container });
};

await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });
await sleep(1500);

/* ---------------- DOLLHOUSE ---------------- */
await nav('Dollhouse View');
await sleep(2400);
ok('dollhouse loads', (await page.locator('.workspace-root').count()) === 1);

// isolate Unit B
await clickText('.iso-btn', 'B');
await sleep(1800);
let badges = await page.locator('.unit-badge strong').allTextContents();
let labelsAfterB = await page.locator('.rlabel-name').allTextContents();
ok('isolate Unit B strips other units', badges.length === 0 && labelsAfterB.includes('Kitchen Verandah') && !labelsAfterB.includes('Garden Verandah'), `badges=${badges.length} labels=${labelsAfterB.join(', ')}`);
let crumb = await page.locator('.stage-crumb').first().textContent();
ok('crumb reflects Unit B', /Unit B/.test(crumb || ''), crumb?.trim());
await page.screenshot({ path: 'shots/t1-dollhouse-unitB.png' });

// select Kitchen in picker
await clickText('.room-row', 'Kitchen');
await sleep(1900);
let rcTitle = await page.locator('.room-card h2').first().textContent();
ok('room card updates to Kitchen', rcTitle === 'Kitchen', rcTitle || '');
await page.screenshot({ path: 'shots/t2-dollhouse-kitchen.png' });

// toggle Empty in room card
await clickText('.rc-actions .segmented button', 'Empty');
await sleep(700);
let activeFurn = await page.evaluate(() => [...document.querySelectorAll('.rc-actions .segmented button')].find((b) => b.classList.contains('active'))?.textContent?.trim());
ok('room card switches to Empty', activeFurn === 'Empty', activeFurn || '');
await page.screenshot({ path: 'shots/t3-dollhouse-kitchen-empty.png' });
await clickText('.rc-actions .segmented button', 'Furnished');
await sleep(500);
activeFurn = await page.evaluate(() => [...document.querySelectorAll('.rc-actions .segmented button')].find((b) => b.classList.contains('active'))?.textContent?.trim());
ok('room card switches back to Furnished', activeFurn === 'Furnished', activeFurn || '');

// whole floor + ceilings toggle
await clickText('.stage-toolbar .tb-btn', 'Whole floor');
await sleep(1900);
const ceilBefore = await page.evaluate(() => document.querySelectorAll('.toggle-grid .switch')[1]?.getAttribute('aria-checked'));
await page.evaluate(() => document.querySelectorAll('.toggle-grid .tg-item')[1]?.querySelector('.switch')?.click());
await sleep(1200);
const ceilAfter = await page.evaluate(() => document.querySelectorAll('.toggle-grid .switch')[1]?.getAttribute('aria-checked'));
ok('ceilings toggle flips', ceilBefore !== ceilAfter, `${ceilBefore} -> ${ceilAfter}`);
await page.screenshot({ path: 'shots/t4-dollhouse-ceilings.png' });
await page.evaluate(() => document.querySelectorAll('.toggle-grid .tg-item')[1]?.querySelector('.switch')?.click());
await sleep(800);

// click a room on the 2D plan → selects Kitchen
let planClicked = await clickPlanRoom('Unit A · Kitchen');
await sleep(1700);
rcTitle = await page.locator('.room-card h2').first().textContent();
ok('2D plan click selects room', planClicked && rcTitle === 'Kitchen', `clicked=${planClicked} title=${rcTitle}`);
await page.screenshot({ path: 'shots/t5-dollhouse-planclick.png' });

// toolbar: top-down / room cutaway / exterior orbit
await clickText('.stage-toolbar .tb-btn', 'Top-down');
await sleep(1500);
crumb = await page.locator('.stage-crumb').first().textContent();
ok('dollhouse top-down returns to whole floor', /Whole floor|top/i.test(crumb || ''), crumb?.trim());
await page.screenshot({ path: 'shots/t6-dollhouse-topdown.png' });
await clickText('.stage-toolbar .tb-btn', 'Room cutaway');
await sleep(1600);
await clickText('.stage-toolbar .tb-btn', 'Unit view');
await sleep(1500);
crumb = await page.locator('.stage-crumb').first().textContent();
ok('dollhouse unit view', /Unit A/.test(crumb || ''), crumb?.trim());
await clickText('.stage-toolbar .tb-btn', 'Exterior orbit');
await sleep(1700);
await page.screenshot({ path: 'shots/t7-dollhouse-exterior.png' });
crumb = await page.locator('.stage-crumb').first().textContent();
ok('dollhouse exterior orbit', /Whole floor/.test(crumb || ''), crumb?.trim());
// back to all
await clickText('.iso-btn', 'all');
await sleep(1200);

/* ---------------- EXPLORER ---------------- */
await nav('Room Explorer');
await sleep(2100);
await clickText('.picker-list .room-row', "Children's Bedroom", 1);
await sleep(1800);
rcTitle = await page.locator('.room-card h2').first().textContent();
ok('explorer room selection (Unit A children room)', /Children/.test(rcTitle || ''), rcTitle || '');
await clickText('.room-card .segmented button', 'Empty');
await sleep(700);
const rowSw = await page.evaluate(() => {
  const row = [...document.querySelectorAll('.room-row-wrap')].find((r) => r.classList.contains('sel'));
  return row?.querySelector('.switch')?.className;
});
ok('empty state reflected in picker switch', /on/.test(rowSw || '') === false, rowSw || 'missing');
await page.screenshot({ path: 'shots/t8-explorer-empty.png' });
let hiddenTags = await page.locator('.content-row .tag.hidden-tag').count();
let builtinTags = await page.locator('.content-row .tag.builtin').count();
ok('empty room dims loose content as hidden', hiddenTags >= 8 && builtinTags === 0, `hidden=${hiddenTags} builtin=${builtinTags}`);
await clickText('.room-card .segmented button', 'Furnished');
await sleep(700);
hiddenTags = await page.locator('.content-row .tag.hidden-tag').count();
const looseTags = await page.evaluate(() => [...document.querySelectorAll('.content-row .tag')].filter((e) => e.textContent === 'Loose').length);
ok('furnished room lists loose contents', looseTags >= 8 && hiddenTags === 0, `loose=${looseTags} hidden=${hiddenTags}`);
// switch room via plan in the right panel
await clickPlanRoom('Unit C · Living Room');
await sleep(1700);
rcTitle = await page.locator('.room-card h2').first().textContent();
ok('explorer plan click selects Unit C living', rcTitle === 'Living Room', rcTitle || '');
await page.screenshot({ path: 'shots/t9-explorer-plan.png' });

/* ---------------- COMPARE ---------------- */
await nav('Empty vs Furnished');
await sleep(3200);
ok('compare has two panes', (await page.locator('.pane').count()) === 2 && (await page.locator('canvas').count()) === 2);
let tags = await page.locator('.pane-tag strong').allTextContents();
ok('pane tags empty / furnished', tags[0] === 'Empty' && tags[1] === 'Furnished', tags.join(' / '));
await page.screenshot({ path: 'shots/t10-compare-split.png' });

// sync chip toggles
let syncTxt = (await page.locator('.sync-chip').textContent())?.trim();
await page.locator('.sync-chip').click();
await sleep(300);
let syncTxt2 = (await page.locator('.sync-chip').textContent())?.trim();
ok('sync chip toggles', syncTxt !== syncTxt2, `${syncTxt} -> ${syncTxt2}`);
await page.evaluate(() => {
  const seg = document.querySelector('.compare-bar .segmented');
  [...seg.querySelectorAll('button')].find((b) => b.textContent.includes('Furnished'))?.click();
});
await sleep(1800);
const single = await page.evaluate(() => ({
  panes: document.querySelectorAll('.pane').length, single: document.querySelectorAll('.compare-single').length, canv: document.querySelectorAll('canvas').length,
  tag: document.querySelector('.compare-single .pane-tag strong')?.textContent,
}));
ok('compare single view renders one viewer', single.single === 1 && single.panes === 0 && single.canv === 1, JSON.stringify(single));
await page.screenshot({ path: 'shots/t11-compare-single.png' });
await clickText('.compare-bar .segmented button', 'Side by side');
await sleep(2000);
ok('back to side by side has 2 panes', (await page.locator('.pane').count()) === 2);
// scope whole floor
await clickText('.compare-bar .segmented button', 'Whole floor');
await sleep(2200);
let ctxTxt = await page.locator('.compare-context').textContent();
ok('scope whole floor reflected', /Whole floor|whole floor/.test(ctxTxt || ''), ctxTxt?.replace(/\s+/g, ' ').trim());
await page.screenshot({ path: 'shots/t12-compare-whole.png' });
// re-enable sync
await page.locator('.sync-chip').click();
await sleep(300);
syncTxt = (await page.locator('.sync-chip').textContent())?.trim();
ok('sync re-enabled', /synced|Sync/i.test(syncTxt || '') && !/unlocked|off/i.test(syncTxt || ''), syncTxt || '');

console.log(results.join('\n'));
console.log('console errors:', errors.length ? errors.slice(0, 8) : 'none');
await browser.close();
