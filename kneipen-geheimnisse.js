'use strict';

function findKerbCassette(){
 if(foundSecrets().found.includes('kerbkassette')){
   openQuestItemDetail('kerb-kassette.png','Kerb ’95 · Seite B','Die Kassette vom Telefon.', ['Seite B einlegen',playKerbCassette]);
   return;
 }
 openDorfDetail('telefonband','Hinter dem Telefon','Neben dem Spiralkabel schaut ein Stück schwarzer Kunststoff hervor.');
 detailAction('Kassette herausziehen',[48,18,50,73],()=>{
   unlockSecret('kerbkassette');
   detailView.close();
   openQuestItemDetail('kerb-kassette.png','Kerb ’95 · Seite B','Auf dem Etikett steht in Kugelschreiber „Kerb ’95“. Das Band ist auf Seite B zurückgespult.', ['Seite B einlegen',playKerbCassette]);
 });
}
function playKerbCassette(){
 if(state.room!=='ground'||!foundSecrets().found.includes('kerbkassette'))return;
 markInventoryClueUsed('kerbkassetteGespielt');
 prepareRoomAudio();
 playRoomSound('./werner-lachen.wav',0,.36,.83,.31);
 playRoomSound('./werner-lachen.wav',.35,.35,1.05,.34);
 playRoomSound('./werner-lachen.wav',.75,.31,.89,.38);
 dismissSceneActions();
 dismissActionMenu();
 speak('Kassette','Klack. Seite B läuft. La la la … Kerb ’95, jetzt alle mit!',locationActions,{immediate:true});
 showSceneSpeech('Lissy','Werner, das bist doch du. Das hör ich bis in die Küche!',5,{defer:true});
 showSceneSpeech('Werner','Ich? Das war der Hogan!',5,{defer:true});
}

function findLampCoaster(){
 openDorfDetail('deckel','Am Stammtisch','Am Rand des alten Deckels sind ein paar Striche durchgedrückt. Was steht auf der Rückseite?');
 detailAction('Deckel umdrehen und ins Licht halten',[15,15,72,74],()=>{
   openDorfDetail('deckel-inschrift','Die Rückseite des Bierdeckels','Zwischen den Bleistiftstrichen steht: „Bezahlt mit einem Lied.“');
   unlockSecret('letzterstrich');
   detailAction('Werner den Deckel zeigen',[16,14,68,72],()=>{
     detailView.close();
     showLampCoasterToWerner();
   });
 });
}
function showLampCoasterToWerner(){
 if(!foundSecrets().found.includes('letzterstrich'))return;
 travel('stools',()=>{
   state.seat='stools';
   speak('Werner','Der Elleg hatte kein Kleingeld. Dafür hat er „Los chicos“ gesungen. Beim dritten Refrain hab ich ihm den Deckel erlassen, damit endlich Ruhe war.',locationActions);
 });
}

function recordFlipperEcho(score){
 const secret=ledger.stories.flipperEcho??={last:0,free:false,wonDay:0,told:false};
 const won=score>0&&score===secret.last&&unlockSecret('flipperzwilling');
 secret.last=score;
 if(won){
   secret.free=true;
   secret.wonDay=ledger.day;
 }
 storeLedger();
 return won;
}
function takeFlipperCredit(){
 const cutlet=pubScenes().cutlet;
 if(cutlet?.credit){cutlet.credit=false;storeLedger();return true;}
 const secret=ledger.stories.flipperEcho;
 if(!secret?.free)return payArcadeCredit('pinball');
 secret.free=false;
 storeLedger();
 return true;
}
function advanceFlipperStory(t){
 const secret=ledger.stories.flipperEcho;
 if(!secret?.wonDay||secret.told||secret.wonDay>=ledger.day||state.room!=='ground'||personAsleep('Elleg',t)||
   sceneSpeechDistance({name:'Elleg'})>42||dartFocus()||dialogueIsPending(t)||document.querySelector('dialog[open]'))return;
 showSceneSpeech('Elleg','Die Freikugel am Flipper? Den Trick hab ich dir doch beigebracht!',5,{
   nearby:()=>state.room==='ground'&&sceneSpeechDistance({name:'Elleg'})<=45&&!personAsleep('Elleg'),
   onStart:()=>{secret.told=true;storeLedger();},
 });
}
