'use strict';

const wernerStories={
 1:{
   simone:true,
   option:'Werner nach der Geschichte vom Porno-Wilhelm fragen',
   question:'Werner, wie war das damals noch mal mit’m Porno-Wilhelm, als er die Simone geeselt hat?',
   lines:[
    ['Werner','Wir standen am Fenster. Auf einmal hörst du unten so ein lautes Rumoren. Das war die Frau vom Porno-Wilhelm. Die hat ihn auf’m Damenklo erwischt, wie er grad die Simone eselt.'],
    ['Werner','Und der Wilhelm guckt seine Frau an und sagt: „Lass dir doch erklären!“'],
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
function storyForToday(){return wernerStories[ledger.day]??wernerStories[1];}
let wernerStory=null;
const wernerStoryLissySpot=[138,120];

function canTellWernerStory(){
 return readyAt('stools')&&!state.late&&!evening.order&&!cleanupJob&&!corner.delivery&&!tapGame&&
   !phoneActor('Lissy')&&!sockScene&&!wernerCopyScene&&nightProgress.beerStart===null&&
   currentTill(performance.now()/1000)===null&&!wernerStory;
}
function askForWernerStory(t,key=wernerStories[ledger.day]?ledger.day:1){
 if(!canTellWernerStory())return;
 const path=walkPlan([[80,130],nodes.kitchen,...route('kitchen','server').map(id=>nodes[id]),wernerStoryLissySpot],82);
 const today=wernerStories[key];
 wernerStory={key,lines:today.lines,simone:today.simone,index:-1,next:t+Math.max(1.7,path.duration),start:t,path,laughAt:null};
 prepareRoomAudio();
 playRoomSound('./werner-lachen.wav',0,.43,1.08,.88);
 speak(playerName(),today.question,wernerStoryActions);
 actionsMenu.open=true;
}
function canMentionSimone(story){
 return story?.simone&&story.laughAt!==null&&!story.simoneMentioned&&foundSecrets().found.includes('simone');
}
function wernerStoryActions(){
 const options=[];
 if(canMentionSimone(wernerStory))options.push(['Erzählen, was auf der Fliese steht',mentionSimone]);
 options.push([wernerStory?.laughAt===null?'Weiter erzählen':'Geschichte beenden',()=>tellWernerStoryLine(performance.now()/1000)],
   ['Zurück zum Tresen',()=>{wernerStory=null;bar();}]);
 return options;
}
function mentionSimone(){
 const story=wernerStory;
 if(!canMentionSimone(story))return;
 const t=performance.now()/1000;
 story.simoneMentioned=true;
 story.laughAt=t+1.6;
 story.next=t+7;
 speak(playerName(),'Unten im Damenklo steht’s immer noch auf der Fliese. „simone was here“.',wernerStoryActions);
 queuePubReaction('Lissy','Hahaha! Mit Lippenstift? Un die Fliese hab ich die ganze Zeit geputzt!',t,1.6);
 playWernerStoryLaughter(t,1.6,true);
}
function playWernerStoryLaughter(t,delay=0,crowd=false){
 playRoomSound('./werner-lachen.wav',delay,.87);
 playRoomSound('./lissy-kichern.wav',delay+.5,.80);
 if(crowd||wernerStoryListeners(t).length){
   playRoomSound('./werner-lachen.wav',delay+.83,.24,1.24);
   playRoomSound('./werner-lachen.wav',delay+1.22,.25,.96);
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
 story.next=t+(canMentionSimone(story)?14:5.25);
 playWernerStoryLaughter(t);
 speak('Werner',wernerStoryListeners(t).length?'Werner und Lissy lachen los. Die Gäste in Hörweite lachen mit.':
   'Werner und Lissy lachen sich am Tresen schlapp.',wernerStoryActions);
}
function advanceWernerStory(t){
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
   if(t-start>=.46+i*.1)label('Ha! Ha!',pos[0]+(i%2?7:-7),pos[1]-42-2*Math.sin((t-start)*13+i),'#ffd294',7);
 }
}
