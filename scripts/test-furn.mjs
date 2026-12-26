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
const clickText = async (sel, text, idx = 0) => page.evaluate(({ sel, text, idx }) => {
  const els = [...document.querySelectorAll(sel)].filter((e) => (e.textContent || '').replace(/\s+/g, ' ').includes(text));
  if (!els[idx]) return false;
  els[idx].click();
  return true;
}, { sel, text, idx });
const nav = async (label) => {
  await page.evaluate((label) => {
    const el = [...document.querySelectorAll('.nav-item')].find((e) => (e.textContent || '').includes(label));
    el?.click();
  }, label);
};
const pieceCount = () => page.locator('.piece-row').count();
const stageChip = () => page.locator('.furniture-stage .stage-chip').textContent();
const inspName = () => page.locator('.inspector .insp-title strong').first().textContent();

await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });
await sleep(1500);

/* ================= FURNITURE ================= */
await nav('Furniture Library');
await sleep(2300);
let chip0 = await stageChip();
let n0 = await pieceCount();
ok('furniture view opens on a furnished room', n0 > 0 && /Editing/.test(chip0 || ''), `${n0} pieces · ${chip0?.replace(/\s+/g, ' ').trim()}`);

// add Single Bed by click
await clickText('.lib-item', 'Single Bed');
await sleep(700);
ok('clicking a library item adds it to the room', (await pieceCount()) === n0 + 1, `pieces ${n0} -> ${await pieceCount()}`);
ok('new piece is selected in inspector', (await inspName()) === 'Single Bed', (await inspName()) || '');

// rotate 45 cw (second boxed icon in first rot-row)
const facingBefore = await page.evaluate(() => document.querySelectorAll('.inspector .insp-stat strong')[2]?.textContent);
await page.evaluate(() => document.querySelectorAll('.inspector .rot-row .icon-btn.boxed')[1]?.click());
await sleep(400);
const facingAfter = await page.evaluate(() => document.querySelectorAll('.inspector .insp-stat strong')[2]?.textContent);
ok('rotate button updates facing', facingBefore !== facingAfter, `${facingBefore} -> ${facingAfter}`);

// recolor
const swBefore = await page.locator('.inspector .swatch-row .swatch.active').count();
await page.evaluate(() => { const s = document.querySelectorAll('.inspector .swatch-row .swatch'); s[s.length - 1]?.click(); });
await sleep(400);
const swAfter = await page.locator('.inspector .swatch-row .swatch.active').count();
const swTitle = await page.evaluate(() => document.querySelector('.inspector .swatch-row .swatch.active')?.getAttribute('title'));
ok('colour swatch applied', swAfter > 0 && swTitle !== null, `active=${swAfter} title=${swTitle}`);

// material finish
await page.evaluate(() => { const c = document.querySelectorAll('.inspector .finish-row .chip'); c[c.length - 1]?.click(); });
await sleep(400);
const finActive = await page.evaluate(() => document.querySelector('.inspector .finish-row .chip.active')?.textContent);
ok('material finish chip applied', Boolean(finActive), finActive || '');

// non-resizable piece scale disabled
const scaleDisabled = await page.evaluate(() => document.querySelector('.inspector input[aria-label="Scale"]')?.disabled);
ok('bed scale slider is disabled (fixed size)', scaleDisabled === true, `disabled=${scaleDisabled}`);

// duplicate then delete the duplicate
await clickText('.insp-actions .btn', 'Duplicate');
await sleep(500);
ok('duplicate adds a copy', (await pieceCount()) === n0 + 2, `pieces=${await pieceCount()}`);
await clickText('.insp-actions .btn', 'Delete');
await sleep(500);
ok('delete removes selected copy', (await pieceCount()) === n0 + 1, `pieces=${await pieceCount()}`);
await page.screenshot({ path: 'shots/f1-furniture-inspector.png' });

// add a resizable rug via search
await page.locator('.furniture-left .search-box input').fill('rug');
await sleep(500);
await clickText('.lib-item', 'Area Rug');
await sleep(700);
ok('search + add Area Rug', (await inspName()) === 'Area Rug' && (await pieceCount()) === n0 + 2, `${await inspName()} · pieces=${await pieceCount()}`);
const rugDisabled = await page.evaluate(() => document.querySelector('.inspector input[aria-label="Scale"]')?.disabled);
ok('rug scale slider is enabled', rugDisabled === false, `disabled=${rugDisabled}`);
// resize via slider
await page.evaluate(() => {
  const el = document.querySelector('.inspector input[aria-label="Scale"]');
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  setter.call(el, '1.3');
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
});
await sleep(500);
const sizeTxt = await page.evaluate(() => document.querySelectorAll('.inspector .insp-stat strong')[3]?.textContent);
ok('resize slider updates size', sizeTxt === '130%', sizeTxt || '');
await page.locator('.furniture-left .search-box .icon-btn').click();
await sleep(400);

// save variation
await page.locator('.save-row input').fill('Reading nook');
await clickText('.save-row .btn', 'Save');
await sleep(600);
let varNames = await page.locator('.var-row .var-txt strong').allTextContents();
ok('variation saved', varNames.length === 1 && varNames[0] === 'Reading nook', varNames.join(', '));
await page.screenshot({ path: 'shots/f2-furniture-variation.png' });

// delete selected rug, then apply variation → piece count restored
await clickText('.insp-actions .btn', 'Delete');
await sleep(500);
const afterDel = await pieceCount();
await clickText('.var-row .btn', 'Apply');
await sleep(700);
const afterApply = await pieceCount();
ok('apply variation restores saved pieces', afterDel === n0 + 1 && afterApply === n0 + 2, `${afterDel} -> ${afterApply}`);
ok('variation kept after apply', (await page.locator('.var-row').count()) === 1);

/* ---- persistence across reload ---- */
await sleep(400);
await page.reload({ waitUntil: 'networkidle' });
await sleep(1500);
await nav('Furniture Library');
await sleep(2400);
const nReload = await pieceCount();
varNames = await page.locator('.var-row .var-txt strong').allTextContents();
ok('furniture edits persist after reload', nReload === n0 + 2, `pieces=${nReload} (expected ${n0 + 2})`);
ok('saved variation persists after reload', varNames.length === 1 && varNames[0] === 'Reading nook', varNames.join(', '));

// restore original room layout (confirm modal)
await clickText('.furniture-right .btn', 'Restore original');
await sleep(500);
const modalOpen = await page.locator('.modal-card').count();
await clickText('.modal-actions .btn', 'Restore this room');
await sleep(800);
ok('restore room confirm modal works', modalOpen === 1 && (await pieceCount()) === n0, `modal=${modalOpen} pieces=${await pieceCount()}`);
ok('variations survive room restore', (await page.locator('.var-row').count()) === 1);
await page.screenshot({ path: 'shots/f3-furniture-restored.png' });

// delete variation
await page.evaluate(() => document.querySelector('.var-row .icon-btn.danger')?.click());
await sleep(500);
ok('delete variation', (await page.locator('.var-row').count()) === 0);

// room switch via select
await page.locator('.room-select-txt select').selectOption('a-kitchen');
await sleep(1200);
const chipK = await page.locator('.furniture-stage .stage-chip').textContent();
ok('room select switches workspace', /Editing Kitchen/.test(chipK || ''), chipK?.replace(/\s+/g, ' ').trim());
await page.screenshot({ path: 'shots/f4-furniture-kitchen.png' });
await page.locator('.room-select-txt select').selectOption('a-living');
await sleep(1100);

// HTML5 drag & drop from library onto canvas
const dropRes = await page.evaluate(() => {
  const item = document.querySelector('.lib-item'); // Single Bed
  const viewer = document.querySelector('.furniture-stage .viewer');
  const cv = viewer.querySelector('canvas');
  const r = cv.getBoundingClientRect();
  const cx = r.left + r.width * 0.42, cy = r.top + r.height * 0.5;
  const dt = new DataTransfer();
  item.dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: dt }));
  viewer.dispatchEvent(new DragEvent('dragenter', { bubbles: true, cancelable: true, dataTransfer: dt, clientX: cx, clientY: cy }));
  viewer.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: dt, clientX: cx, clientY: cy }));
  viewer.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt, clientX: cx, clientY: cy }));
  item.dispatchEvent(new DragEvent('dragend', { bubbles: true, cancelable: true, dataTransfer: dt }));
  return { type: dt.getData('text/plain'), x: cx, y: cy };
});
await sleep(900);
const dropInsp = await inspName().catch(() => null);
const dropChip = await stageChip();
ok('drag & drop places a piece in the scene', dropRes.type === 'single-bed' && dropInsp === 'Single Bed', `${JSON.stringify(dropRes)} inspector=${dropInsp} chip=${dropChip?.replace(/\s+/g, ' ').trim()}`);
await page.screenshot({ path: 'shots/f5-furniture-drop.png' });
// remove dropped piece and restore that destination room to original
await clickText('.insp-actions .btn', 'Delete');
await sleep(500);
await clickText('.furniture-right .btn', 'Restore original');
await sleep(450);
await clickText('.modal-actions .btn', 'Restore this room');
await sleep(700);
// switch back to living room so the persisted selected room is predictable
await page.locator('.room-select-txt select').selectOption('a-living');
await sleep(1000);

/* ================= CUSTOMIZE ================= */
await nav('Customization Settings');
await sleep(2200);
ok('customize opens on daylight', /Daylight/.test((await page.locator('.mood-card.active').textContent()) || ''), (await page.locator('.mood-card.active').textContent()) || '');
await clickText('.mood-card', 'Golden hour');
await sleep(800);
ok('mood switches to Golden hour', /Golden hour/.test((await page.locator('.mood-card.active').textContent()) || ''));
await clickText('.finish-card', 'Smoked Walnut');
await sleep(500);
ok('floor finish switches to Smoked Walnut', /Smoked Walnut/.test((await page.locator('.finish-card.active').textContent()) || ''));
// door finish pill (2nd in first pill group)
await page.evaluate(() => document.querySelectorAll('.pill-group')[0]?.querySelectorAll('.fp-item')[1]?.click());
await sleep(400);
const doorActive = await page.evaluate(() => document.querySelectorAll('.pill-group')[0]?.querySelector('.fp-item.active')?.textContent);
ok('door finish pill applied', Boolean(doorActive), doorActive || '');
// wall colour swatch (3rd)
await page.evaluate(() => document.querySelectorAll('.color-field')[0]?.querySelectorAll('.swatch')[2]?.click());
await sleep(400);
const wallVal = await page.locator('.color-field .cf-value').first().textContent();
ok('wall colour applied', /^#[0-9A-F]{6}/.test((wallVal || '').trim()), wallVal || '');
// light slider → 1.25
await page.evaluate(() => {
  const el = document.querySelector('.field-slider input[type=range]');
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  setter.call(el, '1.25');
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
});
await sleep(400);
const lightTxt = await page.locator('.field-slider .cf-value').textContent();
ok('light intensity slider updates', lightTxt === '125%', lightTxt || '');
// lamps toggle
await page.evaluate(() => document.querySelector('.toggle-row .switch')?.click());
await sleep(350);
const lampsOn = await page.evaluate(() => /on/.test(document.querySelector('.toggle-row .switch')?.className || ''));
ok('lamps switch toggles on', lampsOn);
await page.screenshot({ path: 'shots/c1-customize-evening.png' });

// persistence
await page.reload({ waitUntil: 'networkidle' });
await sleep(1500);
await nav('Customization Settings');
await sleep(2300);
const moodPersist = await page.locator('.mood-card.active').textContent();
const finPersist = await page.locator('.finish-card.active').textContent();
const lightPersist = await page.locator('.field-slider .cf-value').textContent();
const lampsPersist = await page.evaluate(() => /on/.test(document.querySelector('.toggle-row .switch')?.className || ''));
const topMood = await page.evaluate(() => document.querySelector('.mood-mini button.active')?.getAttribute('title'));
ok('time of day persists after reload', /Golden hour/.test(moodPersist || '') && /golden/i.test(topMood || ''), `${moodPersist?.trim()} · top=${topMood}`);
ok('floor finish persists after reload', /Smoked Walnut/.test(finPersist || ''), finPersist?.replace(/\s+/g, ' ').trim());
ok('light intensity persists after reload', lightPersist === '125%', lightPersist || '');
ok('lamps state persists after reload', lampsPersist === true, `lamps=${lampsPersist}`);
await page.screenshot({ path: 'shots/c2-customize-persisted.png' });

// check another view reflects evening mood (screenshot only)
await nav('Dollhouse View');
await sleep(2200);
await page.screenshot({ path: 'shots/c3-dollhouse-evening.png' });

// reset custom
await nav('Customization Settings');
await sleep(2000);
await clickText('.customize-panel .btn', 'Reset finishes');
await sleep(700);
const moodReset = await page.locator('.mood-card.active').textContent();
const finReset = await page.locator('.finish-card.active').textContent();
const lightReset = await page.locator('.field-slider .cf-value').textContent();
ok('reset finishes restores daylight + default floor + 100%', /Daylight/.test(moodReset || '') && /Natural Oak/.test(finReset || '') && lightReset === '100%', `${moodReset?.trim()} · ${finReset?.split('\n')[0]} · ${lightReset}`);

// workspace reset modal opens & cancel leaves data intact
await clickText('.customize-panel .btn', 'Reset entire workspace');
await sleep(450);
const modalTxt = await page.locator('.modal-card').textContent();
ok('workspace reset modal opens', /Reset the entire workspace/.test(modalTxt || ''));
await clickText('.modal-actions .btn', 'Keep my work');
await sleep(400);
ok('cancel keeps workspace', (await page.locator('.modal-card').count()) === 0);

/* ================= EXTERIOR ================= */
await nav('Exterior View');
await sleep(2400);
const extCap = await page.locator('.ext-caption').textContent();
const assumeCount = await page.locator('.assume-list li').count();
const checkCount = await page.locator('.check-list li').count();
ok('exterior caption labels assumed details', /assumed/i.test(extCap || '') && assumeCount >= 4 && checkCount >= 4, `assume=${assumeCount} checks=${checkCount}`);
await page.screenshot({ path: 'shots/e1-exterior-south.png' });
await clickText('.exterior-stage .tb-btn', 'Street orbit');
await sleep(1700);
await page.screenshot({ path: 'shots/e2-exterior-street.png' });
await clickText('.exterior-stage .tb-btn', 'Aerial');
await sleep(1700);
await page.screenshot({ path: 'shots/e3-exterior-aerial.png' });
await clickText('.exterior-stage .tb-btn', 'Corner view');
await sleep(1700);
await page.screenshot({ path: 'shots/e4-exterior-corner.png' });
const activeExt = await page.evaluate(() => document.querySelector('.exterior-stage .tb-btn.active')?.textContent?.trim());
ok('exterior camera presets switch', activeExt === 'Corner view', activeExt || '');

console.log(results.join('\n'));
console.log(`SUMMARY: ${results.filter((r) => r.startsWith('PASS')).length} passed, ${results.filter((r) => r.startsWith('FAIL')).length} failed`);
console.log('console errors:', errors.length ? errors.slice(0, 8) : 'none');
await browser.close();
