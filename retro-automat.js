'use strict';

const retroPanel=document.querySelector('#retro-automat');
const retroPreview=document.querySelector('#retro-preview');
const retroView=document.querySelector('#retro-view');
const retroStart=document.querySelector('#retro-start');
const retroStatus=document.querySelector('#retro-status');
const retroHouseRecords=document.querySelector('#retro-house-records');
let retroSession=null;

function drawRetroCabinet(t){
 const x=nodes.retro[0];
 oval(x,299,14,2,'#382d39');
 box(x-11,253,22,44,'#1b2437');
 box(x-11,253,2,44,'#d4a654');box(x+9,253,2,44,'#d4a654');
 const bright=Math.floor(t*4)%2===0;
 box(x-8,254,16,6,bright?'#356c8f':'#244766');box(x-7,256,14,1,bright?'#fff3aa':'#a07e49');
 box(x-8,262,16,12,'#334d79');box(x-6,263,12,10,bright?'#5c849a':'#203646');
 line([[x-5,270],[x-1,266],[x+2,269],[x+5,267]],bright?'#b8d7a9':'#89a592');
 box(x-11,275,22,5,'#2f3445');box(x-5,274,2,3,'#da6860');box(x+5,277,2,1,'#f2cd7e');
 box(x-8,281,16,13,'#2d4d69');box(x-4,285,8,7,'#252938');box(x-3,286,2,2,'#df8053');
 label('WONDER BOY',x,250,'#eac48b',6);
}

async function openRetroCabinet(){
 if(!readyAt('retro')||retroPanel.open)return;
 const token={controller:new AbortController(),ready:false};
 retroSession=token;
 retroPreview.hidden=false;
 retroStart.disabled=true;
 retroStatus.textContent='Spiel wird geladen …';
 const scores=readHouseScores().filter(row=>row.category==='wonderboy').sort((a,b)=>b.score-a.score).slice(0,5);
 retroHouseRecords.hidden=!scores.length;
 retroHouseRecords.querySelector('ol').replaceChildren(...scores.map(({role,score})=>{
   const row=document.createElement('li');
   const points=document.createElement('strong');
   points.textContent=pinballFormat.format(score);
   row.append(displayGuestName(role),points);
   return row;
 }));
 retroPanel.showModal();
 try{
   const retroResource=path=>typeof standaloneSite==='string'?new URL(path,standaloneSite).href:path;
   const response=await fetch(retroResource('./retro/master-system.sms'),{signal:token.controller.signal});
   if(!response.ok)throw Error('Das Spielmodul fehlt.');
   const rom=await response.arrayBuffer();
   if(retroSession!==token)return;
   const bytes=new Uint8Array(rom);
   const segaHeader=[0x1ff0,0x3ff0,0x7ff0].some(offset=>
     'TMR SEGA'.split('').every((c,i)=>bytes[offset+i]===c.charCodeAt(0)));
   if(!segaHeader)throw Error('Das Spielmodul hat kein Master-System-Format.');
   token.rom=rom;
   const frame=document.createElement('iframe');
   token.frame=frame;
   frame.title='Master-System-Spiel';
   frame.hidden=true;
   frame.sandbox='allow-scripts';
   frame.src=retroResource('./retro-emulator.html?v=172');
   frame.addEventListener('load',()=>{
     if(retroSession!==token||!token.rom)return;
     frame.contentWindow.postMessage({type:'retro-prepare',rom:token.rom},'*',[token.rom]);
     token.rom=null;
   },{once:true});
   retroView.replaceChildren(frame);
 }catch(error){
   if(retroSession===token)retroStatus.textContent=error.message==='Failed to fetch'?'Das Spiel konnte nicht geladen werden.':error.message;
 }
}

function closeRetroCabinet(){
 retroSession?.controller.abort();
 retroSession=null;
 retroView.replaceChildren();
 if(retroPanel.open)retroPanel.close();
}

window.addEventListener('message',event=>{
 if(!retroSession?.frame||event.source!==retroSession.frame.contentWindow)return;
 if(event.data?.type==='retro-ready'){
   retroSession.ready=true;
   retroStart.disabled=false;
   retroStatus.textContent='1 DM Spielgeld pro Start.';
 }
 if(event.data?.type==='retro-error'){
   retroSession.ready=false;
   retroStart.disabled=true;
   retroStatus.textContent='Der Emulator konnte das Spiel nicht starten.';
 }
 if(event.data?.type==='retro-close')closeRetroCabinet();
});
retroStart.addEventListener('click',()=>{
 if(!retroSession?.ready||retroSession.paid)return;
 if(!payArcadeCredit('retro')){retroStatus.textContent='Du brauchst 1 DM Bargeld.';return;}
 retroSession.paid=true;
 retroStart.disabled=true;
 retroStatus.textContent='Starte am Titelbild mit Taste 1 oder X. Pfeile zum Steuern, X und Z für die Spielknöpfe.';
 retroPreview.hidden=true;
 retroSession.frame.hidden=false;
 retroSession.frame.contentWindow.postMessage({type:'retro-play'},'*');
 retroSession.frame.focus();
});
document.querySelector('#retro-close').addEventListener('click',closeRetroCabinet);
retroPanel.addEventListener('cancel',event=>{event.preventDefault();closeRetroCabinet();});
