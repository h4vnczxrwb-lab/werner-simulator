'use strict';

function findKerbCassette(){
 const fresh=unlockSecret('kerbkassette');
 speak(playerName(),fresh?'Hinter dem Telefon steckt eine Kassette. „Kerb ’95“, Seite B.':
   'Das ist die Kassette mit der Kerb ’95.',[
   ['Seite B einlegen',playKerbCassette],['Später',locationActions],
 ]);
 actionsMenu.open=true;
}
function playKerbCassette(){
 if(state.room!=='ground'||!foundSecrets().found.includes('kerbkassette'))return;
 prepareRoomAudio();
 playRoomSound('./werner-lachen.wav',0,.36,.83,.31);
 playRoomSound('./werner-lachen.wav',.35,.35,1.05,.34);
 playRoomSound('./werner-lachen.wav',.75,.31,.89,.38);
 speak('Kassette','La la la … Kerb ’95, jetzt alle mit!',locationActions);
 showSceneSpeech('Lissy','Werner, das bist doch du. Das hör ich bis in die Küche!',5,{defer:true});
 showSceneSpeech('Werner','Ich? Das war der Hogan!',5,{defer:true});
}

function findLampCoaster(){
 const fresh=unlockSecret('letzterstrich');
 speak(playerName(),fresh?'Unter der Lampe kann ich’s lesen. „Bezahlt mit einem Lied.“':
   'Der alte Deckel. „Bezahlt mit einem Lied.“',[
   ['Werner den Bierdeckel zeigen',showLampCoasterToWerner],['Zurück',locationActions],
 ]);
 actionsMenu.open=true;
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
