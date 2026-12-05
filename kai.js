'use strict';

const kaiBench=[230,242];
const kaiGlassSeat=3;
const kaiGlassStop=[191,264];
const kaiBarStop=[181,135];
const kaiBarGlass=[165,116];
const kaiPourTime=2.3;
const kaiBriefArt=new Image();
kaiBriefArt.src='./kai-slip.png';
const kaiStairLines=['Heidi heido, heidi heida!', 'Hier unten singt’s sich am besten!', 'Holger! Wo bleibste denn?'];
let kai;
function resetKai(){
 kai={nextBeer:0,beerLevel:1,sip:null,drunkSips:0,refill:null,nextSmoke:0,smokeAt:-Infinity,nextStairs:0,stairGag:null,playerStairsUntil:0};
}
function kaiVisible(){
 return playerName()!=='Kai'&&onlineGuest()?.role!=='Kai'&&state.room==='ground'&&evening.minutes<closingTimeFor()&&!kai?.stairGag;
}
function kaiAlcohol(){
 return Math.min(sleepLevel-25,45+Math.round((kai?.drunkSips??0)*23/drinkSips.beer));
}
function kaiStairActive(){
 return playerName()!=='Kai'&&state.room==='basement'&&kai?.stairGag&&performance.now()/1000>=kai.stairGag.downAt;
}
function startKaiStairGag(t,alreadyDown=false){
 const routeToStairs=walkPlan([kaiBench,nodes.aisle2,...route('aisle2','stairs').map(id=>nodes[id])],78);
 const downAt=alreadyDown?t:t+routeToStairs.duration;
 kai.stairGag={begin:t,downAt,until:downAt+12,plan:routeToStairs};
 kai.nextStairs=downAt+86;
}
function advanceKai(t){
 if(playerName()==='Kai'||onlineGuest()?.role==='Kai')return;
 if(kai.stairGag&&t>=kai.stairGag.until)kai.stairGag=null;
 if(state.room==='street'||evening.minutes>=closingTimeFor())return;
 kai.nextStairs||=t+(kerb.active?43:67);
 if(kai.stairGag)return;
 if(kai.refill){advanceKaiRefill(t);return;}
 if(!kai.sip&&kai.beerLevel>0&&t>=kai.nextStairs&&!dartFocus()&&(state.room==='basement'||Math.hypot(state.x-kaiBench[0],state.y-kaiBench[1])<90)){
   startKaiStairGag(t,state.room==='basement');
   return;
 }
 kai.nextBeer||=t+8;
 kai.nextSmoke||=t+12;
 if(kai.sip){
   const age=t-kai.sip.begin;
   if(!kai.sip.swallowed&&age>=glassLowerAt){
     kai.sip.swallowed=true;
     kai.drunkSips++;
   }
   if(age<sipDuration)return;
   kai.beerLevel=kai.sip.left;
   kai.sip=null;
   kai.nextBeer=t+(kerb.active?1.5:2.7);
   if(!kai.beerLevel)kai.refill={phase:'toTable',begin:t,plan:walkPlan([kaiBench,kaiGlassStop],55)};
   return;
 }
 if(t>=kai.nextBeer&&state.room==='ground'){
   kai.sip={begin:t,level:kai.beerLevel,left:Math.max(0,kai.beerLevel-1/drinkSips.beer),swallowed:false};
 }
}

function kaiCanGetBeer(){
 return !evening.order&&!cleanupJob&&!roundServiceCall&&!tapGame&&!wernerStory&&!asbachSupplierCalling()&&
   !selfServiceOpen()&&!phoneActor(host())&&!dartFocus()&&kegPanel.hidden&&keg?.phase!=='empty';
}
function kaiCounterPath(){
 return [kaiGlassStop,nodes.aisle2,...route('aisle2','stools').map(id=>nodes[id]),kaiBarStop];
}
function advanceKaiRefill(t){
 const visit=kai.refill;
 const age=t-visit.begin;
 const move=(phase,plan=null)=>Object.assign(visit,{phase,plan,begin:t});
 if(visit.phase==='toTable'&&age>=visit.plan.duration)move('setdown');
 else if(visit.phase==='setdown'&&age>=.55){
   queueDirtyDish('regulars','beer',kaiGlassSeat);
   storeLedger();
   if(t>=kai.nextSmoke){
     kai.smokeAt=t;
     kai.nextSmoke=t+(kerb.active?15:24);
     move('smoke');
   }else move('toBar',walkPlan(kaiCounterPath(),65));
 }else if(visit.phase==='smoke'&&age>=5.8)move('toBar',walkPlan(kaiCounterPath(),65));
 else if(visit.phase==='toBar'&&age>=visit.plan.duration)move('counter');
 else if(visit.phase==='counter'&&kaiCanGetBeer()){
   showSceneSpeech('Kai',host()+', noch e Bier bitte.',3.1,{defer:true});
   move('pour');
   visit.poured=0;
   visit.tick=t;
 }else if(visit.phase==='pour'){
   if(kaiCanGetBeer())visit.poured+=Math.max(0,t-visit.tick);
   visit.tick=t;
   if(visit.poured>=kaiPourTime){
     useBeerSupply(1);
     storeLedger();
     playServingSound();
     move('pickup');
   }
 }else if(visit.phase==='pickup'&&age>=.54){
   kai.beerLevel=1;
   move('return',walkPlan([...kaiCounterPath().reverse(),kaiBench],65));
 }else if(visit.phase==='return'&&age>=visit.plan.duration){
   kai.refill=null;
   kai.nextBeer=t+3.4;
 }
}

function kaiPosition(t){
 const visit=kai?.refill;
 if(!visit)return kaiBench;
 if(visit.plan)return along(visit.plan,(t-visit.begin)/visit.plan.duration);
 return ['setdown','smoke'].includes(visit.phase)?kaiGlassStop:kaiBarStop;
}

function drawKaiRefill(t){
 const visit=kai.refill;
 const [x,y]=kaiPosition(t);
 const age=t-visit.begin;
 let face=-1,gesture=null;
 if(visit.plan){
   const [nextX]=kaiPosition(t+.1);
   face=Math.sign(nextX-x)||(visit.phase==='return'?1:-1);
   if(visit.phase==='toTable'||visit.phase==='return')
     gesture=glassSip('beer',0,[0,0],kai.beerLevel,kai.beerLevel,true);
 }else if(visit.phase==='setdown'){
   const spot=nextDirtyDishSpot('regulars','beer',kaiGlassSeat);
   gesture=glassSip('beer',0,spot?[spot[0]-x,spot[1]-y]:[0,0],0,0,true);
   if(spot)gesture.drink.transfer=smooth(age/.55);
 }else if(visit.phase==='smoke')gesture=friendSmokeMotion(age);
 else if(visit.phase==='pickup'){
   const [gx,gy]=kaiBarGlass;
   gesture=glassSip('beer',0,[gx-x,gy-y],1,1,age>=.22);
   gesture.drink.transfer=age<.22?smooth(age/.22):1-smooth((age-.22)/.32);
 }
 sprite(x,y,'Kai',t,Boolean(visit.plan),null,face,gesture);
 if(visit.phase==='pour'||visit.phase==='pickup'&&age<.22){
   const level=visit.phase==='pour'?limit(visit.poured/kaiPourTime):1;
   atTableDepth('stools',kaiBarGlass[1],()=>drinkSprite('beer',...kaiBarGlass,level));
 }
 atActorDepth(y,()=>label('Kai',x,y-spriteHeight('Kai')-5,'#f1c890',7));
}
function drawKaiTapOrder(t){
 if(kai.refill?.phase!=='pour'||!kaiCanGetBeer())return false;
 const name=host();
 const [x,y]=serviceShop;
 const fill=limit(kai.refill.poured/kaiPourTime);
 sprite(x,y,name,t,false,name==='Werner'?elapsePose(fill<.75?'set-down':'carry-a'):null,1);
 const [tapX,tapY]=beerTapOutlet;
 atActorDepth(y,()=>{
   line([[tapX,tapY],[tapX,tapY+4]],'#e3ae53');
   drinkSprite('beer',tapX-2,tapY+4,fill);
 });
 return true;
}
function talkKai(){
 talkAtTable('Kai',null,kai.refill?[]:[['Mit Kai zur Kellertreppe',()=>restroom(()=>{
   const t=performance.now()/1000;
   startKaiStairGag(t,true);
   speak('Kai','Hier unten singt’s sich am besten!',restroomActions());
 })]]);
}
function openKai(){
 if(playerAsleep()||dartFocus())return;
 if(kaiStairActive()){
   speak('Kai','Holger! Ach, du bist das. Komm, sing mit!',restroomActions());
   actionsMenu.open=true;
   return;
 }
 if(!kaiVisible()||mustUseWc())return;
 const [x,y]=kaiPosition(performance.now()/1000);
 walkOnFloor(x+12,y+3,y<175?'stools':'aisle2',()=>{
   if(!kaiVisible())return;
   inspectPromille('Kai');
   talkKai();
 });
}
function kaiPlayerStairGag(){
 if(playerName()!=='Kai'||state.room!=='basement'||playerAsleep()||mustUseWc())return;
 walkOnFloor(205,240,'landing',()=>{
   kai.playerStairsUntil=performance.now()/1000+8;
   speak('Kai','Auf der Trepp singt’s sich am besten!',restroomActions());
   actionsMenu.open=true;
 });
}
function drawKaiPlayerGag(t){
 if(state.room!=='basement'||playerAsleep()||state.trail.length||state.freeTarget||t>=kai.playerStairsUntil)return false;
 const age=t-(kai.playerStairsUntil-8);
 sprite(state.x+Math.sin(age*3)*2,state.y-Math.abs(Math.sin(age*4))*2.5,'Kai',t,false,kaiBriefArt,1);
 if(age>=5)queueSceneSpeech('Kai','Heidi heido, heidi heida!',state.x,state.y-spriteHeight('Kai')-3);
 return true;
}
function drawKai(t){
 if(playerName()==='Kai'||onlineGuest()?.role==='Kai')return;
 const scene=kai.stairGag;
 if(state.room==='basement'){
   if(!scene||t<scene.downAt)return;
   const age=t-scene.downAt;
   const x=205+Math.sin(age*3)*3;
   const y=239-Math.abs(Math.sin(age*4))*2.5;
   const pose=kaiBriefArt.complete&&kaiBriefArt.naturalWidth?kaiBriefArt:null;
   const height=spriteHeight('Kai');
   sprite(x,y,'Kai',t,false,pose,1);
   queueSceneSpeech('Kai',kaiStairLines[Math.min(2,Math.floor(age/4))],x,y-height-2);
   return;
 }
 if(state.room!=='ground'||evening.minutes>=closingTimeFor())return;
 if(scene){
   if(t>=scene.downAt)return;
   const phase=(t-scene.begin)/scene.plan.duration;
   const [x,y]=along(scene.plan,phase);
   const [nextX]=along(scene.plan,phase+.04);
   sprite(x,y,'Kai',t,true,null,Math.sign(nextX-x)||-1);
   if(t-scene.begin<2.8)queueSceneSpeech('Kai','Ich geh mal runter auf die Trepp!',x,y-spriteHeight('Kai')-3);
   return;
 }
 if(kai.refill){drawKaiRefill(t);return;}
 const [x,y]=kaiBench,height=spriteHeight('Kai');
 const motion=kai.sip?glassSip('beer',t-kai.sip.begin,[0,0],kai.sip.level,kai.sip.left,true):
   glassSip('beer',0,[0,0],kai.beerLevel,kai.beerLevel,true);
 sprite(x,y,'Kai',t,false,null,-1,motion);
 atActorDepth(y,()=>label('Kai',x,y-height-5,'#f1c890',7));
}
