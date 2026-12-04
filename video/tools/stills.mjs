import {resolve} from 'node:path';
import {bundle} from '@remotion/bundler';
import {selectComposition,renderStill,openBrowser} from '@remotion/renderer';
import {readFile,mkdir} from 'node:fs/promises';
const data=JSON.parse(await readFile('src/timeline.json','utf8'));
const moving=process.argv.includes('--motion');
const edges=process.argv.includes('--edges');
const story=process.argv.includes('--story');
const impacts=process.argv.includes('--impacts');
const folder=`../analysis/ribuluo/${impacts?'v2-impacts':story?'v2-story':edges?'edges':moving?'motion':'static'}`;
await mkdir(folder,{recursive:true});
const serveUrl=await bundle({entryPoint:'src/index.ts',outDir:resolve('build')});
const browser=await openBrowser('chrome',{browserExecutable:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try {
 const inputProps={moving};
 const composition=await selectComposition({serveUrl,id:'Ribuluo',inputProps,puppeteerInstance:browser});
 for(const scene of data.scenes){
  for(const offset of impacts?[[50],[112],[75],[150],[160],[60,130],[115],[75],[78]][scene.id]:story?[.12,.48,.87].map(n=>Math.floor(scene.duration*n)):edges?[0,12,scene.duration-1]:[Math.floor(scene.duration*(moving?0.65:0.5))]){
  const frame=scene.from+offset;
  await renderStill({serveUrl,composition,inputProps,frame,output:`${folder}/${scene.id}${edges||story||impacts?`-${offset}`:''}.png`,puppeteerInstance:browser});
  console.log(`scene ${scene.id} frame ${frame}`);
  }
 }
} finally {await browser.close({silent:true});}

