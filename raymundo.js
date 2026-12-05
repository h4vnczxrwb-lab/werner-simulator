'use strict';

const raymundoHome={at:'stools',pos:[227,120]};
const raymundoLines=[
 'Gude! Komm, hock dich her. Ich muss dir was erzählen.',
 'Heut in der Küche war wieder so viel los, ich hab selber nix gegessen.',
 'Ach, warte, das Beste hab ich dir noch gar nicht erzählt!',
 'Setz dich her! Ich kenn hier fast jeden. Und den Rest lern ich noch kennen.',
 'Was trinkste? Ich hol mir auch noch eins.',
];
const raymundoReplies=['Erzähl weiter.','Moment, lass mich auch mal zu Wort kommen.','Warte, wie ging das noch mal?','Ach deshalb!'];
const raymundoKerbLines=[
 'Warte mal, ich muss dir noch was erzählen!',
 'Pass auf, und jetzt kommt erst der beste Teil!',
 'Weißte, was uns in der Küche passiert ist?',
 'Ich war noch gar nicht fertig mit der Geschichte!',
];
let raymundo;
function resetRaymundo(){
 raymundo={...raymundoHome,path:null,face:1,listen:null,nextStop:0,nextBeer:0,
   turn:0,rounds:0,drinks:0,sipAt:-Infinity,talkLine:0,holdUntil:0,talkUntil:0,npcShirtOff:false,npcShirtMotion:null,playerShirtMotion:null};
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
function raymundoTarget(t){
 const candidates=guestRoutes.filter(guest=>guest.name!==onlineGuest()?.role&&canJoinTable(guest.name)&&!anecdoteUses(guest.name)&&!eggGuestPosition(guest.name,t))
   .flatMap(guest=>{
     const seat=guestSeat(guest.name,guest.seat,t);
     return seat.walking?[]:[{at:guestTable(guest.name,guest.start),pos:seat.pos,name:guest.name}];
   });
 if(holgerAtTable(t)&&!hasGuestWcTrip('Holger')&&!eggGuestPosition('Holger',t)&&!sockScene)
   candidates.push({at:'regulars',pos:holgerSeat,name:'Holger'});
 const player=tableTalkPlayer(t);
 if(player&&!dartFocus())candidates.push({at:player.table,pos:player.pos,name:player.name});
 if(kerb.active)for(const guest of kerbGuests){
   const pose=kerbGuestPosition(guest,t);
   if(pose&&!pose.walking&&!hasGuestWcTrip(guest.name)&&!personAsleep(guest.name,t))
     candidates.push({at:pose.at,pos:pose.pos,name:guest.name});
 }
 const pool=candidates.filter(guest=>guest.name!==raymundo.listen?.name&&nodes[guest.at]);
 if(!pool.length)return null;
 const elsewhere=pool.filter(guest=>guest.at!==raymundo.at);
 const choices=elsewhere.length?elsewhere:pool;
 const index=raymundo.turn++;
 const guest=choices[index%choices.length];
 const [x,y]=guest.pos;
 const regulars=guest.at==='regulars';
 const windowSeat=guest.at.startsWith('table');
 const side=regulars?(x<regularsTable.left?-1:1):windowSeat?-1:1;
 const nextX=regulars?(side<0?137:204):windowSeat?Math.min(windowTableX-12,x-16):x+16;
 return {...guest,pos:[nextX,y+5],guestPos:guest.pos,side,index};
}
function mundiTalking(t){
 const arrived=raymundo.listen?.arrived;
 return arrived!=null&&t>=arrived&&t-arrived<4.2;
}
function advanceRaymundo(t){
 if(anecdoteVisitor('Raymundo'))return;
 if(!raymundoVisible())return;
 const ray=raymundo;
 const changing=t-ray.npcShirtMotion?.begin<friendShirtDuration;
 ray.nextBeer||=t+6;
 if(t>=ray.nextBeer&&!ray.path&&!mundiTalking(t)&&!changing){
   ray.drinks++;
   ray.sipAt=t;
   ray.nextBeer=t+(kerb.active?10:13)+ray.drinks%3*2;
 }
 if(ray.path){
   if(t<ray.path.begin+ray.path.plan.duration)return;
   ray.path=null;
   ray.nextStop=t+7+ray.turn%3;
   if(ray.listen)ray.listen.arrived=t;
 }
 if(!ray.npcShirtOff&&raymundoAlcohol()>=shirtLevel&&t-ray.sipAt>=sipDuration&&
    !mundiTalking(t)){
   ray.npcShirtOff=true;
   mundiShirtMotion(t,false,true);
   ray.nextStop=Math.max(ray.nextStop,t+friendShirtDuration);
 }
 if(t<ray.holdUntil||changing||t-ray.sipAt<sipDuration)return;
 if(t<ray.nextStop)return;
 const target=raymundoTarget(t);
 if(target)moveRaymundo(target,t);
 else ray.nextStop=t+2;
}
function moveRaymundo(target,t){
 const ray=raymundo;
 const viaEnd=([x,y])=>[[x,y<221?177:271],[203,y<221?177:271]];
 const leaveLeft=ray.at==='regulars'&&ray.pos[0]<regularsTable.left;
 const approachLeft=target.at==='regulars'&&target.pos[0]<regularsTable.left;
 const path=ray.at===target.at&&leaveLeft&&approachLeft?[ray.pos,target.pos]:
   [ray.pos,...(leaveLeft?viaEnd(ray.pos):[]),nodes[ray.at],...route(ray.at,target.at).map(id=>nodes[id]),
     ...(approachLeft?viaEnd(target.pos).reverse():[]),target.pos];
 const plan=walkPlan(path,68);
 ray.path={plan,begin:t};
 ray.at=target.at;
 ray.pos=target.pos;
 ray.listen=target.name?{name:target.name,side:target.side,index:target.index,pos:target.guestPos,arrived:null}:null;
}
function raymundoRoundRemark(t){
 if(raymundoVisible()&&++raymundo.rounds%3===1){
   queuePubReaction('Raymundo','Ich nehm auch ’ne ganze Runde!',t,1.8);
 }
}
function talkRaymundo(){talkAtTable('Raymundo',null,pubFinds().schneepackung?[anecdoteOption('Raymundo')]:[]);}
function openRaymundo(){
 if(!raymundoVisible()||dartFocus()||playerAsleep()||mustUseWc())return;
 const t=performance.now()/1000;
 const at=raymundo.at;
 const [x,y]=raymundo.pos;
 raymundo.holdUntil=Math.max(t,(raymundo.path?.begin??t)+(raymundo.path?.plan.duration??0))+10;
 walkOnFloor(x-13,y+8,at,()=>{
   if(!raymundoVisible())return;
   inspectPromille('Raymundo');
   talkRaymundo();
 });
}
function mundiPlayerTalk(){
 if(playerName()!=='Raymundo'||state.room!=='ground'||playerAsleep()||mustUseWc())return;
 raymundo.talkUntil=performance.now()/1000+4.2;
 const lines=kerb.active?raymundoKerbLines:raymundoLines;
 const words=lines[raymundo.talkLine++%lines.length];
 speak('Raymundo',words,locationActions);
 actionsMenu.open=true;
}
function drawRaymundo(t){
 if(drawAnecdoteVisitor('Raymundo',t))return;
 if(!raymundoVisible())return;
 const ray=raymundo;
 const [x,y]=raymundoPosition(t);
 const walking=Boolean(ray.path);
 if(walking){
   const [nextX]=raymundoPosition(t+.1);
   if(Math.abs(nextX-x)>.1)ray.face=Math.sign(nextX-x);
 }
 const listening=mundiTalking(t);
 const face=listening?-ray.listen.side:ray.face;
 const gesture=listening?friendTalkMotion(t-ray.listen.arrived):walking?null:friendBeerMotion(t,ray.sipAt);
 sprite(x,y,'Raymundo',t,walking,null,face,gesture);
 const height=spriteHeight('Raymundo');
 atActorDepth(y,()=>{
   if(listening){
     const {name,index,arrived,pos}=ray.listen;
     if(t-arrived<2.6){
       const lines=kerb.active?raymundoKerbLines:raymundoLines;
       queueSceneSpeech('Raymundo',lines[index%lines.length],x,y-height-2);
     }else{
       queueSceneSpeech(name,raymundoReplies[index%raymundoReplies.length],pos[0],pos[1]-spriteHeight(name));
     }
   }
   label('Mundi',x,y-height-5,'#f1c890',7);
 });
}
