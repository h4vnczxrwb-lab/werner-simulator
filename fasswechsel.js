'use strict';

const kegPanel=document.querySelector('#keg-game');
const kegView=document.querySelector('#keg-view');
const kegCtx=kegView.getContext?.('2d');
const kegStatus=document.querySelector('#keg-status');
const kegNext=document.querySelector('#keg-next');
let keg=null;

const beerKegPortions=64,beerOrderThreshold=18;
function checkedBeerSupply(saved,day,phase){
 const ordered=phase==='erledigt'&&Number.isSafeInteger(saved?.ordered)&&saved.ordered>=1&&saved.ordered<=day?saved.ordered:0;
 const portions=Number.isSafeInteger(saved?.portions)&&saved.portions>=0&&saved.portions<=beerKegPortions
   ?saved.portions:phase==='erledigt'?beerKegPortions:8;
 return ordered&&ordered<day?{portions:beerKegPortions,ordered:0,told:false}:
   {portions,ordered,told:ordered===day&&saved?.told===true};
}
function draftBeerPortions(key,fill){
 if(key==='massbier')return 3;
 if(key==='machine'&&fill==='beer')return 3;
 return key==='beer'||key==='pepperbeer'?1:0;
}
function useBeerSupply(portions){
 if(!portions)return;
 const {beerSupply,gralleErrand}=ledger.stories;
 beerSupply.portions=Math.max(0,beerSupply.portions-portions);
 if(gralleErrand==='erledigt'&&beerSupply.portions<=beerOrderThreshold&&!beerSupply.ordered)beerSupply.ordered=ledger.day;
}
function resetKeg(){keg=null;kegPanel.hidden=true;}
function kegBlocksBeer(t,retry){
 if(!keg&&evening.minutes>=22*60&&ledger.stories.kegCheckDay!==ledger.day){
   ledger.stories.kegCheckDay=ledger.day;
   storeLedger();
   if(Math.random()<1/12)keg={phase:'empty',expires:t+40,level:0};
 }
 if(!kegPanel.hidden)return true;
 if(keg?.phase!=='empty')return false;
 speak('Werner','Ei, da kommt nur noch Schaum. Das Fass ist leer.',[
   ...gralleErrandActions().map(([label,action])=>[label,()=>travel('stools',action)]),
   ['Beim Fasswechsel helfen',()=>travel('stools',openKeg)],
   ['Werner machen lassen',()=>{finishKeg(false);retry();}],
 ]);
 actionsMenu.open=true;
 return true;
}
function openKeg(){
 if(keg?.phase!=='empty'||!readyAt('stools')||host()!=='Werner')return;
 keg.phase='disconnect';
 kegPanel.hidden=false;
 renderKeg();
}
function renderKeg(){
 const steps={
   disconnect:['Mach zuerst den Zapfkopf vom leeren Fass los.','Zapfkopf lösen'],
   roll:['Das leere Fass beiseite und das volle ran.','Volles Fass heranrollen'],
   connect:['Setz den Zapfkopf gerade aufs volle Fass.','Zapfkopf einrasten'],
   ready:['Probeglas drunter. Schließ den Hahn, sobald das Glas fast voll ist.','Hahn auf'],
   pouring:['Jetzt aufs Glas achten.','Hahn zu'],
   result:[keg.result,'Fertig'],
 };
 [kegStatus.textContent,kegNext.textContent]=steps[keg.phase];
}
function finishKeg(helped){
 resetKeg();
 speak('Werner',helped?'Schnapp de Sheriff. Jetzt läuft’s wieder.':'So. Neues Fass dran. Was darf’s sein?',locationActions);
 refreshLocationMenu();
}
function stopKegPour(){
 if(keg.level>=.72&&keg.level<=1)countRankingSuccess('fass');
 keg.result=keg.level>=.72&&keg.level<=1
   ?'Werner probiert: „So muss das aussehen!“'
   :keg.level>1?'Werner lacht: „Der Tresen wollte auch eins.“':'Werner: „Da ist noch Platz für Bier!“';
 keg.phase='result';
 renderKeg();
}
kegNext.addEventListener('click',()=>{
 if(!keg)return;
 const next={disconnect:'roll',roll:'connect',connect:'ready',ready:'pouring'};
 if(keg.phase==='result'){finishKeg(true);return;}
 if(keg.phase==='pouring'){stopKegPour();return;}
 keg.phase=next[keg.phase];
 if(keg.phase==='pouring')keg.pourAt=performance.now()/1000;
 renderKeg();
});
document.querySelector('#keg-close').addEventListener('click',()=>finishKeg(false));
function paintKeg(t){
 if(!keg)return;
 if(kegPanel.hidden){
   if(keg.phase==='empty'&&t>=keg.expires){
     resetKeg();
     if(state.room==='ground'&&host()==='Werner')showPubRemark('Werner','So, neues Fass. Jetzt läuft’s wieder.',t,5);
     refreshLocationMenu();
   }
   return;
 }
 if(keg.phase==='pouring'){
   keg.level=(t-keg.pourAt)/2.7;
   if(keg.level>1.3)stopKegPour();
 }
 if(!kegCtx)return;
 const c=kegCtx;
 const rect=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h);};
 const oval=(x,y,rx,ry,fill)=>{
   c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();
 };
 rect(0,0,360,174,'#302530');rect(0,141,360,33,'#624436');
 for(let i=0;i<360;i+=40)rect(i,146,33,2,'#825840');
 oval(110,146,56,8,'#382b31');
 rect(65,64,90,75,'#667579');oval(110,64,45,12,'#b5bdaf');
 oval(110,139,45,9,'#667579');rect(72,73,9,65,'#99a5a0');
 for(const y of [81,122])rect(65,y,90,5,'#c7c7b6');
 rect(80,94,58,18,'#cfb37d');c.fillStyle='#552f21';c.font='bold 11px monospace';
 c.fillText(['disconnect','roll'].includes(keg.phase)?'LEER':'BIER',95,107);
 const coupled=['disconnect','ready','pouring','result'].includes(keg.phase);
 rect(coupled?101:154,51,18,8,'#ddd2ba');rect(coupled?107:160,42,6,9,'#9b795a');
 rect(218,32,58,8,'#b3b0a7');rect(269,40,7,17,'#b3b0a7');rect(223,17,6,15,'#926a52');
 if(coupled&&keg.phase!=='disconnect'){
   const level=Math.min(1,keg.level),amount=Math.floor(level*57);
   rect(246,66,51,65,'#81675d');
   if(amount){rect(250,126-amount,43,amount,'#cf8635');rect(250,126-amount,43,5,'#f3d9ac');}
   rect(246,65,3,68,'#e1cab0');rect(294,65,3,68,'#e1cab0');rect(246,130,51,3,'#e1cab0');
   if(keg.phase==='pouring')rect(271,57,3,Math.max(7,69-amount),'#e3ac60');
 }
}
