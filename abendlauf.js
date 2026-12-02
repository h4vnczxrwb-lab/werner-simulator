'use strict';

const soloEveningMinuteSeconds=1.65;
const eveningStoryRotation=[
 'deckel','petra','foto','mario','schnitzel','strom','musik','kassette',
 'dartwette','bier','feierabend','schlüssel','holger','idde',
];
function storyNight(id,day=ledger.day){
 return eveningStoryRotation[(day-1)%eveningStoryRotation.length]===id;
}
function eveningClockMinuteSeconds(){
 return onlineSession?eveningMinuteSeconds:soloEveningMinuteSeconds;
}

const storyChoiceDialog=document.querySelector('#story-choice');
const storyChoiceSpeaker=document.querySelector('#story-choice-speaker');
const storyChoiceLine=document.querySelector('#story-choice-line');
const storyChoiceActions=document.querySelector('#story-choice-actions');
let storyChoicePauseAt=null;

function pauseForStoryChoice(){
 if(storyChoicePauseAt!==null)evening.clockStart+=performance.now()/1000-storyChoicePauseAt;
 storyChoicePauseAt=null;
}
function storyChoiceAvailable(){
 return !storyChoiceDialog.open&&!document.querySelector('dialog[open]');
}
function openStoryChoice(name,line,choices){
 if(document.querySelector('dialog[open]:not(#story-choice)'))return false;
 storyChoiceSpeaker.textContent=displayGuestName(name);
 storyChoiceLine.textContent=sceneNameWords(name,line);
 storyChoiceActions.replaceChildren();
 for(const [text,fn] of choices)addButton(storyChoiceActions,text,()=>{
   if(!storyChoiceDialog.open)return;
   pauseForStoryChoice();
   storyChoiceDialog.close();
   fn();
 });
 if(!storyChoiceDialog.open){
   if(!onlineSession)storyChoicePauseAt=performance.now()/1000;
   storyChoiceDialog.showModal();
 }
 storyChoiceActions.querySelector('button')?.focus({preventScroll:true});
 return true;
}
storyChoiceDialog.addEventListener('cancel',event=>event.preventDefault());
storyChoiceDialog.addEventListener('close',()=>{
 if(!storyChoiceDialog.open)pauseForStoryChoice();
});

function eveningStoryHint(){
 const current=eveningStoryRotation[(ledger.day-1)%eveningStoryRotation.length];
 const scenes=pubScenes(),evenings=pubEvenings(),village=villageStories();
 return ({
   deckel:!evenings.coaster?'Ich schau heute mal an der Theke vorbei.':'',
   petra:!scenes.petra?'Drinnen bleib ich in Hörweite vom Telefon.':'',
   foto:!scenes.photo?'Heut wär ein Gruppenfoto am Stammtisch was.':'',
   mario:!village.mario?'Heute frag ich Werner nach der Schubkarre.':'',
   schnitzel:!scenes.cutlet?'Später frag ich Lissy, ob noch ein Kochkässchnitzel da ist.':'',
   strom:!scenes.power?'Heute spiel ich ne Runde Dart.':'',
   musik:!scenes.requests||scenes.requests.day<ledger.day?'Ich hätt heut mal wieder Lust, beim Werner Musik auszusuchen.':'',
   kassette:!evenings.cassette?'Hinterm Wandtelefon hat doch mal jemand eine Kassette versteckt.':'',
   dartwette:!evenings.bet?'Was hat Idde noch mal übers Dartwerfen gesagt?':'',
   bier:!evenings.gift?'Ich schau zuerst am Stammtisch vorbei.':'',
   feierabend:!evenings.elleg?'Heut bleib ich mal bis zur letzten Runde.':'',
   schlüssel:!village.fireKey?'Was liegt da eigentlich unter Werners Sessel?':'',
   holger:!village.holgerHelpDay?'Ich frag an der Theke mal nach Holgers Deckel.':'',
   idde:!village.iddeStoryDone?'Idde wollte mir noch was erzählen.':'',
 })[current]??'';
}
