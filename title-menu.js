'use strict';

const oldSavePrefix='beim-werner-abend-v1';
const oldRoleKey='beim-werner-rolle';
const saveIndexKey='werner-simulator-spielstaende';
const titleMusicKey='werner-simulator-titelmusik';
const gameMusicKey='werner-simulator-spielmusik';
const temporarySaves=new Map();
const titleScreen=document.querySelector('#title-screen');
const gameScreen=document.querySelector('#game-screen');
const loadButton=document.querySelector('#load-game');
const savedGameList=document.querySelector('#saved-games');
const savedGameRows=document.querySelector('#saved-game-rows');
const savedGameSort=document.querySelector('#saved-game-sort');
const savedGameCount=document.querySelector('#saved-game-count');
const savedGameMessage=document.querySelector('#saved-game-message');
const saveDateFormat=new Intl.DateTimeFormat('de-DE',{dateStyle:'short',timeStyle:'short'});
const titleMusicButton=document.querySelector('#title-music');
const newGameButton=document.querySelector('#new-game');
const newKerbButton=document.querySelector('#new-kerb');
const newMayFestButton=document.querySelector('#new-may-fest');
const startStatus=document.querySelector('#start-status');
const titleAudio=new Audio();
titleAudio.loop=true;
titleAudio.preload='auto';
titleAudio.src='./titelmusik.mp3';
let musicWanted=saveRead(titleMusicKey)!=='aus';
let gameMusicWanted=saveRead(gameMusicKey)!=='aus';
let titleMusicRunning=false;
let titleMusicAttempt=0;
let activeRun=null,activeRunSeed=null;

function saveRead(key){
 try{return localStorage.getItem(key)??temporarySaves.get(key)??null;}
 catch{return temporarySaves.get(key)??null;}
}
function saveWrite(key,value){
 temporarySaves.set(key,value);
 try{localStorage.setItem(key,value);return true;}
 catch{return false; /* The local fallback keeps this visit playable. */}
}
function saveJson(key,fallback){
 try{return JSON.parse(saveRead(key))??fallback;}catch{return fallback;}
}
function gameLedgerKey(run,role){
 const suffix=role==='Tim'?'':'-'+role.toLowerCase();
 return run&&run!=='legacy'?'werner-simulator-'+run+suffix:oldSavePrefix+suffix;
}
function savedRuns(){
 const entries=saveJson(saveIndexKey,[]);
 return Array.isArray(entries)?entries.filter(item=>item&&typeof item.id==='string'):[];
}
const recoveryPrefix='werner-simulator-sicherung:';
function recoveryKey(id,role){
 return recoveryPrefix+role+':'+id;
}
function readRecovery(id,role){
 const backup=saveJson(recoveryKey(id,role),null);
 const checkpoint=backup?.checkpoint;
 if(checkpoint?.id!==id||checkpoint.role!==role||!Number.isFinite(checkpoint.updated)||
   backup.ledger?.day!==checkpoint.day)return null;
 const ledger=checkedLedger(backup.ledger,role);
 return ledger?{checkpoint,ledger}:null;
}
function writeRecovery(checkpoint,ledger){
 if(!ledger||ledger.day!==checkpoint.day)return;
 const key=recoveryKey(checkpoint.id,checkpoint.role);
 const old=saveJson(key,null)?.checkpoint;
 if(old?.day===checkpoint.day&&checkpoint.updated-old.updated<60_000)return;
 saveWrite(key,JSON.stringify({checkpoint,ledger}));
}
function recoverMissingCheckpoints(games){
 const indexed=new Set(games.map(game=>game.id));
 const recovered=new Map();
 const keys=new Set(temporarySaves.keys());
 try{
   for(let i=0;i<localStorage.length;i++)keys.add(localStorage.key(i));
 }catch{/* The current session can still use its copies. */}
 for(const key of keys){
   if(!key?.startsWith(recoveryPrefix))continue;
   const separator=key.indexOf(':',recoveryPrefix.length);
   if(separator===-1)continue;
   const id=key.slice(separator+1),role=key.slice(recoveryPrefix.length,separator);
   if(indexed.has(id)||!roles.includes(role))continue;
   const backup=readRecovery(id,role);
   if(backup&&(!recovered.has(id)||recovered.get(id).updated<backup.checkpoint.updated)){
     recovered.set(id,{...backup.checkpoint,recovered:true});
   }
 }
 return [...games,...recovered.values()];
}
function readSavedLedger(checkpoint,role){
 const saved=checkedLedger(saveJson(gameLedgerKey(checkpoint.id,role),null),role);
 return saved??readRecovery(checkpoint.id,role)?.ledger??null;
}
function recoverGame(checkpoint){
 if(!checkpoint)return null;
 const role=checkpoint.role;
 if(!roles.includes(role))return checkpoint;
 const saved=checkedLedger(saveJson(gameLedgerKey(checkpoint.id,role),null),role);
 if(saved?.day===checkpoint.day&&!checkpoint.recovered)return checkpoint;
 const backup=readRecovery(checkpoint.id,role);
 if(backup&&(!saved||saved.day<=backup.ledger.day))return {...backup.checkpoint,recovered:true};
 if(saved&&saved.day!==checkpoint.day){
   return {...checkpoint,day:saved.day,node:'entry',room:'ground',minutes:firstEveningMinute,
     seat:null,seatIndex:-1,x:undefined,y:undefined,late:false,kerb:false,recovered:true};
 }
 return checkpoint;
}
function gameCheckpoints(){
 const games=savedRuns();
 if(!games.some(game=>game.id==='legacy')){
   const preferred=saveRead(oldRoleKey);
   const role=[preferred,...roles].find(name=>roles.includes(name)&&saveJson(gameLedgerKey(null,name),null)?.day>0);
   if(role){
     const old=saveJson(gameLedgerKey(null,role),{});
     games.push({id:'legacy',role,day:old.day,updated:0});
   }
 }
 return recoverMissingCheckpoints(games).map(recoverGame).sort((a,b)=>b.updated-a.updated);
}
function currentCheckpoint(id){
 return {id,seed:activeRunSeed,role:playerName(),day:ledger.day,updated:Date.now(),leaderboardName:rankingProfile?.name??null,
   room:state.room,node:state.node,seat:state.seat,seatIndex:seating[state.seat]?.indexOf(state.seatChoice)??-1,
   x:state.x,y:state.y,facing:state.facing,returnNode:state.returnNode,mayVenue:atMayFest(),
   minutes:evening.minutes,late:state.late,selfServiceFrom:evening.selfServiceFrom,shirtOn:state.shirtOn,boxers:evening.autoBoxers,lampDents:pubLamps.map(shade=>shade.dents.slice()),streetReturn:returningFromPub(),kerb:kerb.active};
}
function writeCheckpoint(checkpoint){
 return saveWrite(saveIndexKey,JSON.stringify([checkpoint,...savedRuns().filter(game=>game.id!==checkpoint.id)]));
}
function saveGameCheckpoint(){
 if(!activeRun)return;
 const checkpoint=currentCheckpoint(activeRun);
 if(writeCheckpoint(checkpoint))writeRecovery(checkpoint,ledger);
}
function copyGameLedgers(from,to,current=null){
 let written=0,persisted=true;
 for(const role of roles){
   const value=current&&role===playerName()?current:readSavedLedger({id:from},role);
   if(value){
     written++;
     if(!saveWrite(gameLedgerKey(to,role),JSON.stringify(value)))persisted=false;
   }
 }
 return written>0&&persisted;
}
const saveSnapshotError='Der Browser konnte die Sicherung nicht speichern. Deine bisherigen Spielstände sind weiter da.';

function createSaveSnapshot(checkpoint,current=null){
 const id=newSaveId();
 const from=checkpoint.id;
 const before=temporarySaves.get(saveIndexKey);
 const copy={...checkpoint,id,recovered:false,seed:checkpoint.seed??checkpoint.manualOf??from,
   manual:true,manualOf:from,updated:Date.now()};
 if(copyGameLedgers(from,id,current)&&writeCheckpoint(copy))return true;
 // Only discard the new, incomplete copy.
 for(const role of roles){
   const key=gameLedgerKey(id,role);
   temporarySaves.delete(key);
   try{localStorage.removeItem(key);}catch{/* Browser storage may be unavailable. */}
 }
 if(before===undefined)temporarySaves.delete(saveIndexKey);
 else temporarySaves.set(saveIndexKey,before);
 return false;
}
function saveGameNow(){
 if(!gameStarted||!activeRun)return;
 const saved=createSaveSnapshot(currentCheckpoint(activeRun),ledger);
 document.querySelector('#save-game-status').textContent=saved?
   'Neue Sicherung gespeichert · Abend '+ledger.day+' · '+formatHour(evening.minutes):saveSnapshotError;
}
function saveListProgress(game){
 let xp=0,bestRole=game.role,finished=false;
 for(const role of roles){
   const saved=saveJson(gameLedgerKey(game.id,role),null);
   const recovery=!saved||game.recovered?readRecovery(game.id,role):null;
   const progress=(role===game.role&&game.recovered&&recovery?.ledger.day===game.day?recovery.ledger:saved??recovery?.ledger)?.progress;
   const points=progressCount(progress?.xp);
   const score=progress?.xpVersion===2?points:upgradeRankXp(points);
   if(score>xp||score===xp&&role===game.role){
     xp=score;
     bestRole=role;
   }
   finished||=progress?.finaleSeen===true;
 }
 return {xp,bestRole,finished};
}
function renderSavedGameList(games=gameCheckpoints()){
 const rows=games.map(game=>({game,...saveListProgress(game)}));
 if(savedGameSort.value==='xp')rows.sort((a,b)=>b.xp-a.xp);
 savedGameCount.textContent=games.length===1?'1 Spielstand':games.length+' Spielstände';
 savedGameRows.replaceChildren();
 for(const {game,xp,bestRole,finished} of rows){
   const row=document.createElement('div');
   row.className='saved-game-row';
   const label=game.id==='legacy'?'Bisheriger Spielstand':game.manual?'Sicherung':'Automatisch gespeichert';
   const stamp=game.updated>0&&game.updated<=8.64e15?saveDateFormat.format(game.updated):'';
   const parts=[label,game.leaderboardName,displayGuestName(game.role),'Abend '+game.day,
     Number.isInteger(game.minutes)?formatHour(game.minutes):'',
     xp+' XP'+(bestRole===game.role?'':' ('+displayGuestName(bestRole)+')'),rankForExperience(xp).title,
     finished?'Finale freigeschaltet':'',game.recovered?'Automatische Sicherung':'',stamp];
   const load=addButton(row,parts.filter(Boolean).join(' · '),()=>enterGame(game));
   if(!game.manual)addButton(row,'Sicherungskopie anlegen',()=>{
     const saved=createSaveSnapshot(game);
     savedGameMessage.textContent=saved?'Sicherungskopie angelegt.':saveSnapshotError;
     savedGameMessage.hidden=false;
     if(saved){
       renderSavedGameList();
       savedGameRows.querySelector('button')?.focus();
     }else load?.focus();
   });
   savedGameRows.append(row);
 }
}
function updateMenu(){
 const games=gameCheckpoints();
 loadButton.disabled=games.length===0;
 document.querySelector('#resume-game').disabled=!games.length;
 renderSavedGameList(games);
 savedGameMessage.hidden=true;
 savedGameList.hidden=true;
 loadButton.setAttribute('aria-expanded','false');
}
function restoreCheckpoint(game,localEvening=true){
 if(!game||!Number.isInteger(game.minutes)||game.minutes<0||game.minutes>lastClockTimeFor(game.kerb===true,'Toady',mayFestivalDayActive()))return;
 const lower=['landing','lower','wcDoor1','wcDoor2','wc1','wc2'];
 const outside=['frontStreet','frontSteps','frontDoor','frontYard'];
 if(typeof game.node!=='string'||!Object.hasOwn(nodes,game.node))return;
 const room=lower.includes(game.node)?'basement':outside.includes(game.node)?'street':'ground';
 if(game.room!==room)return;
 state.room=room;
 placeTim(game.node);
 restoreStreetVisit((room==='street'||room==='basement'&&game.returnNode==='frontYard')&&game.streetReturn===true);
 if(localEvening&&game.kerb===true)startKerb(false);
 state.returnNode=['foyer','side','frontYard'].includes(game.returnNode)?game.returnNode:'stairs';
 state.shirtOn=game.shirtOn!==false;
 evening.autoShirt=!state.shirtOn;
 evening.autoBoxers=game.boxers??(!state.shirtOn&&ledger.alcohol>=(['Kai','Holger'].includes(playerName())?holgerPantsLevel:pantsLevel));
 for(const [i,shade] of pubLamps.entries()){
   shade.dents=lampDentCenters.map((_,j)=>Math.max(0,Number(game.lampDents?.[i]?.[j])||0));
 }
 state.seatChoice=null;
 state.seat=state.room==='ground'&&game.seat===game.node&&Object.hasOwn(seats,game.seat)?game.seat:null;
 if(state.seat&&Number.isInteger(game.seatIndex))state.seatChoice=seating[state.seat][game.seatIndex]??null;
 if(game.manual&&Number.isFinite(game.x)&&Number.isFinite(game.y)&&game.x>=0&&game.x<=440&&game.y>=0&&game.y<=330){
   state.freePosition=Math.abs(state.x-game.x)+Math.abs(state.y-game.y)>.1;
   state.x=game.x;state.y=game.y;
   state.facing=game.facing===-1?-1:1;
 }
 if(!localEvening)return;
 setLate(Boolean(game.late));
 if(state.late&&Number.isInteger(game.selfServiceFrom)&&game.selfServiceFrom>=tvTime&&game.selfServiceFrom<=game.minutes){
   evening.selfServiceFrom=game.selfServiceFrom;
 }
 jumpTo(game.minutes);
}
function startTitleMusic(explicit=false){
 configureAudioMixing();
 const attempt=++titleMusicAttempt;
 titleAudio.play().then(()=>{
   if(attempt!==titleMusicAttempt||gameStarted||!musicWanted)return;
   titleMusicRunning=true;
   document.querySelector('#title-audio-status').textContent='';
   titleMusicButton.textContent='Titelmusik aus';
   titleMusicButton.setAttribute('aria-pressed','true');
 }).catch(()=>{
   if(attempt!==titleMusicAttempt||gameStarted||!musicWanted)return;
   titleMusicRunning=false;
   titleMusicButton.textContent=explicit?'Titelmusik erneut starten':'Titelmusik starten';
   if(explicit)document.querySelector('#title-audio-status').textContent='Titelmusik konnte nicht starten. Versuche es erneut oder öffne das Spiel in Safari oder Chrome.';
   titleMusicButton.setAttribute('aria-pressed','false');
 });
}
function stopTitleMusic(){
 ++titleMusicAttempt;
 titleAudio.pause();
 titleMusicRunning=false;
 titleMusicButton.textContent='Titelmusik an';
 titleMusicButton.setAttribute('aria-pressed','false');
}
function enterGame(game,roomSession=null,festival=null){
 startStatus.textContent='';
 savedGameMessage.hidden=true;
 startingGame=true;
 try{
   startGame(game,roomSession,festival);
   storeLedger();
   persistLedger();
 }catch(error){
   console.error('Spielstart fehlgeschlagen',error);
   gameStarted=false;
   activeRun=activeRunSeed=null;
   titleScreen.hidden=false;
   gameScreen.hidden=true;
   if(game&&!savedGameList.hidden){
     savedGameMessage.textContent='Dieser Spielstand konnte nicht geladen werden. Deine gespeicherten Daten bleiben erhalten.';
     savedGameMessage.hidden=false;
   }else{
     startStatus.textContent=game?'Dieser Spielstand konnte nicht geladen werden. Deine gespeicherten Daten bleiben erhalten.':
       'Der Spielstart ist fehlgeschlagen. Lade die Seite neu und versuche es erneut.';
   }
 }finally{
   startingGame=false;
 }
}
let startingGame=false;
function restoreGameScene(game,localEvening){
 try{
   restoreCheckpoint(game,localEvening);
 }catch(error){
   console.warn('Gespeicherte Szene konnte nicht wiederhergestellt werden',error);
   resetRoom(false);
   const {minutes,kerb,late,selfServiceFrom}=game;
   restoreCheckpoint({node:'entry',room:'ground',minutes,kerb,late,selfServiceFrom},localEvening);
   return false;
 }
 return true;
}
function startGame(game,roomSession,festival){
 stopTitleMusic();
 setExternalGameMusic(false);
 prepareRoomAudio();
 if(titleAudio.readyState){
   try{titleAudio.currentTime=0;}catch{/* Some embedded browsers cannot seek title music. */}
 }
 activeRun=game?.manual?newSaveId():game?.id??newSaveId();
 activeRunSeed=game?.seed??game?.manualOf??activeRun;
 document.querySelector('#save-game-status').textContent='';
 const requestedRole=game?.role??rankingRoleField.value;
 selectedRole=roles.includes(requestedRole)?requestedRole:'Tim';
 const onlineAlias=roomSession?.players?.[roomSession.index]?.name;
 beginRankingProfile(onlineAlias??(Object.hasOwn(game??{},'leaderboardName')?game.leaderboardName:rankingNameField.value));
 rolePicker.value=selectedRole;
 showRoleBonus();
 const recovery=game?.recovered?readRecovery(game.id,selectedRole):null;
 const saved=game?(recovery?.ledger.day===game.day?recovery.ledger:readSavedLedger(game,selectedRole)):null;
 if(game&&!saved&&!roomSession)throw new Error('Gespeicherte Spielfigurdaten fehlen oder sind ungültig');
 if(game?.manual)copyGameLedgers(game.id,activeRun);
 ledger=saved?roleCashGift(saved):readLedger();
 gameStarted=true;
 titleScreen.hidden=true;
 gameScreen.hidden=false;
 resetRoom(!game);
 const sceneRestored=!game||restoreGameScene(game,!roomSession);
 if(festival==='kerb')startKerbDay();
 if(festival==='may'){
   ledger.stories.mayCart=checkedMayCart({invited:true,built:mayCartParts.length,assemblyVersion:1});
   mayBoothSave().festivalDay=ledger.day;
   jumpTo(kerbStartTime);
   document.querySelector('#evening-year').textContent='1. Mai · 1995';
   state.room='street';
   placeTim(villagePlaces.bushalle.anchor);
 }
 if(roomSession){
   onlineSession=roomSession;
   arrangeGuestTables(roomSession.invite??activeRun);
   startOnlineEvening(performance.now()/1000);
 }
 if(game&&mayBoothSave().festivalDay===ledger.day)document.querySelector('#evening-year').textContent='1. Mai · 1995';
 syncEveningSpeedPicker();
 refresh();
 if(game&&state.room==='street'&&ledger.stories.home?.day===ledger.day){
   eveningScenes.homeward=true;
   stopStereo();
   if(eveningProgress().finaleSeen)nextEvening();
   else startHomeDream();
   return;
 }
 if(game?.recovered)speak(playerName(),'Spielstand aus der automatischen Sicherung geladen.');
 else if(!sceneRestored)speak(playerName(),'Ich bin wieder am Eingang beim Werner.');
 else if(state.room==='street')eveningGreeting();
 else if(state.node==='foyer')speakFoyer();
 else if(oldTab())tabReminder();
 else if(state.seat==='stools')bar();
 else if(state.seat)tableVisit(state.seat);
 else if(game)speak(playerName(),'Wieder beim Werner.');
 else speak(playerName(),'Tür auf. Links der Stammtisch, rechts die Vierertische.');
 if(festival==='may'||game?.mayVenue===true&&mayFestUnlocked()&&canVisitVillagePlaces(villagePlaces.bushalle))
   showVillagePlace(villagePlaces.bushalle);
 else document.querySelector('#game-heading').focus();
 if(gameMusicWanted&&!stereo.on){
   try{startPubPlaylist();}
   catch(error){console.warn('Musik konnte beim Laden nicht starten',error);}
 }
}
function returnToTitle(){
 closeHomeDream();
 leaveOnline();
 storeLedger();
 gameStarted=false;
 stopStereo();
 gameScreen.hidden=true;
 titleScreen.hidden=false;
 updateMenu();
 if(musicWanted&&!externalGameMusic)startTitleMusic();
 (loadButton.disabled?newGameButton:loadButton).focus();
 window.dispatchEvent(new Event('werner:title'));
}
function initTitleMenu(){
 initStereoVolume();
 initRanking();
 for(const checkpoint of gameCheckpoints()){
   if(!checkpoint.recovered)writeRecovery(checkpoint,readSavedLedger(checkpoint,checkpoint.role));
 }
 updateMenu();
 document.querySelector('#resume-game').addEventListener('click',()=>{
   const games=gameCheckpoints();
   const game=games.find(entry=>!entry.manual)??games[0];
   if(game)enterGame(game);
 });
 const options=document.querySelector('#new-run-options');
 const begin=document.querySelector('#begin-run');
 let startMode='regular';
 const startOptions={
   regular:[newGameButton,'Neues Spiel','Spiel beginnen'],
   kerb:[newKerbButton,'Rimmener Kerb','Kerb beginnen'],
   may:[newMayFestButton,'Erster Mai in Rimhorn','Maifest beginnen'],
 };
 for(const [mode,[button,heading,label]] of Object.entries(startOptions)){
   button.addEventListener('click',()=>{
     startMode=mode;
     document.querySelector('#new-run-heading').textContent=heading;
     document.querySelector('#kerb-start-hint').hidden=mode!=='kerb';
     document.querySelector('#may-start-hint').hidden=mode!=='may';
     begin.textContent=label;
     options.hidden=false;
     begin.focus();
   });
   button.disabled=false;
 }
 document.querySelector('#cancel-run').addEventListener('click',()=>{
   options.hidden=true;
   startOptions[startMode][0].focus();
 });
 begin.addEventListener('click',()=>{
   options.hidden=true;
   if(startMode==='regular')openRimhornIntro();
   else enterGame(null,null,startMode);
 });
 if(startStatus)startStatus.textContent='';
 loadButton.addEventListener('click',()=>{
   savedGameList.hidden=!savedGameList.hidden;
   loadButton.setAttribute('aria-expanded',String(!savedGameList.hidden));
   if(!savedGameList.hidden){
     renderSavedGameList();
     savedGameRows.scrollTop=0;
     (savedGameRows.querySelector('button')??savedGameSort).focus();
   }
 });
 savedGameSort.addEventListener('change',()=>{
   renderSavedGameList();
   savedGameRows.scrollTop=0;
 });
 titleMusicButton.addEventListener('click',()=>{
   musicWanted=!titleMusicRunning;
   saveWrite(titleMusicKey,musicWanted?'an':'aus');
   if(musicWanted){setExternalGameMusic(false);startTitleMusic(true);}else stopTitleMusic();
 });
 document.querySelector('#main-menu').addEventListener('click',returnToTitle);
 document.querySelector('#save-game-now').addEventListener('click',saveGameNow);
 document.addEventListener('keydown',event=>{
   if(gameStarted&&(event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='s'){
     event.preventDefault();
     saveGameNow();
   }
 });
 const startOnInteraction=event=>{
   if(gameStarted||!musicWanted||externalGameMusic||titleMusicRunning||event.target.closest('#title-music,#new-game,#new-kerb,#new-may-fest,#game-credits,#title-unlocked-films'))return;
   startTitleMusic();
 };
 titleScreen.addEventListener('pointerup',startOnInteraction);
 titleScreen.addEventListener('keydown',startOnInteraction);
 const resumeGameAudio=event=>{
   if(externalGameMusic||event.target?.closest?.('[data-external-music]'))return;
   if(gameStarted&&roomAudio?.state!=='running')prepareRoomAudio();
 };
 document.addEventListener('click',resumeGameAudio,true);
 document.addEventListener('keydown',resumeGameAudio,true);
 document.addEventListener('pointerup',resumeGameAudio,true);
 window.addEventListener('pageshow',resumeGameAudio);
 document.addEventListener('visibilitychange',event=>{if(!document.hidden)resumeGameAudio(event);});
 if(musicWanted)startTitleMusic();
 window.addEventListener('pagehide',()=>{if(gameStarted)storeLedger();});
}

const overviewDialog=document.querySelector('#game-overview');
const overviewContent=document.querySelector('#overview-content');
document.querySelector('#game-overview-open').addEventListener('click',()=>{
 document.querySelector('#overview-quest-count').textContent=String(playableQuestCount());
 document.querySelector('#overview-secret-count').textContent=String(Object.keys(secretAchievements).length);
 overviewDialog.showModal();
 overviewContent.scrollTop=0;
});
for(const button of overviewDialog.querySelectorAll('[data-overview-scroll]')){
 button.addEventListener('click',()=>{
   overviewContent.scrollBy({top:Number(button.dataset.overviewScroll)*Math.round(overviewContent.clientHeight*.8)});
 });
}

document.querySelector('#game-credits').addEventListener('click',()=>openTitleCredits());
const updatesLink=document.querySelector('#game-updates');
updatesLink.addEventListener('click',event=>{
 event.preventDefault();
 const frame=document.querySelector('#updates-frame');
 if(!frame.hasAttribute('src'))frame.src=updatesLink.href;
 document.querySelector('#updates-dialog').showModal();
});
