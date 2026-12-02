'use strict';

const buildStatus=document.querySelector('#release-status');
const downloadStatus=document.querySelector('#download-status');
const downloadButton=document.querySelector('#download-build');
const downloadLink=document.querySelector('#download-ready');
const localPage=new URL('./',location.href);
const installed=Number(new URLSearchParams(location.search).get('installiert'));
let downloadUrl;
let preparedBuild;

const play=document.querySelector('#play-fresh');
play.addEventListener('click',()=>{
 const target=new URL(play.href);
 target.searchParams.set('_wernerRefresh',String(Date.now()));
 play.href=target.href;
});

async function releaseFile(path,build){
 const url=new URL(path,localPage);
 if(url.origin!==localPage.origin||!url.pathname.startsWith(localPage.pathname))throw Error('Ungültige Spieldatei');
 url.searchParams.set('build',String(build));
 const response=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout?.(30000)});
 if(!response.ok)throw Error('Spieldatei nicht verfügbar: '+path);
 return response;
}
async function currentRelease(){
 const {build}=await (await releaseFile('./version.json',Date.now())).json();
 if(!Number.isSafeInteger(build)||build<1)throw Error('Ungültige Version');
 if(preparedBuild!==build&&downloadUrl){
   URL.revokeObjectURL(downloadUrl);
   downloadUrl=undefined;
   downloadLink.hidden=true;
 }
 downloadButton.textContent='HTML-Datei (Version '+build+') laden';
 buildStatus.textContent=installed>0&&Number.isSafeInteger(installed)?
   installed<build?'Neue Browserversion '+build+' verfügbar. Deine Datei hat Version '+installed+'.':
     'Deine Version '+installed+' ist aktuell.':
   'Aktuelle Browserversion '+build;
 return build;
}
function inlineAsset(response){
 return response.blob().then(blob=>new Promise((resolve,reject)=>{
   const reader=new FileReader();
   reader.onload=()=>resolve(reader.result);
   reader.onerror=()=>reject(reader.error);
   reader.readAsDataURL(blob);
 }));
}
async function loadFiles(paths,read){
 const results=new Map();
 let i=0;
 await Promise.all(Array.from({length:Math.min(paths.length,8)},async()=>{
   while(i<paths.length){
     const path=paths[i++];
     results.set(path,await read(path));
   }
 }));
 return results;
}

// This function is embedded before the game's scripts in the downloadable HTML.
function installOfflineAssets(files){
 const resolve=path=>typeof path==='string'?files[path.replace(/^\.\//,'').split('?')[0]]??path:path;
 for(const element of [HTMLImageElement,HTMLMediaElement]){
   const src=Object.getOwnPropertyDescriptor(element.prototype,'src');
   Object.defineProperty(element.prototype,'src',{...src,set(value){src.set.call(this,resolve(value));}});
 }
 return resolve;
}
function scriptTag(code){return '<script>'+code.replace(/<\/script/gi,'<\\/script')+'</script>';}
async function buildStandaloneHtml(build){
 const [entry,manifest]=await Promise.all([
   releaseFile('./index.html',build).then(reply=>reply.text()),
   releaseFile('./offline-assets.json',build).then(reply=>reply.json()),
 ]);
 const declared=Number(entry.match(/<meta name="werner-build" content="(\d+)">/)?.[1]);
 if(declared!==build)throw Error('Veröffentlichung läuft noch');
 if(!Array.isArray(manifest)||manifest.some(path=>!/^[-\w.]+\.(?:png|webp|wav|mp3|ico)$/.test(path)))
   throw Error('Ungültige Dateiliste');
 const tags=[...entry.matchAll(/<script src="(\.\/[^"]+)"\s*><\/script>/g)];
 const [assets,scripts]=await Promise.all([
   loadFiles(manifest,async path=>inlineAsset(await releaseFile(path,build))),
   loadFiles(tags.map(tag=>tag[1]),async path=>(await releaseFile(path,build)).text()),
 ]);
 const firstScript=entry.indexOf('<script>');
 if(firstScript<0||tags.length===0)throw Error('Spielskripte fehlen');
 const embedded=Object.fromEntries(assets);
 const head=entry.slice(0,firstScript)
   .replace(/<link rel="manifest"[^>]+>\n?/, '')
   .replace(/(href|src)="(\.\/[^"]+)"/g,(match,attr,path)=>{
     const replacement=embedded[path.slice(2).split('?')[0]]||
       (attr==='href'?new URL(path,localPage).href:null);
     return replacement?attr+'="'+replacement+'"':match;
   })
   .replace(/url\('(\.\/[^']+)'\)/g,(match,path)=>embedded[path.slice(2)]?'url("'+embedded[path.slice(2)]+'")':match);
 const body=entry.slice(firstScript).replace(/<script src="(\.\/[^"]+)"\s*><\/script>/g,(match,path)=>scriptTag(scripts.get(path)));
 const source=scriptTag('const standaloneBuild='+build+';\nconst standaloneSite='+JSON.stringify(localPage.href)+';\n'+
   'const standaloneAsset=('+installOfflineAssets.toString()+')('+JSON.stringify(embedded)+');');
 return head+source+'\n'+body;
}

downloadButton.addEventListener('click',async()=>{
 downloadButton.disabled=true;
 downloadStatus.textContent='Aktuelle HTML-Datei wird vorbereitet …';
 try{
   const build=await currentRelease();
   if(!downloadUrl){
     const html=await buildStandaloneHtml(build);
     if(await currentRelease()!==build)throw Error('Während des Downloads ist ein Update erschienen');
     downloadUrl=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
     preparedBuild=build;
   }
   downloadLink.href=downloadUrl;
   downloadLink.download='Werner-Simulator-v'+build+'.html';
   downloadLink.hidden=false;
   downloadStatus.textContent='Version '+build+' ist als HTML-Datei bereit.';
   downloadLink.click();
 }catch{
   downloadStatus.textContent='Die aktuelle Datei konnte gerade nicht erstellt werden. Tippe erneut auf „HTML-Datei laden“.';
 }finally{
   downloadButton.disabled=false;
 }
});

currentRelease().then(build=>{
 if(window.parent!==window)window.parent.postMessage({type:'werner-simulator-release',build},'*');
}).catch(()=>{buildStatus.textContent='Browserversion gerade nicht abrufbar.';});
