'use strict';

(function checkStandaloneUpdate(){
 if(typeof standaloneBuild==='undefined')return;
 const status=document.querySelector('#game-version');
 const link=document.querySelector('#game-updates');
 const origin=new URL(link.href).origin;
 const buildText='Version '+standaloneBuild;
 status.hidden=false;
 status.textContent=buildText+' · Prüfe auf Updates …';

 const showBuild=build=>{
   if(!Number.isSafeInteger(build)||build<1)return false;
   status.textContent=build>standaloneBuild?
     buildText+' · Neue Version '+build+' verfügbar':buildText+' · Aktuell';
   if(build>standaloneBuild)link.textContent='Neue Version laden';
   return true;
 };
 const frame=document.createElement('iframe');
 frame.hidden=true;
 frame.title='Versionsprüfung';
 frame.referrerPolicy='no-referrer';
 frame.setAttribute('sandbox','allow-scripts allow-same-origin');

 const cleanup=()=>{
   window.clearTimeout(timeout);
   window.removeEventListener('message',receive);
   frame.remove();
 };
 const receive=event=>{
   if(event.source!==frame.contentWindow||event.origin!==origin||
     event.data?.type!=='werner-simulator-release'||!showBuild(event.data.build))return;
   cleanup();
 };
 const timeout=window.setTimeout(()=>{
   status.textContent=buildText+' · Automatische Prüfung nicht verfügbar';
   cleanup();
 },6500);

 window.addEventListener('message',receive);
 const checkUrl=new URL(link.href);
 checkUrl.searchParams.delete('installiert');
 checkUrl.searchParams.set('check',String(Date.now()));
 frame.src=checkUrl.href;
 document.body.append(frame);
})();

(function checkWebUpdate(){
 if(typeof standaloneBuild!=='undefined'||!/^https?:$/.test(location.protocol))return;
 const build=Number(document.querySelector('meta[name="werner-build"]')?.content)||0;
 const status=document.querySelector('#game-version');
 const refresh=document.querySelector('#game-refresh');
 const note=document.querySelector('#game-update-note');
 const playUrl=new URL('./?v=133',location.href);
 const page=new URL(location.href);
 const invite=page.searchParams.get('runde');
 if(invite)playUrl.searchParams.set('runde',invite);
 if(page.href!==playUrl.href)history.replaceState(history.state,'',playUrl);
 const attemptKey='werner-web-reload:'+playUrl.pathname;
 let attemptedBuild=0;
 try{attemptedBuild=Number(sessionStorage.getItem(attemptKey))||0;}catch{}
 let latest=build,lastCheck=0,checking=false,navigating=false;
 async function reload(freshBuild){
   if(navigating||gameStarted)return;
   navigating=true;
   attemptedBuild=freshBuild;
   try{sessionStorage.setItem(attemptKey,String(freshBuild));}catch{}
   try{
     const response=await fetch(playUrl,{cache:'reload',signal:AbortSignal.timeout?.(7000)});
     if(response.ok&&!gameStarted){location.reload();return;}
   }catch{/* The same link can be refreshed again after a connection problem. */}
   navigating=false;
 }
 function showStatus(){
   status.hidden=false;
   status.textContent=latest>build?'Version '+latest+' verfügbar':'Version '+build;
   if(note)note.hidden=latest<=build;
 }
 function applyUpdate(){
   if(latest<=build)return;
   showStatus();
   if(!gameStarted&&latest>attemptedBuild)reload(latest);
 }
 async function check(){
   if(document.hidden||checking||Date.now()-lastCheck<15000){
     if(!document.hidden)applyUpdate();
     return;
   }
   checking=true;
   lastCheck=Date.now();
   try{
     const url=new URL('./version.json',location.href);
     url.searchParams.set('check',String(lastCheck));
     const response=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout?.(7000)});
     if(!response.ok)return;
     const {build:remote}=await response.json();
     if(!Number.isSafeInteger(remote)||remote<=0)return;
     latest=Math.max(latest,remote);
     applyUpdate();
   }catch{/* Leave the current game open when offline. */}
   finally{checking=false;}
 }
 refresh?.addEventListener('click',()=>reload(latest));
 window.addEventListener('pageshow',check);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check();});
 window.addEventListener('werner:title',check);
 if(build>0)showStatus();
 check();
})();
