'use strict';

const pitchControls=document.querySelector('#sport-pitch-tools');
const sportBottle=document.querySelector('#sport-asbach-bottle');
const sportYard=document.querySelector('#sport-yard');
const sportMower=document.querySelector('#sport-mower');
const sportShout=document.querySelector('#sport-shout');
const sportPicture=document.querySelector('#village-place-picture');
const sportKey=document.querySelector('#sport-key');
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
 sportKey.hidden=true;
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
 paintSportMower();
 if(announce)sportShoutTimer=setTimeout(()=>{
   if(!villageDialog.open||sportYard.hidden)return;
   setSpeechBubble(sportShout,'Stanges Klaus','Aaaaah. Ihr Kerle. Ich komm auch bald.');
   sportShout.hidden=false;
   sportShoutTimer=setTimeout(dismissSportShout,5200);
 },1450);
 const {phase,hinted}=ledger.asbach;
 const poster=canReadBreakfastPoster()?['Alten Kerb-Zettel im Schaukasten lesen',readBreakfastPoster]:null;
 const bench=keepsakeSportBenchAction();
 if(phase==='flasche'){
   setVillageScene(playerName(),'Die Drei-Liter-Flasche ist schon im Inventar.','Zurück zu Werner',returnFromSportToWerner,poster,bench);
 }else if(phase==='erledigt'){
   setVillageScene(playerName(),'Die Asbach-Flasche vom Sportheim hängt jetzt beim Werner.',poster?.[0],poster?.[1],bench);
 }else{
   setVillageScene(playerName(),hinted?'Die Garage ist links. Der Schlüssel soll unten am linken Torpfosten liegen.':
     'Der Sportplatz vom FC Rimhorn.',poster?.[0],poster?.[1],bench);
 }
 showVillageErrandActions(sportBellActions());
}
function inspectSportGoalpost(){
 resetFootballPitch();
 sportPicture.dataset.closeup='goalpost';
 sportKey.hidden=Boolean(ledger.asbach.phase)||!sportGarageQuestOpen();
 setVillageScene(playerName(),sportKey.hidden?'Am linken Torpfosten liegt nichts mehr.':'Der linke Torpfosten.',
   'Zurück zum Sportplatz',()=>visitFootballPitch(false));
}
function collectSportKey(){
 if(!sportGarageQuestOpen()||sportKey.hidden||sportPicture.dataset.closeup!=='goalpost'||ledger.asbach.phase)return;
 ledger.asbach.phase='schluessel';
 sportKey.hidden=true;
 storeLedger();
 setVillageScene(playerName(),'Ein Garagenschlüssel. Ich steck ihn ein.','Zurück zum Sportplatz',()=>visitFootballPitch(false));
 showVillageItem('sportheim-garagenschluessel.png','Garagenschlüssel vom Sportheim');
}
function sportGarageQuestOpen(){
 return questAccess('asbach')||['suchen','hinweis','offen'].includes(keepsakeStage('wimpel'));
}
function openSportGarage(){
 dismissSportShout();
 const {phase}=ledger.asbach;
 if(!sportGarageQuestOpen()){
   setVillageScene(playerName(),'Das ist die Garage vom Sportheim.');
   return;
 }
 if(!phase){
   setVillageScene(playerName(),'Die Garage links ist abgeschlossen. Vielleicht liegt der Schlüssel am Torpfosten.',
     'Linken Torpfosten ansehen',inspectSportGoalpost);
   return;
 }
 const wimpelStage=keepsakeStage('wimpel');
 const crate=['suchen','hinweis','offen'].includes(wimpelStage);
 if(phase!=='schluessel'&&!crate){
   setVillageScene(playerName(),'Die Flasche ist schon abgeholt.',phase==='flasche'?'Zurück zu Werner':'',phase==='flasche'?returnFromSportToWerner:null);
   return;
 }
 resetFootballPitch();
 villageArt.src='./sportheim-garage.webp';
 villageArt.alt='Bierkisten, Bierfässer und rechts im Regal eine große Asbach-Flasche.';
 sportBottle.hidden=phase!=='schluessel'||!questAccess('asbach');
 sportWimpelCrate.hidden=!crate;
 const crateAction=crate?[wimpelStage==='offen'?'In die offene Kiste schauen':'Kiste unten im Regal ansehen',inspectWimpelCrate]:null;
 setVillageScene(playerName(),sportBottle.hidden?(wimpelStage==='offen'?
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
sportKey.addEventListener('click',collectSportKey);
document.querySelector('#sport-garage').addEventListener('click',openSportGarage);
sportBottle.addEventListener('click',collectSportAsbach);
sportWimpelCrate.addEventListener('click',inspectWimpelCrate);
sportWimpelPickup.addEventListener('click',pickUpWimpel);

function paintSportMower(){
 const paint=sportMower.getContext('2d');
 if(!paint)return;
 const rect=(x,y,w,h,color)=>{paint.fillStyle=color;paint.fillRect(x,y,w,h);};
 paint.clearRect(0,0,48,34);
 paint.imageSmoothingEnabled=false;
 if(kerbGuestArt.complete&&kerbGuestArt.naturalWidth)paint.drawImage(kerbGuestArt,24,0,24,30,7,0,17,22);
 rect(9,18,14,9,'#303342');
 rect(20,21,10,5,'#505264');
 rect(7,22,32,8,'#455844');
 rect(9,22,14,5,'#768b4d');
 rect(28,19,12,8,'#95603c');
 rect(29,19,12,2,'#d3a85e');
 rect(29,16,2,6,'#312a2b');
 rect(8,27,9,7,'#222128');rect(32,27,7,7,'#222128');
 rect(10,29,5,3,'#666055');rect(34,29,3,3,'#666055');
}
