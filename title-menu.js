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
const titleMusicButton=document.querySelector('#title-music');
const titleAudio=new Audio();
titleAudio.loop=true;
titleAudio.preload='auto';
titleAudio.src='./titelmusik.mp3';
let musicWanted=saveRead(titleMusicKey)!=='aus';
let gameMusicWanted=saveRead(gameMusicKey)!=='aus';
let titleMusicRunning=false;
let titleMusicAttempt=0;
let activeRun=null;

function saveRead(key){
 try{return localStorage.getItem(key)??temporarySaves.get(key)??null;}
 catch{return temporarySaves.get(key)??null;}
}
function saveWrite(key,value){
 temporarySaves.set(key,value);
 try{localStorage.setItem(key,value);}
 catch{/* The local fallback keeps this visit playable. */}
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
 return games.sort((a,b)=>b.updated-a.updated);
}
function saveGameCheckpoint(){
 if(!activeRun)return;
 const all=savedRuns();
 const checkpoint={id:activeRun,role:playerName(),day:ledger.day,updated:Date.now(),leaderboardName:rankingProfile?.name??null,
   room:state.room,node:state.node,seat:state.seat,returnNode:state.returnNode,
   minutes:evening.minutes,late:state.late,selfServiceFrom:evening.selfServiceFrom,shirtOn:state.shirtOn,streetReturn:returningFromPub(),kerb:kerb.active};
 saveWrite(saveIndexKey,JSON.stringify([checkpoint,...all.filter(game=>game.id!==activeRun)]));
}
function updateMenu(){
 const games=gameCheckpoints();
 loadButton.disabled=games.length===0;
 savedGameList.replaceChildren();
 for(const game of games){
   const label=game.id==='legacy'?'Bisheriger Spielstand':'Spielstand';
   addButton(savedGameList,label+(game.leaderboardName?' · '+game.leaderboardName:'')+' · '+displayGuestName(game.role)+' · Abend '+game.day,()=>enterGame(game));
 }
 savedGameList.hidden=true;
 loadButton.setAttribute('aria-expanded','false');
}
function restoreCheckpoint(game,localEvening=true){
 if(!game||!Number.isInteger(game.minutes)||game.minutes<0||game.minutes>lastClockTimeFor(game.kerb===true))return;
 const lower=['landing','lower','wcDoor1','wcDoor2','wc1','wc2'];
 const outside=['frontStreet','frontSteps','frontDoor'];
 if(typeof game.node!=='string'||!Object.hasOwn(nodes,game.node))return;
 const room=lower.includes(game.node)?'basement':outside.includes(game.node)?'street':'ground';
 if(game.room!==room)return;
 state.room=room;
 placeTim(game.node);
 restoreStreetVisit(room==='street'&&game.streetReturn===true);
 if(localEvening&&game.kerb===true)startKerb(false);
 state.returnNode=['foyer','side'].includes(game.returnNode)?game.returnNode:'stairs';
 state.shirtOn=game.shirtOn!==false;
 state.seatChoice=null;
 state.seat=state.room==='ground'&&game.seat===game.node&&Object.hasOwn(seats,game.seat)?game.seat:null;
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
function enterGame(game,roomSession=null,kerbDay=false){
 stopTitleMusic();
 prepareRoomAudio();
 if(titleAudio.readyState)titleAudio.currentTime=0;
 activeRun=game?.id??newSaveId();
 const requestedRole=game?.role??rankingRoleField.value;
 selectedRole=roles.includes(requestedRole)?requestedRole:'Tim';
 const onlineAlias=roomSession?.players?.[roomSession.index]?.name;
 beginRankingProfile(onlineAlias??(Object.hasOwn(game??{},'leaderboardName')?game.leaderboardName:rankingNameField.value));
 rolePicker.value=selectedRole;
 ledger=readLedger();
 gameStarted=true;
 titleScreen.hidden=true;
 gameScreen.hidden=false;
 resetRoom(!game);
 restoreCheckpoint(game,!roomSession);
 if(kerbDay)startKerbDay();
 if(roomSession){
   onlineSession=roomSession;
   arrangeGuestTables(roomSession.invite??activeRun);
   startOnlineEvening(performance.now()/1000);
 }
 if(gameMusicWanted&&!stereo.on&&!externalGameMusic)startStereo(performance.now()/1000,0);
 refresh();
 storeLedger();
 if(state.room==='street')eveningGreeting();
 else if(state.node==='foyer')speakFoyer();
 else if(oldTab())tabReminder();
 else if(state.seat==='stools')bar();
 else if(state.seat)tableVisit(state.seat);
 else if(game)speak(playerName(),'Wieder beim Werner.');
 else speak(playerName(),'Tür auf. Links der Stammtisch, rechts die Vierertische.');
 document.querySelector('#game-heading').focus();
}
function returnToTitle(){
 leaveOnline();
 storeLedger();
 gameStarted=false;
 stopStereo();
 gameScreen.hidden=true;
 titleScreen.hidden=false;
 updateMenu();
 if(musicWanted&&!externalGameMusic)startTitleMusic();
 document.querySelector('#new-game').focus();
}
function initTitleMenu(){
 initStereoVolume();
 initRanking();
 updateMenu();
 document.querySelector('#new-game').addEventListener('click',()=>enterGame(null));
 document.querySelector('#new-kerb').addEventListener('click',()=>enterGame(null,null,true));
 loadButton.addEventListener('click',()=>{
   savedGameList.hidden=!savedGameList.hidden;
   loadButton.setAttribute('aria-expanded',String(!savedGameList.hidden));
   if(!savedGameList.hidden)savedGameList.querySelector('button')?.focus();
 });
 titleMusicButton.addEventListener('click',()=>{
   musicWanted=!titleMusicRunning;
   saveWrite(titleMusicKey,musicWanted?'an':'aus');
   if(musicWanted){externalGameMusic=false;startTitleMusic(true);}else stopTitleMusic();
 });
 document.querySelector('#main-menu').addEventListener('click',returnToTitle);
 const startOnInteraction=event=>{
   if(gameStarted||!musicWanted||externalGameMusic||titleMusicRunning||event.target.closest('#title-music,#new-game,#new-kerb'))return;
   startTitleMusic();
 };
 titleScreen.addEventListener('pointerup',startOnInteraction);
 titleScreen.addEventListener('keydown',startOnInteraction);
 const resumeGameAudio=()=>{
   if(gameStarted&&roomAudio?.state!=='running')prepareRoomAudio();
 };
 document.addEventListener('click',resumeGameAudio,true);
 document.addEventListener('keydown',resumeGameAudio,true);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)resumeGameAudio();});
 if(musicWanted)startTitleMusic();
 window.addEventListener('pagehide',()=>{if(gameStarted)storeLedger();});
}
