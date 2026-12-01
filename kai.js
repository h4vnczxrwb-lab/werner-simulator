'use strict';

const kaiBench=[230,242];
const kaiBriefArt=new Image();
kaiBriefArt.src='./kai-slip.png';
const kaiLines=[
 'Gude, ich bin Kai. Der Holger ist mein Cousin.',
 'Wenn der Holger noch eins nimmt, nehm ich auch noch eins.',
 'Warte, ich mach mir erst mal ’ne Zigarette an.',
];
const kaiStairLines=['Heidi heido, heidi heida!', 'Auf der Trepp singt’s sich am besten!', 'Holger! Wo bleibste denn?'];
let kai;
function resetKai(){
 kai={nextBeer:0,sipAt:-Infinity,beerCount:0,nextSmoke:0,smokeAt:-Infinity,nextStairs:0,stairGag:null,talk:0,playerStairsUntil:0};
}
function kaiVisible(){
 return playerName()!=='Kai'&&onlineGuest()?.role!=='Kai'&&state.room==='ground'&&evening.minutes<closingTimeFor()&&!kai?.stairGag;
}
function kaiAlcohol(){
 return Math.min(sleepLevel-25,45+(kai?.beerCount??0)*23);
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
 if(t>=kai.nextStairs&&!dartFocus()&&(state.room==='basement'||Math.hypot(state.x-kaiBench[0],state.y-kaiBench[1])<90)){
   startKaiStairGag(t,state.room==='basement');
   return;
 }
 kai.nextBeer||=t+8;
 kai.nextSmoke||=t+12;
 if(t>=kai.nextBeer&&t-kai.smokeAt>=5.8){
   kai.beerCount++;
   kai.sipAt=t;
   kai.nextBeer=t+(kerb.active?13:22)+kai.beerCount%3;
 }
 if(t>=kai.nextSmoke&&t-kai.sipAt>=sipDuration){
   kai.smokeAt=t;
   kai.nextSmoke=t+(kerb.active?15:24)+kai.beerCount%4;
 }
}
function talkKai(){
 const words=kaiLines[kai.talk++%kaiLines.length];
 speak('Kai',words,[
   ['Weiter mit Kai quatschen',talkKai],
   ['Mit Kai zur Kellertreppe',()=>restroom('side',()=>{
     const t=performance.now()/1000;
     startKaiStairGag(t,true);
     speak('Kai','Auf der Trepp singt’s sich am besten!',restroomActions());
   })],
   ['Gespräch beenden',()=>setActionMenu(locationActions)],
 ]);
 actionsMenu.open=true;
}
function openKai(){
 if(playerAsleep()||dartFocus())return;
 if(kaiStairActive()){
   speak('Kai','Holger! Ach, du bist das. Komm, sing mit!',restroomActions());
   actionsMenu.open=true;
   return;
 }
 if(!kaiVisible()||mustUseWc())return;
 walkOnFloor(kaiBench[0]+12,kaiBench[1]+3,'aisle2',()=>{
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
 const [x,y]=kaiBench,height=spriteHeight('Kai');
 const sip=t-kai.sipAt,smoke=t-kai.smokeAt;
 sprite(x,y,'Kai',t,false,null,-1);
 atActorDepth(y,()=>{
   if(smoke>=0&&smoke<5.8){
     const lift=smooth((smoke-.25)/.35)*(1-smooth((smoke-1.6)/.45));
     const handX=x-7+lift*3,handY=y-height*(.36+lift*.36);
     line([[x-4,y-height*.62],[x-8,y-height*.41],[handX,handY]],'#b77956',2);
     ctx.save();ctx.translate(handX,handY);ctx.scale(-1,1);
     drawHeldCigarette(0,0,smoke);
     ctx.restore();
   }else{
     const lift=smooth(sip/.45)*(1-smooth((sip-1.6)/.55));
     const handX=x-7+lift*3,handY=y-height*(.34+lift*.43);
     if(lift>.08)line([[x-4,y-height*.62],[x-8,y-height*.41],[handX,handY]],'#b77956',2);
     drinkSprite('beer',handX,handY,sip<1.6?.9:sip<sipDuration?.17:.87);
   }
   label('Kai',x,y-height-5,'#f1c890',7);
 });
}
