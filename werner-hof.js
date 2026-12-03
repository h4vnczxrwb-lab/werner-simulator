'use strict';

const pubYardUp=document.querySelector('#pub-yard-up');
const pubYardMen=document.querySelector('#pub-yard-men');
const pubYardWomen=document.querySelector('#pub-yard-women');
const pubYardBenchButton=document.querySelector('#pub-yard-bench');
const pubYardScene=document.querySelector('#pub-yard-scene');
const pubYardPaint=pubYardScene.getContext('2d');
const pubYardMotion=matchMedia('(prefers-reduced-motion: reduce)');
const pubYardBenchArt=new Image();
pubYardBenchArt.src='./kerb-bierbank.png?v=285';
const pubYardBench={x:153,y:190,w:69,h:25};
const pubYardGuests=[
 [3,148,185,21,-1],[0,203,188,23,1],[7,119,197,25,1],[1,137,198,26,-1],
 [4,229,199,27,-1],[5,244,207,28,1],[2,104,219,31,-1],[6,127,226,32,1],
 [0,250,224,32,1],[3,230,232,34,-1],
];
const pubYardPlayerStart=[165,227];
const pubYardStairArrival=[145,188];
const pubYardWcArrival=[165,194];
const pubYardPaths={
 wc1:[[160,185],[158,181]],
 wc2:[[170,188],[174,181]],
 up:[[140,190],[137,181]],
 front:[[118,232],[60,232],[8,238]],
};
let pubYardFrame=null,pubYardWalk=null,pubYardEnteredAt=0;
let pubYardPosition=pubYardPlayerStart,pubYardAfterWc=null;

function hidePubYardControls(){
 pubYardMen.hidden=pubYardWomen.hidden=pubYardUp.hidden=pubYardBenchButton.hidden=true;
}

function resetPubYard(){
 cancelAnimationFrame(pubYardFrame);
 pubYardFrame=null;
 pubYardWalk=null;
 hidePubYardControls();
 pubYardScene.hidden=true;
 pubYardPosition=pubYardPlayerStart;
 pubYardAfterWc=null;
}
function showPubYardEntrances(words){
 setVillageScene(playerName(),words,'Herren-WC',walkToPubYardMen,['Damen-WC',walkToPubYardWomen]);
 pubYardMen.hidden=pubYardWomen.hidden=false;
 pubYardUp.hidden=pubClosedForNight()||mustUseWc();
}
function visitPubYard(position=pubYardPlayerStart,afterWc=null){
 if(pubClosedForNight()&&!mustUseWc())setVillageScene(playerName(),'Die Kneipe ist zu. Ich gehe heim.',homeDayLabel,finishDayHome);
 else showPubYardEntrances(mustUseWc()?'Ich muss aufs WC.':position===pubYardPlayerStart&&kerb.active?
   'Ei, heut steht ja die halbe Kerb im Hof!':'Vor mir sind die WC-Türen. Links daneben geht’s wieder hoch zum Werner.');
 pubYardPosition=position;
 pubYardAfterWc=afterWc;
 pubYardEnteredAt=performance.now();
 pubYardScene.hidden=false;
 pubYardFrame=requestAnimationFrame(drawPubYard);
}
function walkToPubYardMen(){walkToPubYardWc('wc1','Zum Herren-WC.');}
function walkToPubYardWomen(){walkToPubYardWc('wc2','Zum Damen-WC.');}
function walkToPubYardWc(room,words){
 if(pubClosedForNight()&&!mustUseWc()){openVillageRoute();return;}
 walkAcrossPubYard(room,words,()=>enterPubYardWc(room));
}
function walkToPubYardBackDoor(){
 if(mustUseWc()){showPubYardEntrances('Ich muss erst aufs WC.');return;}
 if(pubClosedForNight()){openVillageRoute();return;}
 walkAcrossPubYard('up','Ich geh die Treppe hoch zum Werner.',enterPubFromYard);
}
function walkAroundPubFront(){
 if(mustUseWc())return;
 walkAcrossPubYard('front','Ich gehe vorne herum.',returnToWernerStreet);
}
function walkAcrossPubYard(key,words,arrive){
 if(pubYardWalk||pubYardScene.hidden||!villageDialog.open||state.room!=='street'||playerAsleep())return;
 const detour=kerb.active&&key!=='front'&&pubYardPosition[1]>=218?[[146,219],[147,194]]:[];
 pubYardWalk={start:performance.now(),plan:walkPlan([pubYardPosition,...detour,...pubYardPaths[key]],65),arrive};
 setVillageScene(playerName(),words);
}
function inspectPubYardBench(){
 if(!kerb.active||pubYardWalk||pubYardScene.hidden||!villageDialog.open)return;
 openQuestItemDetail('kerb-bierbank-gravur.png','Gravur auf der Bierbank','Grünewald war hier');
}
function drawPubYardBench(){
 const {x,y,w,h}=pubYardBench;
 pubYardPaint.fillStyle='#261e2380';
 pubYardPaint.beginPath();
 pubYardPaint.ellipse(x+w*.48,y+h*.94,w*.45,3.8,0,0,Math.PI*2);
 pubYardPaint.fill();
 if(pubYardBenchArt.complete&&pubYardBenchArt.naturalWidth)pubYardPaint.drawImage(pubYardBenchArt,x,y,w,h);
}
function drawPubYard(now){
 if(!villageDialog.open||pubYardScene.hidden)return;
 const elapsed=(now-pubYardEnteredAt)/1000;
 const motion=pubYardWalk;
 const walk=motion?Math.min(1,(now-motion.start)/1000/motion.plan.duration):0;
 const [x,y]=motion?along(motion.plan,walk):pubYardPosition;
 const nextX=motion?along(motion.plan,Math.min(1,walk+.05))[0]:x;
 pubYardPaint.clearRect(0,0,pubYardScene.width,pubYardScene.height);
 pubYardPaint.imageSmoothingEnabled=false;
 const benchHidden=!kerb.active||Boolean(motion);
 if(pubYardBenchButton.hidden!==benchHidden)pubYardBenchButton.hidden=benchHidden;
 const people=kerb.active?pubYardGuests.map(([i,x,y,h,face],k)=>{
   const sway=pubYardMotion.matches?0:Math.sin(elapsed*.9+k);
   return {art:kerbGuestArt,cell:[(i%4)*24,Math.floor(i/4)*48,24,48],x:x+sway*(k%3===0?7:2),y,h,face};
 }):[];
 const player=characterArt[playerName()];
 people.push({art:player,cell:[0,0,player.naturalWidth,player.naturalHeight],x,
   y:y-(motion&&!pubYardMotion.matches?Math.abs(Math.sin(now*.023))*1.4:0),
   h:35+(y-227)*.34,face:nextX<x?-1:1});
 if(kerb.active)people.push({bench:true,y:pubYardBench.y+pubYardBench.h});
 for(const {art,cell,x,y,h,face,bench} of people.sort((a,b)=>a.y-b.y)){
   if(bench){drawPubYardBench();continue;}
   if(!art.complete||!art.naturalWidth)continue;
   const width=cell[2]*h/cell[3];
   pubYardPaint.save();
   pubYardPaint.translate(Math.round(x),Math.round(y));
   pubYardPaint.scale(face,1);
   pubYardPaint.drawImage(art,...cell,-Math.round(width/2),-Math.round(h),Math.round(width),Math.round(h));
   pubYardPaint.restore();
 }
 if(motion&&(walk>=1||pubYardMotion.matches)){motion.arrive();return;}
 pubYardFrame=requestAnimationFrame(drawPubYard);
}
function enterPubYardWc(room){
 if(state.room!=='street'||playerAsleep()||!villageDialog.open)return;
 const afterWc=pubYardAfterWc;
 villageDialog.close();
 state.returnNode='frontYard';
 state.room='basement';
 placeTim(room==='wc2'?'wcDoor2':'wcDoor1');
 updateCamera(0,true);
 refresh();
 storeLedger();
 speak(playerName(),room==='wc2'?'Hier ist das Damen-WC.':'Hier ist das Herren-WC.',restroomActions(room));
 afterWc?.(room);
}
function enterPubFromYard(){
 if(state.room!=='street'||playerAsleep()||!villageDialog.open)return;
 if(mustUseWc()){pubYardWalk=null;visitPubYard(pubYardPosition,pubYardAfterWc);return;}
 if(pubClosedForNight()){
   pubYardWalk=null;
   visitPubYard();
   return;
 }
 villageDialog.close();
 state.room='ground';
 restoreStreetVisit(false);
 evening.smoke=null;
 placeTim('stairs');
 updateCamera(0,true);
 refresh();
 if(shouldWarnDirtyHands()){
   ledger.wcWarned=true;
   speak('Lissy','Hast du dir nicht die Hände gewaschen? Du Sau!',foyerActions);
 }else speak(playerName(),'Wieder oben im Gang.',foyerActions);
 storeLedger();
 actionsMenu.open=true;
}
function showPubYardFromInside(position,afterWc=null){
 state.room='street';
 placeTim('frontYard');
 refresh();
 storeLedger();
 speakStreet(playerName(),'Wieder im Hof.');
 showVillagePlace(villagePlaces.pubYard,()=>visitPubYard(position,afterWc));
}
function returnToPubYard(){
 if(state.room!=='basement'||playerAsleep()||mustUseWc())return;
 showPubYardFromInside(pubYardWcArrival);
}
function leavePubThroughBackDoor(){
 if(state.room!=='ground'||playerAsleep()||mustUseWc())return;
 if(evening.order&&!evening.order.guest&&evening.order.payment!=='gift'&&evening.order.phase!=='return'){
   speak(playerName(),'Ich warte noch auf meine Bestellung.',foyerActions);
   return;
 }
 travel('stairs',()=>{
   restoreStreetVisit(true);
   showPubYardFromInside(pubYardStairArrival);
 });
}
pubYardMen.addEventListener('click',walkToPubYardMen);
pubYardWomen.addEventListener('click',walkToPubYardWomen);
pubYardUp.addEventListener('click',walkToPubYardBackDoor);
pubYardBenchButton.addEventListener('click',inspectPubYardBench);
