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
   option:'Werner nach Elke und der zweiten Dorfkneipe fragen',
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
     ['Lissy','Die Jungs ham hinterher behauptet, er hätt sie geeselt bis zum Gehtnichtmehr. Und er ruft bloß: „Macht euch fort! Macht euch fort!“'],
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
function canAskWernerAboutFilms(){
 return state.room==='ground'&&!personAsleep('Werner');
}
function repeatConversationLabel(topic){
 return 'Noch mal ansprechen · '+topic;
}
function repeatFilmLabel(topic){
 return 'Noch mal ansehen · '+topic;
}
function repeatedTopicsLast(options){
 const repeated=([label])=>/^Noch mal (?:ansehen|ansprechen) · /.test(label);
 return [...options.filter(option=>!repeated(option)),...options.filter(repeated)];
}
function recurringConversation(id,label,topic,action){
 const seen=ledger.stories.lissyAdvice.topics.includes(id);
 return [seen?repeatConversationLabel(topic):label,()=>{
   if(action()!==false)rememberLissyAdvice('topics',id);
 }];
}
function wernerMemoryActions(){
 if(!canAskWernerAboutFilms())return [];
 const seen=unlockedFilmsForRuns([{id:activeRun}]);
 const firstView=[
   ['mario',ledger.stories.marioShirtRead,'Marios Geschichte erzählen lassen'],
   ['simone',canAskAboutSimone(),'Simones Geschichte erzählen lassen'],
   ['einerohne',pubFinds().elkedeckel||villageErrandState('deckelbestellung').step>=2,'Werner nach „Einer ohne“ fragen'],
   ['elke',wernerClueUnlocked(2),wernerStories[2].option],
   ['puma',wernerClueUnlocked(5),wernerStories[5].option],
   ['kerb',ledger.stories.yardCarvingSeen,wernerStories[3].option],
   ['marcoschaukel',eveningProgress().discoveries?.includes('Schiffschaukel'),'Werner nach Marco auf der Schiffschaukel fragen'],
   ['marco',questProgress('marcofoto')==='active','Werner nach dem Fußnagel auf dem Foto fragen'],
   ['trinkolympiade',villageErrandState('pokalschild').step>=1,'Werner nach dem W unter dem Pokal fragen'],
   ['wernerelfmeter',villageErrandState('dachball').step>=1,filmInfo.wernerelfmeter.title+' ansehen'],
   ['haschertkanister',villageErrandState('haschertkanister').step>=2,filmInfo.haschertkanister.title+' ansehen'],
 ];
 const open=firstView.filter(([key,available])=>available&&!seen.has(key))
   .map(([key,,label])=>[label,()=>openStoryFilm(key)]);
 const repeats=Object.entries(filmInfo).filter(([key])=>seen.has(key))
   .map(([key,{title}])=>[repeatFilmLabel(title),()=>{
     const pendingClue=key==='trinkolympiade'&&villageErrandState('pokalschild').step===1||
       key==='marco'&&questProgress('marcofoto')==='active';
     openStoryFilm(key,{replay:!pendingClue});
   }]);
 if(pubFinds().rimhorn2026){
   const shown=pubFinds().rimhorn2026Gezeigt;
   (shown?repeats:open).push([shown?repeatConversationLabel('Zettel von 2026'):
     'Werner den Zettel von 2026 zeigen',showRimhornNoticeToWerner]);
 }
 if(canShowMayTuvToWerner())open.unshift(['Werner den TÜV-Zettel zeigen',()=>inspectMayTuvNote(true)]);
 return [...open,...repeats];
}
const wernerStoryClues={2:'elkedeckel',5:'pumafigur'};
function wernerClueUnlocked(key){
 return ledger.stories.heardWernerStories.includes(key)||Boolean(pubFinds()[wernerStoryClues[key]]);
}
let wernerStory=null;
const wernerStoryLissySpot=[138,120];

function askForWernerStory(t,key,read=false){
 if(!canAskWernerAboutFilms())return;
 if(key===3&&!ledger.stories.yardCarvingSeen&&!ledger.stories.heardWernerStories.includes(3))return;
 if(Object.hasOwn(wernerStoryClues,key)&&!wernerClueUnlocked(key))return;
 if(!wernerStories[key]||(!ledger.stories.heardWernerStories?.includes(key)&&((key===4&&!ledger.stories.marioShirtRead)||(key===1&&!canAskAboutSimone()))))return;
 openStoryFilm(wernerFilmKeys[key]);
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
   storeLedger();
 }
}

const marioFilm=document.querySelector('#mario-film'),marioVideo=marioFilm.querySelector('video');
const wernerFilmKeys={1:'simone',2:'elke',3:'kerb',4:'mario',5:'puma'};
const filmInfo={
 rimhorn2026:{file:'rimhorn-2026-szene.mp4?v=476',title:'Der Zettel von 2026',storyXp:false,
   startOnce:()=>markInventoryClueUsed('rimhorn2026Gezeigt')},
 wernerelfmeter:{file:'Werner-Elfmeter-Rueckblende.mp4',title:'Werners Elfmeter',storyXp:false},
 klauselfmeter:{file:'Klaus-Fehlschuss.mp4',title:'Stanges Klaus tritt an',storyXp:false},
 haschertkanister:{file:'Haschert-Kanister-Rueckblende.mp4',title:'Hascherts Kanister am Sportheim',storyXp:false},
 haschertabfahrt:{file:'Haschert-Abfahrt-Kastanie.mp4',title:'Hascherts Abfahrt an der Kastanie',
   storyXp:false,finishAfterSkip:true,finish:finishHaschertFuelDeparture},
 einerohne:{file:'elke-einer-ohne.mp4',title:'Elke – Einer ohne'},
 trinkolympiade:{file:'werners-trinkolympiade.mp4?v=456',title:'Werners Trinkolympiade',
   finish:()=>moveVillageErrand('pokalschild',1,2)},
 simone:{file:'simone-erinnerung.mp4',title:'Simone was here',finish:()=>rewardWernerStory(1)},
 elke:{file:'elke-erinnerung.mp4',title:'Elke und die zweite Dorfkneipe',finish:()=>rewardWernerStory(2)},
 kerb:{file:'kerb-erinnerung.mp4?v=420',title:'Grünewald auf der Kerb',finish:()=>rewardWernerStory(3)},
 puma:{file:'puma-erinnerung.mp4?v=430',title:'Haschert und der Puma',finish:()=>rewardWernerStory(5)},
 furth:{file:'furth-erinnerung.mp4?v=420',title:'Die Furthstraße',finish:()=>toldAnecdotes.add(kneipenAnekdoten.find(s=>s.narrator==='Manu'))},
 schnee:{file:'elleg-im-schnee.mp4?v=420',title:'Elek im Schnee',finish:()=>toldAnecdotes.add(kneipenAnekdoten.find(s=>s.narrator==='Raymundo'))},
 mario:{file:'marios-schubkarrenfahrt.mp4',title:'Marios Schubkarrenfahrt',finish:()=>rewardWernerStory(4)},
 marcoschaukel:{file:'marco-schiffschaukel-rueckblende.mp4?v=523',title:'Schuhbeddsches Marco und die Schiffschaukel',archiveAfterPlayback:true},
 marco:{file:'fussnaeschels-marco-stammtisch.mp4',title:'Fußnäschels Marco · Mallorca 1993',finish:completeMarcoStory},
};
const filmNext=marioFilm.querySelector('[data-next]');
const filmClose=document.querySelector('#mario-film-close');
const filmStatus=document.querySelector('#mario-film-status');
const filmQuestClue=document.querySelector('#mario-film-quest-clue');
let filmPauseAt=null, storyFilmReplay=false;
function checkedStoryFilmKeys(source){
 return Array.isArray(source)?[...new Set(source.filter(key=>typeof key==='string'&&Object.hasOwn(filmInfo,key)&&!filmInfo[key].startOnce))]:[];
}
function checkedSeenStoryFilms(stories){
 if(Array.isArray(stories?.seenStoryFilms))return checkedStoryFilmKeys(stories.seenStoryFilms);
 const history=checkedStoryFilmKeys(stories?.rewardedFilms).filter(key=>!filmInfo[key].archiveAfterPlayback);
 const errands=stories?.villageStories?.houseQuests?.errands;
 if(errands?.dachball?.step===villageErrandFinished)history.push('wernerelfmeter');
 if(errands?.haschertkanister?.step===villageErrandFinished)history.push('haschertkanister');
 return checkedStoryFilmKeys(history);
}
function unlockedStoryFilmKeys(stories){
 const errands=stories?.villageStories?.houseQuests?.errands;
 const topics=stories?.lissyAdvice?.topics;
 const heard=stories?.heardWernerStories;
 const seen=checkedSeenStoryFilms(stories);
 return checkedStoryFilmKeys([
   ...seen,
   ...checkedStoryFilmKeys(stories?.rewardedFilms),
   ...(Array.isArray(topics)?topics.filter(topic=>typeof topic==='string'&&topic.startsWith('film.')).map(topic=>topic.slice(5)):[]),
   ...(Array.isArray(heard)?heard.map(key=>wernerFilmKeys[key]):[]),
   ...(errands?.pokalschild?.step>=2?['trinkolympiade']:[]),
   ...(stories?.photoClues?.marcofoto==='done'?['marco']:[]),
   ...(stories?.pubFinds?.schneepackung?['schnee']:[]),
   ...(stories?.pubFinds?.scheinwerfer?['furth']:[]),
   ...(errands?.dachball?.step===villageErrandFinished?['wernerelfmeter','klauselfmeter']:[]),
   ...(errands?.haschertkanister?.step===villageErrandFinished?['haschertkanister','haschertabfahrt']:[]),
 ]).filter(key=>!filmInfo[key].archiveAfterPlayback||seen.includes(key));
}
const unlockedFilms=document.querySelector('#unlocked-films');
const unlockedFilmStatus=document.querySelector('#unlocked-film-status');
let resumeTitleAfterFilms=false;
function unlockedFilmsForRuns(runs){
 const keys=new Set(runs.flatMap(run=>roles.flatMap(role=>
   unlockedStoryFilmKeys(readSavedLedger(run,role)?.stories))));
 if(gameStarted)for(const key of unlockedStoryFilmKeys(ledger.stories))keys.add(key);
 return keys;
}
function openUnlockedFilms(){
 if(unlockedFilms.open)return;
 const runs=gameStarted?[{id:activeRun}]:gameCheckpoints();
 const keys=unlockedFilmsForRuns(runs);
 const finaleUnlocked=gameStarted&&eveningProgress().finaleSeen||runs.some(({id})=>roles.some(role=>
   saveJson(gameLedgerKey(id,role),null)?.progress?.finaleSeen===true));
 const list=document.querySelector('#unlocked-film-list');
 list.replaceChildren();
 unlockedFilmStatus.textContent=keys.size||finaleUnlocked?'':'Hier erscheinen deine entdeckten Rückblenden.';
 for(const [key,{title}] of Object.entries(filmInfo)){
   if(keys.has(key))addButton(list,title,()=>openStoryFilm(key,{replay:true,fullScreen:true}));
 }
 if(finaleUnlocked)addButton(list,'Finale und Credits ansehen',openFinaleFromArchive);
 resumeTitleAfterFilms=!gameStarted&&titleMusicRunning;
 if(resumeTitleAfterFilms)stopTitleMusic();
 unlockedFilms.showModal();
}
unlockedFilms.addEventListener('close',()=>{
 if(unlockedFilms.open)return;
 if(resumeTitleAfterFilms&&!gameStarted&&musicWanted&&!externalGameMusic)startTitleMusic();
 resumeTitleAfterFilms=false;
});
document.querySelector('#title-unlocked-films').addEventListener('click',openUnlockedFilms);
document.querySelector('#game-unlocked-films').addEventListener('click',openUnlockedFilms);

function rewardStoryFilm(key){
 if(!Object.hasOwn(filmInfo,key)||filmInfo[key].storyXp===false||ledger.stories.rewardedFilms.includes(key))return;
 ledger.stories.rewardedFilms.push(key);
 addEveningXp(50,{workBonus:false});
 storeLedger();
}

function positionStoryFilm(){
 if(!marioFilm.open||marioFilm.hasAttribute('data-fullscreen'))return;
 const box=document.querySelector('#world').getBoundingClientRect();
 Object.assign(marioFilm.style,{left:box.left+'px',top:box.top+'px',width:box.width+'px',height:box.height+'px'});
}
window.addEventListener('resize',positionStoryFilm);
window.addEventListener('scroll',positionStoryFilm,true);
let storyFilmStartTimer=null,storyFilmStarted=false;
enableFilmRotation(marioFilm,turned=>{
 if(!turned||marioVideo.ended)return;
 clearTimeout(storyFilmStartTimer);
 marioVideo.pause();
 filmNext.textContent='Video starten';
 storyFilmStartTimer=setTimeout(()=>{
   storyFilmStartTimer=null;
   if(marioFilm.open)playStoryFilm();
 },1000);
});
function openStoryFilm(key,{replay=false,fullScreen=false}={}){
 const film=filmInfo[key];
 if(!film||marioFilm.open)return;
 dismissSceneActions();
 storyFilmReplay=replay;
 marioFilm.dataset.story=key;
 marioFilm.setAttribute('aria-label',film.title);
 marioVideo.setAttribute('aria-label',film.title);
 storyFilmStarted=false;
 marioFilm.toggleAttribute('data-fullscreen',fullScreen);
 filmNext.textContent='Video starten';
 filmClose.textContent=!replay&&film.finishAfterSkip?'Abfahrt überspringen':'Zurück';
 filmStatus.hidden=filmQuestClue.hidden=true;
 if(!fullScreen)document.querySelector('#world').scrollIntoView({block:'nearest'});
 if(gameStarted&&!onlineSession)filmPauseAt=performance.now()/1000;
 marioFilm.showModal();
 positionStoryFilm();
 marioVideo.src='./'+film.file;
 if(!fullScreen&&!matchMedia('(orientation: portrait) and (pointer: coarse)').matches)playStoryFilm();
}
function showStoryFilmError(){
 if(!marioFilm.open)return;
 filmStatus.hidden=false;
 filmNext.textContent='Abspielen';
 filmQuestClue.hidden=storyFilmReplay||marioFilm.dataset.story!=='trinkolympiade'||villageErrandState('pokalschild').step!==1;
}
function playStoryFilm(){
 const key=marioFilm.dataset.story;
 if(marioVideo.ended)marioVideo.currentTime=0;
 marioVideo.play().catch(error=>{
   if(!marioFilm.open||marioFilm.dataset.story!==key)return;
   if(error.name==='NotSupportedError'||marioVideo.error)showStoryFilmError();
   else filmNext.textContent='Abspielen';
 });
}
filmNext.onclick=()=>{
 clearTimeout(storyFilmStartTimer);
 storyFilmStartTimer=null;
 if(marioVideo.error)marioVideo.load();
 if(marioVideo.paused)playStoryFilm();
 else marioVideo.pause();
};
filmQuestClue.onclick=()=>{
 if(!marioFilm.open||filmQuestClue.hidden||marioFilm.dataset.story!=='trinkolympiade'||
   !moveVillageErrand('pokalschild',1,2))return;
 marioFilm.close();
 speak('Werner','Des W steht für Werners Trinkolympiade. Gewonnen hat de Thomas. Sag’s em Stanges Klaus fürs neue Schild.',locationActions);
};
marioVideo.onpause=()=>{if(!marioVideo.ended)filmNext.textContent=storyFilmStarted?'Abspielen':'Video starten';};
marioVideo.onplay=()=>{storyFilmStarted=true;filmNext.textContent='Pause';};
marioVideo.addEventListener('playing',()=>{
 if(!marioFilm.open)return;
 filmStatus.hidden=filmQuestClue.hidden=true;
 if(storyFilmReplay)return;
 const key=marioFilm.dataset.story,film=filmInfo[key];
 if(film?.startOnce){film.startOnce();return;}
 if(!film?.archiveAfterPlayback)rememberLissyAdvice('topics','film.'+key);
 rewardStoryFilm(key);
});
marioVideo.addEventListener('ended',()=>{
 const key=marioFilm.dataset.story;
 if(!marioFilm.open||!Object.hasOwn(filmInfo,key))return;
 if(filmInfo[key].startOnce){marioFilm.close();return;}
 if(!storyFilmReplay){
   const seen=ledger.stories.seenStoryFilms;
   if(!seen.includes(key)){
     seen.push(key);
     storeLedger();
   }
   filmInfo[key].finish?.();
 }
 filmNext.textContent='Noch mal abspielen';
});
marioVideo.addEventListener('error',showStoryFilmError);
marioFilm.addEventListener('close',()=>{
 if(marioFilm.open)return;
 clearTimeout(storyFilmStartTimer);
 storyFilmStartTimer=null;
 marioVideo.pause();
 marioVideo.removeAttribute('src');
 marioVideo.load();

 if(filmPauseAt!==null)evening.clockStart+=performance.now()/1000-filmPauseAt;
 filmPauseAt=null;
 if(gameStarted)refreshLocationMenu();
});
filmClose.onclick=()=>{
 const film=filmInfo[marioFilm.dataset.story];
 if(!storyFilmReplay&&film?.finishAfterSkip)film.finish();
 else marioFilm.close();
};
