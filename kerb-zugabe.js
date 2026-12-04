'use strict';

const lastSongVotingTime=29*60+40;
const lastSongTime=29*60+55;
const grillOpen=document.querySelector('#kerb-grill-open');
const grillPanel=document.querySelector('#kerb-grill');
const grillView=document.querySelector('#kerb-grill-screen');
const grillCtx=grillView.getContext?.('2d');
const grillStatus=document.querySelector('#kerb-grill-status');
const grillStep=document.querySelector('#kerb-grill-step');
const grillAction=document.querySelector('#kerb-grill-action');
const grillAgain=document.querySelector('#kerb-grill-again');
const grillClose=document.querySelector('#kerb-grill-close');
const grillStart=document.querySelector('#kerb-grill-start');
const grillMustard=document.querySelector('#kerb-grill-mustard');
const grillStations=document.querySelector('#kerb-grill-stations');
const grillSlotButtons=[...grillStations.querySelectorAll('button')];
const grillSlotLabels=grillSlotButtons.map(button=>button.querySelector('span'));
const grillHud=document.querySelector('#kerb-grill-hud');
const grillTime=document.querySelector('#kerb-grill-time');
const grillScore=document.querySelector('#kerb-grill-score');
const grillShiftSeconds=90;
const grillBrownAt=4;
const grillBurnAt=8;
const grillSlotX=[41,61,81];
const grillRoundSeconds=2.4;
const grillTimingWindow=.5;
const grillHelp='Leg eine Wurst nach. Wende sie, bis beide Seiten braun sind. Dann ins Brötchen und Senf drauf.';
const lastSongButton=document.querySelector('#kerb-last-song');
let grill=null;
let lastSongVote=null,lastSongPlayed=false;

function readKerbDate(date,day){
 return date&&Object.hasOwn(kerbFlirts,date.name)&&Number.isInteger(date.day)&&date.day>=1&&date.day<=day&&
   Number.isInteger(date.hits)&&date.hits>=0&&date.hits<=16
     ?{name:date.name,day:date.day,hits:date.hits,met:date.met===true}:null;
}
function kerbReunionName(){
 const date=ledger.stories.kerbDate;
 return date?.day===ledger.day-1&&!date.met&&evening.minutes<lastCallFor()?date.name:null;
}
function drawKerbReunion(t){
 const name=kerbReunionName();
 if(!name||kerb.active)return;
 const i=kerbGuests.findIndex(guest=>guest.name===name);
 drawKerbPerson(kerbGuests[i],i,135,222,t,false,'none');
}
function openKerbReunion(){
 const name=kerbReunionName();
 if(!name||state.room!=='ground'||playerAsleep()||mustUseWc())return;
 const date=ledger.stories.kerbDate;
 const good=date.hits>=8;
 speak(name,good?'Na, heut wieder große Schritte?':'Heute trinken wir erst mal ein Bier. Da kannste wenigstens sitzen.',[
   ['Mich dazusetzen',()=>{
     date.met=true;
     storeLedger();
     speak(name,'Den Platz hab ich dir freigehalten.',locationActions);
   }],
   ['Über gestern lachen',()=>{
     date.met=true;
     storeLedger();
     speak(name,good?'Ich hab Holger erzählt, dass du Beine hast. Der hat’s mir glatt geglaubt.':
       'Wenn Werner fragt: Das lag am Fußboden, abgemacht?',locationActions);
   }],
 ]);
 actionsMenu.open=true;
}
function resetKerbEncore(){
 closeGrill();
 lastSongVote=null;
 lastSongPlayed=false;
}
function grillAvailable(){
 return kerbTalkAvailable()&&state.room==='ground'&&evening.minutes>=kerbGrillTime;
}
function grillMenu(){
 if(!grillAvailable())return;
 const options=[['Grillrunde · 90 Sekunden',openSoloGrill]];
 if(onlineGuest())options.push(['Zu zweit wenden und fangen',()=>startOnlineGame('grill')]);
 speak('Lissy','Am Grill ist was los! Beide Seiten schön braun, dann ins Brötchen und Senf drauf.',options);
 actionsMenu.open=true;
}
function openSoloGrill(){
 if(!grillAvailable())return;
 showGrill({local:true,start:null,slots:[null,null,null],bun:null,servedAt:null,served:0,burnt:0,done:false,message:grillHelp});
 advanceGrillShift(grill,performance.now()/1000);
 grillStart.focus({preventScroll:true});
}
function showGrill(game){
 dismissSceneActions();
 onlineMatch.hidden=true;
 if(kerbDance)closeKerbDance();
 grill=game;
 grillPanel.hidden=false;
 grillView.toggleAttribute('data-counter',game.local);
 grillView.setAttribute('aria-label',game.local?
   'Drei Grillplätze, Brötchen und Senf. Die Tasten unter dem Grill bieten dieselben Aktionen.' :
   'Grill, fliegende Bratwurst und Brötchen. Das grüne Feld zeigt den richtigen Zeitpunkt zum Wenden und Fangen.');
 grillHud.hidden=!game.local;
 grillStations.hidden=!game.local;
 grillStart.hidden=!game.local||game.start!==null;
 grillMustard.hidden=!game.local;
 grillAction.hidden=game.local;
 grillAgain.hidden=true;
}
function closeGrill(){
 grill=null;
 grillPanel.hidden=true;
}
function showOnlineGrill(session,prior){
 const game=session.game;
 if(game.winner!==null&&!grill)return;
 if(grill?.local||prior?.kind!=='grill'||!grill){
   if(game.winner!==null)return;
 }
 showGrill({...game,local:false,active:session.index===game.turn,
   start:session.eveningStart+game.start/1000});
}
function grillMove(t,timeout=false){
 const game=grill;
 if(!game||game.local||game.result||!timeout&&!game.active||t<game.start||t<(game.nextSend??0))return;
 game.nextSend=t+.75;
 sendOnlineDanceCommand({type:timeout?'grillTimeout':'grillAction',rev:game.rev});
}
function grillOutcome(result){
 return {
   success:'Lissy: „Genau ins Brötchen. Die geht raus!“',
   burnt:'Lissy: „Gefangen hast du sie. Schwarz ist sie trotzdem.“',
   dropped:'Lissy: „Die ist für euch. Den Gästen geb ich ’ne neue.“',
   cancelled:'Die Grilleinlage wurde beendet.',
 }[result];
}
function advanceGrill(t){
 const game=grill;
 if(!game)return;
 if(!grillAvailable()){closeGrill();return;}
 if(game.local){advanceGrillShift(game,t);return;}
 if(!game.result&&t>=game.start+grillRoundSeconds+.02)grillMove(t,true);
 const catchPhase=game.phase==='catch';
 const waiting=t<game.start;
 const buttonText=catchPhase?'Fangen':'Wenden';
 const step=game.result?'Lissys Urteil':catchPhase?'2 von 2 · Brötchen':'1 von 2 · Grill';
 if(grillStep.textContent!==step)grillStep.textContent=step;
 if(grillAction.textContent!==buttonText)grillAction.textContent=buttonText;
 grillAction.hidden=Boolean(game.result);
 grillAction.disabled=!game.active||waiting;
 const text=game.result?grillOutcome(game.result):
   game.active?(catchPhase?'Drück Fangen, sobald der Zeiger wieder im grünen Feld ist.':'Drück Wenden, sobald der Zeiger im grünen Feld ist.'):
     catchPhase?'Dein Mitspieler fängt.':'Dein Mitspieler wendet.';
 if(grillStatus.textContent!==text)grillStatus.textContent=text;
 if(grillCtx)drawGrillScene(grillCtx,game,t);
}

function grillHeat(slot,t){
 const heat=slot.heat.slice();
 heat[slot.side]+=Math.max(0,t-slot.since);
 return heat;
}

function grillSlotState(slot,t){
 if(!slot)return 'empty';
 const heat=grillHeat(slot,t);
 if(heat.some(side=>side>=grillBurnAt))return 'burnt';
 return heat.every(side=>side>=grillBrownAt)?'ready':'cooking';
}

function grillServing(game,t){
 return game.servedAt!==null&&t-game.servedAt<.7;
}

function currentGrillShift(t){
 if(!grill?.local||grill.start===null||grill.done||!grillAvailable())return null;
 if(t-grill.start>=grillShiftSeconds){
   advanceGrillShift(grill,t);
   return null;
 }
 return grill;
}

function useGrillSlot(index,t){
 const game=currentGrillShift(t);
 if(!game)return;
 const slot=game.slots[index];
 const status=grillSlotState(slot,t);
 if(status==='empty'){
   game.slots[index]={heat:[0,0],side:0,since:t,turnedAt:-Infinity};
   game.message='Frische Wurst liegt auf dem Rost.';
 }else if(status==='burnt'){
   game.slots[index]=null;
   game.burnt++;
   game.message='Die ist verbrannt. Auf dem Platz kannst du nachlegen.';
 }else if(status==='ready'){
   if(game.bun||grillServing(game,t)){
     game.message='Erst die Wurst im Brötchen mit Senf servieren.';
   }else{
     game.slots[index]=null;
     game.bun={from:grillSlotX[index],at:t};
     game.message='Wurst im Brötchen. Jetzt Senf drauf!';
   }
 }else{
   slot.heat=grillHeat(slot,t);
   slot.side=1-slot.side;
   slot.since=t;
   slot.turnedAt=t;
   game.message='Gewendet. Beide Seiten müssen braun sein.';
 }
 advanceGrillShift(game,t);
}

function mustardGrillRoll(t){
 const game=currentGrillShift(t);
 if(!game?.bun||t-game.bun.at<.24)return;
 game.bun=null;
 game.servedAt=t;
 game.served++;
 game.message='Mit Senf serviert. Die nächste bitte!';
 advanceGrillShift(game,t);
}

function advanceGrillShift(game,t){
 const remaining=game.start===null?grillShiftSeconds:Math.max(0,game.start+grillShiftSeconds-t);
 if(!remaining&&!game.done){
   game.done=true;
   const end=game.start+grillShiftSeconds;
   const burnt=game.burnt+game.slots.filter(slot=>grillSlotState(slot,end)==='burnt').length;
   const result=game.served===1?'1 Bratwurst serviert':game.served+' Bratwürste serviert';
   game.message='Lissy: „Feierabend am Grill!“ '+result+' · '+burnt+' verbrannt.';
   if(game.served)rankVictory('grill');
 }
 const active=game.start!==null&&!game.done;
 const step=game.done?'Lissys Bilanz':active?'Grillrunde läuft':'Grillrunde · beide Seiten braten';
 if(grillStep.textContent!==step)grillStep.textContent=step;
 const seconds=Math.ceil(remaining);
 const clock=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
 if(grillTime.textContent!==clock)grillTime.textContent=clock;
 const score='Serviert: '+game.served;
 if(grillScore.textContent!==score)grillScore.textContent=score;
 if(grillStatus.textContent!==game.message)grillStatus.textContent=game.message;
 const focusAgain=game.done&&grillAgain.hidden&&grillPanel.contains(document.activeElement);
 grillStart.hidden=game.start!==null;
 grillAgain.hidden=!game.done;
 grillMustard.disabled=!active||!game.bun||t-game.bun.at<.24;
 const sampleTime=game.done?game.start+grillShiftSeconds:t;
 for(const [index,button] of grillSlotButtons.entries()){
   const state=grillSlotState(game.slots[index],sampleTime);
   const label={empty:'Nachlegen',burnt:'Wegwerfen',ready:'Ins Brötchen',cooking:'Wenden'}[state];
   if(grillSlotLabels[index].textContent!==label)grillSlotLabels[index].textContent=label;
   button.disabled=!active;
   button.toggleAttribute('data-ready',state==='ready');
 }
 if(focusAgain)grillAgain.focus({preventScroll:true});
 if(grillCtx)drawGrillShift(grillCtx,game,sampleTime);
}

function grillFlight(elapsed){
 const travel=Math.max(0,Math.min(1,elapsed/(grillRoundSeconds/2)));
 if(travel===1){
   const pastBun=Math.max(0,elapsed-grillRoundSeconds/2);
   return [178+Math.min(38,60*pastBun),78+Math.min(34,75*pastBun**2),.34+pastBun*2];
 }
 return [57+121*travel,76-47*4*travel*(1-travel)+2*travel,travel*3.48];
}

function grillSausagePose(game,t){
 const elapsed=t-game.start;
 if(game.phase==='flip')return [57,76,0];
 if(!game.result)return grillFlight(elapsed);
 return game.result==='dropped'?[218,112,.28]:[178,78,0];
}

function grillRect(c,x,y,w,h,color){
 c.fillStyle=color;
 c.fillRect(Math.round(x),Math.round(y),w,h);
}

function grillPolygon(c,points,color){
 c.fillStyle=color;
 c.beginPath();
 c.moveTo(...points[0]);
 for(const point of points.slice(1))c.lineTo(...point);
 c.closePath();
 c.fill();
}

function buildGrillBackground(){
 const scene=document.createElement('canvas');
 scene.width=240;
 scene.height=135;
 const c=scene.getContext('2d');
 const rect=(x,y,w,h,color)=>grillRect(c,x,y,w,h,color);
 const glow=c.createLinearGradient(0,0,0,117);
 glow.addColorStop(0,'#2b252d');
 glow.addColorStop(.63,'#795446');
 glow.addColorStop(1,'#43323a');
 rect(0,0,240,135,glow);
 for(let x=0;x<240;x+=32){
   rect(x,16,2,94,'#3e2d36');
   rect(x+2,23,1,77,'#89604e');
 }
 // The scalloped Kerb awning shades the grill and serving counter.
 for(let i=0;i<12;i++){
   const x=i*20;
   const red=i%2===0;
   grillPolygon(c,[[x,0],[x+20,0],[x+20,14],[x+17,18],[x+3,18],[x,14]],red?'#8f4844':'#cfa77e');
   rect(x+1,0,18,3,red?'#a6594e':'#dfbb8a');
   rect(x+4,15,12,2,red?'#723835':'#b28b6e');
 }
 for(const x of [26,107,208]){
   rect(x,18,1,9,'#29222b');
   rect(x-3,26,7,5,'#edd19a');
   rect(x-4,29,9,1,'#e6a76c');
   const light=c.createRadialGradient(x,29,0,x,29,36);
   light.addColorStop(0,'#e9b46b6a');
   light.addColorStop(1,'#e9b46b00');
   rect(x-36,20,72,48,light);
 }
 rect(0,108,240,27,'#494048');
 rect(0,108,240,2,'#645053');
 for(let x=4;x<240;x+=18)rect(x,111,12,1,'#5d4b4d');

 // Rolled edges, grill bars, work shelves and the control panel of the gas grill.
 const fascia=c.createLinearGradient(0,84,0,105);
 fascia.addColorStop(0,'#939895');
 fascia.addColorStop(.24,'#c9cac0');
 fascia.addColorStop(.78,'#777c7d');
 fascia.addColorStop(1,'#9b9992');
 grillPolygon(c,[[26,103],[93,103],[105,113],[24,113]],'#7d8282');
 rect(26,112,74,2,'#b9b8ad');
 for(const x of [27,95]){
   rect(x,98,4,19,'#777c80');
   rect(x,99,1,16,'#c4c4b8');
 }
 rect(94,115,6,2,'#302c32');
 grillPolygon(c,[[24,109],[30,109],[33,112],[33,116],[31,118],[25,118],[22,115],[22,111]],'#282831');
 rect(25,112,4,4,'#56585a');
 rect(26,113,2,2,'#bebeb3');
 grillPolygon(c,[[91,78],[112,75],[112,96],[100,104],[91,103]],'#60666b');
 rect(27,83,74,21,fascia);
 for(let x=28;x<99;x+=4){
   for(let y=87;y<101;y+=4){
     rect(x+((y-87)%8===0?0:1),y,2,1,'#e1d8c12d');
     rect(x+1,y+1,2,1,'#454e562a');
   }
 }
 rect(27,103,74,2,'#d2cdc0');
 rect(100,84,1,19,'#4e5559');
 for(const x of [44,63,82]){
   rect(x-3,89,7,1,'#6d7476');
   grillPolygon(c,[[x-3,94],[x-1,92],[x+2,92],[x+4,94],[x+4,98],[x+2,100],[x-1,100],[x-3,98]],'#292a30');
   rect(x,93,1,5,'#838684');
 }
 rect(31,92,3,3,'#703e3b');
 rect(32,92,2,1,'#d27a64');
 grillPolygon(c,[[14,66],[105,66],[120,81],[6,81]],'#b6b7b0');
 grillPolygon(c,[[32,67],[89,67],[100,81],[25,81]],'#33343b');
 for(let i=0;i<22;i++){
   const x=33+i*2.52,y=67;
   grillPolygon(c,[[x,y],[x+1,y],[x+1+(i-10)*.45,81],[x+(i-10)*.45,81]],i%4===0?'#c3c0b5':'#81888a');
 }
 rect(32,66,57,1,'#e4dfd1');
 for(let i=0;i<6;i++){
   rect(10+i*2,76-i,12,1,'#d8d6ca');
   rect(101-i,79-i,14,1,'#dedbd0');
 }
 grillPolygon(c,[[6,81],[120,81],[118,85],[8,85]],'#777b80');
 rect(8,82,110,1,'#ddd7c8');
 rect(12,84,13,1,'#565f67');
 rect(103,84,13,1,'#565f67');

 // Counter, paper tray, and a basket of spare rolls.
 grillPolygon(c,[[131,82],[223,82],[236,94],[128,94]],'#ba8861');
 rect(128,94,108,6,'#6f453a');
 rect(133,100,100,16,'#50353a');
 rect(139,101,87,12,'#7c5145');
 for(let x=143;x<229;x+=14)rect(x,102,2,11,'#69423c');
 rect(132,94,103,1,'#e6ae79');
 grillPolygon(c,[[156,78],[193,78],[201,88],[153,90]],'#f5dfb8');
 rect(157,87,40,1,'#c8996e');
 grillPolygon(c,[[202,73],[222,73],[225,81],[222,86],[204,86],[200,81]],'#6b453a');
 for(let i=0;i<3;i++){
   const x=203+6*i;
   rect(x,73+(i%2),6,7,'#d79751');
   rect(x+1,72+(i%2),4,2,'#edbb75');
   rect(x+3,74,1,3,'#9b5b39');
 }
 for(let x=203;x<223;x+=3)rect(x,81,1,4,'#a16a49');
 rect(201,80,23,1,'#d4975d');
 return scene;
}

let grillBackground=null;
function drawGrillSausage(c,x,y,angle,state,scale=1,face=1){
 const palette={
   raw:['#71645d','#c2b5a2','#f4e3c9','#a89983'],
   warming:['#85634d','#c99a72','#edd4ad','#a67553'],
   roasted:['#60392d','#bc703c','#f0b879','#7f422e'],
   burnt:['#302327','#604a40','#8d6b53','#41312e'],
 }[state];
 const [edge,skin,light,marks]=palette;
 c.save();
 c.translate(Math.round(x),Math.round(y));
 c.rotate(angle);
 c.scale(scale,scale*face);
 grillPolygon(c,[[-17,0],[-15,-4],[-11,-6],[-4,-7],[4,-7],[12,-5],[16,-3],[18,1],
   [16,3],[13,4],[8,3],[2,1],[-5,1],[-10,3],[-14,4],[-17,3]],edge);
 grillPolygon(c,[[-15,0],[-11,-4],[-5,-6],[4,-6],[11,-4],[15,-2],[16,1],
   [13,2],[8,1],[2,0],[-5,0],[-11,2],[-14,3],[-15,2]],skin);
 grillPolygon(c,[[-13,-1],[-7,-4],[-2,-5],[4,-5],[11,-3],[13,-1],[9,-1],
   [3,-3],[-4,-3],[-10,0]],light);
 const rect=(dx,dy,w,h,color)=>grillRect(c,dx,dy,w,h,color);
 if(state==='raw'||state==='warming'){
   for(const [dx,dy] of [[-12,0],[-8,-2],[-4,-4],[-2,-2],[1,-5],[4,-3],[8,-2],[11,-1],[14,0]])rect(dx,dy,1,1,marks);
 }else{
   for(const [dx,dy,w,h] of [[-13,1,3,1],[-10,-2,2,3],[-6,-4,2,3],[-2,-3,2,3],[3,-5,2,4],[7,-3,2,3],[11,-1,3,2]]){
     rect(dx,dy,w,h,marks);
     rect(dx+1,dy-1,1,1,edge);
   }
 }
 c.restore();
}

function drawGrillBase(c,t){
 grillBackground??=buildGrillBackground();
 c.save();
 c.imageSmoothingEnabled=false;
 c.drawImage(grillBackground,0,0,480,270);
 c.scale(2,2);
 const rect=(x,y,w,h,color)=>grillRect(c,x,y,w,h,color);
 for(let i=0;i<4;i++){
   const life=(t*.67+i*.26)%1;
   const x=36+i*12+Math.sin(life*6+i)*4,y=72-25*life;
   c.globalAlpha=(1-life)*.42;
   rect(x,y,4+4*life,2,'#f1ceb3');
   rect(x+1,y-2,3+3*life,2,'#c8a9a0');
 }
 c.globalAlpha=1;
}

function drawGrillBun(c,front){
 if(front){
   grillPolygon(c,[[162,82],[167,80],[190,80],[195,82],[191,86],[167,87]],'#bc7c45');
   grillRect(c,168,81,22,1,'#efbb7a');
   return;
 }
 grillPolygon(c,[[162,82],[164,76],[172,74],[185,74],[193,78],[196,82],[191,87],[167,87]],'#7b4538');
 grillPolygon(c,[[164,82],[167,76],[175,75],[185,75],[193,79],[193,83],[189,86],[168,86]],'#e0a557');
 grillRect(c,168,76,20,3,'#f3d09a');
 grillRect(c,172,78,18,2,'#9f5d38');
}

function drawGrillShift(c,game,t){
 drawGrillBase(c,t);
 const rect=(x,y,w,h,color)=>grillRect(c,x,y,w,h,color);
 for(const [index,slot] of game.slots.entries()){
   const x=grillSlotX[index],state=grillSlotState(slot,t);
   rect(x-7,105,14,9,'#3b3138');
   if(!slot){
     rect(x-4,109,8,1,'#a89282');
     continue;
   }
   const heat=grillHeat(slot,t);
   const browning=heat[slot.side];
   const color=state==='burnt'?'burnt':browning>=grillBrownAt?'roasted':browning>=2?'warming':'raw';
   const turn=Math.min(1,(t-slot.turnedAt)/.28);
   const lift=6*Math.sin(Math.PI*turn);
   drawGrillSausage(c,x,74-lift,-.68,color,.54,Math.max(.22,Math.abs(Math.cos(Math.PI*turn))));
   if(state==='ready'){
     rect(x-7,105,14,9,'#5e754f');
     rect(x-6,106,12,1,'#afcc88');
   }
   for(const [side,value] of heat.entries()){
     rect(x-5,107+side*3,10,2,'#716052');
     const shade=value>=grillBurnAt?'#de775c':value>=grillBrownAt?'#c3d98f':'#e5af7a';
     const progress=Math.min(1,value/grillBrownAt);
     if(progress>0)rect(x-5,107+side*3,10*progress,2,shade);
   }
 }
 drawGrillBun(c,false);
 const serving=grillServing(game,t);
 const transfer=game.bun?Math.min(1,(t-game.bun.at)/.24):1;
 if(game.bun&&transfer<1){
   drawGrillSausage(c,game.bun.from+(178-game.bun.from)*transfer,74+4*transfer-15*Math.sin(Math.PI*transfer),
     -.68*(1-transfer),'roasted',.54+.46*transfer);
 }else if(game.bun||serving){
   drawGrillSausage(c,178,78,0,'roasted');
   drawGrillBun(c,true);
 }
 if(serving){
   const length=Math.min(1,(t-game.servedAt)/.25);
   c.beginPath();c.moveTo(165,77);c.quadraticCurveTo(170,70,178,73);c.quadraticCurveTo(186,70,192,77);
   c.strokeStyle='#f9d55f';c.lineWidth=1.6;c.lineCap='round';
   c.setLineDash([Math.max(.01,33*length),40]);c.stroke();c.setLineDash([]);
 }
 // The mustard bottle doubles as a click target on the serving counter.
 rect(214,80,11,14,'#5b402d');
 rect(215,79,9,13,'#c38b37');
 rect(216,82,2,8,'#efd16f');
 rect(217,76,5,4,'#ecd578');
 rect(219,73,2,3,'#f2dfa0');
 if(game.bun&&transfer===1){
   rect(211,77,2,10,'#f6d26a');
   rect(226,77,2,10,'#f6d26a');
 }
 c.restore();
}

function drawGrillScene(c,game,t){
 drawGrillBase(c,t);
 const rect=(x,y,w,h,color)=>grillRect(c,x,y,w,h,color);
 const elapsed=t-game.start;
 const catchPhase=game.phase==='catch';
 const waiting=elapsed<0;
 const timing=!waiting&&Math.abs(elapsed-grillRoundSeconds/2)<=grillTimingWindow;
 const ready=timing&&!game.result&&game.active;
 if(catchPhase&&!game.result&&waiting){
   const lift=Math.max(0,Math.min(1,1+elapsed/.8));
   grillPolygon(c,[[29,96],[26,93],[53,77],[59,77],[58,81]],'#e0c3a5');
   rect(24,92-lift*2,9,3,'#713e37');
 }
 if(ready){
   const [x,y]=catchPhase?[178,82]:[57,76];
   rect(x-20,y-8,5,2,'#cfe8a6');rect(x+15,y-8,5,2,'#cfe8a6');
   rect(x-20,y+7,5,2,'#cfe8a6');rect(x+15,y+7,5,2,'#cfe8a6');
 }
 const caught=game.result==='success'||game.result==='burnt';
 const [x,y,angle]=grillSausagePose(game,t);
 drawGrillBun(c,false);
 const sausageState=!catchPhase||waiting?'raw':game.good?'roasted':'burnt';
 drawGrillSausage(c,x,y,angle,sausageState);
 if(caught)drawGrillBun(c,true);
 rect(17,119,206,13,'#392c33');
 rect(22,123,196,5,'#6b4d4d');
 const first=22+196*(.5-grillTimingWindow/grillRoundSeconds);
 rect(first,123,196*2*grillTimingWindow/grillRoundSeconds,5,ready?'#c5df9e':'#749574');
 if(!game.result){
   const progress=Math.max(0,Math.min(1,elapsed/grillRoundSeconds));
   rect(21+196*progress,121,3,9,'#fff0c8');
 }
 c.restore();
}

grillPanel.addEventListener('keydown',event=>{
 if(event.target!==grillPanel||!['Enter',' '].includes(event.key))return;
 event.preventDefault();
 if(!event.repeat)grillMove(performance.now()/1000);
});
grillOpen.addEventListener('click',grillMenu);
grillAction.addEventListener('click',()=>grillMove(performance.now()/1000));
grillAction.addEventListener('keydown',event=>{if(event.repeat)event.preventDefault();});
grillStart.addEventListener('click',()=>{
 if(!grill?.local||grill.start!==null||!grillAvailable())return;
 grill.start=performance.now()/1000;
 advanceGrillShift(grill,grill.start);
 grillSlotButtons[0].focus({preventScroll:true});
});
grillSlotButtons.forEach((button,index)=>{
 button.addEventListener('click',()=>useGrillSlot(index,performance.now()/1000));
 button.addEventListener('keydown',event=>{if(event.repeat)event.preventDefault();});
});
grillMustard.addEventListener('click',()=>mustardGrillRoll(performance.now()/1000));
grillView.addEventListener('click',event=>{
 if(!grill?.local)return;
 const bounds=grillView.getBoundingClientRect();
 const x=(event.clientX-bounds.left)*240/bounds.width,y=(event.clientY-bounds.top)*135/bounds.height;
 const t=performance.now()/1000;
 if(x>=31&&x<91&&y>=61&&y<=115)useGrillSlot(Math.floor((x-31)/20),t);
 else if(x>=204&&x<=231&&y>=68&&y<=99)mustardGrillRoll(t);
});
grillAgain.addEventListener('click',()=>{if(grill?.local&&grill.done)openSoloGrill();});
grillClose.addEventListener('click',()=>{
 if(grill&&!grill.local&&!grill.result)sendOnlineDanceCommand({type:'forfeit',rev:grill.rev});
 closeGrill();
});

function songVotingOpen(){
 return kerb.active&&state.room==='ground'&&evening.minutes>=lastSongVotingTime&&evening.minutes<lastSongTime;
}
function lastSongMenu(){
 if(!songVotingOpen())return;
 const voted=onlineSession?onlineSession.lastSong?.vote:lastSongVote;
 if(voted!=null){
   speak('Lissy','Dein Vorschlag ist '+danceTracks[voted].title+'. Um 5:55 leg ich auf.',locationActions);
   return;
 }
 speak('Lissy','Was soll als letztes Lied laufen? Bei Gleichstand such ich aus.',danceTracks.map((track,index)=>[
   track.title+' – '+track.artist,()=>voteLastSong(index),
 ]));
 actionsMenu.open=true;
}
function voteLastSong(index){
 if(!songVotingOpen()||!danceTracks[index])return;
 if(onlineSession){
   if(onlineSession.lastSong?.vote!=null)return;
   sendOnlineSongVote(index);
 }else{
   if(lastSongVote!==null)return;
   lastSongVote=index;
 }
 speak('Lissy','Alles klar, '+danceTracks[index].title+' ist dein Vorschlag.',locationActions);
}
lastSongButton.addEventListener('click',lastSongMenu);
function playKerbFinale(t){
 if(lastSongPlayed||!kerb.active||state.room!=='ground'||evening.minutes<lastSongTime||evening.minutes>=closingTimeFor())return;
 const track=onlineSession?onlineSession.lastSong?.track:lastSongVote??0;
 if(track==null)return;
 lastSongPlayed=true;
 if(kerbDance)closeKerbDance();
 if(!kerbMusicMuted)startStereo(t,track);
 showPubRemark('Lissy','Letztes Lied: '+danceTracks[track].title+'. Um sechs ist Schluss!',t,4.5);
 const record=kerbActivityState();
 const partner=Object.keys(record.talks).find(name=>record.talks[name].danced);
 if(partner)queuePubReaction(partner,'Komm, für das letzte Lied reicht’s noch!',t,4.6);
}
function advanceKerbEncore(t){
 if(grillOpen.hidden===grillAvailable())grillOpen.hidden=!grillAvailable();
 if(lastSongButton.hidden===songVotingOpen())lastSongButton.hidden=!songVotingOpen();
 advanceGrill(t);
 playKerbFinale(t);
}
