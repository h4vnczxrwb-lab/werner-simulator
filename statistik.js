'use strict';

const dartStartingPoints=Object.freeze({
 'Schuhbeddsches Marco':180,Toady:140,Patrick:100,Manu:80,Holger:65,Idde:60,Tim:40,
});
const dartStartingWins=Object.freeze({'Schuhbeddsches Marco':150,Toady:20});
const regularDartRanks=['Schuhbeddsches Marco','Toady','Patrick','Manu','Tim'];
const wernerEffects={cash:2,tab:-2,talk:1,broken:-4};

function checkedDartResults(value){
 return Object.fromEntries(Object.entries(dartStartingPoints).flatMap(([name])=>{
   const result=value?.[name];
   if(!result||!['wins','losses','best'].every(key=>Number.isSafeInteger(result[key])&&result[key]>=0)||
     result.best>180)return [];
   return [[name,result]];
 }));
}
function recordDartMatch(game){
 const player=game.players.indexOf(playerName());
 if(player>=0)noteHighScore('dart',game.bestVisit?.[player]??0);
 if(player>=0)progressRoutineAction('spiel');
 if(game.winner===playerName())rankVictory();
 for(const [i,name] of game.players.entries()){
   const result=ledger.dartResults[name]??={wins:0,losses:0,best:0};
   result[name===game.winner?'wins':'losses']++;
   result.best=Math.max(result.best,game.bestVisit?.[i]??0);
 }
 rememberRematch('dart',game.players[1],game.winner===playerName());
 ledger.stories.lastDart={day:ledger.day,players:[...game.players],winner:game.winner};
 storeLedger();
}
function dartRanking(){
 const results={...ledger.dartResults};
 for(const role of roles){
   if(role===playerName()||!activeRun)continue;
   const other=checkedDartResults(saveJson(gameLedgerKey(activeRun,role),null)?.dartResults);
   for(const [name,result] of Object.entries(other)){
     const current=results[name]??{wins:0,losses:0,best:0};
     results[name]={wins:current.wins+result.wins,losses:current.losses+result.losses,best:Math.max(current.best,result.best)};
   }
 }
 return Object.entries(dartStartingPoints).filter(([name])=>regularDartRanks.includes(name)||results[name])
   .map(([name,seed])=>{
     const {wins=0,losses=0,best=0}=results[name]??{};
     return {name,wins:(dartStartingWins[name]??0)+wins,losses,best,points:seed+30*wins-15*losses};
   }).sort((a,b)=>b.wins-a.wins||b.points-a.points||b.best-a.best);
}
function adjustWerner(reason){
 const change=wernerEffects[reason]+(reason==='talk'?wernerTalkBonus():0);
 ledger.wernerMood=Math.max(-10,Math.min(10,ledger.wernerMood+change));
}
function wernerMoodLabel(score){
 return score>=2?'Gut drauf':score<=-2?'Sauer':'Neutral';
}
function wernerLine(neutral,happy,angry){
 return ledger.wernerMood>=2?happy:ledger.wernerMood<=-2?angry:neutral;
}
function wernerPortraitName(){
 return wernerLine('werner','werner-gut-drauf','werner-sauer');
}
function talkToWerner(){
 const atCounter=readyAt('stools');
 if(!atCounter&&wernerSleepAtTv(performance.now()/1000)){
   speak(playerName(),'Werner schläft vorm Fernseher.');
   return;
 }
 if(!atCounter&&!(readyAt('chair')&&wernerAtTv(performance.now()/1000)))return;
 const actions=atCounter?counterActions:tvActions;
 const leader=kerbClothing(playerName())==='leader';
 const introduce=['Als Kerbvadder vorstellen',()=>speak(playerName(),'Ich bin heut de Kerbvadder.',[
   ['Weiter',()=>speak('Werner','Ei, Kerbvadder! Dann setz dich zu uns.',actions)],
 ])];
 const options=leader?[introduce,...actions()]:actions;
 if(ledger.wernerTalkDay!==ledger.day){
   ledger.wernerTalkDay=ledger.day;
   adjustWerner('talk');
   storeLedger();
   const line=wernerLine('Setz dich kurz. Was macht die Arbeit?',
     'Ach, schön, dass du da bist, '+playerName()+'. Erzähl mal!',
     'Na gut, setz dich. Aber lass mir heute die Gläser heil.');
   speak('Werner',leader?'Ei, unser Kerbvadder! '+line:line,options);
 }else speak('Werner',leader?'Ei, Kerbvadder, die Geschichte haste mir eben schon erzählt.':
   'Ach, die Geschichte hast du mir doch vorhin schon erzählt.',options);
}
function refreshStatistics(){
 const mood=document.querySelector('#werner-mood');
 document.querySelector('#werner-talk-effect').textContent='+'+(wernerEffects.talk+wernerTalkBonus());
 mood.textContent=wernerMoodLabel(ledger.wernerMood)+' · '+(ledger.wernerMood>0?'+':'')+ledger.wernerMood;
 const table=document.querySelector('#dart-standings');
 table.replaceChildren(...dartRanking().map(({name,wins,losses,best},i)=>{
   const row=document.createElement('tr');
   for(const value of [i+1,name,wins,losses,best||'–']){
     const cell=document.createElement('td');
     cell.textContent=value;
     row.append(cell);
   }
   return row;
 }));
}
function openStatistics(){
 const panel=document.querySelector('#scoreboard');
 refreshStatistics();
 panel.open=true;
 panel.scrollIntoView?.({block:'nearest'});
}
