'use strict';

const rumorTableNames=['table2','table3','table4'];
let rumorOfferDay=0;
const rumorStarter='Stefan aus Lützelbach';
const rumorTableVersions=[
 ['Sandra aus Breitenbrunn','Am Grill war vorhin die Flamme kurz aus. Einer hat schon nach einem Feuerlöscher gerufen.'],
 ['Nicole aus Haingrund','Der Grill hat wohl so gequalmt, dass einer fast die Feuerwehr gerufen hätte.'],
 ['Markus aus Seckmauern','Am Grill hat’s gequalmt. Angeblich wollte einer schon die Feuerwehr holen.'],
];

function readKerbRumor(saved,day){
 if(!saved||!Number.isInteger(saved.day)||saved.day<day-1||saved.day>day||
   ![1,2,3].includes(saved.stage)||!['offen','richtig','weiter'].includes(saved.answer))return null;
 const tables=Array.isArray(saved.tables)?[...new Set(saved.tables.filter(at=>rumorTableNames.includes(at)))]:[];
 return {day:saved.day,stage:saved.stage,answer:saved.answer,tables,revisited:saved.revisited===true};
}
function liveKerbRumor(){
 return ledger.stories.kerbRumor?.day===ledger.day?ledger.stories.kerbRumor:null;
}
function kerbRumorReady(){
 return kerb.active&&evening.minutes>=kerbGrillTime&&evening.minutes<closingTimeFor();
}
function kerbRumorStreetAction(){
 return kerbRumorReady()&&!liveKerbRumor()?['Was war am Grill los?',hearKerbRumorOutside]:null;
}
function advanceKerbRumorOffer(){
 if(rumorOfferDay===ledger.day||!kerbRumorStreetAction()||state.trail.length||state.freeTarget||frontDoorAt!==null)return;
 rumorOfferDay=ledger.day;
 speakStreet(rumorStarter,'Hat dir schon jemand erzählt, was mit dem Grill war?');
 actionsMenu.open=true;
}
function hearKerbRumorOutside(){
 if(state.room!=='street'||!kerbRumorStreetAction())return;
 ledger.stories.kerbRumor={day:ledger.day,stage:1,answer:'offen',tables:[],revisited:false};
 storeLedger();
 speakStreet(rumorStarter,'Am Grill war kurz die Flamme aus. Wir haben ihn einfach wieder angemacht.');
}
function kerbRumorTableAction(at){
 if(at==='regulars'&&isAfterKerbMorning()&&ledger.stories.kerbRumor?.day===ledger.day-1&&
   ledger.stories.kerbRumor.stage>=2)return ['Über den Grill von gestern reden',tellMorningRumor];
 if(!kerbRumorReady())return null;
 const story=liveKerbRumor();
 if(story&&story.stage<3&&rumorTableNames.includes(at)&&!story.tables.includes(at))return ['Nach dem Grill fragen',()=>hearKerbTableRumor(at)];
 if(story?.stage>=2&&at==='regulars')return ['Kerbgerücht erzählen',openKerbRumor];
 return null;
}
function hearKerbTableRumor(at){
 const story=liveKerbRumor();
 if(!readyAt(at)||!story||story.stage===3||!rumorTableNames.includes(at)||story.tables.includes(at))return;
 story.stage=2;
 story.tables.push(at);
 storeLedger();
 const [name,words]=rumorTableVersions[rumorTableNames.indexOf(at)];
 speak(name,words,[['Weiter zum Stammtisch',()=>travel('regulars',openKerbRumor)],['Zurück zum Tisch',()=>tableVisit(at)]]);
 actionsMenu.open=true;
}
function openKerbRumor(){
 if(!readyAt('regulars')||!kerbRumorReady())return;
 const story=liveKerbRumor();
 if(!story||story.stage<2)return;
 state.seat='regulars';
 const friend=cardGroup('regulars')[0]??rumorStarter;
 if(story.stage===3){
   speak(friend,story.answer==='richtig'?'Gut, dass du’s aufgeklärt hast. Die Bratwurst ist jedenfalls wieder warm.':
     'Jetzt erzählen sie draußen, die Feuerwehr hätte die Bratwurst gerettet.',locationActions);
   return;
 }
 speak(friend,'Stimmt’s, dass die Feuerwehr am Grill war?',[
   ['Richtigstellen',()=>answerKerbRumor('richtig',friend)],
   ['Noch einen draufsetzen',()=>answerKerbRumor('weiter',friend)],
 ]);
 actionsMenu.open=true;
}
function answerKerbRumor(answer,friend){
 const story=liveKerbRumor();
 if(!readyAt('regulars')||story?.stage!==2)return;
 Object.assign(story,{stage:3,answer});
 storeLedger();
 const words=answer==='richtig'?'Die Flamme war kurz aus. Das war alles.':
   'Klar. Die haben erst gelöscht und dann selber Bratwurst bestellt.';
 speak(playerName(),words,locationActions);
 queuePubReaction(friend,answer==='richtig'?'Na dann erzähl ich das draußen auch so.':'Hab ich’s doch gewusst!',performance.now()/1000,1.5);
}
function morningRumorWords(story){
 return story.answer==='weiter'?'Seit gestern behauptet einer, die Feuerwehr hätte noch Bratwurst bestellt. Der Grillmeister lacht immer noch.':
   story.answer==='richtig'?'Ich hab gestern noch drei Leuten gesagt, dass bloß die Flamme aus war. Heute fragt wieder einer nach der Feuerwehr.':
     'Am Grill war doch gestern bloß kurz die Flamme aus. Wo kam auf einmal die Geschichte mit der Feuerwehr her?';
}
function tellMorningRumor(){
 const story=ledger.stories.kerbRumor;
 if(!isAfterKerbMorning()||!story||story.day!==ledger.day-1||story.stage<2)return;
 const name=cardGroup('regulars')[0]??'Lissy';
 story.revisited=true;
 storeLedger();
 speak(name,morningRumorWords(story),locationActions);
}
function morningRumorRemark(t){
 const story=ledger.stories.kerbRumor;
 if(!story||story.day!==ledger.day-1||story.revisited||story.stage<2)return false;
 story.revisited=true;
 storeLedger();
 showPubRemark('Lissy',morningRumorWords(story),t,8);
 return true;
}
