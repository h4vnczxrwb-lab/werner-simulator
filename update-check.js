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
 frame.src=origin+'/updates.html?check='+Date.now();
 document.body.append(frame);
})();
