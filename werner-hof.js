'use strict';

const pubYardBackDoor=document.querySelector('#pub-yard-back-door');
const pubYardWc=document.querySelector('#pub-yard-wc');
const pubYardScene=document.querySelector('#pub-yard-scene');
const pubYardPaint=pubYardScene.getContext('2d');
const pubYardMotion=matchMedia('(prefers-reduced-motion: reduce)');
const pubYardGuests=[
 [3,148,185,21,-1],[0,203,188,23,1],[7,119,197,25,1],[1,137,198,26,-1],
 [4,197,204,27,-1],[5,220,207,28,1],[2,104,219,31,-1],[6,127,226,32,1],
 [0,208,225,32,1],[3,230,232,34,-1],
];
const pubYardPlayerStart=[165,227];
const pubYardPaths={
 wc:[pubYardPlayerStart,[180,201],[174,180]],
 back:[pubYardPlayerStart,[173,205],[160,180]],
 front:[pubYardPlayerStart,[118,232],[60,232],[8,238]],
};
let pubYardFrame=null,pubYardWalk=null,pubYardEnteredAt=0;

function resetPubYard(){
 cancelAnimationFrame(pubYardFrame);
 pubYardFrame=null;
 pubYardWalk=null;
 pubYardWc.hidden=true;
 pubYardBackDoor.hidden=true;
 pubYardScene.hidden=true;
}
function showPubYardEntrances(words){
 setVillageScene(playerName(),words,'Durch den Hintereingang',walkToPubYardBackDoor,
   ['Zum WC',walkToPubYardWc]);
 pubYardWc.hidden=false;
 pubYardBackDoor.hidden=false;
}
function visitPubYard(){
 if(pubClosedForNight())setVillageScene(playerName(),'Die Kneipe ist zu. Ich gehe heim.',homeDayLabel,finishDayHome);
 else showPubYardEntrances(kerb.active?'Ei, heut steht ja die halbe Kerb im Hof!':'Links geht’s durch den Hintereingang rein, rechts zu den Toiletten.');
 pubYardEnteredAt=performance.now();
 pubYardScene.hidden=false;
 pubYardFrame=requestAnimationFrame(drawPubYard);
}
function walkToPubYardWc(){walkAcrossPubYard('wc','Da hinten geht’s zum WC.',enterPubYardWc);}
function walkToPubYardBackDoor(){
 if(mustUseWc()){showPubYardEntrances('Ich muss erst aufs WC.');return;}
 if(pubClosedForNight()){
   showPubYardEntrances('Der Hintereingang ist schon abgeschlossen.');
   return;
 }
 walkAcrossPubYard('back','Links neben dem WC geht’s rein.',enterPubFromYard);
}
function walkAroundPubFront(){
 if(mustUseWc())return;
 walkAcrossPubYard('front','Ich gehe vorne herum.',returnToWernerStreet);
}
function walkAcrossPubYard(key,words,arrive){
 if(pubYardWalk||pubYardScene.hidden||!villageDialog.open||state.room!=='street'||playerAsleep())return;
 pubYardWalk={start:performance.now(),plan:walkPlan(pubYardPaths[key],65),arrive};
 setVillageScene(playerName(),words);
}
function drawPubYard(now){
 if(!villageDialog.open||pubYardScene.hidden)return;
 const elapsed=(now-pubYardEnteredAt)/1000;
 const motion=pubYardWalk;
 const walk=motion?Math.min(1,(now-motion.start)/1000/motion.plan.duration):0;
 const [x,y]=motion?along(motion.plan,walk):pubYardPlayerStart;
 const nextX=motion?along(motion.plan,Math.min(1,walk+.05))[0]:x;
 pubYardPaint.clearRect(0,0,pubYardScene.width,pubYardScene.height);
 pubYardPaint.imageSmoothingEnabled=false;
 const people=kerb.active?pubYardGuests.map(([i,x,y,h,face],k)=>{
   const sway=pubYardMotion.matches?0:Math.sin(elapsed*.9+k);
   return {art:kerbGuestArt,cell:[(i%4)*24,Math.floor(i/4)*48,24,48],x:x+sway*(k%3===0?7:2),y,h,face};
 }):[];
 const player=characterArt[playerName()];
 people.push({art:player,cell:[0,0,player.naturalWidth,player.naturalHeight],x,
   y:y-(motion&&!pubYardMotion.matches?Math.abs(Math.sin(now*.023))*1.4:0),
   h:35+(y-227)*.34,face:nextX<x?-1:1});
 for(const {art,cell,x,y,h,face} of people.sort((a,b)=>a.y-b.y)){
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
function enterPubYardWc(){
 if(state.room!=='street'||playerAsleep()||!villageDialog.open)return;
 villageDialog.close();
 state.returnNode='frontYard';
 state.room='basement';
 placeTim('landing');
 refresh();
 storeLedger();
 speak(playerName(),'Durch die Hoftür direkt zu den Toiletten.',restroomActions());
}
function enterPubFromYard(){
 if(state.room!=='street'||playerAsleep()||!villageDialog.open)return;
 if(mustUseWc()){enterPubYardWc();return;}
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
 storeLedger();
 speak(playerName(),'Durch den Hintereingang bin ich wieder im Gang an der WC-Treppe.',foyerActions);
 actionsMenu.open=true;
}
function showPubYardFromInside(){
 state.room='street';
 placeTim('frontYard');
 refresh();
 storeLedger();
 speakStreet(playerName(),'Wieder im Hof.');
 showVillagePlace(villagePlaces.pubYard);
}
function returnToPubYard(){
 if(state.room!=='basement'||playerAsleep()||mustUseWc())return;
 showPubYardFromInside();
}
function leavePubThroughBackDoor(){
 if(state.room!=='ground'||playerAsleep()||mustUseWc())return;
 if(evening.order&&!evening.order.guest&&evening.order.payment!=='gift'&&evening.order.phase!=='return'){
   speak(playerName(),'Ich warte noch auf meine Bestellung.',foyerActions);
   return;
 }
 travel('stairs',()=>{
   restoreStreetVisit(true);
   showPubYardFromInside();
 });
}
pubYardWc.addEventListener('click',walkToPubYardWc);
pubYardBackDoor.addEventListener('click',walkToPubYardBackDoor);
