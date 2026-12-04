'use strict';

const wernerStories={
 1:{
   option:'Werner nach „Simone was here“ fragen',
   question:'Werner, unten im Damenklo steht mit Lippenstift „Simone was here“. Wer war denn die Simone?',
   lines:[
    ['Werner','Mir standen bei de Lissy am Küchenfenster. Unne im Hof, links beim Klo, hörste auf einmal so ein Rumoren. Das war die Frau vom Porno-Wilhelm. Die hat ihn auf’m Damenklo erwischt, wie er grad die Simone eselt.'],
    ['Werner','Un aus dem Klo ruft der Wilhelm: „Lass dir doch erklären!“'],
    ['Lissy','Ja, und während er noch mit seiner Frau redet, eselt er die Simone einfach weiter!'],
    ['Lissy','Und seine Frau schreit die ganze Zeit weiter: „Du Sau! Du Sau! Du Sau!“'],
   ],
 },
 2:{
   option:'Werner nach Elke fragen',
   question:'Werner, erzähl mal von Elke. Die hatte doch die zweite Dorfkneipe.',
   lines:[
     ['Werner','Ja, die Elke. Die hatte die zweite Dorfkneipe. Die war auch schon hier und hat einen Asbach-Cola nach dem anderen getrunken.'],
     ['Werner','Und dann fing die an zu erzählen. Über alles! Die hat geredet, da konntest du die alles fragen.'],
     ['Werner','Da hatte sie so einen Kerl dabei. Ich dacht, das wär wohl ihr Freund. Da frag ich sie: Elke, wer ist denn der Mann da?'],
     ['Lissy','Und die Elke sagt einfach: Das ist mein Lochstopfer!'],
     ['Lissy','Lochstopfer! So hat sie ihn genannt. Immer wieder: Das ist mein Lochstopfer!'],
   ],
 },
 3:{
   option:'Werner nach dem Grünewald auf der Kerb fragen',
   question:'Werner, weißt du noch, was mit dem Grünewald auf der Kerb vor zwei Jahren war?',
   lines:[
     ['Werner','Wisst ihr noch, auf der Kerb vor zwei Jahren? Da hat der Grünewald draußen im Hof die alte Bank zum Wippen gebracht. Wir haben aus’m Fenster geguckt. Auf einmal guckt der hoch, und da stehen die ganzen Leute außenrum.'],
     ['Lissy','Ja! Und er hat gesagt: „Macht euch fort! Macht euch fort!“ Und die Bank hat immer weitergewippt!'],
   ],
 },
 4:{
   option:'Werner nach Mario und der Schubkarre fragen',
   question:'Werner, wie war das damals mit Mario und der Schubkarre?',
   lines:[
     ['Werner','Wisst ihr noch damals, als ihr den Mario hier oben mit der Schubkarre abgeholt habt, weil er so besoffen war? Dann habt ihr ihn den ganzen steilen Buckel runtergefahren. Und der hat nix davon mitbekommen!'],
     ['Lissy','Ja, und ihr habt ihn einfach bei sich zu Hause im Garten abgekippt!'],
   ],
 },
 5:{
   option:'Werner nach Haschert und dem Puma fragen',
   question:'Werner, was erzählen die Leute da vom Haschert und dem Puma?',
   lines:[
     ['Werner','In de Gralle geht die Geschichte rum, der Haschert hätt nach einem Abend mit zu viel Äbbelwoi in die Hose gemacht.'],
     ['Lissy','Und der, der danebenstand, will schwören, es hätt gestunke, als wär da en Puma durchgelaufe!'],
     ['Werner','Bei jedem, der’s erzählt, wird der Puma größer. Was da wirklich war, weiß bloß der Haschert.'],
   ],
 },
};
function canAskAboutSimone(){return foundSecrets().found.includes('simone');}
function wernerStoryActionsAtCounter(){
 const keys=[];
 if(canAskAboutSimone())keys.push(1);
 if(ledger.day>1&&wernerStories[ledger.day])keys.push(ledger.day);
 return keys.map(key=>[wernerStories[key].option,()=>askForWernerStory(performance.now()/1000,key)]);
}
let wernerStory=null;
const wernerStoryLissySpot=[138,120];

function canTellWernerStory(){
 return readyAt('stools')&&!state.late&&!evening.order&&!cleanupJob&&!corner.delivery&&!tapGame&&
   !phoneActor('Lissy')&&!sockScene&&!wernerCopyScene&&nightProgress.beerStart===null&&
   currentTill(performance.now()/1000)===null&&!wernerStory;
}
function askForWernerStory(t,key){
 if(!wernerStories[key]||!canTellWernerStory()||(key===1&&!canAskAboutSimone()))return;
 const path=walkPlan([[80,130],nodes.kitchen,...route('kitchen','server').map(id=>nodes[id]),wernerStoryLissySpot],82);
 const today=wernerStories[key];
 wernerStory={key,lines:today.lines,index:-1,next:t+Math.max(1.7,path.duration),start:t,path,laughAt:null};
 prepareRoomAudio();
 speak(playerName(),today.question,wernerStoryActions);
 actionsMenu.open=true;
}
function wernerStoryActions(){
 return [[wernerStory?.laughAt===null?'Weiter erzählen':'Geschichte beenden',()=>tellWernerStoryLine(performance.now()/1000)],
   ['Zurück zum Tresen',()=>{wernerStory=null;bar();}]];
}
function playWernerStoryLaughter(t,delay=0,crowd=false){
 if(crowd||wernerStoryListeners(t).length)playTableLaughter(4,delay);
 else{
   playRoomSound('./werner-lachen.wav',delay,.87);
   playRoomSound('./lissy-kichern.wav',delay+3.3,.80);
 }
}
function tellWernerStoryLine(t){
 const story=wernerStory;
 if(!story)return;
 if(story.laughAt!==null){wernerStory=null;bar();return;}
 if(++story.index<story.lines.length){
   const [speaker,words]=story.lines[story.index];
   story.next=t+lineTime(words)+(speaker==='Lissy'?1.1:0);
   speak(speaker,words,wernerStoryActions);
   actionsMenu.open=true;
   return;
 }
 story.laughAt=t;
 const heard=ledger.stories.heardWernerStories??=[];
 if(!heard.includes(story.key)){
   heard.push(story.key);
   addEveningXp(3,{story:true});
   storeLedger();
 }
 story.next=t+5.25;
 playWernerStoryLaughter(t);
 speak('Werner',wernerStoryListeners(t).length?'Werner und Lissy lachen los. Die Gäste in Hörweite lachen mit.':
   'Werner und Lissy lachen sich am Tresen schlapp.',wernerStoryActions);
}
const simoneView=document.querySelector('#simone-hofblick');
const simoneCourtyard=new Image();
function drawSimoneCourtyard(shift){
 const c=simoneView.getContext('2d');
 c.drawImage(simoneCourtyard,0,0);
 if(!shift)return;
 c.save();
 c.beginPath();
 c.moveTo(251,105);c.lineTo(352,76);c.lineTo(357,245);c.lineTo(270,276);c.closePath();
 c.clip();c.drawImage(simoneCourtyard,shift,0);c.restore();
}
function advanceSimoneCourtyard(t){
 const story=wernerStory;
 if(story?.key!==1||story.laughAt!==null||story.index<0||story.index===1||!readyAt('stools')||state.late){
   simoneView.hidden=true;
   return;
 }
 if(!simoneCourtyard.src)simoneCourtyard.src='./simone-kuechenfenster.webp';
 if(!simoneCourtyard.naturalWidth)return;
 const fresh=simoneView.hidden||story.courtyardLine!==story.index;
 if(fresh){
   simoneView.hidden=false;
   story.courtyardLine=story.index;
   story.rattleAt=t+1.25;
   story.rattled=false;
 }
 const phase=t-story.rattleAt;
 if(phase>=0&&!story.rattled){
   story.rattled=true;
   playRoomSound('./simone-wc-riegel.wav',0,.78);
 }
 const shift=phase>=0&&phase<.7&&!villageReducedMotion.matches?
   Math.round(4*Math.sin(phase*80)*(1-phase/.7)):0;
 if(fresh||shift!==story.doorShift)drawSimoneCourtyard(shift);
 story.doorShift=shift;
}
function advanceWernerStory(t){
 advanceSimoneCourtyard(t);
 if(!wernerStory)return;
 if(!readyAt('stools')||state.late){wernerStory=null;return;}
 if(t>=wernerStory.next&&!dialogueIsPending(t))tellWernerStoryLine(t);
}
function drawWernerStoryLissy(t){
 const story=wernerStory;
 if(!story)return;
 const progress=limit((t-story.start)/story.path.duration);
 sprite(...along(story.path,progress),'Lissy',t,progress<1,null,progress<1?1:-1);
}
function wernerStoryListeners(t){
 const listeners=tableTalkSpeakers(t);
 if(evening.arrived.includes('Elleg')&&evening.ellegLeaving===null&&!personAsleep('Elleg',t)&&!hasGuestWcTrip('Elleg')){
   listeners.push({name:'Elleg',pos:ellegSeat,table:'stools'});
 }
 return listeners.filter(({pos})=>Math.hypot(pos[0]-serviceShop[0],pos[1]-serviceShop[1])<=145);
}
function drawWernerStoryLaughter(t){
 const start=wernerStory?.laughAt;
 if(start==null||t<start||t-start>=4.5)return;
 const [x,y]=serviceShop;
 label('Ha! Ha! Ha!',x-8,y-48,'#ffd294',8);
 label('Hihi!',wernerStoryLissySpot[0]+5,wernerStoryLissySpot[1]-42,'#eebbc0',7);
 for(const [i,{pos}] of wernerStoryListeners(t).entries()){
   if(t-start>=1.95+i*.1)label('Ha! Ha!',pos[0]+(i%2?7:-7),pos[1]-42-2*Math.sin((t-start)*13+i),'#ffd294',7);
 }
}
