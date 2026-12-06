/* Writing Studio concept build. The Partner sits behind one interface (Partner.respond).
   In this build the replies are written for the sample piece; a live model plugs in at the same place. */
(() => {
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const wait = ms => new Promise(r => setTimeout(r, ms));
let uid = 0; const id = p => p + (++uid);

/* ---------- state ---------- */
const PRACTICES = [
  { id: 'think-01', group: 'Thinking', title: 'Find the interesting thing', origin: 'Studio practice', principle: 'Notice a detail whose implication the writer has passed over, and say why it might deserve room.' },
  { id: 'think-02', group: 'Thinking', title: 'Distinguish concepts', origin: 'Studio practice', principle: 'Give separate names to two meanings the draft treats as one, then see which the writer intends.' },
  { id: 'think-03', group: 'Thinking', title: 'Find the counterexample', origin: 'Studio practice', principle: 'Look for a credible case the generalisation fails to explain. Let it narrow or overturn the claim. Never invent evidence.' },
  { id: 'think-04', group: 'Thinking', title: 'Find the mechanism', origin: 'Studio practice', principle: 'Trace the missing step between a proposed cause and its result. Leave the gap visible if nobody knows.' },
  { id: 'think-05', group: 'Thinking', title: 'Follow the implication', origin: 'Studio practice', principle: 'Take the premise seriously enough to ask what else would be true if it held.' },
  { id: 'write-01', group: 'Writing', title: 'Where it catches, ask what you mean', origin: 'Paul Graham, “Good Writing”', url: 'https://paulgraham.com/goodwriting.html', principle: 'When a sentence resists rewriting, look for the unresolved thought before polishing the words.' },
  { id: 'write-02', group: 'Writing', title: 'Make abstract language concrete', origin: 'Pat Pattison, on object writing', url: 'https://www.soundonsound.com/techniques/pat-pattison-writing-better-lyrics', principle: 'Ask what the writer actually saw or felt. Never invent their experience.' },
  { id: 'write-03', group: 'Writing', title: 'End the sentence on the word that matters', origin: 'Geoffrey Pullum', url: 'https://www.chronicle.com/article/50-years-of-stupid-grammar-advice/', principle: 'Move the point of emphasis to the end of the sentence. Read both endings aloud before choosing.' },
  { id: 'write-04', group: 'Writing', title: 'Make the passage one line shorter', origin: 'Paul Graham, “Good Writing”', url: 'https://paulgraham.com/goodwriting.html', principle: 'Try the same passage a line shorter and compare what survives.' },
  { id: 'write-05', group: 'Writing', title: 'Cut the prefabricated phrase', origin: 'George Orwell, “Politics and the English Language”', url: 'https://www.orwellfoundation.com/the-orwell-foundation/orwell/essays-and-other-works/politics-and-the-english-language/', principle: 'Underline the ready-made phrase and ask what the writer actually meant.' },
  { id: 'struct-01', group: 'Structure', title: 'Reverse outline', origin: 'UW–Madison Writing Center', url: 'https://writing.wisc.edu/handbook/processandstructure/reverseoutlines/', principle: 'Say what each paragraph does, not what it says. Missing steps show up.' },
];
const S = {
  title: 'Notes on writing with AI',
  paras: [
    { id: 'p1', text: 'I have become a worse writer over the past year and a half, despite writing considerably more.' },
    { id: 'p2', text: 'When I write an email without AI, I end up just writing it and sending it out. With AI, I’ll end up drafting it six times as I keep finicking with it. Then it ends up being a long email. Then someone responds to that long email with an even longer email.' },
    { id: 'p3', text: 'It’s the Jevons paradox with busy work.' },
    { id: 'p4', text: '' },
  ],
  notes: [], msgs: [], tray: null, sel: null, undo: [], records: {}, reads: 0, busy: 0,
  instructions: [{ id: 'i0', text: 'Help me develop my thinking.', by: 'you' }],
  practices: PRACTICES.map(p => ({ ...p, active: true, v: 1 })),
  understanding: [
    { id: 'u1', level: 'all', origin: 'told', text: 'Give me reads and notes. Don’t rewrite unless I ask.', from: 'Told by you · while writing “The Things We Haven’t Made Yet”' },
    { id: 'u2', level: 'all', origin: 'picked', text: 'You keep very little of what I draft.', from: 'Picked up · you wrote your own plainer final of that essay' },
  ], refs: [], calls: [{ who: 'you', text: 'You wrote the opening notes.' }],
  tab: 'understanding', openPractice: null,
};
uid = 10;
const para = pid => S.paras.find(p => p.id === pid);
const paraEl = pid => $(`.para[data-id="${pid}"]`);
const prac = pid => S.practices.find(p => p.id === pid);
const findPara = quote => S.paras.find(p => !p.pending && p.text.includes(quote));

/* ---------- records (what was supplied, cited, and what happened) ---------- */
function newRecord(reason, practiceId, did) {
  const cited = practiceId && prac(practiceId)?.active ? practiceId : null;
  const r = { id: id('r'), reason, cited, did,
    instructions: S.instructions.map(i => i.text),
    supplied: S.practices.filter(p => p.active).map(p => p.id),
    understanding: S.understanding.filter(u => u.kind === 'corrected').map(u => u.text),
    events: [] };
  S.records[r.id] = r; return r;
}

/* ---------- the Partner (scripted in this build) ---------- */
const hasInstr = re => S.instructions.some(i => re.test(i.text));
const Partner = {
  async respond(req) {
    await wait(req.fast ? 450 : 1050);
    const t = req.sel?.text || '';
    if (req.action === 'read') {
      S.reads++;
      if (S.reads > 1) return JEV;
      if (hasInstr(/blunt/i)) return {
        note: { quote: 'It’s the Jevons paradox with busy work.', kind: 'A reading', practice: 'write-02', used: 'Blunt, as you asked. Read against what you said this piece is about.',
          text: 'This line does less than you think. The email story already makes the point, and the name sends half your readers off to look it up. And it is about busy work, not about what you lost.',
          reason: 'You told me to be blunt, and you corrected what this piece is about. So I said plainly the thing I had been holding, and measured the line against your correction.', did: 'Said a held observation plainly. Draft unchanged.', held: [] } };
      if (S.reads > 1 && S.selfEdit) return {
        note: { quote: 'end up drafting it six times.', kind: 'You did this one', practice: 'write-03',
          text: 'You moved “six times” to the end of the sentence yourself. That is the move from a minute ago, and I did not touch it. I will stop pointing this one out unless you ask.',
          reason: 'You asked for a reading. The most useful thing I can report is a change you made without me.', did: 'Pointed at your own edit. Draft unchanged.', held: [] } };
      if (S.reads > 1 && hasInstr(/competing explanation/i)) return {
        note: { quote: 'I have become a worse writer', kind: 'A competing explanation', practice: 'think-03', used: 'Used your instruction',
          text: 'Another reading of the same year and a half: you now write about harder things. Would the earlier you have attempted this note at all?',
          reason: 'You asked for a competing explanation before anything else.', did: 'Offered a competing explanation. Draft unchanged.', held: [] } };
      return {
        learn: [{ id: 'belief', level: 'essay', text: 'This essay argues that AI makes writers worse.', from: 'Picked up · from your first line' }],
        understanding: [
          { kind: 'stated', text: 'You are writing about what AI has done to your own writing.', from: 'From your first line' },
          { kind: 'inferred', text: 'You are arguing that AI makes writers worse.', from: 'Inferred from “I have become a worse writer”' },
          { kind: 'inferred', text: 'You want to write this yourself. Attempts from me are for reacting to.', from: 'Inferred from how you started' },
        ],
        note: { quote: 'I have become a worse writer', kind: 'A question', practice: 'think-02',
          quote2: 'is also the reason I write at all', text: 'You say AI made you a worse writer. Four lines down, you say it is the reason you write at all. Both are on this page.',
          reason: 'I put two of your lines side by side and stopped there, because only you know which of them this piece is about. I saw other things and held them.',
          did: 'Asked one question. Draft unchanged.',
          held: [
            { quote: 'despite writing considerably more', practice: 'think-03', text: 'A competing explanation: you now write about harder things. Would the earlier you have attempted this note at all?', suggest: 'Show me a competing explanation before anything else.' },
            { quote: 'drafting it six times', practice: 'think-04', text: 'Why six? Something makes stopping harder when another draft is free. That mechanism is the engine of the piece.' },
            { quote: 'an even longer email', practice: 'think-05', text: 'If both sides do this, the reader pays as well. You stop one step before saying so.' },
            { quote: 'the Jevons paradox', practice: 'write-02', text: 'Some readers will not know Jevons. Your email story already makes the point without the name.' },
            { quote: 'a lazier writer', practice: 'think-02', text: '“Lazier” and “worse” are different claims. The page uses both.' },
          ] } };
    }
    if (req.action === 'reply' && req.tag === 'jev') return { thread: 'Then I have this essay wrong. That reading came from one line in My Partner.', goto: 'belief', reason: 'You disagreed. I pointed to the belief behind the note, so you can change it there.', practice: null };
    if (req.action === 'reply') return { thread: 'So the loss is the struggle, where you worked out what you thought. That sentence is not on the page yet.', reason: 'Your answer changed the claim. I said back what I heard so you can correct it.', practice: 'think-02' };
    if (req.action === 'alternatives' && /Jevons paradox/.test(t)) return {
      options: [
        { k: 'Say it plainly', t: 'More help made more work.', w: 'No name to look up. Five words.' },
        { k: 'Keep the name, earn it', t: 'Economists call this the Jevons paradox: make something cheaper and people use more of it.', w: 'Keeps your reference and explains it.' },
        { k: 'Stay in the story', t: 'The sixth draft said less than the first.', w: 'Lets the email carry the point.' },
      ], reason: 'Three different ideas, not three wordings.', practice: 'write-02', did: 'Offered three directions. Draft unchanged until you choose.' };
    if (req.action === 'remove') return { proposal: '', reason: 'You asked to remove this passage.', practice: null };
    if (req.action === 'chat' && /just me|evidence|study|research/i.test(req.message)) return {
      note: { quote: 'I have become a worse writer', kind: 'A source', practice: 'think-03', text: 'One study. It is small and not yet peer reviewed. Does it match what you notice?',
        reason: 'You asked whether it is only you. I brought one study and its limits, and left the conclusion to you.', did: 'Brought one source. Draft unchanged.', held: [],
        source: { title: 'Your Brain on ChatGPT', by: 'Kosmyna and colleagues, MIT Media Lab', when: 'June 2025 · preprint · 54 people', url: 'https://arxiv.org/abs/2506.08872', line: 'The LLM group also fell behind in their ability to quote from the essays they wrote just minutes prior.' } } };
    if (req.action === 'chat' && /paragraph|draft|write/i.test(req.message)) return {
      directions: [
        { k: 'Stay with the email', t: 'Start from the sixth draft and work backwards to the first.', w: 'The essay becomes a story about one email.',
          insert: 'The first draft said what I meant. Each draft after it said a little more and meant a little less. By the sixth I was editing for an audience of one, and that one was the tool. [What did the first draft say?]' },
        { k: 'Name what was lost', t: 'Say what the struggle with a paragraph used to do for you.', w: 'The essay becomes an account of what you lost.',
          insert: 'The struggle was never wasted time. It was how I found out what I thought. When the paragraph arrives finished, that finding out does not happen. [When did you last notice it missing?]' },
        { k: 'Turn it on the tool', t: 'Ask what the tool was never told.', w: 'The essay becomes a question: what do you keep doing yourself?',
          insert: 'The tool did what I asked. I asked for a better email, six times, and got one each time. Nobody asked whether I should still be able to write it myself.' },
      ], reason: 'You asked me to draft. A single draft would choose the direction of your piece for you, so I am showing three first.', practice: 'think-05', did: 'Offered three directions before drafting.' };
    if (req.action === 'chat' && /flat|land|weak/i.test(req.message)) return {
      note: { quote: 'I have become a worse writer over the past year and a half, despite writing considerably more.', kind: 'A technique', practice: 'write-03',
        text: 'A sentence lands on its last words. Yours ends on “more”, and the news is “worse writer”. I have shown the move once, on the page. Try it on a sentence of your own.',
        reason: 'You said the first line is not landing. Showing the move once teaches more than fixing every line, and leaves the rest to you.', did: 'Named a technique and showed it on one sentence, as a pending change.', held: [] },
      proposalAt: { quote: 'I have become a worse writer over the past year and a half, despite writing considerably more.', newText: 'Over the past year and a half I have written considerably more, and become a worse writer.' } };
    return { message: 'This is a concept build. My replies are written for the sample piece, so I can’t answer that one yet.', reason: 'No scripted reply for this request.', practice: null, did: 'Replied. Draft unchanged.' };
  },
  roles(p) {
    if (p.insert) return 'Partner’s attempt';
    if (/worse writer/.test(p.text)) return 'Claim'; if (/^When I write an email/.test(p.text)) return 'Story: the six drafts';
    if (/Jevons|More help/.test(p.text)) return 'The idea, named'; if (/lazier writer/.test(p.text)) return 'Turn';
    if (/^The tool did|^The struggle|^The first draft/.test(p.text)) return 'Widening'; return p.text ? 'Unsorted' : 'Empty';
  },
};

/* ---------- rendering: page ---------- */
function paraHTML(p) {
  if (!p.pending) return esc(p.text);
  const { start, end, newText } = p.pending;
  return esc(p.text.slice(0, start)) + '<del>' + esc(p.text.slice(start, end)) + '</del>' + (newText ? '<ins>' + esc(newText) + '</ins>' : '') + esc(p.text.slice(end));
}
function renderDoc() {
  const host = $('#paras'); host.innerHTML = '';
  S.paras.forEach((p, i) => {
    const d = document.createElement('div');
    d.className = 'para' + (p.src ? ' src' : '') + (p.settle && Date.now() - p.settle < 900 ? ' settle' : '') + (p.call ? ' yc' : '') + (p.protected ? ' protected' : '') + (p.insert ? ' insert' : '');
    d.dataset.id = p.id; d.dataset.ph = i === S.paras.length - 1 ? 'Keep writing…' : '';
    d.contentEditable = !(p.pending || p.insert); d.spellcheck = false; d.innerHTML = paraHTML(p);
    host.appendChild(d);
    if (p.pending || p.insert) {
      const rid = p.pending ? p.pending.rec : p.insert;
      const b = document.createElement('div'); b.className = 'pbar'; b.dataset.for = p.id;
      b.innerHTML = `<span class="lab">${p.insert ? 'Partner’s attempt' : (p.pending.newText ? 'Suggested change' : 'Suggested removal')}</span>
        <button class="btn small primary" data-act="accept">${p.insert ? 'Keep' : 'Accept'}</button>
        <button class="btn small" data-act="reject">${p.insert ? 'Discard' : 'Reject'}</button>
        <button class="btn small ghost" data-why="${rid}">Why?</button>${p.pending && p.pending.newText ? '<button class="btn small ghost" data-orig="1">See original</button>' : ''}`;
      host.appendChild(b);
    }
    if (S.tray && S.tray.paraId === p.id) host.appendChild(trayEl());
  });
  renderOutline(); requestAnimationFrame(layout);
}
function trayEl() {
  const t = document.createElement('div'); t.className = 'tray';
  t.innerHTML = `<div class="hd"><b>${S.tray.dir ? 'This decides what the essay becomes' : 'Three directions'}</b><span>${S.tray.dir ? 'I will not choose it for you. Take your time. Nothing is written until you do.' : 'for “' + esc(S.tray.sel.text) + '”. The original stays until you choose.'}</span><span style="flex:1"></span>
    <button class="btn small ghost" data-why="${S.tray.rec}">Why?</button><button class="btn small ghost" data-act="tray-x">Dismiss</button></div>
    <div class="alts">${S.tray.options.map((o, i) => `<div class="alt" data-i="${i}"><div class="k">${esc(o.k)}</div><div class="t">${esc(o.t)}</div><div class="w">${esc(o.w)}</div>
      <div><button class="btn small" data-act="use" data-i="${i}">${S.tray.dir ? 'Take this direction' : 'Use this'}</button></div></div>`).join('')}</div>`;
  return t;
}
function renderOutline() {
  $('#ol').innerHTML = S.paras.filter(p => p.text || p.insert).map((p, i, a) => `<div class="ol${p.insert ? ' pend' : ''}${S.moved === p.id ? ' moved' : ''}" data-id="${p.id}">
    <div class="n">${i + 1}</div><div><div class="role">${esc(Partner.roles(p))}${p.protected ? ' <span class="lk">· protected</span>' : ''}</div><div class="first">${esc(p.text.slice(0, 60))}</div></div>
    <div class="mv"><button data-mv="-1" ${i === 0 ? 'disabled' : ''}>▲</button><button data-mv="1" ${i === a.length - 1 ? 'disabled' : ''}>▼</button></div></div>`).join('');
}

/* ---------- rendering: margin notes ---------- */
function renderNotes() {
  const m = $('#margin'); m.innerHTML = '';
  S.notes.forEach((n, ni) => {
    const p = n.practice && prac(n.practice), r = S.records[n.rec];
    const d = document.createElement('div'); d.className = 'note' + (n.withdrawn ? ' withdrawn' : ''); d.dataset.id = n.id;
    if ((S.ctx || ni < S.notes.length - 1) && !n.open && !n.suggest && !n.replying && !n.heldOpen) { d.className = 'note folded'; d.dataset.n = 'open'; d.title = 'Open'; d.innerHTML = `<span class="ft">${esc(n.text)}</span>`; m.appendChild(d); return; }
    d.innerHTML = `${/^You did/.test(n.kind) ? `<div class="pr">${esc(n.kind)}</div>` : ''}${n.used ? `<div class="pr you" style="display:flex">${esc(n.used)}</div>` : ''}
      ${n.source ? `<div class="slip"><div class="s-t">${esc(n.source.title)}</div><div class="s-m">${esc(n.source.by)}<br>${esc(n.source.when)}</div><q>${esc(n.source.line)}</q><div class="s-a">${n.pulled ? '<span>On the page.</span>' : '<button data-n="pull">Pull this line in</button>'}<a href="${n.source.url}" target="_blank" rel="noopener">Open source</a></div></div>` : ''}<div class="tx">${esc(n.text)}</div>
      ${n.thread.length ? `<div class="thread">${n.thread.map(t => `<div class="${t.who}">${esc(t.text)}${t.goto ? ` <button class="goto" data-goto="${t.goto}">Open that line</button>` : ''}</div>`).join('')}</div>` : ''}
      ${n.replying ? `<input class="reply" placeholder="Answer here…">` : ''}
      ${n.choice ? `<div class="choice">${n.choice.map(c => `<button data-n="${c[0]}">${esc(c[1])}</button>`).join('')}</div>` : ''}
      <div class="acts"><button data-n="reply">Reply</button><button data-why="${n.rec}">Why?</button><button data-n="dismiss">Dismiss</button></div>
      ${n.held.length ? `<div class="more"><span>${n.held.length} more things noticed.</span><button data-n="held">${n.heldOpen ? 'Hide' : 'What else did you see?'}</button></div>` : ''}
      ${n.heldOpen ? `<div class="held">${n.held.map((h, i) => `<div class="h-row${h.pref ? ' pref' : ''}" data-h="${i}" style="animation-delay:${i * 70}ms">${esc(h.text)}
        <div class="pf">${h.pref ? 'Noted. You wanted this one.' : `<button data-n="prefer" data-h="${i}">I’d rather have heard this</button>`}</div></div>`).join('')}</div>` : ''}
      ${n.suggest ? `<div class="suggest">Keep this as an instruction for your Partner?<q>“${esc(n.suggest)}”</q><button class="btn small" data-n="keep" data-scope="piece">This piece</button> <button class="btn small primary" data-n="keep" data-scope="all">All my writing</button> <button class="btn small ghost" data-n="nokeep">Not now</button></div>` : ''}`;
    m.appendChild(d);
  });
  ctxEl(m);
  requestAnimationFrame(layout);
}
function layout() {
  let floor = 0;
  const items = S.notes.map(n => ({ n, el: $(`.note[data-id="${n.id}"]`), p: n.quote ? findPara(n.quote) : para(n.paraId) })).filter(x => x.el);
  const cxe = $('.note.ctx'); if (cxe) items.push({ n: {}, el: cxe, p: para(S.ctx) });
  items.forEach(x => { x.top = x.p ? paraEl(x.p.id).offsetTop + $('.page').clientTop + 0 : (x.n.lastTop ?? 0); });
  items.sort((a, b) => a.top - b.top).forEach(x => { const t = Math.max(x.top, floor); x.el.style.top = t + 'px'; x.n.lastTop = x.top; floor = t + x.el.offsetHeight + 12; });
  $('#margin').style.minHeight = floor + 'px';
  drawTicks(); highlights();
}
function rangeIn(pid, quote) {
  const el = paraEl(pid), p = para(pid); if (!el || !p || p.pending) return null;
  const node = el.firstChild, i = p.text.indexOf(quote); if (!node || node.nodeType !== 3 || i < 0) return null;
  const r = document.createRange(); r.setStart(node, i); r.setEnd(node, i + quote.length); return r;
}
function highlights() {
  if (!window.Highlight) return;
  const q = [], strong = [];
  const on = document.body.classList.contains('calls-on'), pa = [], acc = [];
  if (!on) S.notes.forEach(n => { [n.quote, n.quote2].forEach(t => { if (!t) return; const p = findPara(t); const r = p && rangeIn(p.id, t); if (r) q.push(r); }); });
  if (!on && S.ctx && CTX[S.ctx]) CTX[S.ctx].forEach(c => { const r = rangeIn(S.ctx, c.quote); if (r) strong.push(r); });
  if (on) S.paras.forEach(p => { if (p.by === 'partner' && p.orig) { let k = 0; while (k < p.text.length && k < p.orig.length && p.text[k] === p.orig[k]) k++; const r = k && rangeIn(p.id, p.text.slice(0, k)); if (r) pa.push(r); } (p.acc || []).forEach(t => { const r = rangeIn(p.id, t); if (r) acc.push(r); }); });
  CSS.highlights.set('m-pa', new Highlight(...pa)); CSS.highlights.set('m-acc', new Highlight(...acc));
  if (S.locate) { const p = findPara(S.locate); const r = p && rangeIn(p.id, S.locate); if (r) strong.push(r); }
  CSS.highlights.set('quote', new Highlight(...q)); CSS.highlights.set('quote-strong', new Highlight(...strong));
  if (S.sel) { const p = para(S.sel.paraId); const r = p && rangeIn(p.id, p.text.slice(S.sel.start, S.sel.end)); CSS.highlights.set('sel', r ? new Highlight(r) : new Highlight()); }
  else CSS.highlights.delete('sel');
}

/* ---------- rendering: conversation ---------- */
function renderMsgs() {
  const m = $('#msgs');
  m.innerHTML = (S.msgs.length ? '' : `<div class="empty">Write on the page, or talk here. Select any words to ask about them. Press <b>Read this</b> when you want a reader.</div>`) +
    S.msgs.map(x => x.who === 'me' ? `<div class="msg me">${x.ctx ? `<div class="ctx">${esc(x.ctx)}</div>` : ''}${esc(x.text)}</div>`
      : `<div class="msg pa"><div class="who">Partner</div>${esc(x.text)}${x.rec ? `<div class="why"><button data-why="${x.rec}">Why?</button></div>` : ''}</div>`).join('') +
    (S.busy ? `<div class="think"><i></i><i></i><i></i> Reading</div>` : '');
  m.scrollTop = m.scrollHeight;
}
const say = (text, rec, req) => { S.notes.forEach(x => x.heldOpen = false); S.notes.push({ id: id('n'), paraId: req?.sel?.paraId || S.paras.findLast(p => p.text)?.id, quote: req?.sel?.text || null, kind: 'Reply', practice: null, text, rec, held: [], thread: [] }); renderNotes(); renderMsgs(); };
let toastT; function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('show'), 2200); }

/* ---------- selection ---------- */
function setSel(pid, start, end) {
  const p = para(pid); if (!p || p.pending || p.insert || end <= start) return clearSel();
  S.sel = { paraId: pid, start, end, text: p.text.slice(start, end) }; highlights();
  const r = rangeIn(pid, S.sel.text).getBoundingClientRect(), c = $('.stage-in').getBoundingClientRect(), bar = $('#selbar');
  $('[data-sel="protect"]').textContent = p.protected ? 'Unprotect' : 'Protect';
  bar.classList.add('show'); bar.style.left = Math.max(8, Math.min(r.left - c.left, c.width - bar.offsetWidth - 400)) + 'px'; bar.style.top = (r.top - c.top - 48) + 'px';
  $('#selchip').textContent = '“' + S.sel.text + '”';
}
function clearSel() { S.sel = null; $('#selbar').classList.remove('show'); $('#selchip').classList.remove('show'); highlights(); }
function selectQuote(quote) { const p = findPara(quote); if (!p) return false; const i = p.text.indexOf(quote); getSelection().removeAllRanges(); setSel(p.id, i, i + quote.length); return true; }

/* ---------- changes to the writing ---------- */
const snap = () => JSON.stringify(S.paras.map(({ id, text, protected: pr, by, orig, acc, filled }) => ({ id, text, protected: pr, by, orig, acc, filled })));
function pushUndo(label) { S.undo.push({ label, doc: snap() }); $('#undo').disabled = false; }
function undo() {
  const u = S.undo.pop(); if (!u) return; S.paras = JSON.parse(u.doc); S.tray = null; clearSel();
  $('#undo').disabled = !S.undo.length; renderDoc(); toast('Undone: ' + u.label);
}
function propose(pid, start, end, newText, rec) {
  const p = para(pid);
  if (p.protected) { rec.events.push('Blocked: the passage is protected.'); toast('Protected passage. The Partner can’t change it.'); return false; }
  p.pending = { start, end, newText, rec: rec.id }; rec.events.push('Shown as a pending change.'); return true;
}
function resolve(pid, accept) {
  const p = para(pid); if (!p) return;
  if (p.insert) { const r = S.records[p.insert];
    if (accept) { pushUndo('Partner’s paragraph'); delete p.insert; p.by = 'partner'; p.orig = p.text; p.settle = Date.now(); r.events.push('Kept by you.'); S.calls.push({ who: 'both', text: 'The Partner drafted a paragraph in that direction. You kept it.' }); voiceNote(p); } else { S.paras = S.paras.filter(x => x !== p); r.events.push('Discarded by you.'); }
  } else if (p.pending) { const { start, end, newText, rec } = p.pending, r = S.records[rec];
    if (accept) { pushUndo('accepted change'); p.text = (p.text.slice(0, start) + newText + p.text.slice(end)).replace(/  +/g, ' ').trim(); r.events.push('Accepted by you. Only the marked words changed.'); if (newText) { p.acc = (p.acc || []).concat(newText); S.calls.push({ who: 'both', text: S.technique ? 'The Partner showed a technique on one sentence. You accepted it.' : 'The Partner suggested a change. You accepted it.' }); } }
    else r.events.push('Rejected by you. Draft unchanged.');
    delete p.pending;
  }
  renderDoc(); if (accept) { const e = paraEl(pid); e && e.classList.add('flash'); }
}

/* ---------- asking the Partner ---------- */
async function ask(req) {
  if (S.ctx) { S.ctx = null; renderNotes(); } if (req.action === 'read') document.body.classList.add('marks');
  S.busy++; renderMsgs(); $('#busy').hidden = false; $('#read').classList.toggle('on', req.action === 'read');
  const sel = S.sel && { ...S.sel }; req.sel = req.sel || sel;
  const c = await Partner.respond(req);
  S.busy--; $('#read').classList.remove('on');
  const rec = newRecord(c.reason, c.practice ?? c.note?.practice, c.did || c.note?.did || '');
  if (c.note) { const n = c.note; rec.reason = n.reason; rec.did = n.did; rec.cited = prac(n.practice).active ? n.practice : null; rec.practiceWanted = n.practice;
    S.notes.forEach(x => x.heldOpen = false);
    S.notes.push({ id: id('n'), tag: n.tag, quote: n.quote, quote2: n.quote2, source: n.source, kind: n.kind, practice: n.practice, used: n.used, text: n.text, rec: rec.id, held: n.held.filter(h => prac(h.practice).active), thread: [] });
    rec.events.push('Shown in the margin.'); renderNotes(); }
  if (c.learn) c.learn.forEach(learn);
  if (c.thread) { const n = S.notes.find(x => x.id === req.noteId); n.thread.push({ who: 'pa', text: c.thread, goto: c.goto }); rec.did = 'Asked a follow-up question. Draft unchanged.'; n.rec2 = rec.id; renderNotes(); }
  if (c.options) { S.tray = { paraId: req.sel.paraId, sel: req.sel, options: c.options, rec: rec.id }; clearSel(); renderDoc(); }
  if (c.directions) { S.tray = { paraId: S.paras.findLast(p => p.text).id, dir: true, options: c.directions, rec: rec.id }; clearSel(); renderDoc(); }
  if (c.proposalAt) { const p = findPara(c.proposalAt.quote); if (p) { const i = p.text.indexOf(c.proposalAt.quote); propose(p.id, i, i + c.proposalAt.quote.length, c.proposalAt.newText, rec); S.technique = true; renderDoc(); } }
  if (c.proposal !== undefined) { rec.did = c.proposal ? 'Proposed a replacement for the selected words.' : 'Proposed removing the selected words.'; propose(req.sel.paraId, req.sel.start, req.sel.end, c.proposal, rec); clearSel(); renderDoc(); }
  if (c.insert) { const at = S.paras.findLastIndex(p => p.text) + 1; S.paras.splice(at, 0, { id: id('p'), text: c.insert, insert: rec.id }); renderDoc(); }
  if (c.tighten) { let done = 0, blocked = 0;
    S.paras.forEach(p => { const m = /I walk with my head down, following the blue dot, and I arrive without being able to say what I passed\./.exec(p.text);
      if (m) propose(p.id, m.index, m.index + m[0].length, 'I follow the blue dot and arrive unable to say what I passed.', rec) && done++;
      if (p.protected) { blocked++; rec.events.push('Left the protected paragraph alone.'); } });
    rec.did = 'Proposed ' + done + ' change' + (done === 1 ? '' : 's') + '.'; c.message = (done ? 'One cut is marked on the page for you to accept or reject.' : 'I found nothing I would cut.') + (blocked ? ' I left the protected paragraph exactly as it is.' : ''); renderDoc(); }
  if (c.message) say(c.message, rec.id, req); else renderMsgs();
  $('#busy').hidden = !S.busy;
  renderDrawer(); return c;
}

/* ---------- My Partner drawer ---------- */
function renderMP() {
  const b = $('#tabbody');
  const lab = { told: 'Told by you', picked: 'Picked up', corrected: 'Corrected by you', added: 'Added by you', kept: 'Kept by you' };
  const showPromo = S.paras.some(p => p.filled);
  const row = u => `<div class="mp-row lr${u.fresh ? ' changed' : ''}" data-u="${u.id}"><div class="mp-f k o-${u.origin}">${lab[u.origin] || ''}</div><div>${u.editing ? `<input class="edit" value="${esc(u.text)}">` : `<div class="mp-t">${esc(u.text)}</div>`}<div class="mp-f">${esc((u.from || '').replace(/^(Told by you|Picked up|Corrected by you|Added by you|Picked up in this essay)( · )?/, '').replace(/^./, c => c.toUpperCase()))}<span class="acts">${u.editing ? `<button data-u-act="save">Save</button>` : `<button data-u-act="edit">Correct</button>`}</span></div>${u.promo && !u.promoted && showPromo ? `<div class="promo">I have now seen this more than once. Keep it for all your writing?<q>${esc(u.promo)}</q><button class="btn small primary" data-promo="${u.id}">Keep for all my writing</button><button class="btn small ghost" data-promo-x="${u.id}">Only this essay</button></div>` : ''}</div></div>`;
  const all = S.understanding.filter(u => u.level === 'all'), ess = S.understanding.filter(u => u.level === 'essay');
  const by = {}; S.practices.filter(p => p.active).forEach(p => { (by[p.origin] = by[p.origin] || { url: p.url, list: [] }).list.push(p.title); });
  const infl = Object.keys(by).filter(k => by[k].url).map(k => `<div class="mp-in"><a href="${by[k].url}" target="_blank" rel="noopener">${esc(k)}</a><span>${by[k].list.map(esc).join(' · ')}</span></div>`).join('');
  const policy = [
    ['Purpose', 'You are working out what you think. So I help you think it through, and I do not finish it for you.'],
    ['The next move', 'One thing at a time. I say what is most likely to move your thinking, and hold the rest until you go to it.'],
    ['What I can do', 'Read, question, bring a source, offer directions, and draft when you ask.'],
    ['Who decides', 'Where there is a choice, I take the path that keeps more of the writing and the decisions with you.'],
    ['What carries over', 'What you tell me and what I pick up. You can see every line here, and correct it.'],
  ];
  const keys = S.calls.filter(x => x.key);
  b.innerHTML = `<div class="mp">
    <section class="mp-main">
      <h3>All your writing</h3><p class="mp-sub">What it carries from essay to essay. Some you told it. Some it picked up from how you write. Correct anything.</p>
      ${all.map(row).join('')}
      <div class="addrow"><input id="newinstr" placeholder="Tell your Partner something, in your own words"><button class="btn small" id="addinstr">Add</button></div>
      <h3>This essay</h3><p class="mp-sub">What it understands about “${esc(S.title)}”. It fills as you write.</p>
      ${ess.map(row).join('') || '<div class="mp-empty">Nothing yet.</div>'}
      <details class="mp-fold"><summary><b>Influences</b><span>Whose thinking shapes how it helps. Each one links to its source.</span></summary><div class="mp-infl">${infl}</div></details>
      <details class="mp-fold"><summary><b>How it decides</b><span>The policy it follows, in plain words.</span></summary>
      ${policy.map(x => `<div class="mp-row lr"><div class="mp-f k">${x[0]}</div><div class="mp-t s">${x[1]}</div></div>`).join('')}</details>
    </section>
    <aside class="mp-side">
      <div class="mp-h">Your essays</div>
      <div class="mp-e on"><b>${esc(S.title)}</b><span>In progress</span></div>
      <div class="mp-e"><b>The Things We Haven’t Made Yet</b><span>Finished · three sections</span></div>
      <div class="mp-h">Decisions in this essay</div>
      ${keys.map(k => `<div class="mp-d"><span>${esc(k.text.split('. ')[0])}</span><i>Your decision</i></div>`).join('') || '<div class="mp-f">None yet.</div>'}
    </aside>
  </div>`;
}
function renderDrawer() {
  return renderMP();
  $$('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === S.tab));
  const b = $('#tabbody');
  if (S.tab === 'understanding') b.innerHTML = (S.understanding.length ? '' : `<div class="empty">Nothing yet. Your Partner builds this from the work, and you can correct any line.</div>`) +
    S.understanding.map(u => `<div class="card${u.kind === 'corrected' ? ' changed' : ''}" data-u="${u.id}"><span class="badge ${u.kind}">${u.kind === 'corrected' ? 'Corrected by you' : u.kind}</span>
      ${u.editing ? `<input class="edit" value="${esc(u.text)}">` : `<div class="txt">${esc(u.text)}</div>`}<div class="from">${esc(u.from)}</div>
      <div class="acts">${u.editing ? `<button data-u-act="save">Save</button>` : `<button data-u-act="edit">Correct</button><button data-u-act="rm">Remove</button>`}</div></div>`).join('');
  if (S.tab === 'instructions') b.innerHTML = S.instructions.map(i => `<div class="card${i.fresh ? ' changed' : ''}" data-i="${i.id}"><span class="badge ${i.by === 'you' ? 'stated' : 'corrected'}">${i.by === 'you' ? 'Written by you' : 'Suggested by Partner, kept by you'}</span>
      <div class="txt">${esc(i.text)}</div><div class="acts"><button data-i-act="rm">Remove</button></div></div>`).join('') +
    `<div class="addrow"><input id="newinstr" placeholder="Tell your Partner how to help, in your own words"><button class="btn small" id="addinstr">Add</button></div>
     <div class="from" style="margin-top:10px;color:var(--mute);font-size:12.5px">Used from the next thing you ask. Earlier contributions keep the instructions they were given.</div>`;
  if (S.tab === 'practices') { let g = '';
    b.innerHTML = S.practices.map(p => `${p.group !== g ? `<div class="grp">${g = p.group}</div>` : ''}<div class="card prac${p.active ? '' : ' off'}" data-p="${p.id}">
      <button class="sw${p.active ? ' on' : ''}" data-p-act="toggle" aria-label="toggle"></button><div class="bd"><button class="ti" data-p-act="open">${esc(p.title)}</button>
      <div class="or">${p.url ? `<a href="${p.url}" target="_blank" rel="noopener">${esc(p.origin)}</a>` : esc(p.origin)}${p.v > 1 ? ' · adapted by you' : ''}</div>
      ${S.openPractice === p.id ? `<div class="de">${esc(p.principle)}</div>` : ''}</div></div>`).join('') +
      `<div class="addrow"><input id="newprac" placeholder="Add a practice of your own"><button class="btn small" id="addprac">Add</button></div>`; }
  if (S.tab === 'sources') { const seen = new Set();
    b.innerHTML = `<div class="grp">Behind the active practices</div>` + S.practices.filter(p => p.active && p.url && !seen.has(p.origin) && seen.add(p.origin)).map(p => `<div class="src"><a href="${p.url}" target="_blank" rel="noopener">${esc(p.origin)}</a><span>shapes how it helps</span></div>`).join('') +
      `<div class="grp">Material for this piece</div>` + (S.refs.map(r => `<div class="src"><div>${esc(r)}</div><span>material only</span></div>`).join('') || `<div class="empty">Nothing added. A source you add here is material for the writing. It does not change how your Partner behaves unless you adopt a practice from it.</div>`) +
      `<div class="addrow"><input id="newref" placeholder="Paste a link or a note"><button class="btn small" id="addref">Add</button></div>`; }
}
function renderCalls() {
  const mark = p => { let h = esc(p.text);
    if (p.by === 'partner') { let k = 0; while (k < p.text.length && k < p.orig.length && p.text[k] === p.orig[k]) k++; h = '<span class="m-pa">' + esc(p.text.slice(0, k)) + '</span>' + esc(p.text.slice(k)); }
    (p.acc || []).forEach(a => { h = h.replace(esc(a), '<span class="m-acc">' + esc(a) + '</span>'); }); return h; };
  const row = c => `<div class="call${c.key ? ' key' : ''}"><span>${esc(c.text)}</span></div>`;
  $('#callsbody').innerHTML = S.calls.filter(c => c.key).map(row).join('') + (S.calls.some(c => !c.key) ? `<div class="sub">Smaller calls</div>` + S.calls.filter(c => !c.key).map(row).join('') : '') + [].map(c => `<div class="call"><span class="badge ${c.who === 'you' ? 'stated' : 'corrected'}">${c.who === 'you' ? 'You' : 'Together'}</span><span>${esc(c.text)}</span></div>`).join('') +
    `<div class="legend"><span>On the page, unmarked words are yours.</span><span><i class="k-pa"></i>The Partner’s draft, kept by you</span><span><i class="k-acc"></i>The Partner’s wording, accepted by you</span><span><i class="k-src"></i>Set in italics: a source you pulled in</span></div>`;
  const m = $('#margin').getBoundingClientRect(), dr = $('.drawer.calls'); dr.style.left = m.left + 'px'; dr.style.width = m.width + 'px'; highlights();
}
function showWhy(rid, anchor) {
  const r = S.records[rid], p = r.cited && prac(r.cited), pop = $('#why');
  const ki = S.instructions.filter(i => i.by === 'partner').map(i => i.text).filter(t => r.instructions.includes(t));
  pop.innerHTML = `<div class="vl">${esc(r.reason)}</div>${p ? `<div class="src">From the practice <i>${esc(p.title)}</i>, after ${p.url ? `<a href="${p.url}" target="_blank" rel="noopener">${esc(p.origin)}</a>` : esc(p.origin)}.</div>` : ''}${ki.length ? `<div class="src">Working to your instruction: “${esc(ki[ki.length - 1])}”</div>` : ''}`;
  pop.classList.add('show'); const a = anchor.getBoundingClientRect(), h = pop.offsetHeight;
  const nt = anchor.closest('.note'), nr = nt && nt.getBoundingClientRect();
  if (nr) { pop.style.left = nr.left + 'px'; pop.style.width = nr.width + 'px'; pop.style.top = Math.max(70, Math.min(nr.bottom + 6, innerHeight - pop.offsetHeight - 110)) + 'px'; }
  else { pop.style.left = Math.max(12, Math.min(a.left - 40, innerWidth - 400)) + 'px'; pop.style.top = (a.bottom + 10 + h > innerHeight ? Math.max(70, a.top - h - 10) : a.bottom + 10) + 'px'; }
}

/* ---------- the Partner forms in view: context on a passage, lines entering My Partner, decisions on the page ---------- */
const SRC = { title: 'Your Brain on ChatGPT', by: 'Kosmyna and colleagues, MIT Media Lab', when: 'June 2025 · preprint · 54 people', url: 'https://arxiv.org/abs/2506.08872', line: 'The LLM group also fell behind in their ability to quote from the essays they wrote just minutes prior.' };
const CTX = {
  p1: [{ quote: 'despite writing considerably more', text: 'Held back: is it only you? One study has looked at this. It is small and not yet peer reviewed.', source: SRC }],
  p2: [{ quote: 'drafting it six times', text: 'Held back: why six? Something makes stopping harder when another draft is free.' }, { quote: 'an even longer email', text: 'Held back: if both sides do this, the reader pays as well.' }],
};
const JEV = { note: { tag: 'jev', quote: 'It’s the Jevons paradox with busy work.', kind: 'A reading', practice: 'write-04', used: 'Read against “This essay argues that AI makes writers worse.”',
  text: 'I would cut this line. It is about busy work, and it softens your argument that AI makes writers worse.',
  reason: 'You asked for a reading. I measured this line against what I understand this essay to be arguing, and said plainly what I would do.', did: 'Suggested a cut. Draft unchanged.', held: [] } };
$('.page').insertAdjacentHTML('beforeend', '<div id="ticks"></div>');
document.body.insertAdjacentHTML('beforeend', '<div id="pill"></div>');

function pill(u) {
  if (document.body.classList.contains('drawer-on')) return;
  const el = $('#pill');
  el.innerHTML = `<small>My Partner · ${u.origin === 'added' ? 'added by you' : 'picked up'} · ${u.level === 'all' ? 'all your writing' : 'this essay'}</small>${esc(u.text)}`;
  el.classList.add('show'); $('#partnerBtn').classList.add('dot'); clearTimeout(pill.t); pill.t = setTimeout(() => el.classList.remove('show'), 4600);
}
function learn(e) {
  const u = { id: e.id || id('u'), level: e.level || 'essay', origin: e.origin || 'picked', text: e.text, from: e.from, fresh: true, promo: e.promo };
  S.understanding.push(u); pill(u); renderDrawer();
}
function ctxEl(m) {
  if (!S.ctx || !CTX[S.ctx]) return;
  const d = document.createElement('div'); d.className = 'note ctx';
  d.innerHTML = `<div class="pr you" style="display:flex">On this passage</div>` + CTX[S.ctx].map(c => `<div class="tx">${esc(c.text)}</div>` + (c.source ? `<div class="slip"><div class="s-t">${esc(c.source.title)}</div><div class="s-m">${esc(c.source.by)}<br>${esc(c.source.when)}</div><q>${esc(c.source.line)}</q><div class="s-a">${S.pulled ? '<span>On the page.</span>' : '<button data-ctx="pull">Pull this line in</button>'}<a href="${c.source.url}" target="_blank" rel="noopener">Open source</a></div></div>` : '')).join('') +
    `<div class="acts"><button data-ctx="discuss">Discuss</button><button data-ctx="x">Dismiss</button></div>`;
  m.appendChild(d);
}
function ctxAct(a) {
  if (a === 'discuss') $('#input').focus();
  if (a === 'pull') { const at = S.paras.indexOf(para(S.ctx)) + 1;
    S.paras.splice(at, 0, { id: id('p'), text: '“' + SRC.line + '” ' + SRC.by + ', 2025.', src: true, settle: Date.now() }); S.pulled = true;
    S.calls.push({ who: 'both', text: 'The Partner brought one study. You pulled one line from it.' }); renderDoc();
    learn({ level: 'essay', origin: 'added', text: 'You are using one study as evidence: Kosmyna and colleagues, 2025.', from: 'Added by you · one line pulled from a source the Partner brought' }); }
  if (a === 'x') S.ctx = null;
  renderNotes();
}
function voiceNote(p) {
  const rec = newRecord('This paragraph is my draft. Before it settles into your essay, I checked it against how your sentences run, and marked where it sounds like me.', null, 'Marked its own sentence. Draft unchanged.');
  S.notes.forEach(x => { x.heldOpen = false; x.open = false; });
  S.notes.push({ id: id('n'), tag: 'voice', quote: 'I asked for a better email, six times, and got one each time.', kind: 'A reading', used: 'Because you told me “Keep me sounding like me, not like you.”',
    text: 'This paragraph is mine, and it sounds like me. The middle sentence runs longer and smoother than yours do. Keep it, or say it your way?', rec: rec.id, held: [], thread: [],
    choice: [['mine', 'I’ll say it my way'], ['keepit', 'Keep it as it is']] });
  renderNotes();
}
function onCorrect(u) {
  u.from = 'Corrected by you · used from the next thing I do'; u.fresh = true;
  if (u.id !== 'belief') return;
  const n = S.notes.find(x => x.tag === 'jev'); if (!n || n.withdrawn) return;
  n.withdrawn = true; n.open = true; n.used = 'Changed by you in My Partner'; n.thread = [];
  n.text = 'Withdrawn. I was reading for an argument you are not making. The line stays.'; n.open = false; S.corrected = true;
  const fr = newRecord('You corrected what this essay is for. I read the page again against that, and one thing I had held back now matters most.', null, 'Brought a held note forward. Draft unchanged.');
  S.notes.push({ id: id('n'), tag: 'fwd', quote: 'The technology that made me a lazier writer', quote2: 'is also the reason I write at all', kind: 'A reading', used: 'Because you corrected what this essay is for', text: 'Then this line is the centre, not an aside. It is the one place you say what you would keep. I had ranked it low.', rec: fr.id, held: [], thread: [] });
  S.calls.push({ who: 'you', key: 1, text: 'The Jevons line stays. You overruled the Partner.' });
  markCall(findPara(n.quote), { t: 'This line stays', o: 'The Partner would have cut it.', c: 'You kept it, and changed the line in My Partner that the reading came from.', x: 'The cut.' });
  learn({ level: 'essay', text: 'The Jevons line stays. You overruled a cut.', from: 'Picked up · from your correction', promo: 'Ask what an essay is for before reading it as an argument.' });
  renderNotes();
}
function gotoLine(uid) {
  const u = S.understanding.find(x => x.id === uid); if (!u) return;
  document.body.classList.add('drawer-on'); $('#partnerBtn').classList.add('on'); u.editing = true; renderDrawer();
  const i = $('.edit', $(`[data-u="${uid}"]`)); i.scrollIntoView({ block: 'center' }); i.focus();
}
function promote(t) {
  const u = S.understanding.find(x => x.id === (t.dataset.promo || t.dataset.promoX)); u.promoted = true;
  if (t.dataset.promo) S.understanding.push({ id: id('u'), level: 'all', origin: 'kept', text: u.promo, from: 'Picked up in this essay · kept by you for all your writing', fresh: true });
  renderDrawer();
}
function drawTicks() {
  const host = $('#ticks'); if (!host) return; const marks = document.body.classList.contains('marks');
  const h = S.paras.map(p => { const el = paraEl(p.id); if (!el || el.style.display === 'none') return ''; const top = el.offsetTop;
    return (p.call ? `<button class="tick" data-tick="${p.id}" style="top:${top + 11}px">✓ your call</button>` : '') + (marks && CTX[p.id] ? `<i class="hd" style="top:${top + 19}px"></i>` : ''); }).join('');
  if (host._h !== h) { host.innerHTML = h; host._h = h; }
}
function showTick(t) {
  const c = para(t.dataset.tick).call, pop = $('#why'), m = $('#margin').getBoundingClientRect(), a = t.getBoundingClientRect();
  pop.innerHTML = `<div class="tk-t">${esc(c.t)}</div><dl class="tk"><dt>Offered</dt><dd>${esc(c.o)}</dd><dt>You chose</dt><dd>${esc(c.c)}</dd><dt>Turned down</dt><dd>${esc(c.x)}</dd></dl>`;
  pop.classList.add('show'); pop.style.left = m.left + 'px'; pop.style.width = m.width + 'px'; pop.style.top = Math.max(70, Math.min(a.top - 8, innerHeight - pop.offsetHeight - 120)) + 'px';
}
document.addEventListener('mouseover', e => {
  const pe = e.target.closest && e.target.closest('.para'); if (!pe || !document.body.classList.contains('marks')) return;
  const pid = pe.dataset.id; if (CTX[pid] && S.ctx !== pid) { S.ctx = pid; renderNotes(); }
});

/* ---------- events ---------- */
document.addEventListener('click', async e => {
  const t = e.target.closest('button,[data-why]'); if (!t) { if (!e.target.closest('#why')) $('#why').classList.remove('show'); return; }
  if (t.dataset.why) return showWhy(t.dataset.why, t);
  if (t.dataset.tick) return showTick(t); if (t.dataset.goto) return gotoLine(t.dataset.goto); if (t.dataset.ctx) return ctxAct(t.dataset.ctx); if (t.dataset.promo || t.dataset.promoX) return promote(t);
  if (!e.target.closest('#why')) $('#why').classList.remove('show');
  const act = t.dataset.act, pbar = t.closest('.pbar');
  if (act === 'why-x') return $('#why').classList.remove('show');
  if (pbar && act) return resolve(pbar.dataset.for, act === 'accept');
  if (act === 'tray-x') { S.records[S.tray.rec].events.push('Dismissed by you.'); S.tray = null; return renderDoc(); }
  if (act === 'use') { const o = S.tray.options[+t.dataset.i], s = S.tray.sel, r = S.records[S.tray.rec], dir = S.tray.dir; r.events.push('You chose “' + o.k + '”.'); S.tray = null;
    if (dir) { S.calls.push({ who: 'both', text: 'The Partner offered three directions. You chose “' + o.k + '”.' }); const at = S.paras.findLastIndex(p => p.text) + 1; S.paras.splice(at, 0, { id: id('p'), text: o.insert, insert: r.id }); r.events.push('Drafted as a pending paragraph.'); }
    else propose(s.paraId, s.start, s.end, o.t, r); return renderDoc(); }
  if (t.id === 'read') return ask({ action: 'read' });
  if (t.id === 'undo') return undo();
  if (t.id === 'outlineBtn') { document.body.classList.toggle('outline-on'); t.classList.toggle('on'); return setTimeout(layout, 320); }
  if (t.id === 'partnerBtn' || t.id === 'drawer-x') { document.body.classList.toggle('drawer-on'); $('#partnerBtn').classList.toggle('on', document.body.classList.contains('drawer-on')); $('#partnerBtn').classList.remove('dot'); if (!document.body.classList.contains('drawer-on')) S.understanding.forEach(u => { delete u.fresh; u.editing = false; }); return renderDrawer(); }
  if (t.dataset.tab) { S.tab = t.dataset.tab; return renderDrawer(); }
  if (t.id === 'send') return send();
  if (t.id === 'callsBtn' || t.id === 'calls-x') { document.body.classList.toggle('calls-on'); $('#callsBtn').classList.toggle('on', document.body.classList.contains('calls-on')); return renderCalls(); }
  if (t.dataset.sel) { const a = t.dataset.sel;
    if (a === 'protect') { const p = para(S.sel.paraId); p.protected = !p.protected; clearSel(); renderDoc(); return toast(p.protected ? 'Protected. Your Partner can read it but can’t change it.' : 'Protection removed.'); }
    if (a === 'ask') { $('#selchip').classList.add('show'); $('#selbar').classList.remove('show'); return $('#input').focus(); }
    $('#selbar').classList.remove('show'); return ask({ action: a }); }
  if (t.dataset.mv) { const pid = t.closest('.ol').dataset.id, i = S.paras.findIndex(p => p.id === pid), j = i + +t.dataset.mv; if (j < 0 || j >= S.paras.length) return;
    pushUndo('moved paragraph'); [S.paras[i], S.paras[j]] = [S.paras[j], S.paras[i]]; S.moved = pid; renderDoc(); const el = paraEl(pid); el.classList.add('flash'); return; }
  const noteEl = t.closest('.note');
  if (noteEl && t.dataset.n) { const n = S.notes.find(x => x.id === noteEl.dataset.id), a = t.dataset.n;
    if (a === 'open') n.open = true;
    if (a === 'pull') { pushUndo('pulled a source line'); const at = S.paras.indexOf(findPara(n.quote)) + 1; S.paras.splice(at, 0, { id: id('p'), text: '“' + n.source.line + '” ' + n.source.by + ', 2025.', src: true, settle: Date.now() }); n.pulled = true; S.calls.push({ who: 'both', text: 'The Partner brought one study. You pulled one line from it.' }); renderDoc(); }
    if (a === 'held') n.heldOpen = !n.heldOpen;
    if (a === 'dismiss') S.notes = S.notes.filter(x => x !== n);
    if (a === 'reply') n.replying = !n.replying;
    if (a === 'prefer') { const h = n.held[+t.dataset.h]; h.pref = true; S.calls.push({ who: 'you', text: 'You told the Partner which note you would rather have heard.' }); n.suggest = h.suggest || null; S.records[n.rec].events.push('You said you would rather have heard: “' + h.text.split(/[.:]/)[0] + '.”'); }
    if (a === 'keep') { const all = t.dataset.scope !== 'piece'; S.instructions.push({ id: id('i'), text: n.suggest + (all ? '' : ' (this piece only)'), by: 'partner', fresh: true }); S.calls.push({ who: 'you', text: all ? 'You kept that preference for all your writing.' : 'You kept that preference for this piece.' }); n.suggest = null; toast(all ? 'Kept for all your writing. Used from the next reading.' : 'Kept for this piece. Used from the next reading.'); renderDrawer(); }
    if (a === 'nokeep') n.suggest = null;
    if (a === 'mine') { n.choice = null; n.text = 'Yours to rewrite. I will not touch it.'; }
    if (a === 'keepit') { n.choice = null; n.text = 'Kept as it is. It stays marked as mine.'; }
    renderNotes(); if (a === 'reply' && n.replying) $('.reply', $(`.note[data-id="${n.id}"]`)).focus(); return; }
  const uc = t.closest('[data-u]'); if (uc && t.dataset.uAct) { const u = S.understanding.find(x => x.id === uc.dataset.u), a = t.dataset.uAct;
    if (a === 'edit') u.editing = true; if (a === 'rm') S.understanding = S.understanding.filter(x => x !== u);
    if (a === 'save') { u.text = $('.edit', uc).value; u.kind = 'corrected'; u.from = 'Your Partner had inferred something else. This is used from the next request.'; u.editing = false; u.origin = 'corrected'; onCorrect(u); }
    renderDrawer(); if (a === 'edit') { const i = $('.edit', $(`[data-u="${u.id}"]`)); i.focus(); i.select(); } return; }
  const ic = t.closest('[data-i]'); if (ic && t.dataset.iAct === 'rm') { S.instructions = S.instructions.filter(x => x.id !== ic.dataset.i); return renderDrawer(); }
  const pc = t.closest('[data-p]'); if (pc && t.dataset.pAct) { const p = prac(pc.dataset.p);
    if (t.dataset.pAct === 'toggle') p.active = !p.active; else S.openPractice = S.openPractice === p.id ? null : p.id; return renderDrawer(); }
  if (t.id === 'addinstr') { const v = $('#newinstr').value.trim(); if (v) S.understanding.push({ id: id('u'), level: 'all', origin: 'told', text: v, from: 'Told by you · just now', fresh: true }); return renderDrawer(); }
  if (t.id === 'addprac') { const v = $('#newprac').value.trim(); if (v) S.practices.push({ id: id('own-'), group: 'Yours', title: v, origin: 'Added by you', principle: v, active: true, v: 1 }); return renderDrawer(); }
  if (t.id === 'addref') { const v = $('#newref').value.trim(); if (v) S.refs.push(v); return renderDrawer(); }
});
function send() {
  const i = $('#input'), v = i.value.trim(); if (!v) return; const withSel = $('#selchip').classList.contains('show') && S.sel;
  S.msgs.push({ who: 'me', text: v, ctx: withSel ? S.sel.text : null }); i.value = ''; $('#selchip').classList.remove('show');
  return ask({ action: 'chat', message: v, sel: withSel ? { ...S.sel } : null });
}
$('#input').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });
document.addEventListener('keydown', e => {
  const r = e.target.closest?.('.reply'); if (r && e.key === 'Enter') { e.preventDefault(); submitReply(r); }
  const ed = e.target.closest?.('.edit'); if (ed && e.key === 'Enter') { e.preventDefault(); $('[data-u-act="save"]', ed.closest('[data-u]')).click(); }
  if ((e.metaKey || e.ctrlKey) && e.key === 'z' && !e.target.closest('.para')) { e.preventDefault(); undo(); }
});
function submitReply(r) { const n = S.notes.find(x => x.id === r.closest('.note').dataset.id), v = r.value.trim(); if (!v) return;
  n.thread.push({ who: 'me', text: v }); n.replying = false;
  if (!n.tag) { S.calls.push({ who: 'you', key: 1, text: 'What this piece is about. You said it, in your own words.' }); markCall(findPara(n.quote), { t: 'What this piece is about', o: 'Two of your own lines, side by side.', c: 'You answered in your own words.', x: 'Nothing was written for you. Other notes were held back.' }); }
  renderNotes(); return ask({ action: 'reply', noteId: n.id, tag: n.tag, message: v, fast: true }); }

const paras = $('#paras');
paras.addEventListener('input', e => { const el = e.target.closest('.para'); if (!el) return; const p = para(el.dataset.id); p.text = el.textContent; if (S.tray) { S.tray = null; }
  if (S.ctx || document.body.classList.contains('marks')) { S.ctx = null; document.body.classList.remove('marks'); renderNotes(); }
  if (p.by === 'partner' && !p.filled && p.text !== p.orig) { p.filled = true; S.calls.push({ who: 'you', key: 1, text: 'Where it goes next. You chose the direction, kept one sentence of the Partner’s draft and wrote the rest.' }); markCall(p, { t: 'Where it goes next', o: 'Three directions, then a drafted paragraph.', c: '“Turn it on the tool”, and one sentence of the draft. The rest you wrote.', x: 'Two other essays: a story about one email, and an account of what you lost. And two of the Partner’s sentences.' }); }
  if (S.technique && p.by !== 'partner' && !S.selfEdit && !p.acc) { S.selfEdit = true; S.calls.push({ who: 'you', key: 1, text: 'How this sentence lands. You reworked it alone, with a technique you had seen once.' }); markCall(p); } renderOutline(); layout(); });
paras.addEventListener('keydown', e => { const el = e.target.closest('.para'); if (!el) return; const i = S.paras.findIndex(p => p.id === el.dataset.id), p = S.paras[i];
  if (e.key === 'Enter') { e.preventDefault(); const s = getSelection(), off = s.anchorNode && el.contains(s.anchorNode) && s.anchorNode.nodeType === 3 ? s.anchorOffset : p.text.length;
    const np = { id: id('p'), text: p.text.slice(off) }; p.text = p.text.slice(0, off); S.paras.splice(i + 1, 0, np); renderDoc(); const ne = paraEl(np.id); ne.focus(); }
  if (e.key === 'Backspace' && !p.text && S.paras.length > 1) { e.preventDefault(); S.paras.splice(i, 1); renderDoc(); const pe = paraEl(S.paras[Math.max(0, i - 1)].id); pe.focus(); getSelection().selectAllChildren(pe); getSelection().collapseToEnd(); } });
document.addEventListener('mouseup', e => { if (e.target.closest('#selbar')) return; setTimeout(() => {
  const s = getSelection(); if (!s.rangeCount || s.isCollapsed) { if (!e.target.closest('.compose')) clearSel(); return; }
  const a = s.anchorNode.parentElement?.closest('.para'), f = s.focusNode.parentElement?.closest('.para'); if (!a || a !== f || s.anchorNode !== s.focusNode) return clearSel();
  setSel(a.dataset.id, Math.min(s.anchorOffset, s.focusOffset), Math.max(s.anchorOffset, s.focusOffset)); }, 0); });
document.addEventListener('mouseover', e => { const h = e.target.closest('.h-row'); const n = e.target.closest('.note');
  const q = h ? S.notes.find(x => x.id === n.dataset.id)?.held[+h.dataset.h]?.quote : null; if (q !== S.locate) { S.locate = q; highlights(); } });
$('.stage').addEventListener('scroll', () => { $('#why').classList.remove('show'); });
window.addEventListener('resize', layout);

$('#title').textContent = S.title; renderDoc(); renderNotes(); renderMsgs(); renderDrawer();
document.fonts?.ready.then(layout);
window.app = { S, $, $$, ask, para, selectQuote, clearSel, layout, paraEl, findPara, highlights, submitReply, idle: async () => { while (S.busy) await wait(60); await wait(120); } };
})();

document.addEventListener('click', e => { const b = e.target.closest('[data-orig]'); if (!b) return; const el = document.querySelector('.para[data-id="' + b.closest('.pbar').dataset.for + '"]'); const on = el.classList.toggle('orig'); b.textContent = on ? 'Hide original' : 'See original'; });

window.markCall = function (p, info) { if (!p) return; p.call = info || p.call || { t: 'Your call', o: '', c: '', x: '' }; window.app.layout(); };

document.addEventListener('keydown', e => { if (!(e.metaKey || e.ctrlKey)) return; const k = e.key.toLowerCase(); const go = id => { e.preventDefault(); document.getElementById(id).click(); }; if (k === 'k') { e.preventDefault(); document.getElementById('input').focus(); } else if (k === 'enter') go('read'); else if (k === 'p') go('partnerBtn'); else if (k === 'o') go('callsBtn'); });
