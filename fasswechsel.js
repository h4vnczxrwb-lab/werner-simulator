'use strict';

const kegPanel=document.querySelector('#keg-game');
const kegView=document.querySelector('#keg-view');
const kegCtx=kegView.getContext?.('2d');
const kegStatus=document.querySelector('#keg-status');
const kegNext=document.querySelector('#keg-next');
const kegClose=document.querySelector('#keg-close');
const kegStep=document.querySelector('#keg-step');
const kegArt=new Image();
kegArt.src='./elkes-bierfass.png';
const kegReducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const kegOrderSeconds=7;
const kegRollSeconds=.56;
const kegLatchTolerance=.30;
const kegPourSeconds=2.7;
const kegPourMinimum=.72;
const kegPourMaximum=1;
const kegSteps={
 disconnect:['Zapfkopf lösen','Der Zapfkopf sitzt noch auf dem leeren Fass.'],
 roll:['Volles Fass heranrollen','Vorne wartet ein Bier. Roll das volle Fass unter den Schlauch.'],
 connect:['Zapfkopf einrasten','Drück, sobald der Zeiger im grünen Feld steht.'],
 ready:['Hahn auf','Die Biertulpe steht bereit. Ziel ist der markierte Bereich am Glas.'],
 pouring:['Hahn zu','Schließ den Hahn, sobald der Schaum die markierte Zone erreicht.'],
 result:['Fertig',''],
};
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
 setKegPhase('disconnect');
 kegPanel.hidden=false;
 renderKeg();
}
function setKegPhase(phase,t=performance.now()/1000){
 keg.phase=phase;
 keg.changedAt=t;
}
function renderKeg(){
 const [action,instruction]=kegSteps[keg.phase];
 kegNext.textContent=action;
 kegStatus.textContent=keg.result??instruction;
 const step=Object.keys(kegSteps).indexOf(keg.phase)+1;
 kegStep.textContent=step<=3?'Fass anschließen · Schritt '+step+' von 3':keg.timedOut?'Werner übernimmt':'Probeglas';
 kegClose.hidden=keg.phase==='result';
}
function finishKeg(helped){
 resetKeg();
 speak('Werner',helped?'Schnapp de Sheriff. Jetzt läuft’s wieder.':'So. Neues Fass dran. Was darf’s sein?',locationActions);
 refreshLocationMenu();
}
function updateKegLevel(t){
 keg.level=Math.max(0,(t-keg.changedAt)/kegPourSeconds);
}
function stopKegPour(t){
 updateKegLevel(t);
 const good=keg.level>=kegPourMinimum&&keg.level<=kegPourMaximum;
 keg.result=good?'Werner probiert: „So muss das aussehen!“':
   keg.level>kegPourMaximum?'Werner lacht: „Der Tresen wollte auch eins.“':'Werner: „Da ist noch Platz für Bier!“';
 setKegPhase('result',t);
 renderKeg();
}
function kegLatchPosition(t){
 const age=Math.max(0,t-keg.changedAt-kegRollSeconds);
 return Math.cos(age*Math.PI*2/1.65);
}
function checkKegOrder(t){
 if(!['roll','connect'].includes(keg.phase)||t<keg.deadline)return false;
 keg.timedOut=true;
 keg.takeoverPose=kegChangePose(keg.phase,t);
 keg.result='Werner: „Wie lang dauert’s dann noch? Komm, ich mach’s.“';
 setKegPhase('result',t);
 renderKeg();
 return true;
}
kegNext.addEventListener('click',()=>{
 if(!kegSteps[keg?.phase])return;
 const t=performance.now()/1000;
 if(checkKegOrder(t))return;
 if(keg.phase==='result'){finishKeg(!keg.timedOut);return;}
 if(keg.phase==='pouring'){
   playRoomSound('./fass-zapfkopf.wav',0,.52,1.3);
   stopKegPour(t);
   return;
 }
 prepareRoomAudio();
 if(keg.phase==='connect'){
   if(t-keg.changedAt<kegRollSeconds)return;
   if(Math.abs(kegLatchPosition(t))>kegLatchTolerance){
     kegStatus.textContent='Noch nicht eingerastet. Versuch’s nochmal, wenn der Zeiger im grünen Feld steht.';
     return;
   }
   keg.finishOffset=kegLatchPosition(t);
   countRankingSuccess('fass');
 }
 if(keg.phase==='disconnect')keg.deadline=t+kegOrderSeconds;
 playRoomSound(keg.phase==='roll'?'./fass-rollen.wav':'./fass-zapfkopf.wav',0,.78);
 const next={disconnect:'roll',roll:'connect',connect:'ready',ready:'pouring'};
 setKegPhase(next[keg.phase],t);
 renderKeg();
});
kegClose.addEventListener('click',()=>finishKeg(false));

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
   updateKegLevel(t);
   if(keg.level>1.3)stopKegPour(t);
 }
 checkKegOrder(t);
 if(kegCtx)drawKegScene(kegCtx,t);
}
function kegChangePose(phase,t){
 const age=t-keg.changedAt;
 const progress=kegReducedMotion.matches?1:smooth(age/kegRollSeconds);
 if(phase==='disconnect')return {swap:0,lift:0,side:0};
 if(phase==='roll')return {swap:0,lift:progress,side:57*progress};
 if(phase==='connect'){
   return {swap:progress,lift:1,side:57*(1-progress)+24*kegLatchPosition(t)*progress};
 }
 if(phase==='ready')return {swap:1,lift:1-progress,side:24*keg.finishOffset*(1-progress)};
 if(keg.timedOut){
   const {swap,lift,side}=keg.takeoverPose;
   return {swap:swap+(1-swap)*progress,lift:lift*(1-progress),side:side*(1-progress)};
 }
 return {swap:1,lift:0,side:0};
}

function drawKegScene(c,t){
 const rect=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(Math.round(x),Math.round(y),w,h);};
 const wall=c.createLinearGradient(0,0,0,240);
 wall.addColorStop(0,'#26212d');wall.addColorStop(.7,'#48333b');wall.addColorStop(1,'#36242c');
 rect(0,0,480,240,wall);
 for(let y=22;y<185;y+=32){
   rect(0,y,480,2,'#241e29');
   rect(0,y+2,480,1,'#594347');
   for(let x=(y%3)*26;x<480;x+=78)rect(x,y+3,2,29,'#312633');
 }
 const glow=c.createRadialGradient(242,71,8,242,71,191);
 glow.addColorStop(0,'#e7a76955');glow.addColorStop(1,'#e7a76900');
 rect(0,0,480,220,glow);
 rect(0,181,480,59,'#5d3c32');rect(0,181,480,3,'#9b694c');
 for(let y=188;y<240;y+=8){
   rect(0,y,480,1,'#453038');
   for(let x=(y%5)*42;x<480;x+=110)rect(x,y+1,19,1,'#784e3b');
 }
 rect(239,118,241,74,'#4a2d2b');rect(239,118,241,6,'#a67150');rect(241,125,239,2,'#6e473a');
 for(let x=255;x<480;x+=39)rect(x,128,2,58,'#36252d');
 rect(239,185,241,5,'#35232c');

 const age=t-keg.changedAt;
 const {swap,lift,side}=kegChangePose(keg.phase,t);
 const xOld=142-99*swap,xNew=42+100*swap;
 if(swap<.5){
   drawKegBarrel(c,rect,xNew,193,true);
   drawKegBarrel(c,rect,xOld,193,false);
 }else{
   drawKegBarrel(c,rect,xOld,193,false);
   drawKegBarrel(c,rect,xNew,193,true);
 }

 const liningUp=keg.phase==='connect'&&age>=kegRollSeconds;
 const latch=kegLatchPosition(t);
 const headX=142+side,headY=77-30*lift;
 c.lineCap='round';
 for(const [color,width] of [['#27232d',9],['#968474',5],['#c4a78a',2]]){
   c.beginPath();c.moveTo(headX+8,headY-1);
   c.bezierCurveTo(headX+38,headY-12,252,31,297,45);
   c.strokeStyle=color;c.lineWidth=width;c.stroke();
 }
 rect(headX-12,headY-2,24,10,'#b8b0a7');rect(headX-10,headY-3,20,3,'#e0caba');
 rect(headX-9,headY+8,18,3,'#776b68');
 rect(headX+4,headY-10,13,7,'#976647');rect(headX+6,headY-11,10,2,'#c89461');

 drawKegTap(c,rect,keg.phase==='pouring');
 if(!keg.timedOut&&['ready','pouring','result'].includes(keg.phase))drawKegGlass(c,rect,keg.level,keg.phase==='pouring',t);
 if(['roll','connect'].includes(keg.phase))drawKegOrder(c,rect,t,liningUp?latch:null);
}

function drawKegOrder(c,rect,t,latch){
 const left=Math.max(0,keg.deadline-t);
 rect(300,8,157,24,'#2b2029');
 c.textAlign='left';c.font='bold 9px monospace';c.fillStyle='#ffddb0';
 c.fillText('BESTELLUNG: 1 BIER',307,19);
 c.textAlign='right';c.fillText(Math.ceil(left)+' s',449,19);
 rect(307,23,142,4,'#533840');
 rect(307,23,142*left/kegOrderSeconds,4,left<=2?'#e98d67':'#e5b572');
 if(latch===null)return;
 rect(77,202,130,30,'#2b2029');
 c.textAlign='center';c.fillStyle='#ffddb0';c.fillText('ZAPFKOPF AUSRICHTEN',142,213);
 rect(90,219,104,6,'#735259');
 rect(142-52*kegLatchTolerance,219,104*kegLatchTolerance,6,'#a5c483');
 rect(141+52*latch,216,3,12,'#ffecbb');
}

function drawKegBarrel(c,rect,x,base,full){
 c.beginPath();c.ellipse(x,base,43,9,0,0,Math.PI*2);c.fillStyle='#25202b88';c.fill();
 if(kegArt.complete&&kegArt.naturalWidth){
   c.imageSmoothingEnabled=false;
   c.drawImage(kegArt,x-42,base-118,84,119);
 }else{
   const metal=c.createLinearGradient(x-40,0,x+40,0);
   metal.addColorStop(0,'#4a4b54');metal.addColorStop(.3,'#a2a3a0');metal.addColorStop(.7,'#5e626a');metal.addColorStop(1,'#a3a5a1');
   rect(x-40,base-103,80,96,metal);
   c.beginPath();c.ellipse(x,base-104,40,13,0,0,Math.PI*2);c.fillStyle='#b9b6aa';c.fill();
   for(const top of [-90,-47,-15])rect(x-40,base+top,80,4,'#a3a19b');
 }
 rect(x-23,base-63,46,16,full?'#c5a374':'#467070');
 c.fillStyle=full?'#4b322b':'#e6e5cb';c.font='bold 10px monospace';c.textAlign='center';
 c.fillText(full?'VOLL':'LEER',x,base-52);
}
function drawKegTap(c,rect,pouring){
 const steel=c.createLinearGradient(293,0,320,0);
 steel.addColorStop(0,'#6d6467');steel.addColorStop(.38,'#dcd0bc');steel.addColorStop(.62,'#9c8c84');steel.addColorStop(1,'#575059');
 rect(295,36,23,82,steel);rect(291,112,30,7,'#c4ad99');
 rect(307,49,60,10,'#b0a7a5');rect(309,49,51,2,'#e1d3bd');
 rect(355,55,12,16,'#a69b96');rect(361,59,3,8,'#d6c1a8');
 c.save();c.translate(350,52);c.rotate(pouring?.56:-.07);
 rect(-2,-24,5,21,'#c6ad94');rect(-5,-33,11,14,'#5b3731');rect(-3,-32,7,3,'#aa724d');
 c.restore();
 rect(326,118,68,4,'#8e7770');
 for(let x=330;x<392;x+=6)rect(x,119,4,1,'#484042');
}

function drawKegGlass(c,rect,level,pouring,t){
 const fill=Math.min(kegPourMaximum,level);
 const rim=76,bottom=111,height=bottom-rim;
 c.save();
 c.beginPath();c.moveTo(348,rim);
 c.bezierCurveTo(339,92,349,109,354,bottom);
 c.lineTo(367,bottom);c.bezierCurveTo(374,106,382,95,374,rim);c.closePath();
 c.fillStyle='#ffdcaf17';c.fill();c.strokeStyle='#eeddc5';c.lineWidth=1.5;c.stroke();
 c.clip();
 if(fill){
   const y=bottom-fill*height;
   const beer=c.createLinearGradient(345,0,377,0);
   beer.addColorStop(0,'#ba6e31');beer.addColorStop(.48,'#ecad59');beer.addColorStop(1,'#c6813d');
   rect(345,y,33,bottom-y,beer);rect(345,y,33,Math.min(5,bottom-y),'#f8e6bf');
   for(let i=0;i<5;i++){
     const bubbleY=bottom-2-((Math.floor(t*22)+i*7)%Math.max(1,Math.floor(bottom-y)));
     rect(352+i*4,bubbleY,1,1,'#f9d991');
   }
 }
 rect(350,82,1,13,'#fff5d989');
 c.restore();
 rect(359,111,3,6,'#ddc1a4');rect(351,117,19,1,'#ead2b2');
 if(pouring)rect(360,69,3,Math.max(2,bottom-fill*height-68),'#eabb76');
 if(level>1){
   rect(372,78,3,32,'#f4dbb5');
   rect(369,116,Math.min(26,(level-1)*63),3,'#d69d63');
 }
 rect(391,rim,7,height,'#513a41');
 rect(392,bottom-kegPourMaximum*height,5,(kegPourMaximum-kegPourMinimum)*height,'#b6ce91');
 if(level)rect(389,bottom-fill*height,10,2,'#ffecbb');
 c.font='bold 8px monospace';c.textAlign='left';c.fillStyle='#dac9a3';
 c.fillText('ZIEL',402,83);
}
