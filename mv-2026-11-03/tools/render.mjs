import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import crypto from 'node:crypto';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const require=createRequire(path.join(root,'../video/package.json'));
const {openBrowser}=require('@remotion/renderer');
const plan=JSON.parse(fs.readFileSync(path.join(root,'src/timeline.json'),'utf8'));
const chars=JSON.parse(fs.readFileSync(path.join(root,'src/characters.json'),'utf8'));
fs.writeFileSync(path.join(root,'src/data.js'),`window.MVPLAN=${JSON.stringify(plan)};window.MVCHARS=${JSON.stringify(chars)};`);
const browser=await openBrowser('chrome',{browserExecutable:'C:/Program Files/Google/Chrome/Application/chrome.exe',logLevel:'error',chromiumOptions:{headless:true}});
try{
 const page=await browser.newPage({context:()=>null,logLevel:'error',indent:false,pageIndex:0,onBrowserLog:null,onLog:()=>{}});
 await page.setViewport({width:1280,height:720,deviceScaleFactor:1});
 await page.goto({url:pathToFileURL(path.join(root,'src/render.html')).href,timeout:30000});
 await page.evaluate(async()=>await document.fonts.ready);
 const test=process.argv.includes('--keys');
 let frames=test?plan.scenes.flatMap(s=>[Math.round(s.start+(s.end-s.start)*.18),Math.round(s.start+(s.end-s.start)*.52),Math.min(s.end-1,Math.round(s.start+(s.end-s.start)*.88))]):Array.from({length:plan.frames},(_,i)=>i);
 const rows=['frame,video_time,source_time,scene,lyric,file,sha256'];
 const start=Date.now();
 for(const i of frames){
   const {data,meta}=await page.evaluate(n=>({meta:window.renderFrame(n),data:document.getElementById('art').toDataURL('image/png').split(',')[1]}),i);
   const bytes=Buffer.from(data,'base64'),file=`frames/frame_${String(i).padStart(6,'0')}.png`;
   fs.writeFileSync(path.join(root,file),bytes);
   rows.push([i,meta.time.toFixed(6),meta.sourceTime.toFixed(6),meta.scene,meta.lyric,file,crypto.createHash('sha256').update(bytes).digest('hex')].join(','));
   if(i%96===0)console.log(`PNG ${i}/${plan.frames}, ${((Date.now()-start)/1000).toFixed(1)}s`);
 }
 // Deliberately render out of order and compare bytes: no history-dependent draw state.
 let deterministic=[];
 for(const i of [400,10,802,222]){
   if(!frames.includes(i))continue;
   const data=await page.evaluate(n=>{window.renderFrame(n);return document.getElementById('art').toDataURL('image/png').split(',')[1]},i);
   deterministic.push({frame:i,equal:Buffer.from(data,'base64').equals(fs.readFileSync(path.join(root,`frames/frame_${String(i).padStart(6,'0')}.png`)))});
 }
 if(!test)fs.writeFileSync(path.join(root,'manifest.csv'),'\ufeff'+rows.join('\n'),'utf8');
 fs.writeFileSync(path.join(root,test?'review/key-render-report.json':'review/render-report.json'),JSON.stringify({mode:test?'keys':'all PNG only',count:frames.length,seconds:(Date.now()-start)/1000,deterministic,encodedVideo:false},null,2));
 console.log(`Rendered ${frames.length} original-size PNG images; no video encoded.`);
}finally{await browser.close({silent:true})}
