// usage: node rec.js <index.html> <outdir>   -> frames + out.mp4 (captures the page through Chrome's screencast)
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
(async()=>{const [file,out]=process.argv.slice(2);fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(path.join(out,'f'),{recursive:true});
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--hide-scrollbars','--force-device-scale-factor=1.25','--window-size=1535,949']});
const ctx=await b.newContext({viewport:null});
const pg=await ctx.newPage();pg.on('console',m=>{if(m.type()==='error')console.log('console:',m.text())});pg.on('pageerror',e=>console.log('pageerror:',e.message));
const cdp=await ctx.newCDPSession(pg);const frames=[];
cdp.on('Page.screencastFrame',async f=>{const n=path.join(out,'f','f'+String(frames.length).padStart(5,'0')+'.jpg');frames.push({n,t:f.metadata.timestamp});fs.writeFileSync(n,Buffer.from(f.data,'base64'));cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{})});
await pg.goto('file://'+path.resolve(file)+'?demo');
await cdp.send('Page.startScreencast',{format:'jpeg',quality:93,everyNthFrame:1});
const t0=Date.now();while(!(await pg.evaluate(()=>window.__demoDone))){await pg.waitForTimeout(400);if(Date.now()-t0>200000){console.log('timeout');break}}
await pg.waitForTimeout(300);await cdp.send('Page.stopScreencast');
const marks=await pg.evaluate(()=>window.__marks||[]);fs.writeFileSync(path.join(out,'marks.json'),JSON.stringify(marks.map(m=>({i:m.i,at:m.t/1000-frames[0].t}))));
console.log('error:',await pg.evaluate(()=>window.__demoError||null),'secs',(Date.now()-t0)/1000,'frames',frames.length);
await b.close();
let list='';for(let i=0;i<frames.length;i++){const d=i<frames.length-1?frames[i+1].t-frames[i].t:0.5;list+=`file '${path.resolve(frames[i].n)}'\nduration ${d.toFixed(4)}\n`}
list+=`file '${path.resolve(frames.at(-1).n)}'\n`;fs.writeFileSync(path.join(out,'list.txt'),list);
execFileSync('ffmpeg',['-y','-loglevel','error','-f','concat','-safe','0','-i',path.join(out,'list.txt'),'-vf','fps=30,scale=1920:1080:flags=lanczos,format=yuv420p','-c:v','libx264','-crf','17','-preset','slow','-movflags','+faststart',path.join(out,'out.mp4')]);
console.log('wrote',path.join(out,'out.mp4'));})();
