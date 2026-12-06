const fs=require('fs'),p=require('path');
const f=n=>fs.readFileSync(p.join(__dirname,'src',n),'utf8');
const font=(pkg,file,fam,w,st)=>{const b=fs.readFileSync(p.join(__dirname,'node_modules/@fontsource',pkg,'files',file)).toString('base64');
 return `@font-face{font-family:'${fam}';font-style:${st};font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${b}) format('woff2')}`};
const fonts=[['newsreader','newsreader-latin-400-normal.woff2','Newsreader',400,'normal'],['newsreader','newsreader-latin-500-normal.woff2','Newsreader',500,'normal'],
['newsreader','newsreader-latin-400-italic.woff2','Newsreader',400,'italic'],['inter','inter-latin-400-normal.woff2','Inter',400,'normal'],
['inter','inter-latin-500-normal.woff2','Inter',500,'normal'],['inter','inter-latin-600-normal.woff2','Inter',600,'normal']].map(a=>font(...a)).join('\n');
const out=f('index.html').replace('/*FONTS*/',()=>fonts).replace('/*CSS*/',()=>f('style.css')).replace('/*APP*/',()=>f('app.js')).replace('/*DEMO*/',()=>f('demo.js')).replace('/*VO*/[]',()=>{try{return fs.readFileSync('/home/user/tts/vo.json','utf8')}catch(e){return '[]'}});
const dir=process.argv[2]||p.join(__dirname,'dist');fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(p.join(dir,'index.html'),out);console.log('built',out.length);
