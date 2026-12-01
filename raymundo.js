'use strict';

const raymundoHome={at:'stools',pos:[227,120]};
const raymundoLines=[
 'Gude! Komm, hock dich her. Ich muss dir was erzählen.',
 'Heut in der Küche war wieder so viel los, ich hab selber nix gegessen.',
 'Ich hab noch ’ne Kassette im Kopf, die musst du hören!',
 'Setz dich her! Ich kenn hier fast jeden. Und den Rest lern ich noch kennen.',
 'Was trinkste? Ich hol mir auch noch eins.',
];
const raymundoKerbLines=[
 'Warte mal, ich muss dir noch was erzählen!',
 'Pass auf, die Kassette musst du hören!',
 'Weißte, was uns in der Küche passiert ist?',
 'Ich war noch gar nicht fertig mit der Geschichte!',
];
let raymundo;
function resetRaymundo(){
 raymundo={...raymundoHome,path:null,face:1,listen:null,nextStop:0,nextBeer:0,
   turn:0,rounds:0,drinks:0,sipAt:-Infinity,talkLine:0,holdUntil:0,cassetteUntil:0,npcShirtOff:false,npcShirtMotion:null,playerShirtMotion:null};
}
function raymundoVisible(){
 return playerName()!=='Raymundo'&&onlineGuest()?.role!=='Raymundo'&&state.room==='ground'&&evening.minutes<closingTimeFor();
}
function raymundoAlcohol(){
 return Math.min(sleepLevel-15,(raymundo?.drinks??0)*24);
}
function raymundoPosition(t){
 if(!raymundo.path)return raymundo.pos;
 const {plan,begin}=raymundo.path;
 return along(plan,(t-begin)/plan.duration);
}
function raymundoKerbTarget(t){
 for(let attempt=0;attempt<kerbGuests.length;attempt++){
   const index=raymundo.turn++%kerbGuests.length;
   const guest=kerbGuests[index];
   const pose=kerbGuestPosition(guest,t);
   if(!pose||pose.walking||hasGuestWcTrip(guest.name)||personAsleep(guest.name,t)||guest.name===raymundo.listen?.name)continue;
   const [x,y]=pose.pos;
   const side=x>260?-1:1;
   return {at:pose.at,pos:[x+side*16,y+5],name:guest.name,side,index};
 }
 return null;
}
function mundiCassetteActive(t){
 const arrived=raymundo.listen?.arrived;
 return arrived!=null&&t>=arrived&&t-arrived<4.2;
}
function advanceRaymundo(t){
 if(!raymundoVisible())return;
 const ray=raymundo;
 const changing=t-ray.npcShirtMotion?.begin<friendShirtDuration;
 ray.nextBeer||=t+6;
 if(t>=ray.nextBeer&&!ray.path&&!mundiCassetteActive(t)&&!changing){
   ray.drinks++;
   ray.sipAt=t;
   ray.nextBeer=t+(kerb.active?12:19)+ray.drinks%3*3;
 }
 if(ray.path){
   if(t<ray.path.begin+ray.path.plan.duration)return;
   ray.path=null;
   ray.nextStop=t+7+ray.turn%3;
   if(ray.listen)ray.listen.arrived=t;
 }
 if(!ray.npcShirtOff&&raymundoAlcohol()>=shirtLevel&&t-ray.sipAt>=sipDuration&&
    !mundiCassetteActive(t)){
   ray.npcShirtOff=true;
   mundiShirtMotion(t,false,true);
   ray.nextStop=Math.max(ray.nextStop,t+friendShirtDuration);
 }
 if(t<ray.holdUntil||changing||t-ray.sipAt<sipDuration)return;
 if(!kerb.active){
   if(ray.at!==raymundoHome.at||ray.pos!==raymundoHome.pos)moveRaymundo(raymundoHome,t);
   return;
 }
 if(t<ray.nextStop)return;
 const target=raymundoKerbTarget(t);
 if(target)moveRaymundo(target,t);
 else ray.nextStop=t+2;
}
function moveRaymundo(target,t){
 const ray=raymundo;
 const path=[ray.pos,nodes[ray.at],...route(ray.at,target.at).map(id=>nodes[id]),target.pos];
 const plan=walkPlan(path,68);
 ray.path={plan,begin:t};
 ray.at=target.at;
 ray.pos=target.pos;
 ray.listen=target.name?{name:target.name,side:target.side,index:target.index,arrived:null}:null;
}
function raymundoRoundRemark(t){
 if(raymundoVisible()&&++raymundo.rounds%3===1){
   queuePubReaction('Raymundo','Ich nehm auch ’ne ganze Runde!',t,1.8);
 }
}
function talkRaymundo(){
 const words=raymundoLines[raymundo.talkLine++%raymundoLines.length];
 speak('Raymundo',words,[
   ['Weiter mit Mundi quatschen',talkRaymundo],
   ['Gespräch beenden',()=>setActionMenu(locationActions)],
 ]);
 actionsMenu.open=true;
}
function openRaymundo(){
 if(!raymundoVisible()||dartFocus()||playerAsleep()||mustUseWc())return;
 const t=performance.now()/1000;
 const at=raymundo.at;
 const [x,y]=raymundo.pos;
 raymundo.holdUntil=t+10;
 walkOnFloor(x-13,y+8,at,()=>{
   if(!raymundoVisible())return;
   inspectPromille('Raymundo');
   talkRaymundo();
 });
}
function mundiPlayerTalk(){
 if(playerName()!=='Raymundo'||!kerb.active||state.room!=='ground'||playerAsleep()||mustUseWc())return;
 raymundo.cassetteUntil=performance.now()/1000+4.2;
 const words=raymundoKerbLines[raymundo.talkLine++%raymundoKerbLines.length];
 speak('Raymundo',words,locationActions);
 actionsMenu.open=true;
}
function drawRaymundoCassette(x,y,face){
 box(x-4,y-2,8,5,'#2c252c');
 box(x-3,y-1,6,2,'#d7c6a9');
 box(x-2,y-1,1,1,'#65525a');
 box(x+1,y-1,1,1,'#65525a');
 box(x-1,y+1,2,1,'#8e6667');
 box(x-face*4,y+1,2,1,'#bd7958');
}
function drawRaymundo(t){
 if(!raymundoVisible())return;
 const ray=raymundo;
 const [x,y]=raymundoPosition(t);
 const walking=Boolean(ray.path);
 if(walking){
   const [nextX]=raymundoPosition(t+.1);
   if(Math.abs(nextX-x)>.1)ray.face=Math.sign(nextX-x);
 }
 const listening=mundiCassetteActive(t);
 const face=listening?-ray.listen.side:ray.face;
 const gesture=listening?friendCassetteMotion(t-ray.listen.arrived):walking?null:friendBeerMotion(t,ray.sipAt);
 sprite(x,y,'Raymundo',t,walking,null,face,gesture);
 const height=spriteHeight('Raymundo');
 atActorDepth(y,()=>{
   if(listening)queueSceneSpeech('Raymundo',raymundoKerbLines[ray.listen.index%raymundoKerbLines.length],x,y-height-2);
   label('Mundi',x,y-height-5,'#f1c890',7);
 });
}
