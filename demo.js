/* Self-running demo: open the page with ?demo to play it. It drives the real interface with a drawn cursor. */
(() => {
if (!new URLSearchParams(location.search).has('demo')) return;
document.body.classList.add('demo');
const { S, $, $$ } = window.app, A = window.app, VO = window.__VO || [];
const wait = ms => new Promise(r => setTimeout(r, ms));
const cur = $('#cursor'); let cx = 1100, cy = 520;
const cap = $('#caption'), marks = window.__marks = [];
const caption = (n, t) => { cap.classList.remove('show'); setTimeout(() => { cap.innerHTML = `<small>${n}</small>${t}`; cap.classList.add('show'); }, 140); };
async function sec(i, n, t, fn) { marks.push({ i, t: Date.now() }); caption(n, t); const t0 = performance.now(); await fn(); const need = (VO[i] || 0) * 1000 + 450 - (performance.now() - t0); if (need > 0) await wait(need); }
const q = s => typeof s === 'string' ? $(s) : (typeof s === 'function' ? s() : s);
const fire = el => el.dispatchEvent(new InputEvent('input', { bubbles: true }));
async function see(el) { const r = el.getBoundingClientRect(); if (r.top < 80 || r.bottom > innerHeight - 190) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); await wait(520); } }
async function moveXY(x, y, d) { const dist = Math.hypot(x - cx, y - cy); d = d ?? Math.max(240, Math.min(560, dist * 0.7));
  await cur.animate([{ transform: `translate(${cx}px,${cy}px)` }, { transform: `translate(${x}px,${y}px)` }], { duration: d, easing: 'cubic-bezier(.35,.05,.2,1)', fill: 'forwards' }).finished; cx = x; cy = y; }
async function move(sel, fx = .5, fy = .5) { const el = q(sel); await see(el); const r = el.getBoundingClientRect(); await moveXY(r.left + r.width * fx, r.top + r.height * fy); return el; }
async function click(sel, pause = 240) { const el = await move(sel); cur.classList.add('down'); el.classList.add('pressed', 'hot'); await wait(110); cur.classList.remove('down'); el.classList.remove('pressed', 'hot'); el.click(); await wait(pause); return el; }
async function type(sel, text, cps = 34) { const el = q(sel); el.focus();
  for (const ch of text) { if ('value' in el) el.value += ch; else el.textContent += ch; fire(el); await wait(1000 / cps + (ch === ' ' ? 10 : 0)); } }
async function drag(quote) { const p = A.findPara(quote), el = A.paraEl(p.id); await see(el); const i = p.text.indexOf(quote);
  const rg = (a, b) => { const r = document.createRange(); r.setStart(el.firstChild, a); r.setEnd(el.firstChild, b); return r; };
  const s = rg(i, i + 1).getBoundingClientRect(); await moveXY(s.left, s.top + s.height / 2); cur.classList.add('down');
  const n = 14; for (let k = 1; k <= n; k++) { const e = i + Math.round(quote.length * k / n); S.sel = { paraId: p.id, start: i, end: e, text: p.text.slice(i, e) }; A.highlights();
    const rs = rg(e - 1, e).getClientRects(), r = rs[rs.length - 1]; await moveXY(r.right, r.top + r.height / 2, 30); }
  cur.classList.remove('down'); A.selectQuote(quote); await wait(300); return { p, el, i }; }
async function retype(oldS, newS, cps = 36) { const { p, el, i } = await drag(oldS); const before = p.text.slice(0, i), after = p.text.slice(i + oldS.length);
  A.clearSel(); el.textContent = before + after; fire(el); await wait(320); let c = '';
  for (const ch of newS) { c += ch; el.textContent = before + c + after; fire(el); await wait(1000 / cps); } }
async function erase(el, n, cps = 90) { for (let k = 0; k < n; k++) { el.textContent = el.textContent.slice(0, -1); fire(el); await wait(1000 / cps); } }
const note = k => $$('.note').at(k);
const btn = (root, text) => [...q(root).querySelectorAll('button')].find(b => b.textContent.trim().startsWith(text));
const ask = async text => { await click('#input', 120); await type('#input', text, 40); await click('#send'); await A.idle(); };

async function run() {
  await document.fonts.ready; await wait(700);
  const T = $('#title'), ps = $$('.para'), texts = ps.map(e => e.textContent), ttl = T.textContent;
  T.textContent = ''; ps.forEach((e, i) => { e.textContent = ''; if (i) e.style.display = 'none'; }); ps[0].dataset.ph = 'Start writing…';
  const hov = async (el, fx = .3) => { await move(el, fx, .5); el.dispatchEvent(new MouseEvent('mouseover', { bubbles: true })); };
  const tb = $('#tabbody');
  const toH = async k => { const h = $$('.mp h3')[k]; tb.scrollTo({ top: h.offsetTop - 30, behavior: 'smooth' }); await wait(700); };

  await sec(0, 'A second essay', 'An empty page. The writer starts.', async () => {
    await wait(1500); await move(T, .05); T.focus(); await type(T, ttl, 22); await wait(450);
    await move(ps[0], .05); await type(ps[0], texts[0], 36); await wait(2200); });

  await sec(1, 'My Partner', 'It starts small. One line you told it. One it picked up from your last essay.', async () => {
    await click('#partnerBtn'); await wait(3200);
    for (const k of [0, 1]) { await move(() => $$('.mp-row .mp-t')[k], .3); await wait(2000); }
    const ni = $('#newinstr'); await move(ni, .2); ni.focus(); await type(ni, 'Keep me sounding like me, not like you.', 20); await wait(350);
    await click('#addinstr'); await wait(2400);
    await move(() => $('.mp-empty'), .2); await wait(2600); await move(() => $$('.mp-fold summary')[1], .3); await wait(2400);
    tb.scrollTo({ top: 0, behavior: 'smooth' }); await wait(700); await click('#partnerBtn', 600); });

  await sec(2, 'Think', 'It reads. Two of your own lines, side by side. Then it waits.', async () => {
    for (const i of [1, 2]) { ps[i].style.display = ''; ps[i].textContent = texts[i]; fire(ps[i]); ps[i].animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'ease-out' }); await wait(500); }
    ps[3].style.display = ''; await wait(400); await move(ps[3], .05);
    await type(ps[3], 'The technology that made me a lazier writer is also the reason I write at all.', 32); A.layout(); await wait(600);
    await click('#read'); await A.idle(); await wait(4200);
    await click(() => btn(note(0), 'Reply'), 200);
    await type(() => $('.reply'), 'Often, when I struggled with a paragraph, it was because I hadn’t worked out what I thought. I have fewer of those moments now.', 44); await wait(250);
    A.submitReply($('.reply')); await A.idle(); await wait(4600); });

  await sec(3, 'Context', 'Go to a passage. What it held back, and the research, arrive there.', async () => {
    await hov(A.paraEl('p2'), .45); await wait(3600);
    await hov(A.paraEl('p1'), .6); await wait(4600);
    await click('[data-ctx="pull"]'); await wait(4200);
    await click('[data-ctx="x"]', 500); });

  await sec(4, 'Disagree', 'It has this essay wrong. You correct the belief, and its reading changes.', async () => {
    await click('#read'); await A.idle(); await see(note(-1)); await wait(5000);
    await click(() => btn(note(-1), 'Reply'), 200);
    await type(() => $('.reply'), 'No. I am not arguing against AI.', 26); await wait(300);
    A.submitReply($('.reply')); await A.idle(); note(-1).scrollIntoView({ block: 'center', behavior: 'smooth' }); await wait(3600);
    await click('.goto'); await wait(1600);
    const e = $('.mp .edit'); e.value = ''; e.focus();
    await type(e, 'I am not arguing against AI. I am working out what to keep doing myself.', 34); await wait(400);
    await click(() => $('[data-u-act="save"]')); await wait(3000);
    await click('#partnerBtn', 700);
    await see(A.paraEl('p3')); await wait(2600); await see(note(-1)); await move(() => note(-1), .4, .5); await wait(5200); });

  await sec(5, 'Your voice', 'A decision that shapes the essay. It slows down, and will not choose for you.', async () => {
    await ask('not sure what to write next'); await see($('.tray')); await wait(500);
    await wait(1800); for (const k of [0, 1, 2]) { await move(() => $$('.alt')[k], .5, .35); await wait(1700); }
    await click(() => $$('.alt [data-act="use"]')[2]); await see($('.para.insert')); await wait(2200);
    await click(() => btn('.pbar', 'Keep')); await wait(600); await see(note(-1)); await wait(5600);
    await click(() => btn(note(-1), 'I’ll say')); await wait(900);
    const el = A.paraEl(S.paras.find(p => p.by === 'partner').id); await move(el, .55, .88); await wait(200);
    await erase(el, el.textContent.length - 'The tool did what I asked. '.length, 110); await wait(300);
    await type(el, 'Six times, it gave me a better email. I never told it that I wanted to remain a good writer.', 30); await wait(2600); });

  await sec(6, 'Yours', 'Every decision stays on the page. The Partner is more yours than when you began.', async () => {
    $('.stage').scrollTo({ top: 0, behavior: 'smooth' }); await wait(900);
    for (const k of [0, 1, 2]) { if (!$$('.tick')[k]) break; await click(() => $$('.tick')[k]); await wait(3400); }
    $('#why').classList.remove('show'); await wait(300);
    await click('#partnerBtn'); await wait(1200); await toH(1); await wait(4200);
    if ($('[data-promo]')) { await click('[data-promo]'); await wait(900); }
    tb.scrollTo({ top: 0, behavior: 'smooth' }); await wait(4200);
    await click('#partnerBtn', 600);
    S.locate = 'The technology that made me a lazier writer is also the reason I write at all.'; await see(A.paraEl('p4')); A.highlights(); await wait(3600);
    cap.classList.remove('show'); $('#end').classList.add('show'); });
  await wait(1200);
  window.__demoDone = true;
}
run().catch(e => { console.error('DEMO ERROR', e); window.__demoError = String(e && e.stack || e); window.__demoDone = true; });
})();
