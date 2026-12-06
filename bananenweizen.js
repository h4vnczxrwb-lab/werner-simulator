'use strict';

const bananaIddeLine='Ich stink so nach Banane.';
const bananaSpillLine='Mist, jetzt hab ich Bananenweizen verschüttet!';
let bananaSpill=null;
let nextBananaAside=0;
function resetBananaWeizen(){
 bananaSpill=null;
 nextBananaAside=0;
}
function bananaPosition(name,t){
 if(state.room!=='ground')return null;
 if(name===playerName()){
   if(playerAsleep()||state.trail.length||state.freeTarget)return null;
   return playerSeatAt(state.seat,t)?.pos??[state.x,state.y];
 }
 if(name===onlineGuest()?.role||!canJoinTable(name)||name==='Idde'&&kerbWingman)return null;
 const guest=guestRoutes.find(item=>item.name===name);
 if(!guest)return null;
 const spot=guestSeat(name,guest.seat,t);
 return spot.walking?null:spot.pos;
}
function bananaNearby(first,second,radius){
 return first&&second&&Math.hypot(first[0]-second[0],first[1]-second[1])<=radius;
}
function spillBanana(source,t){
 const idde=bananaPosition('Idde',t),origin=bananaPosition(source,t);
 if(bananaSpill||!bananaNearby(idde,origin,48))return false;
 bananaSpill={source,begin:t,origin,idde,spilled:false,answered:false};
 return true;
}
function spillPlayerBanana(at,t){
 if(state.node!==at)return false;
 return spillBanana(playerName(),t);
}
function advanceBananaWeizen(t){
 if(state.room!=='ground'){bananaSpill=null;return;}
 if(bananaSpill){
   const spill=bananaSpill,age=t-spill.begin;
   if(age>=.72&&!spill.spilled){
     spill.spilled=true;
     ledger.stories.bananaDay=ledger.day;
     storeLedger();
     const close=bananaNearby(bananaPosition(playerName(),t),spill.idde,115);
     if(spill.source!=='Idde'&&close)showPubRemark(spill.source,bananaSpillLine,t,3.8);
   }
   if(age>=(spill.source==='Idde'?1.2:4.7)&&!spill.answered){
     spill.answered=true;
     if(bananaNearby(bananaPosition(playerName(),t),spill.idde,115)){
       showPubRemark('Idde',bananaIddeLine,t,4.2);
       nextBananaAside=t+34;
     }
   }
   if(age>=Math.max(6,spill.source===playerName()?0:servingDuration('bananenweizen')))bananaSpill=null;
   return;
 }
 if(dartFocus()||evening.order||evening.group)return;
 if(t-evening.guestStart>=(kerb.active?86:46)&&ledger.stories.iddeWeizenDay!==ledger.day&&playerName()!=='Idde'&&spillBanana('Idde',t)){
   ledger.stories.iddeWeizenDay=ledger.day;storeLedger();
   return;
 }
 if(t-evening.guestStart>=(kerb.active?170:105)&&ledger.stories.guestWeizenDay!==ledger.day){
   const source=['Patrick','Manu','Toady'].find(name=>name!==playerName()&&spillBanana(name,t));
   if(source){ledger.stories.guestWeizenDay=ledger.day;storeLedger();return;}
 }
 if(ledger.stories.bananaDay===ledger.day&&t>=nextBananaAside&&pubRemark.hidden&&
   bananaNearby(bananaPosition(playerName(),t),bananaPosition('Idde',t),63)){
   showPubRemark('Idde',bananaIddeLine,t,4.2);
   nextBananaAside=t+40;
 }
}
function bananaGuestSip(name,t,seat,x,y){
 const scene=bananaSpill;
 if(scene?.source!==name)return null;
 const age=t-scene.begin;
 const key='bananenweizen';
 if(age<0||age>=servingDuration(key))return null;
 const [gx,gy]=seat?glassFromSeat(seat):[x+7,y-16];
 const frame=servingDrinkFrame(key,age);
 if(!glassIsHeld(frame.age))drinkSprite(key,gx,gy,glassLevel(frame));
 return glassSip(key,frame.age,[gx-x,gy-y],frame.level,frame.left);
}
function drawBananaSplash(t){
 const scene=bananaSpill;
 if(!scene)return;
 const progress=(t-scene.begin-.60)/.5;
 if(progress<0||progress>1)return;
 atActorDepth(scene.idde[1]+1,()=>{
   for(let i=0;i<5;i++){
     const x=mix(scene.origin[0]+(scene.source==='Idde'?8:2),scene.idde[0]-2,progress)+i*1.25;
     const y=mix(scene.origin[1]-22,scene.idde[1]-11,progress)-Math.sin(progress*Math.PI)*(5+i);
     box(Math.round(x),Math.round(y),2,1,i%2?'#f2df9e':'#d5a755');
   }
 });
}
