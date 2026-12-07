'use strict';

const rankingEndpoint='https://werner-spielraeume.cleartune34.chatgpt.site/scores';
const rankingProfilesKey='werner-bestenliste-profile-v1';
const rankingLastNameKey='werner-bestenliste-letzter-name';
const rankingMetrics={
 werner:'Werners Zuneigung',deckel:'Größter Deckel',bier:'Bier und Biermix an einem Abend',
 siege:'Gewonnene Herausforderungen',flipper:'Flipper · Punkte',pissoir:'Pissoir-Elfmeter · Punkte',
 wonderboy:'Wonder Boy · Punkte',dart:'Dart · Beste Aufnahme',karten:'Kartenspiele · Siege',arm:'Armdrücken · Siege',
 exen:'Wetttrinken · Siege',waldlicht:'Rimhorner Heimweg · Geschafftes Level',kerbtanz:'Kerbtanz · Treffer',
 rauchringe:'Rauchkringel · Punkte',grill:'Bratwurstgrill · Erfolge',kartenblasen:'Kartenblasen · Siege',
 wuerfel:'Würfeln · Siege',deckelschnippen:'Bierdeckelschnippen · Gefangene Deckel',
 maschine:'Saufmaschine · Beste Serie',theke:'Thekendienst · Richtige Bestellungen',
 fass:'Fasswechsel · Gelungene Probegläser',kerbdart:'Kerb-Dartturnier · Titel',
};
const rankingPanel=document.querySelector('#leaderboard');
const rankingNameField=document.querySelector('#player-alias');
const rankingRoleField=document.querySelector('#start-role');
const rankingCategory=document.querySelector('#leaderboard-category');
const rankingRows=document.querySelector('#leaderboard-rows');
const rankingStatus=document.querySelector('#leaderboard-status');
let rankingProfile=null,rankingMode='overall',rankingRemote=null,rankingLoading=false;
let rankingSyncTimer=null,rankingSyncActive=false,rankingSyncAgain=false;

const secretAchievementKey='werner-geheime-errungenschaften-v1';
const secretAchievements={
 klopfzeichen:{title:'Nach Feierabend',description:'Lissy durchs Fenster zum Reden gebracht.'},
 kerbkassette:{title:'Die falsche B-Seite',description:'Eine Kassette mit der Aufschrift Kerb ’95 gefunden.'},
 letzterstrich:{title:'Der letzte Strich',description:'Den alten Bierdeckel unter der Lampe entziffert.'},
 flipperzwilling:{title:'Die Freikugel',description:'Zwei Flipperrunden direkt nacheinander mit gleicher Punktzahl beendet.'},
 kastanie:{title:'Die goldene Kastanie',description:'Den goldenen Messinggriff entdeckt.'},
 schein:{title:'Zehner im Papierkorb',description:'Im Mülleimer am Herren-Waschbecken gefunden.'},
 stuhlmuenze:{title:'Fünfer unterm Stuhl',description:'Ein Fünfmarkstück am Vierertisch gefunden.'},
 muenzfach:{title:'Fünf Mark im Münzfach',description:'Im Rückgabefach des Zigarettenautomaten gefunden.'},
 simone:{title:'simone was here',description:'Die Lippenstiftspur an der Fliese im Damen-WC entdeckt.'},
 heftchen:{title:'Diskrete Fundsache',description:'Werners Heftchen unter dem Sessel gefunden.'},
 gewuerz:{title:'Lissys geheimes Hähnchengewürz',description:'Das Gewürz von der Metro im Küchenschrank entdeckt.'},
 zapfschein:{title:'Werners alter Zapfschein',description:'Unter dem Schrankboden gefunden. Der Fund bringt einen Skillpunkt.'},
 pumafigur:{title:'Ein Puma im Glasregal',description:'Werners kleine Puma-Figur entdeckt.'},
 elkedeckel:{title:'Elkes alte Gralle',description:'Den handbeschrifteten Deckel am Grallefenster gelesen.'},
 scheinwerfer:{title:'Ein Licht für Manu',description:'Den Scheinwerfer aus der Furthstraße entdeckt.'},
 dartzettel:{title:'Hogans Angstgegner',description:'Lissys Sieg auf dem Turnierzettel hinter dem Dartautomaten entdeckt.'},
 schneepackung:{title:'Post auf der Kippenschachtel',description:'Ellegs Nachricht an Mundi gelesen.'},
 kerbfoto:{title:'Das falsche Kerbfoto',description:'Das Foto der Kerbpuppe am Zapfhahn umgedreht.'},
 ellegkarte:{title:'Ellegs letzte Karte',description:'Das Herz-Ass unter Ellegs Stammhocker gefunden.'},
 feuerwehrgeldbeutel:{title:'Der verlorene Geldbeutel',description:'Den Geldbeutel nach dem Jugendfeuerwehrabend aus dem Feuerwehrhaus geholt.'},
 ellegkrone:{title:'Der schlafende König',description:'Elleg mit allen sechs Teilen dekoriert, ohne ihn zu wecken.'},
 kerbbaumgerade:{title:'Der Kerbbaum steht wieder gerade',description:'Werners schiefen Kerbbaum mit Kraft auf Stufe 2 gerade gerückt.'},
 puppenwache:{title:'Auf der Kerbwache',description:'Den Diebstahl der Kerbpuppe verhindert.'},
 puppenrettung:{title:'Wieder auf dem Stuhl',description:'Die gestohlene Kerbpuppe zurückgeholt.'},
 thekeperfekt:{title:'Jeder Strich sitzt',description:'Bei Werners Thekenschicht alle Biere richtig gezapft und angeschrieben.'},
 kerbtakt:{title:'Kein Schritt daneben',description:'Beim Kerbtanz jeden Schritt im Takt getroffen.'},
};

function foundSecrets(){
 const profile=gameStarted?rankingProfile:findRankingProfile(rankingName(rankingNameField.value));
 const key=secretAchievementKey+':'+(profile?.id??'gast');
 const saved=saveJson(key,[]);
 return {key,found:Array.isArray(saved)?saved.filter(id=>Object.hasOwn(secretAchievements,id)):[]};
}

function unlockSecret(id,awardXp=true){
 if(!Object.hasOwn(secretAchievements,id))return false;
 const {key,found}=foundSecrets();
 if(found.includes(id))return false;
 saveWrite(key,JSON.stringify([...found,id]));
 if(awardXp)progressAchievement(secretAchievements[id].title,5,true);
 return true;
}

function rankingName(raw){
 if(typeof raw!=='string'||/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(raw))return '';
 const name=raw.trim().replace(/\s+/gu,' ');
 return name.length<=24?name:'';
}

function getRankingProfiles(){
 const stored=saveJson(rankingProfilesKey,[]);
 return Array.isArray(stored)?stored.filter(profile=>profile&&typeof profile.name==='string'&&
   /^[a-f0-9]{32}$/.test(profile.id)&&/^[a-f0-9]{64}$/.test(profile.proof)&&profile.scores):[];
}

function findRankingProfile(name){
 return getRankingProfiles().find(profile=>profile.name===name)??null;
}

function beginRankingProfile(name){
 name=rankingName(name);
 rankingProfile=null;
 if(!name)return;
 rankingProfile=findRankingProfile(name);
 if(!rankingProfile){
   const random=globalThis.crypto;
   if(!random?.getRandomValues)return;
   const bytes=random.getRandomValues(new Uint8Array(48));
   const hex=Array.from(bytes,byte=>byte.toString(16).padStart(2,'0')).join('');
   rankingProfile={id:hex.slice(0,32),proof:hex.slice(32),name,scores:{}};
 }
 saveWrite(rankingLastNameKey,name);
 rankingNameField.value=name;
 persistRankingProfile();
}

function persistRankingProfile(){
 const profiles=getRankingProfiles().filter(profile=>profile.id!==rankingProfile.id);
 saveWrite(rankingProfilesKey,JSON.stringify([...profiles,rankingProfile]));
}

function noteHighScore(category,score){
 if(!rankingProfile||!Object.hasOwn(rankingMetrics,category)||!Number.isSafeInteger(score)||
   score<=(rankingProfile.scores[category]?.score??0))return;
 rankingProfile.scores[category]={score,role:playerName()};
 rankingProfile.pending=true;
 persistRankingProfile();
 queueRankingSync();
}

function countRankingSuccess(category){
 noteHighScore(category,(rankingProfile?.scores[category]?.score??0)+1);
}

function rankVictory(category,achievement){
 countRankingSuccess('siege');
 if(category)countRankingSuccess(category);
 if(achievement)progressMajorAchievement(achievement);
 else progressAchievement(category?rankingMetrics[category]??'Spiel gewonnen':'Spiel gewonnen');
}

function recordRankingBeer(volume){
 ledger.rankingBeer+=volume;
 noteHighScore('bier',ledger.rankingBeer);
}

function queueRankingSync(){
 clearTimeout(rankingSyncTimer);
 rankingSyncTimer=setTimeout(syncRanking,1200);
}

async function syncRanking(){
 if(rankingSyncActive){rankingSyncAgain=true;return;}
 const pending=getRankingProfiles().filter(profile=>profile.pending);
 if(!pending.length)return;
 rankingSyncActive=true;
 try{
   for(const profile of pending){
     const payload=JSON.stringify({id:profile.id,proof:profile.proof,name:profile.name,scores:profile.scores});
     try{
       const response=await fetch(rankingEndpoint,{method:'POST',headers:{'Content-Type':'application/json'},
         body:payload,keepalive:true,signal:AbortSignal.timeout(6000)});
       if(!response.ok)continue;
       const profiles=getRankingProfiles();
       const current=profiles.find(item=>item.id===profile.id);
       if(!current||JSON.stringify(current.scores)!==JSON.stringify(profile.scores))continue;
       delete current.pending;
       if(rankingProfile?.id===current.id)delete rankingProfile.pending;
       saveWrite(rankingProfilesKey,JSON.stringify(profiles));
       rankingRemote=null;
     }catch{/* Retry when the game or rankings open again. */}
   }
 }finally{
   rankingSyncActive=false;
   if(rankingSyncAgain){rankingSyncAgain=false;queueRankingSync();}
 }
}

function isCurrentRank(category,score){
 return category!=='waldlicht'||Number.isSafeInteger(score)&&score>heimwegScoreBase;
}
function formattedRankingValue(category,score){
 if(category==='waldlicht')return 'Level '+(score-heimwegScoreBase)+' geschafft';
 if(category==='deckel')return mark(score);
 if(category==='bier')return (score/1000).toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' l';
 if(category==='pissoir')return (score*5).toLocaleString('de-DE');
 return score.toLocaleString('de-DE');
}

function drawRanking(){
 refreshKneipenrang();
 const secret=rankingMode==='secret';
 document.querySelector('#leaderboard-scores').hidden=secret;
 const achievements=document.querySelector('#leaderboard-secrets');
 achievements.hidden=!secret;
 if(secret){
   const {found}=foundSecrets();
   const list=achievements.querySelector('ul');
   list.replaceChildren(...found.map(id=>{
     const {title,description}=secretAchievements[id];
     const item=document.createElement('li');
     const heading=document.createElement('strong');
     heading.textContent=title;
     item.append(heading,document.createElement('br'),description);
     return item;
   }));
   achievements.querySelector('p').textContent=found.length+' von '+Object.keys(secretAchievements).length+' entdeckt.';
   return;
 }
 const personal=rankingMode==='personal';
 const category=rankingCategory.value;
 const profile=gameStarted?rankingProfile:findRankingProfile(rankingName(rankingNameField.value));
 const saved=profile?.scores[category];
 const local=saved&&isCurrentRank(category,saved.score)?saved:null;
 const house=readHouseScores().filter(row=>row.category===category&&isCurrentRank(category,row.score)).sort((a,b)=>b.score-a.score).slice(0,3);
 const entries=personal?(local?[{...local,name:profile.name,rank:1}]:[]):[
   ...(rankingRemote??[]).filter(row=>row.category===category&&isCurrentRank(category,row.score)),
   ...house.map(row=>({...row,name:displayGuestName(row.role)+' · Kneipe'})),
 ].sort((a,b)=>b.score-a.score).slice(0,10).map((row,i)=>({...row,rank:i+1}));
 rankingRows.replaceChildren(...entries.map(({rank,name,role,score})=>{
   const tr=document.createElement('tr');
   for(const value of [rank,name,displayGuestName(role),formattedRankingValue(category,score)]){
     const td=document.createElement('td');
     td.textContent=value;
     tr.append(td);
   }
   return tr;
 }));
 if(personal){
   rankingStatus.textContent=profile
     ?entries.length?'Dein Bestwert'+(profile.pending?' · Synchronisierung ausstehend':''):'Für diese Kategorie hast du noch keinen Bestwert.'
     :'Gib auf der Startseite einen Spielernamen ein, um deine Rekorde zu sammeln.';
 }else if(rankingLoading)rankingStatus.textContent='Bestenliste wird geladen …';
 else if(!rankingRemote)rankingStatus.textContent=house.length?'Kneipenrekorde auf diesem Gerät. Online-Bestenliste gerade nicht erreichbar.':'Bestenliste gerade nicht erreichbar.';
 else rankingStatus.textContent=house.length?'Online-Rekorde und Kneipenrekorde auf diesem Gerät.':entries.length?'Die zehn besten Ergebnisse.':'In dieser Kategorie gibt es noch keinen Eintrag.';
}

async function loadRanking(){
 if(rankingLoading)return;
 rankingLoading=true;
 drawRanking();
 try{
   await syncRanking();
   const response=await fetch(rankingEndpoint,{signal:AbortSignal.timeout(6000)});
   if(!response.ok)throw Error('Bestenliste');
   const data=await response.json();
   if(!Array.isArray(data.scores))throw Error('Bestenliste');
   rankingRemote=data.scores.filter(row=>row&&typeof row.name==='string'&&typeof row.role==='string'&&
     Number.isSafeInteger(row.rank)&&Number.isSafeInteger(row.score)&&Object.hasOwn(rankingMetrics,row.category));
 }catch{rankingRemote=null;}
 finally{rankingLoading=false;drawRanking();}
}

function openRanking(mode){
 rankingMode=mode;
 for(const button of rankingPanel.querySelectorAll('[data-ranking-mode]')){
   button.setAttribute('aria-pressed',String(button.dataset.rankingMode===mode));
 }
 if(!rankingPanel.open)rankingPanel.showModal();
 drawRanking();
 if(mode==='overall')loadRanking();
}

function initRanking(){
 rankingNameField.value=saveRead(rankingLastNameKey)??'';
 rankingCategory.replaceChildren(...Object.entries(rankingMetrics).map(([key,title])=>new Option(title,key)));
 for(const button of document.querySelectorAll('[data-ranking-mode]')){
   button.addEventListener('click',()=>openRanking(button.dataset.rankingMode));
 }
 document.querySelector('#leaderboard-close').addEventListener('click',()=>rankingPanel.close());
 rankingCategory.addEventListener('change',drawRanking);
 window.addEventListener('online',syncRanking);
 window.addEventListener('pagehide',syncRanking);
 queueRankingSync();
}

function refreshKneipenrang(){
 const {key}=foundSecrets();
 const xp=gameStarted?eveningProgress().xp:0;
 const {title,next,value,max}=rankForExperience(xp);
 const points=xp+' XP';
 const caption=title+' · '+points;
 for(const display of document.querySelectorAll('[data-current-xp]')){
   if(display.textContent!==points)display.textContent=points;
 }
 document.querySelector('#kneipenrang').textContent=caption;
 document.querySelector('#rank-hud-title').textContent=caption;
 const bar=document.querySelector('#rank-hud-progress');
 bar.max=max;
 bar.value=value;
 document.querySelector('#rank-hud-next').textContent=next?(next[0]-xp)+' XP bis '+next[1]:'Höchster Rang';
 if(!next&&gameStarted&&state.room==='ground'&&!hallwayVisible()&&!state.late&&!saveRead(key+':ernannt')){
   saveWrite(key+':ernannt','ja');
   queuePubReaction('Werner','Ei, ab heut bist du unser '+title+'. Hast dir verdient.',performance.now()/1000);
 }
 document.querySelector('#ranking-rank').textContent=caption+(next?' · Nächster Rang bei '+next[0]+' XP':'');
}
