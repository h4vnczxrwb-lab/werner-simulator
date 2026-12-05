'use strict';

const wernerStories={
 1:{
   option:'Werner nach „Simone was here“ fragen',
   question:'Werner, unten im Damenklo steht mit Lippenstift „Simone was here“. Was war denn da los?',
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
   question:'Werner, in der Schubkarre liegt ein Kerb-Shirt mit Marios Namen. Wie kommt das denn da rein?',
   lines:[
     ['Werner','Des Shirt vom Mario? Letzte Kerb lag der hier im Hof und hat gepennt. Der Holger hat die Karre geholt, der Grünewald hat ihn mit reingehievt.','hof'],
     ['Holger','„Ich lauf selber!“, hat er noch gemurmelt. Da hat er schon in der Karre gelegen.','hof'],
     ['Holger','Und bis zum Hoftor hat er geschnarcht.','obenecke'],
     ['Werner','Der Buckel geht da ganz schön steil runner.','hofmauer'],
     ['Holger','Der Grünewald hatt den einen Griff, ich den andern.','scheune'],
     ['Holger','Mir mussten die Karre richtig festhalte.','kurve'],
     ['Holger','Sonst wär uns der Mario den ganze Buckel runnergepurzelt. Und der hat seelenruhig weitergepennt.','balkon'],
     ['Holger','Am Gartetürche war Schluss. Am nächste Morgen lag sein Shirt wieder in der Karre. Aber heimgebracht ham wir ihn!','einfahrt'],
     ['Lissy','Heimgebracht? Ihr habt ihn einfach bei sich zu Hause im Garten abgekippt!','garten'],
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
function canAskAboutSimone(){return foundSecrets().found.includes('simone')||ledger.stories.heardWernerStories.includes(1);}
function wernerMemoryActions(){
 const heard=ledger.stories.heardWernerStories;
 const actions=[];
 if(ledger.stories.marioShirtRead||heard.includes(4))actions.push([heard.includes(4)?'Marios Geschichte nochmal erzählen lassen':'Marios Geschichte erzählen lassen',()=>openStoryFilm('mario')]);
 if(canAskAboutSimone())actions.push([heard.includes(1)?'Simones Geschichte nochmal erzählen lassen':'Simones Geschichte erzählen lassen',()=>openStoryFilm('simone')]);
 return actions;
}
function wernerStoryActionsAtCounter(){
 const keys=[];

 for(const day of [2,3,5])if(ledger.day>=day)keys.push(day);

 const heard=ledger.stories.heardWernerStories??[];
 const titles={1:'Simone',2:'Elke',3:'Grünewald auf der Kerb',4:'Marios Heimfahrt',5:'Haschert und der Puma'};
 return [...new Set([...keys,...heard.filter(key=>key!==1&&key!==4)])].map(key=>[heard.includes(key)?'Geschichte nochmal erzählen lassen · '+titles[key]:wernerStories[key].option,()=>askForWernerStory(performance.now()/1000,key)]);
}
let wernerStory=null;
const wernerStoryLissySpot=[138,120];

function canTellWernerStory(){
 return readyAt('stools')&&!state.late&&!evening.order&&!cleanupJob&&!corner.delivery&&!tapGame&&
   !phoneActor('Lissy')&&!sockScene&&!wernerCopyScene&&nightProgress.beerStart===null&&
   currentTill(performance.now()/1000)===null&&!wernerStory;
}
function askForWernerStory(t,key,read=false){
 if(!wernerStories[key]||(!ledger.stories.heardWernerStories?.includes(key)&&((key===4&&!ledger.stories.marioShirtRead)||(key===1&&!canAskAboutSimone()))))return;
 if(key===1){openStoryFilm('simone');return;}
 if(key===4&&!read){openStoryFilm('mario');return;}
 if(!canTellWernerStory())return;
 const path=walkPlan([[80,130],nodes.kitchen,...route('kitchen','server').map(id=>nodes[id]),wernerStoryLissySpot],82);
 const today=wernerStories[key];
 wernerStory={key,lines:today.lines,index:-1,next:key===4?Infinity:t+Math.max(1.7,path.duration),start:t,path,laughAt:null};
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
   story.next=story.key===4?Infinity:t+lineTime(words)+(speaker==='Lissy'?1.1:0);
   speak(speaker,words,wernerStoryActions);
   actionsMenu.open=true;
   return;
 }
 story.laughAt=t;
 rewardWernerStory(story.key);
 story.next=t+5.25;
 playWernerStoryLaughter(t,0,story.key===4);
 setActionMenu(wernerStoryActions);
}
const simoneView=document.querySelector('#simone-hofblick');
const simoneCourtyard=new Image();
function drawSimoneCourtyard(shift,canvas=simoneView){
 const c=canvas.getContext('2d');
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
 const frame=document.querySelector('#mario-erinnerung');
 const index=wernerStory?.key===4&&wernerStory.laughAt===null&&readyAt('stools')&&!state.late?wernerStory.index:-1;
 frame.hidden=index<0;
 if(index>=0&&frame.dataset.index!==String(index)){
   frame.dataset.index=String(index);const shot=wernerStory.lines[index][2];frame.src='./mario-'+shot+'.webp?v=390';
   frame.alt={hof:'Grünewald und Holger schieben Mario aus Werners Hof.',obenecke:'Von oben sieht man, wie sie aus dem Hof um die weiße Mauer biegen.',hofmauer:'Los geht es an der weißen Hofmauer.',scheune:'Vorbei an der alten Scheune rechts an der Straße.',kurve:'Die Karre rollt in die Linkskurve.',balkon:'Grünewald und Holger halten die Karre am Gefälle fest.',einfahrt:'Die Straße biegt vor Marios Haus nach rechts.',garten:'Mario schläft in seinem Garten weiter.'}[shot];
 }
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
 if(t-start>=1.95)label('Hihi!',wernerStoryLissySpot[0]+5,wernerStoryLissySpot[1]-42,'#eebbc0',7);
 for(const [i,{pos}] of wernerStoryListeners(t).entries()){
   if(t-start>=1.95+i*.1)label('Ha! Ha!',pos[0]+(i%2?7:-7),pos[1]-42-2*Math.sin((t-start)*13+i),'#ffd294',7);
 }
}

function rewardWernerStory(key){
 const heard=ledger.stories.heardWernerStories??=[];
 if(!heard.includes(key)){
   heard.push(key);
   addEveningXp(3,{story:true});
   storeLedger();
 }
}

const marioFilm=document.querySelector('#mario-film'),marioVideo=marioFilm.querySelector('video');
const filmInfo={
 schnee:{file:'elleg-im-schnee.mp4',title:'Elleg im Schnee',finish:()=>toldAnecdotes.add(kneipenAnekdoten.find(s=>s.narrator==='Raymundo'))},
 mario:{file:'marios-schubkarrenfahrt.mp4',title:'Marios Schubkarrenfahrt',finish:()=>rewardWernerStory(4)},
 marco:{file:'fussnaeschels-marco-stammtisch.mp4',title:'Fußnäschels Marco · Mallorca 1993',finish:completeMarcoStory},
};
const filmCanvas=marioFilm.querySelector('canvas'),filmLine=marioFilm.querySelector('p[data-line]');
const filmNext=marioFilm.querySelector('[data-next]'),filmRead=marioFilm.querySelector('#mario-film-read');
let filmPauseAt=null,filmFrame=0,simoneLine=0;
function positionStoryFilm(){
 if(!marioFilm.open)return;
 const box=document.querySelector('#world').getBoundingClientRect();
 Object.assign(marioFilm.style,{left:box.left+'px',top:box.top+'px',width:box.width+'px',height:box.height+'px'});
}
window.addEventListener('resize',positionStoryFilm);
window.addEventListener('scroll',positionStoryFilm,true);
function showSimoneLine(){
 const [name,words]=wernerStories[1].lines[simoneLine];
 filmLine.textContent=name+' · '+words;
 const last=simoneLine===wernerStories[1].lines.length-1;
 filmNext.textContent=last?'Geschichte beenden':'Weiter';
 if(last){rewardWernerStory(1);playWernerStoryLaughter(performance.now()/1000,1.5,true);}
 if(simoneLine===1)playRoomSound('./simone-wc-riegel.wav',0,.78);
 cancelAnimationFrame(filmFrame);
 const start=performance.now();
 function paint(now){
   if(!marioFilm.open||marioFilm.dataset.story!=='simone')return;
   const age=(now-start)/1000;
   const shift=simoneLine===1&&age<.7&&!villageReducedMotion.matches?Math.round(4*Math.sin(age*80)*(1-age/.7)):0;
   if(simoneCourtyard.naturalWidth)drawSimoneCourtyard(shift,filmCanvas);
   if(age<.75||!simoneCourtyard.complete)filmFrame=requestAnimationFrame(paint);
 }
 filmFrame=requestAnimationFrame(paint);
}
function openStoryFilm(key){
 if(marioFilm.open)return;
 dismissSceneActions();
 const simone=key==='simone',film=filmInfo[key];
 marioFilm.dataset.story=key;
 marioFilm.setAttribute('aria-label',simone?'Simone was here':film.title);
 filmCanvas.hidden=filmLine.hidden=!simone;
 marioVideo.hidden=filmRead.hidden=simone;
 filmNext.textContent='Pause';
 document.querySelector('#mario-film-status').hidden=true;
 document.querySelector('#world').scrollIntoView({block:'nearest'});
 if(!onlineSession)filmPauseAt=performance.now()/1000;
 marioFilm.showModal();
 positionStoryFilm();
 if(simone){
   simoneLine=0;
   if(!simoneCourtyard.src)simoneCourtyard.src='./simone-kuechenfenster.webp';
   prepareRoomAudio();
   showSimoneLine();
 }else{
   marioVideo.setAttribute('aria-label',film.title);
   marioVideo.src='./'+film.file;
   marioVideo.play().catch(()=>{filmNext.textContent='Abspielen';});
 }
}
filmNext.onclick=()=>{
 if(marioFilm.dataset.story==='simone'){
   if(++simoneLine<wernerStories[1].lines.length)showSimoneLine();
   else marioFilm.close();
 }else if(marioVideo.paused)marioVideo.play().catch(()=>{filmNext.textContent='Abspielen';});
 else marioVideo.pause();
};
marioVideo.onpause=()=>{if(!marioVideo.ended)filmNext.textContent='Abspielen';};
marioVideo.onplay=()=>{filmNext.textContent='Pause';};
marioVideo.addEventListener('ended',()=>{filmInfo[marioFilm.dataset.story]?.finish();filmNext.textContent='Nochmal abspielen';});
marioVideo.addEventListener('error',()=>{document.querySelector('#mario-film-status').hidden=false;});
marioFilm.addEventListener('close',()=>{
 if(marioFilm.open)return;
 marioVideo.pause();
 cancelAnimationFrame(filmFrame);
 if(filmPauseAt!==null)evening.clockStart+=performance.now()/1000-filmPauseAt;
 filmPauseAt=null;
 refreshLocationMenu();
});
document.querySelector('#mario-film-close').onclick=()=>marioFilm.close();
document.querySelector('#mario-film-read').onclick=()=>{
 const key=marioFilm.dataset.story;
 marioFilm.close();
 if(key==='schnee'){readAnecdote(kneipenAnekdoten.find(s=>s.narrator==='Raymundo'));return;}
 if(key==='marco'){readMarcoStory();return;}
 let i=0;
 function page(){
   const [name,words]=wernerStories[4].lines[i++];
   villagePubScene(name,words,[['Weiter',()=>{if(i<wernerStories[4].lines.length)page();else rewardWernerStory(4);}]]);
 }
 page();
};
