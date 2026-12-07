'use strict';

const holgerHomeDoor=document.querySelector('#holger-home-door');
const holgerHomeActor=document.querySelector('#holger-home-actor');
const holgerHomePicture=document.querySelector('#village-place-picture');
let holgerHomeTimeout=null;
let seppelAnswered=false;

function holgerWasEscorted(){
 return ledger.stories.holgerEscortedDay===ledger.day;
}
function holgerEscortAction(t=performance.now()/1000){
 if(!readyAt('regulars')||!holgerAtTable(t)||personAlcohol('Holger',t)<200||
   hasGuestWcTrip('Holger')||eggGuestPosition('Holger',t)||sockScene||onlineSession||
   eveningScenes.homeward)return null;
 return ['Holger nach Hause bringen',escortHolgerHome];
}
function escortHolgerHome(){
 if(!holgerEscortAction())return;
 leavePub(()=>walkToVillagePlace(villagePlaces.home,arriveWithHolger),{companion:'Holger',escort:true});
}
function resetHolgersHome(){
 clearTimeout(holgerHomeTimeout);
 holgerHomeTimeout=null;
 seppelAnswered=false;
 holgerHomeDoor.hidden=true;
 holgerHomeActor.hidden=true;
 holgerHomeActor.removeAttribute('data-walking');
 holgerHomePicture.classList.remove('holger-thump');
}
function waitAtHolgersHome(delay,next){
 clearTimeout(holgerHomeTimeout);
 holgerHomeTimeout=setTimeout(()=>{
   holgerHomeTimeout=null;
   if(villageDialog.open)next();
 },delay);
}
function visitHolgersHome(){
 setVillageScene(playerName(),playerName()==='Holger'?'Daheim.':'Ist der Holger zu Hause?','Klingeln',ringToFindHolger);
}
function ringAtHolgersHome(){
 playDoorbell();
 setVillageScene('','Ding Dong!');
}
function ringToFindHolger(){
 ringAtHolgersHome();
 waitAtHolgersHome(1600,()=>{
   const noodles=keepsakeDoorAction('glasnudeln');
   if(!seppelAnswered){
     seppelAnswered=true;
     const words=playerName()==='Holger'?'Holger, bist du’s? Ich dacht, du wärst bei ’nem Freund Computerspielen.':
       'Der Holger ist bestimmt bei ’nem Freund Computerspielen.';
     setVillageScene('Seppel · Sprechanlage',words,'Noch mal klingeln',ringToFindHolger,noodles);
   }else if(!showOwnHomeReply('Holger',...(noodles??['Noch mal klingeln',ringToFindHolger])))
     setVillageScene('Sprechanlage','Ja?','Ist Holger da?',askMerleForHolger,noodles);
   showVillageErrandActions(seppelRuleActions());
 });
}
function askMerleForHolger(){
 setVillageScene(playerName(),'Ist Holger da?');
 waitAtHolgersHome(1900,()=>setVillageScene('Merle · Sprechanlage','Holger ist nicht da. Er ist wahrscheinlich arbeiten.',
   'Weiter',()=>{
     setVillageScene(playerName(),'Arbeiten? Der sitzt doch beim Werner.');
     finishVillageDoorVisit();
   }));
}
function arriveWithHolger(){
 holgerHomeActor.style.backgroundImage='url("'+roomSoundUrl('./holger-sprite.png')+'")';
 holgerHomeActor.hidden=false;
 setVillageScene('Holger','Bitte nicht, bitte nicht, nicht klingeln.','Klingeln',ringWithHolger,
   ['Holger mit nach oben nehmen',takeHolgerUpstairs]);
}
function finishHolgerEscort(){
 ledger.stories.holgerEscortedDay=ledger.day;
 storeLedger();
}
function ringWithHolger(){
 finishHolgerEscort();
 ringAtHolgersHome();
 waitAtHolgersHome(1600,()=>{
   playRoomSound('./holger-rumms.wav');
   holgerHomePicture.classList.add('holger-thump');
   setVillageScene('Hinter der Tür','RUMMS!');
   waitAtHolgersHome(1800,()=>{
     holgerHomeActor.hidden=true;
     setVillageScene('Hinter der Tür','Holger! Was ist denn jetzt schon wieder los?!');
   });
 });
}
function takeHolgerUpstairs(){
 finishHolgerEscort();
 holgerHomeActor.setAttribute('data-walking','');
 setVillageScene(playerName(),'Komm, Holger. Wir gehen leise mit dir nach oben.');
 waitAtHolgersHome(2450,()=>{
   holgerHomeActor.hidden=true;
   setVillageScene('Holger','Danke. Ab hier schaff ich’s.');
 });
}

holgerHomeDoor.addEventListener('click',()=>villageAction.click());
