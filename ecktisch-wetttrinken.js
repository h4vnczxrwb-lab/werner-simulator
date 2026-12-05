'use strict';

const racePanel=document.querySelector('#flirt-race');
const raceStatus=document.querySelector('#race-status');
const raceSip=document.querySelector('#race-sip');
const raceTarget=document.querySelector('#race-target');
const raceMarker=document.querySelector('#race-marker');
const cornerDuelCanvas=document.querySelector('#corner-drink-duel');
const wcCutaway=document.querySelector('#wc-cutaway');
const raceTurns=[
 {target:.55,time:2.1,opponent:70},
 {target:.67,time:2,opponent:73},
 {target:.43,time:1.95,opponent:68},
 {target:.62,time:1.9,opponent:73},
 {target:.51,time:1.85,opponent:70},
 {target:.65,time:1.8,opponent:75},
];
const raceHalfWindow=.16;
let cornerFlirtFocus=null;
let cornerFlirtCount=0;
let cornerRace=null;
let wcCutawayOpen=false;
let wcEscort=null;
function cornerGuestReachable(){
 return corner.seated&&readyAt(corner.barVisit?'stools':'table5');
}
function cornerFlirtActive(t){
 return Boolean(wcEscort||cornerFlirtFocus&&(cornerRace||cornerFlirtFocus.until>t));
}
function focusCornerFlirt(name,t){
 cornerFlirtFocus={name,until:t+43};
}
function resetCornerFlirt(){
 cornerFlirtFocus=null;
 cornerFlirtCount=0;
 cornerRace=null;
 racePanel.hidden=true;
 wcEscort=null;
 closeWcCutaway();
}
function cornerRaceAction(name){
 const label=drinks[cornerRaceFill()].name;
 return [label+'-Wetttrinken gegen '+cornerNames[name],()=>startCornerRace(name)];
}
function cornerRaceFill(){
 return asbachAvailable()>=2*asbachServing?'asbach':'mariacron';
}
function startCornerRace(name){
 if(!cornerGuestReachable()||cornerRace||evening.group||evening.sip)return;
 closeSmokeGame();
 const t=performance.now()/1000;
 const fill=cornerRaceFill();
 focusCornerFlirt(name,t);
 cornerRace={name,fill,round:0,player:0,opponent:0,start:t+.85,locked:null,feedback:'Wer nach sechs Runden mehr Punkte hat, gewinnt.',
   visualStart:t+.85,consumed:[0,0],ends:[Infinity,Infinity],
   render:createDrinkDuelScene(cornerDuelCanvas,playerName(),name,fill)};
 document.querySelector('#race-player').textContent=displayGuestName(playerName());
 document.querySelector('#race-opponent').textContent=cornerNames[name];
 if(fill==='asbach'){
   useAsbachStock(2*asbachServing);
   storeLedger();
 }
 racePanel.hidden=false;
 raceSip.disabled=false;
 raceSip.focus?.();
 speak(cornerNames[name],drinks[fill].name+' für uns beide. Sechs Schlucke. Ich bin schnell, nur dass du’s weißt.');
}
function racePosition(race,t){
 return limit((t-race.start)/raceTurns[race.round].time);
}
function raceSipScore(position,target){
 const delta=Math.abs(position-target);
 return delta<=raceHalfWindow?Math.round(110-28*delta/raceHalfWindow):20;
}
function lockCornerSip(t,points){
 const race=cornerRace;
 if(!race||race.locked!==null)return;
 race.player+=points;
 race.opponent+=raceTurns[race.round].opponent;
 race.locked=t;
 const gain=points>=80?8:points>0?3:0;
 if(gain){
   const ml=gain===8?35:15;
   race.consumed[0]+=ml;
   progressConsumption('duel',ml);recordPlayerDrink(gain);recordPlayerFluid(ml);
 }
 race.consumed[1]+=35;
 recordGuestDrink(race.name,8);
 recordGuestFluid(race.name,35);
 storeLedger();
 race.feedback=points>=100?'Genau richtig!':points>=80?'Guter Schluck.':gain?'Kleiner Schluck.':'Die Runde hast du verpasst.';
 if(gain)race.feedback+=' +'+formatPromille(gain);
 if(race.fill==='mariacron'&&gain&&!race.tasted){
   race.tasted=true;
   race.feedback=mariacronReaction+' '+race.feedback;
 }
}
function cornerEvening(){
 if(ledger.stories.cornerEvening?.day!==ledger.day)ledger.stories.cornerEvening={day:ledger.day,done:false,GastBraun:0,GastPflaume:0};
 return ledger.stories.cornerEvening;
}
function countCornerDrink(name,won=false){
 const visit=cornerEvening();
 if(!visit.done)visit[name]=Math.min(2,visit[name]+(won?2:1));
}
function cornerInvitationReady(name){
 const visit=ledger.stories.cornerEvening;
 return visit?.day===ledger.day&&!visit.done&&visit[name]>=2;
}
function offerCornerInvitation(name,line='Komm, wir gehen kurz nach unten. Da können wir in Ruhe schwätzen.'){
 focusCornerFlirt(name,performance.now()/1000);
 villagePubScene(cornerNames[name],line,[
   ['Mit '+cornerNames[name]+' nach unten gehen',()=>walkToWcCutaway(name)],
   ['Später',endCornerFlirt],
 ]);
}
function finishCornerRace(){
 const {name,player,opponent}=cornerRace;
 cornerRace=null;
 racePanel.hidden=true;
 const total=' ('+player+' : '+opponent+')';
 const won=player>opponent;
 if(won)rankVictory('exen','cornerRace');
 if(player>0){countCornerDrink(name,won);storeLedger();}
 if(cornerInvitationReady(name)){
   offerCornerInvitation(name,(won?'Gewonnen!':'Diesmal geht der Sieg an mich.')+total+' Kommst du mit nach unten?');
 }else{
   speak(cornerNames[name],(won?'Gut gespielt!':player>0?'Den hol ich mir! Bleib noch auf ein Glas bei uns.':'Den hol ich mir!')+total,locationActions);
 }

}
function paintCornerRace(t){
 const race=cornerRace;
 if(wcCutawayOpen&&state.room!=='basement')closeWcCutaway();
 if(!race)return;
 race.render(t,race.visualStart,race.consumed.map(ml=>ml/(raceTurns.length*35)),race.ends);
 if(!cornerGuestReachable()){
   cornerRace=null;
   racePanel.hidden=true;
   return;
 }
 if(race.finishAt!==undefined){if(t>=race.finishAt)finishCornerRace();return;}
 const turn=raceTurns[race.round];
 const pos=racePosition(race,t);
 if(pos>=1&&race.locked===null)lockCornerSip(t,0);
 if(race.locked!==null&&t-race.locked>=.72){
   race.round++;
   if(race.round===raceTurns.length){
     const first=race.player>race.opponent?0:1;
     race.ends[first]=t;
     race.ends[1-first]=t+.22;
     race.finishAt=t+.93;
     raceSip.disabled=true;
     raceStatus.textContent='Die Gläser gehen runter.';
     playRoomSound('./glas-abstellen.wav',.49,.62);
     playRoomSound('./glas-abstellen.wav',.71,.54,.91);
     return;
   }
   race.start=t+.3;
   race.locked=null;
   return;
 }
 raceTarget.style.left=(turn.target-raceHalfWindow)*100+'%';
 raceTarget.style.width=raceHalfWindow*200+'%';
 raceMarker.style.left=pos*100+'%';
 for(const [id,value] of [['player',race.player],['opponent',race.opponent]]){
   document.querySelector('#race-'+id+'-score').textContent=value;
 }
 const words='Runde '+(race.round+1)+' von '+raceTurns.length+' · '+race.feedback;
 if(raceStatus.textContent!==words)raceStatus.textContent=words;
}
raceSip.addEventListener('click',()=>{
 const race=cornerRace,t=performance.now()/1000;
 if(race&&race.finishAt===undefined&&race.locked===null&&t>=race.start)lockCornerSip(t,raceSipScore(racePosition(race,t),raceTurns[race.round].target));
});
document.querySelector('#race-back').addEventListener('click',()=>{
 cornerRace=null;
 racePanel.hidden=true;
 endCornerFlirt();
});
function walkToWcCutaway(name){
 if(wcEscort||!cornerInvitationReady(name)||!cornerGuestReachable())return;
 const t=performance.now()/1000;
 const index=cornerGuests.findIndex(guest=>guest.name===name);
 if(index<0)return;
 const origin=cornerGuestPose(cornerGuests[index],index,t).pos;
 wcEscort={name};
 speak(cornerNames[name],'Ja, komm mit. Aber sag Werner nichts.');
 moveWcEscort(origin,'stairs',[25,157],()=>{
   const escort=wcEscort;
   wcEscort=null;
   restoreStreetVisit(true);
   showPubYardFromInside(pubYardStairArrival,room=>{
     if(room!=='wc2')return;
     wcEscort=escort;
     moveWcEscort(nodes.wcDoor2,'wc2',[274,122],arrived=>{
       wcEscort.arriveAt=arrived+.4;
       wcEscort.next=()=>showWcCutaway(name);
     });
   },name);
 });
}
function moveWcEscort(start,destination,stop,next){
 const way=route(state.node,destination).map(id=>nodes[id]);
 const path=walkPlan([start,...way.slice(0,-1),stop],94);
 const begin=performance.now()/1000;
 Object.assign(wcEscort,{room:state.room,destination,path,begin,arriveAt:begin+path.duration,next});
 travel(destination);
}
function advanceWcEscort(t){
 if(!wcEscort)return;
 const {room,destination,arriveAt,next}=wcEscort;
 if(state.room!==room||state.freeTarget||state.freePosition||playerAsleep()||
   (state.trail.at(-1)??state.node)!==destination){
   wcEscort=null;
   closeWcCutaway();
   return;
 }
 if(next&&!state.trail.length&&t>=arriveAt){
   wcEscort.next=null;
   next(t);
 }
}
function drawWcEscort(t){
 if(wcEscort?.room!==state.room)return;
 const {name,path,begin}=wcEscort;
 const position=limit((t-begin)/path.duration);
 const [x,y]=along(path,position);
 const [nextX]=along(path,Math.min(1,position+.03));
 sprite(x,y,name,t,position<1,null,Math.sign(nextX-x)||state.facing);
}
function showWcCutaway(name){
 cornerEvening().done=true;storeLedger();
 progressMajorAchievement('cornerInvite');
 wcCutawayOpen=true;
 wcCutaway.hidden=false;
 document.querySelector('#wc-cutaway-line').textContent=cornerNames[name]+' schließt die Tür.';
 setSpeechBubble(document.querySelector('#wc-cutaway-speech'),host(),'Immer schön das Licht ausmachen, ihr Nabbe!');
 prepareRoomAudio();
 playRoomSound(state.late?'./lissy-kichern.wav':'./werner-lachen.wav');
 speak(cornerNames[name],'Wir bleiben noch einen Moment hier.');
}
function closeWcCutaway(){
 wcCutawayOpen=false;
 wcCutaway.hidden=true;
}
document.querySelector('#wc-cutaway-back').addEventListener('click',()=>{
 closeWcCutaway();
 wcEscort=null;
 travel('landing',returnToPubYard);
});
