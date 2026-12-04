import {resolve} from 'node:path';
import {mkdir} from 'node:fs/promises';
import {bundle} from '@remotion/bundler';
import {openBrowser,selectComposition,renderMedia} from '@remotion/renderer';
await mkdir('../previews',{recursive:true});
const serveUrl=await bundle({entryPoint:'src/index.ts',outDir:resolve('build')});
const browser=await openBrowser('chrome',{browserExecutable:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
 const inputProps={moving:true};
 const composition=await selectComposition({serveUrl,id:'Ribuluo',inputProps,puppeteerInstance:browser});
 let last=-1;
 await renderMedia({serveUrl,composition,inputProps,puppeteerInstance:browser,codec:'vp8',audioCodec:'opus',videoBitrate:'5M',audioBitrate:'192k',outputLocation:resolve('../previews/ribuluo-v2.webm'),concurrency:3,onProgress:({progress,renderedFrames})=>{const n=Math.floor(progress*20);if(n!==last){last=n;console.log(`${Math.round(progress*100)}% / ${renderedFrames} frames`);}}});
 console.log('Review preview: previews/ribuluo-v2.webm');
}finally{await browser.close({silent:true});}

