// usage: node split.js <audio file> <number of clips>
// Splits one narration file at its N-1 longest pauses into /home/user/tts/vo0.wav ... and writes vo.json (lengths in seconds).
const { execFileSync, spawnSync } = require('child_process'), fs = require('fs');
const src = process.argv[2], n = +process.argv[3] || 8, out = '/home/user/tts/';
const dur = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src]).toString().trim();
const r = spawnSync('ffmpeg', ['-i', src, '-af', 'silencedetect=noise=-38dB:d=0.35', '-f', 'null', '-'], { encoding: 'utf8' });
const st = [...r.stderr.matchAll(/silence_start: ([\d.]+)/g)].map(m => +m[1]), en = [...r.stderr.matchAll(/silence_end: ([\d.]+)/g)].map(m => +m[1]);
let sil = st.map((s, i) => ({ s, e: en[i] ?? dur })).filter(x => x.s > 0.5 && x.e < dur - 0.3);
sil.sort((a, b) => (b.e - b.s) - (a.e - a.s));
const cuts = sil.slice(0, n - 1).sort((a, b) => a.s - b.s);
console.log('duration', dur, 'pauses found', sil.length, 'using', cuts.map(c => c.s.toFixed(2) + '-' + c.e.toFixed(2)).join(' '));
if (cuts.length < n - 1) { console.error('not enough pauses'); process.exit(1); }
const segs = []; let a = 0;
cuts.forEach(c => { segs.push([a, c.s + 0.12]); a = c.e - 0.12; }); segs.push([a, dur]);
const lens = segs.map(([s, e], i) => { execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(Math.max(0, s)), '-to', String(e), '-i', src, '-ar', '48000', '-ac', '1', out + 'vo' + i + '.wav']); return +(e - Math.max(0, s)).toFixed(2); });
fs.writeFileSync(out + 'vo.json', JSON.stringify(lens)); console.log(lens, lens.reduce((x, y) => x + y, 0).toFixed(1));
