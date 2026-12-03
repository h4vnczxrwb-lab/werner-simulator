'use strict';

const soloEveningMinuteSeconds=1.65;
const eveningStoryRotation=[
 'deckel','petra','foto','mario','kai-haus','leo-wimpel','schnitzel','gerd-tauben','lupita','merle-nudeln',
 'strom','petra-dose','ronny','michael-pad','musik','kassette',
 'dartwette','bier','feierabend','schlüssel','holger','idde',
];
function storyNight(id,day=ledger.day){
 return eveningStoryRotation[(day-1)%eveningStoryRotation.length]===id;
}
function eveningClockMinuteSeconds(){
 return onlineSession?eveningMinuteSeconds:soloEveningMinuteSeconds/eveningSpeed;
}

const eveningSpeedKey='werner-simulator-clock-speed';
const eveningSpeedPicker=document.querySelector('#game-time-speed');
const eveningSpeeds=[.25,.5,1,2,4];
const savedEveningSpeed=Number(saveRead(eveningSpeedKey));
let eveningSpeed=eveningSpeeds.includes(savedEveningSpeed)?savedEveningSpeed:1;
eveningSpeedPicker.value=String(eveningSpeed);
eveningSpeedPicker.addEventListener('change',()=>{
 const speed=Number(eveningSpeedPicker.value);
 if(onlineSession||!eveningSpeeds.includes(speed)){
   eveningSpeedPicker.value=String(eveningSpeed);
   return;
 }
 const now=performance.now()/1000;
 const elapsed=now-evening.clockStart;
 evening.clockStart=now-elapsed*eveningSpeed/speed;
 eveningSpeed=speed;
 saveWrite(eveningSpeedKey,String(speed));
});
function syncEveningSpeedPicker(){
 eveningSpeedPicker.disabled=Boolean(onlineSession);
 eveningSpeedPicker.title=onlineSession?'Im Mehrspieler läuft für beide dieselbe Uhr.':'1× ist das um ein Drittel verlängerte Standardtempo.';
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
function openStoryChoice(name,line,choices,parent=null){
 if([...document.querySelectorAll('dialog[open]')].some(dialog=>dialog!==storyChoiceDialog&&dialog!==parent))return false;
 storyChoiceSpeaker.textContent=parent?name:displayGuestName(name);
 storyChoiceLine.textContent=parent?line:sceneNameWords(name,line);
 storyChoiceDialog.removeAttribute('data-keypad');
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
   'kai-haus':!village.houseQuests.kai&&playerName()!=='Kai'?'Ich könnte mal bei Kai daheim klingeln.':'',
   lupita:!village.houseQuests.cassette?'Ich könnte mal bei Lupita vorbeischauen.':'',
   ronny:!village.houseQuests.cards?'Ich könnt bei Patrick und Manuel klingeln.':'',
   'leo-wimpel':!keepsakeStage('wimpel')?'Ich könnt mal bei Leo klingeln.':'',
   'gerd-tauben':!keepsakeStage('taubenring')?'Der Gerd wollte was wegen seinen Tauben.':'',
   'merle-nudeln':!keepsakeStage('glasnudeln')?'Bei Merle könnt ich nach den Glasnudeln fragen.':'',
   'petra-dose':!keepsakeStage('brotdose')?'Ich hör mal, was die Petra ruft.':'',
   'michael-pad':!keepsakeStage('controller')?'Ich könnte mal bei Lotte und Pedi klingeln.':'',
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
