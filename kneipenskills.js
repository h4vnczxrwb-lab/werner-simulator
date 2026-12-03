'use strict';

function skillLevel(id){
 return ledger.progress?.skills?.[id]??0;
}
function skillResetUsed(){
 if(ledger.progress?.skillResetUsed)return true;
 return roles.some(role=>role!==playerName()&&saveJson(gameLedgerKey(activeRun,role),null)?.progress?.skillResetUsed===true);
}
function canRedistributeSkills(){
 return readyAt('stools')&&host()==='Werner'&&!onlineSession&&!playerAsleep()&&!evening.sip&&
   ledger.alcohol<playerSleepThreshold(null)&&!skillResetUsed()&&Object.values(eveningProgress().skills??{}).some(Boolean);
}
function offerSkillRedistribution(){
 if(!canRedistributeSkills())return;
 speak('Werner','Einmal kannste dich noch umentscheiden. Soll ich dir alle verteilten Skillpunkte zurückgeben?',[
   ['Ja, Punkte neu verteilen',()=>{
     if(!canRedistributeSkills())return;
     const progress=eveningProgress();
     progress.skills=checkedSkillLevels(null,progress.xp);
     progress.skillResetUsed=true;
     storeLedger();
     speak('Werner','So. Jetzt verteilst du sie neu.',locationActions);
     openSkillTree();
   }],
   ['Zurück',()=>setActionMenu(locationActions)],
 ]);
 actionsMenu.open=true;
}

function twoEmptyGlasses(at){
 if(!skillLevel('glasses')||!readyAt(at)||cleanupJob||evening.sip||evening.group)return [];
 return (ledger.dirty[at]??[]).map((key,i)=>drinks[key]?.drink?i:-1).filter(i=>i>=0).slice(0,2);
}
function clearTwoGlasses(at){
 const glasses=twoEmptyGlasses(at);
 if(glasses.length<2)return;
 const [x,y]=dishOffset(at,0,glasses[0]);
 for(const index of glasses.reverse()){
   ledger.dirty[at].splice(index,1);
   ledger.dirtyGlassSeats[at]?.splice(index,1);
 }
 if(!ledger.dirty[at].length){delete ledger.dirty[at];delete ledger.dirtyGlassSeats[at];}
 playGlassClink(x,y);
 storeLedger();
 speak(playerName(),'Zwei leere Gläser abgeräumt.',locationActions);
}
function playerTrayAction(){
 const order=evening.order;
 if(!order?.playerTray||state.room!=='ground'||hallwayVisible()||playerAsleep()||mustUseWc()||order.phase==='return')return null;
 if(order.phase==='player-pickup')return ['Tablett am Tresen holen',()=>movePlayerTray(order)];
 if(order.phase==='player-carry')return ['Tablett zum Tisch bringen',()=>movePlayerTray(order)];
 return null;
}
function movePlayerTray(order){
 if(evening.order!==order||!playerTrayAction())return;
 if(order.phase==='player-pickup'){
   travel('stools',()=>{
     if(evening.order!==order||order.phase!=='player-pickup')return;
     order.phase='player-carry';
     speak(playerName(),'Ich hab das Tablett. Jetzt bring ich die Runde an den Tisch.',locationActions);
     actionsMenu.open=true;
   });
   return;
 }
 travel(order.at,()=>{
   if(evening.order!==order||order.phase!=='player-carry')return;
   state.seat=order.at;
   if(ledger.cash<order.cost){
     evening.order=null;
     status('');
     speak('Werner','Für die Runde reicht dein Bargeld gerade nicht.',locationActions);
     return;
   }
   deliver(order);
   evening.order=null;
   status('');
   speak(playerName(),'Hier, für jeden ein Bier. Prost!',locationActions);
   actionsMenu.open=true;
 });
}
function glaserActions(at){
 const options=[];
 if(twoEmptyGlasses(at).length===2)options.push(['Zwei leere Gläser abräumen',()=>clearTwoGlasses(at)]);
 const count=skillLevel('glasses')>=2&&readyAt(at)&&host()==='Werner'&&!evening.order&&!ledger.servings[at]?holgerRoundSize(at):0;
 if(count>1&&ledger.cash>=count*drinks.beer.cost)
   options.push(['Runde mit dem Tablett bedienen · '+mark(count*drinks.beer.cost),()=>startHolgerRound(at,true,true)]);
 return options;
}

function stammsitzGuests(t){
 return tableTalkSpeakers(t).filter(guest=>seating[guest.table]&&guest.table!=='stools'&&conversationScore(guest.name)>=2);
}
function stammplatzSeat(){
 const saved=ledger.stories.stammplatz;
 if(!skillLevel('stammplatz')||saved?.day!==ledger.day)return null;
 return seating[saved.at]?.[saved.seat]??null;
}
function reserveStammplatz(name){
 if(!skillLevel('stammplatz')||state.room!=='ground'||playerAsleep()||mustUseWc())return;
 const t=performance.now()/1000;
 const friend=stammsitzGuests(t).find(guest=>guest.name===name);
 if(!friend)return;
 const seat=playerSeatAt(friend.table,t);
 if(!seat){
   speak(name,'Grad ist alles voll. Frag mich nachher noch mal.',locationActions);
   return;
 }
 ledger.stories.stammplatz={day:ledger.day,at:seat.at,seat:seating[seat.at].indexOf(seat),friend:name};
 storeLedger();
 speak(name,'Klar, ich halt dir den Platz frei.',locationActions);
}
function stammplatzActions(at){
 const level=skillLevel('stammplatz');
 if(!level||state.room!=='ground'||playerAsleep()||mustUseWc()||dartFocus())return [];
 const options=[];
 const reserved=stammplatzSeat();
 if(reserved&&!readyAt(reserved.at))options.push(['Zum freigehaltenen Platz',()=>sitAt(reserved)]);
 const t=performance.now()/1000;
 const friends=stammsitzGuests(t).filter(guest=>nearTableTalk(guest.table));
 if(friends.length){
   options.push(['Einen Platz freihalten lassen',()=>{
     speak(playerName(),'Wen frag ich?',friends.map(({name})=>[name+' um einen Platz bitten',()=>reserveStammplatz(name)]));
     actionsMenu.open=true;
   }]);
 }
 if(level>=2&&seating[at]&&at!=='stools'&&readyAt(at)&&friends.length){
   options.push(['Freunde zusammenrücken lassen',()=>inviteFriends(at,'stammplatz')]);
 }
 return options;
}
let pendingStammplatzGreeting=null;
function greetStammplatz(){
 if(skillLevel('stammplatz')<3||ledger.stories.stammplatzGreeting===ledger.day)return;
 pendingStammplatzGreeting={ledger,until:performance.now()/1000+32};
}
function advanceStammplatzGreeting(t){
 const waiting=pendingStammplatzGreeting;
 if(!waiting)return;
 if(waiting.ledger!==ledger||t>waiting.until||state.room!=='ground'||hallwayVisible()||playerAsleep()||mustUseWc()){
   pendingStammplatzGreeting=null;
   return;
 }
 if(dartFocus()||dialogueIsPending(t))return;
 const guests=stammsitzGuests(t).sort((a,b)=>Number(b.table==='regulars')-Number(a.table==='regulars'));
 const friend=guests.find(guest=>playerSeatAt(guest.table,t));
 if(!friend)return;
 pendingStammplatzGreeting=null;
 const seat=playerSeatAt(friend.table,t);
 showSceneSpeech(friend.name,'He, '+playerName()+'! Komm rüber. Bei uns am Tisch ist Platz für dich.',5,{
   nearby:()=>waiting.ledger===ledger&&state.room==='ground'&&!hallwayVisible(),
   onStart:()=>{
     ledger.stories.stammplatzGreeting=ledger.day;
     ledger.stories.stammplatz={day:ledger.day,at:seat.at,seat:seating[seat.at].indexOf(seat),friend:friend.name};
     storeLedger();
     refreshLocationMenu();
   },
 });
}

const skillClues=[
 {id:'kerbkassette',hint:'Hier hat mal jemand beim Telefon Musik versteckt.',spot:'phone',line:'Hinterm Telefon ist die Tapete irgendwie locker.'},
 {id:'gewuerz',hint:'In der Küche steht was, das nur ich fürs Hähnchen nehme.',spot:'kitchen',line:'Aus der Ecke mit dem Küchenschrank riecht es würzig.'},
 {id:'zapfschein',hint:'Der Boden vom alten Küchenschrank wackelt schon ewig.',spot:'kitchen',line:'Der unterste Boden im Küchenschrank sitzt schief.'},
 {id:'simone',hint:'Im Damenklo geht nicht alles beim Putzen weg.',spot:'wc2',line:'Eine Fliese an der Wand im Damenklo sieht anders aus.'},
 {id:'kastanie',hint:'Der Baum draußen hat schon einiges fallen lassen.',spot:'soil',line:'Unter dem Baum glitzert was in der Erde.'},
 {id:'heftchen',hint:'Unter Werners Sessel wird selten gekehrt.',spot:'chair',line:'Unter dem Sessel ragt etwas Papier hervor.'},
 {id:'letzterstrich',hint:'Halt mal einen alten Deckel gegen das Licht.',spot:'regulars',line:'An der Lampe sieht man die Striche auf dem Bierdeckel besser.'},
];
function isSkillClueDiscovered(id,found){
 return id==='zapfschein'?eveningProgress().skillPointFound:found.includes(id);
}
function askLissyForSkillHint(){
 if(!skillLevel('snoop')||state.room!=='ground'||playerAsleep()||mustUseWc()||personAsleep('Lissy'))return;
 const found=foundSecrets().found;
 const hints=skillClues.filter(clue=>!isSkillClueDiscovered(clue.id,found));
 const clue=hints.length?hints[(ledger.day-1)%hints.length]:null;
 speak('Lissy',clue?.hint??'Ei, du hast hier schon gründlich gesucht.',locationActions);
}
function foundItemQuestions(name){
 if(skillLevel('snoop')<3||state.room!=='ground'||personAsleep(name))return [];
 const found=foundSecrets().found;
 const options=[];
 if(name==='Lissy'){
   if(found.includes('gewuerz'))options.push(['Lissy nach dem Gewürz fragen',showChickenRecipe]);
   if(found.includes('simone'))options.push(['Lissy auf die Fliese ansprechen',()=>{
     speak('Lissy','Simone hat damals mit Lippenstift geschrieben. Ob das je ganz abgeht?',locationActions);
   }]);
 }
 if(name==='Werner'){
   if(found.includes('letzterstrich'))options.push(['Nach dem alten Bierdeckel fragen',showLampCoasterToWerner]);
   if(found.includes('kerbkassette'))options.push(['Werner nach Seite B fragen',()=>{
     speak('Werner','Kerb ’95 steht drauf. Leg sie ein, dann hörste, wer da singt.',[
       ['Seite B einlegen',playKerbCassette],['Zurück',locationActions],
     ]);
     actionsMenu.open=true;
   }]);
 }
 return options;
}
let skillClueVisit='',seenSkillClues=new Set();
function noticeSkillClues(t){
 if(skillLevel('snoop')<2||playerAsleep()||mustUseWc()||state.trail.length||state.freeTarget||dialogueIsPending(t))return;
 const visit=[activeRun,playerName(),ledger.day].join('/');
 if(visit!==skillClueVisit){skillClueVisit=visit;seenSkillClues.clear();}
 const found=foundSecrets().found;
 const clue=skillClues.find(({id,spot})=>!isSkillClueDiscovered(id,found)&&!seenSkillClues.has(id)&&
   (spot==='soil'?state.room==='street'&&isAtOutsideSoil():spot==='wc2'?state.room==='basement'&&state.node==='wc2':
     state.room==='ground'&&state.node===spot));
 if(!clue)return;
 showSceneSpeech(playerName(),clue.line,5,{onStart:()=>seenSkillClues.add(clue.id)});
}

const retellingNames={1:'Die Geschichte von der Simone',2:'Elke und die zweite Dorfkneipe',3:'Die Geschichte von der Kerb',4:'Mario und die Schubkarre'};
let skillRetelling=null;
function storySkillActions(at){
 if(!skillLevel('storyteller')||at!=='regulars'||!readyAt(at)||skillRetelling)return [];
 const heard=ledger.stories.heardWernerStories??[];
 if(!heard.length||!cardGroup(at).length)return [];
 return [['Eine gehörte Geschichte erzählen',()=>{
   speak(playerName(),'Welche Geschichte soll ich erzählen?',heard.flatMap(id=>{
     const title=retellingNames[id];
     if(!title)return [];
     const options=[[title,()=>startSkillRetelling(id,false)]];
     if(id===1&&skillLevel('storyteller')>=2&&foundSecrets().found.includes('simone'))
       options.push([title+' · mit der Fliese',()=>startSkillRetelling(id,true)]);
     return options;
   }));
   actionsMenu.open=true;
 }]];
}
function startSkillRetelling(id,withDetail){
 if(!storySkillActions('regulars').length||!ledger.stories.heardWernerStories.includes(id)||!wernerStories[id])return;
 const level=skillLevel('storyteller'),t=performance.now()/1000;
 const listeners=cardGroup('regulars');
 const lines=wernerStories[id].lines.map(([,line])=>[playerName(),line]);
 if(withDetail&&id===1&&level>=2&&foundSecrets().found.includes('simone'))
   lines.push([playerName(),'Und unten im Damenklo steht’s immer noch auf der Fliese. „simone was here“.']);
 const replies={Holger:'Ich kann mir genau vorstellen, wie das aussah.',Idde:'Die Geschichte wird immer besser.',Toady:'Warte, das Detail kannte ich noch gar nicht.',Michael:'Wie im Film. Genau so hätte die Szene anfangen müssen.'};
 lines.push([listeners[0],replies[listeners[0]]??'Hahaha, das glaub ich dir sofort.']);
 if(level>=3&&!state.late)lines.unshift(['Werner','Ei, hört mal alle her. '+playerName()+' kennt die Geschichte!']);
 skillRetelling={run:activeRun,day:ledger.day,role:playerName(),lines,next:t,waiting:false};
 setActionMenu(locationActions);
}
function advanceSkillRetelling(t){
 const scene=skillRetelling;
 if(!scene)return;
 const stillThere=()=>skillRetelling===scene&&activeRun===scene.run&&ledger.day===scene.day&&playerName()===scene.role&&readyAt('regulars');
 if(!stillThere()){skillRetelling=null;return;}
 if(scene.waiting||t<scene.next||dialogueIsPending(t))return;
 if(!scene.lines.length){
   prepareRoomAudio();
   playTableLaughter(3);
   skillRetelling=null;
   refreshLocationMenu();
   return;
 }
 const [speaker,line]=scene.lines.shift();
 scene.waiting=true;
 showSceneSpeech(speaker,line,5,{nearby:stillThere,onStart:until=>{scene.waiting=false;scene.next=until+.15;}});
}
