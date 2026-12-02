'use strict';

const pitchControls=document.querySelector('#sport-pitch-tools');
const sportBottle=document.querySelector('#sport-asbach-bottle');
const sportYard=document.querySelector('#sport-yard');
const sportMower=document.querySelector('#sport-mower');
const sportShout=document.querySelector('#sport-shout');
let sportShoutTimer=null;

function resetFootballPitch(){
 clearTimeout(sportShoutTimer);
 sportShoutTimer=null;
 pitchControls.hidden=true;
 sportBottle.hidden=true;
 sportYard.hidden=true;
 sportShout.hidden=true;
}
function visitFootballPitch(){
 resetFootballPitch();
 villageArt.src='./'+villagePlaces.pitch.path;
 villageArt.alt=villagePlaces.pitch.image;
 pitchControls.hidden=false;
 sportYard.hidden=false;
 paintSportMower();
 sportShoutTimer=setTimeout(()=>{
   if(villageDialog.open&&!sportYard.hidden)sportShout.hidden=false;
 },1450);
 const {phase,hinted}=ledger.asbach;
 if(phase==='flasche'){
   setVillageScene(playerName(),'Die Drei-Liter-Flasche ist schon im Inventar.','Zurück zu Werner',returnFromSportToWerner);
 }else if(phase==='erledigt'){
   setVillageScene(playerName(),'Die Asbach-Flasche vom Sportheim hängt jetzt beim Werner.');
 }else{
   setVillageScene(playerName(),hinted?'Die Garage ist links. Der Schlüssel soll unten am linken Torpfosten liegen.':
     'Der Sportplatz vom FC. Links am Sportheim ist eine Garage.');
 }
}
function searchSportGoalpost(){
 if(ledger.asbach.phase){
   setVillageScene(playerName(),'Am linken Torpfosten liegt nichts mehr.');
   return;
 }
 ledger.asbach.phase='schluessel';
 storeLedger();
 setVillageScene(playerName(),'Unter dem linken Torpfosten steckt ein Garagenschlüssel. Ich nehm ihn mal mit.','Garage öffnen',openSportGarage);
}
function openSportGarage(){
 const {phase}=ledger.asbach;
 if(!phase){
   setVillageScene(playerName(),'Die Garage links ist abgeschlossen. Wo ist der Schlüssel?');
   return;
 }
 if(phase!=='schluessel'){
   setVillageScene(playerName(),'Die Flasche ist schon abgeholt.',phase==='flasche'?'Zurück zu Werner':'',phase==='flasche'?returnFromSportToWerner:null);
   return;
 }
 resetFootballPitch();
 villageArt.src='./sportheim-garage.webp';
 villageArt.alt='Bierkisten, Bierfässer und rechts im Regal eine große Asbach-Flasche.';
 sportBottle.hidden=false;
 setVillageScene(playerName(),'Bierkisten, Fässer und Schnapsflaschen. Rechts im Regal steht die Drei-Liter-Bombe Asbach.',
   'Drei-Liter-Flasche mitnehmen',collectSportAsbach);
}
function collectSportAsbach(){
 if(ledger.asbach.phase!=='schluessel')return;
 ledger.asbach.phase='flasche';
 storeLedger();
 visitFootballPitch();
}
function returnFromSportToWerner(){
 villageDialog.close();
 enterPub(()=>travel('stools',bar));
}
document.querySelector('#sport-goalpost').addEventListener('click',searchSportGoalpost);
document.querySelector('#sport-garage').addEventListener('click',openSportGarage);
sportBottle.addEventListener('click',collectSportAsbach);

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
