'use strict';

const pitchControls=document.querySelector('#sport-pitch-tools');
const sportBottle=document.querySelector('#sport-asbach-bottle');
const sportYard=document.querySelector('#sport-yard');
const sportShout=document.querySelector('#sport-shout');
const sportPicture=document.querySelector('#village-place-picture');
const sportWimpelCrate=document.querySelector('#sport-wimpel-crate');
const sportWimpelOpen=document.querySelector('#sport-wimpel-open');
const sportWimpelPickup=document.querySelector('#sport-wimpel-pickup');
let sportShoutTimer=null;

function dismissSportShout(){
 clearTimeout(sportShoutTimer);
 sportShoutTimer=null;
 sportShout.hidden=true;
}
function resetFootballPitch(){
 dismissSportShout();
 pitchControls.hidden=true;
 sportBottle.hidden=true;
 sportWimpelCrate.hidden=true;
 sportWimpelOpen.hidden=true;
 delete sportPicture.dataset.closeup;
 sportYard.hidden=true;
}
function visitFootballPitch(announce=true){
 resetFootballPitch();
 villageArt.src='./'+villagePlaces.pitch.path;
 villageArt.alt=villagePlaces.pitch.image;
 pitchControls.hidden=false;
 sportYard.hidden=false;
 if(announce)sportShoutTimer=setTimeout(()=>{
   if(!villageDialog.open||sportYard.hidden)return;
   setSpeechBubble(sportShout,'Stanges Klaus',mowerQuest().stage?
     'Aaaaah. Ihr Kerle. Ich komm auch bald.':'Ihr Kerle! Kommt mal her. Der Mäher ruppt nur noch!');
   sportShout.hidden=false;
   sportShoutTimer=setTimeout(dismissSportShout,5200);
 },1450);
 const {phase,hinted}=ledger.asbach;
 const poster=canReadBreakfastPoster()?['Alten Kerb-Zettel im Schaukasten lesen',readBreakfastPoster]:null;
 const bench=['Sportplatzbank ansehen',inspectSportBench];
 if(phase==='flasche'){
   setVillageScene(playerName(),'Die Drei-Liter-Flasche ist schon im Inventar.','Zurück zu Werner',returnFromSportToWerner,poster,bench);
 }else if(phase==='erledigt'){
   setVillageScene(playerName(),'Die Asbach-Flasche vom Sportheim hängt jetzt beim Werner.',poster?.[0],poster?.[1],bench);
 }else{
   setVillageScene(playerName(),hinted?'Die Garage ist links. Der Schlüssel soll unten am linken Torpfosten liegen.':
     'Der Sportplatz vom FC Rimhorn.',poster?.[0],poster?.[1],bench);
 }
 showVillageErrandActions([mowerPitchAction(),...sportBellActions(),...openVillageErrandActions('Stanges Klaus'),['Stanges Klaus beim Mähen zusehen',inspectMower]]);
}
function sportGarageQuestOpen(){
 return questAccess('asbach')||['suchen','hinweis','offen'].includes(keepsakeStage('wimpel'));
}
function openSportGarage(){
 dismissSportShout();
 const {phase}=ledger.asbach;
 if(!phase){
   setVillageScene(playerName(),'Die Garage links ist abgeschlossen. Vielleicht liegt der Schlüssel am Torpfosten.',
     'Linken Torpfosten ansehen',inspectSportGoalpost);
   return;
 }
 const wimpelStage=keepsakeStage('wimpel');
 const crate=['suchen','hinweis','offen'].includes(wimpelStage);
 resetFootballPitch();
 villageArt.src='./sportheim-garage.webp';
 villageArt.alt='Bierkisten, Bierfässer und rechts im Regal eine große Asbach-Flasche.';
 sportBottle.hidden=phase!=='schluessel'||!questAccess('asbach');
 sportWimpelCrate.hidden=!crate;
 const crateAction=crate?[wimpelStage==='offen'?'In die offene Kiste schauen':'Kiste unten im Regal ansehen',inspectWimpelCrate]:null;
 setVillageScene(playerName(),sportBottle.hidden&&!crate?'Die Garage ist offen. Im Regal stehen die alten Getränkekisten.':sportBottle.hidden?(wimpelStage==='offen'?
   'Die Kiste unten rechts ist offen. Der Wimpel liegt noch drin.':'Unten rechts im Regal steht eine Kiste mit Zahlenschloss.'):
   'Bierkisten, Fässer und Schnapsflaschen. Rechts im Regal steht die Drei-Liter-Bombe Asbach.',
   sportBottle.hidden?'Zurück zum Sportplatz':'Drei-Liter-Flasche mitnehmen',
   sportBottle.hidden?()=>visitFootballPitch(false):collectSportAsbach,crateAction);
 if(!sportBottle.hidden)showVillageItem('asbach-drei-liter.png','Drei-Liter-Flasche Asbach');
}
function showOpenWimpelCrate(){
 if(currentVillagePlace!==villagePlaces.pitch||keepsakeStage('wimpel')!=='offen')return;
 sportWimpelCrate.hidden=true;
 sportBottle.hidden=true;
 sportWimpelOpen.hidden=false;
 setVillageScene(playerName(),'Auf den alten Trikots liegt Leos rot-weißer Köln-Wimpel.',
   'Zurück zur Garage',openSportGarage);
 sportWimpelPickup.focus();
}
function pickUpWimpel(){
 if(sportWimpelOpen.hidden||pubClosedForNight()||!collectKeepsake('wimpel'))return;
 resetFootballPitch();
 setVillageScene(playerName(),'Den Köln-Wimpel bring ich dem Leo.',
   'Zurück zum Sportplatz',()=>visitFootballPitch(false),
   ledger.asbach.phase==='schluessel'&&questAccess('asbach')?['Weiter in die Garage',openSportGarage]:null);
 showVillageItem(houseKeepsakes.wimpel.asset,houseKeepsakes.wimpel.item);
}
function collectSportAsbach(){
 if(!questAccess('asbach')||ledger.asbach.phase!=='schluessel')return;
 ledger.asbach.phase='flasche';
 storeLedger();
 visitFootballPitch(false);
 showVillageItem('asbach-drei-liter.png','Drei-Liter-Flasche Asbach');
}
function returnFromSportToWerner(){
 villageDialog.close();
 enterPub(()=>travel('stools',bar));
}
document.querySelector('#sport-goalpost').addEventListener('click',inspectSportGoalpost);
document.querySelector('#sport-garage').addEventListener('click',inspectSportLock);
sportBottle.addEventListener('click',collectSportAsbach);
sportWimpelCrate.addEventListener('click',inspectWimpelCrate);
sportWimpelPickup.addEventListener('click',pickUpWimpel);

document.querySelector('#sport-rider').onclick=inspectMower;
document.querySelector('#sport-bench').onclick=inspectSportBench;
