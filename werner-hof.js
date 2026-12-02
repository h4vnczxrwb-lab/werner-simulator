'use strict';

const pubYardWc=document.querySelector('#pub-yard-wc');
const pubYardScene=document.querySelector('#pub-yard-scene');
const pubYardPaint=pubYardScene.getContext('2d');
const pubYardMotion=matchMedia('(prefers-reduced-motion: reduce)');
const pubYardGuests=[
 [3,148,185,21,-1],[0,203,188,23,1],[7,119,197,25,1],[1,137,198,26,-1],
 [4,197,204,27,-1],[5,220,207,28,1],[2,104,219,31,-1],[6,127,226,32,1],
 [0,208,225,32,1],[3,230,232,34,-1],
];
let pubYardFrame=null,pubYardWalk=null,pubYardEnteredAt=0;

function resetPubYard(){
 cancelAnimationFrame(pubYardFrame);
 pubYardFrame=null;
 pubYardWalk=null;
 pubYardWc.hidden=true;
 pubYardScene.hidden=true;
}
function visitPubYard(){
 setVillageScene(playerName(),kerb.active?'Ei, heut steht ja die halbe Kerb im Hof!':'Am weißen Auto geht’s zu den Toiletten.');
 pubYardWc.hidden=false;
 pubYardEnteredAt=performance.now();
 pubYardScene.hidden=false;
 pubYardFrame=requestAnimationFrame(drawPubYard);
}
function walkToPubYardWc(){
 if(pubYardWalk!==null||pubYardWc.hidden||!villageDialog.open||state.room!=='street'||playerAsleep())return;
 pubYardWalk=performance.now();
 setVillageScene(playerName(),'Da hinten ist der Eingang.');
}
function drawPubYard(now){
 if(!villageDialog.open||pubYardScene.hidden)return;
 const elapsed=(now-pubYardEnteredAt)/1000;
 const walk=pubYardWalk===null?0:Math.min(1,(now-pubYardWalk)/1000);
 pubYardPaint.clearRect(0,0,pubYardScene.width,pubYardScene.height);
 pubYardPaint.imageSmoothingEnabled=false;
 const people=kerb.active?pubYardGuests.map(([i,x,y,h,face],k)=>{
   const sway=pubYardMotion.matches?0:Math.sin(elapsed*.9+k);
   return {art:kerbGuestArt,cell:[(i%4)*24,Math.floor(i/4)*48,24,48],x:x+sway*(k%3===0?7:2),y,h,face};
 }):[];
 const player=characterArt[playerName()];
 people.push({art:player,cell:[0,0,player.naturalWidth,player.naturalHeight],x:165+walk*9,
   y:227-walk*47+(pubYardWalk===null||pubYardMotion.matches?0:Math.sin(walk*30)*1.4),h:35-walk*16,face:1});
 for(const {art,cell,x,y,h,face} of people.sort((a,b)=>a.y-b.y)){
   if(!art.complete||!art.naturalWidth)continue;
   const width=cell[2]*h/cell[3];
   pubYardPaint.save();
   pubYardPaint.translate(Math.round(x),Math.round(y));
   pubYardPaint.scale(face,1);
   pubYardPaint.drawImage(art,...cell,-Math.round(width/2),-Math.round(h),Math.round(width),Math.round(h));
   pubYardPaint.restore();
 }
 if(walk>=1){enterPubYardWc();return;}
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
function returnToPubYard(){
 state.room='street';
 placeTim('frontYard');
 refresh();
 storeLedger();
 speakStreet(playerName(),'Wieder im Hof.');
 showVillagePlace(villagePlaces.pubYard);
}
pubYardWc.addEventListener('click',walkToPubYardWc);
