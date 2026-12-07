'use strict';

// Spielwerte in Hundertstel Promille.
const slurLevel=80,singLevel=135,shirtLevel=185,sleepLevel=300;
const holgerShirtLevel=85,holgerPantsLevel=135,pantsLevel=260;
const npcArrivalAlcohol={Elleg:50,Idde:20,Holger:45,Kai:45};
const npcDrinkUnits={Elleg:25,Idde:13,Holger:23,Toady:12,Patrick:15,Manu:13,Tim:8,GastBraun:21,GastPflaume:22};
const drinkPace={Elleg:19,Holger:23,Idde:28,Toady:30,Patrick:31,Manu:33,Tim:39,GastBraun:24,GastPflaume:25};
const guestPromille=new Map();
const presentPromille=document.querySelector('#promille-guests');
let nextPromilleRefresh=0,nextSinging=0,lissyNext=0,lissyAside=0;

function playerArrivalAlcohol(name){return npcArrivalAlcohol[name]??0;}
function formatPromille(value){return (value/100).toFixed(2).replace('.',',')+' ‰';}
function personAlcohol(name,t=performance.now()/1000){
 if(name===playerName())return ledger.alcohol;
 if(name==='Werner')return wernerAlcohol();
 if(name==='Hogan')return hoganAlcohol();
 if(name==='Raymundo')return raymundoAlcohol();
 if(name==='Kai')return kaiAlcohol();
 if(name==='Haschert')return haschertAlcohol();
 if(name==='Erwin')return erwinAlcohol(t);
 const fest=kerbGuests.find(guest=>guest.name===name);
 const arrival=guestRoutes.find(guest=>guest.name===name);
 const since=Math.max(0,t-(fest?kerb.begin+fest.delay:evening.guestStart+(arrival?arrivalDelay(arrival)+arrival.plan.duration:0)));
 const pace=kerb.active?5:1;
 const result=fest?(fest.alcohol+Math.floor(since/kerbDrinkInterval(fest))*fest.drink):
   playerArrivalAlcohol(name)+Math.floor(since/((drinkPace[name]??38)*pace))*(npcDrinkUnits[name]??0);
 const lateElleg=name==='Elleg'&&evening.minutes>=23*60?sleepLevel:0;
 return Math.min(sleepLevel,Math.max(lateElleg,result+(guestPromille.get(name)??0)));
}
function personAsleep(name,t){
 if(name==='Werner')return wernerSleepAtTv(t??performance.now()/1000);
 if(name==='Elleg'&&(t??performance.now()/1000)<evening.ellegWokenUntil)return false;
 return name!=='Hogan'&&personAlcohol(name,t)>=(name===playerName()?playerSleepThreshold():sleepLevel);
}
function playerAsleep(){return evening.sleeping===true;}
function wearsBoxers(name,t){
 if(!shirtlessArt[name])return false;
 if(name==='Holger'){
   const outfit=guestWcTrips.get(name)?.outfit;
   if(outfit)return outfit.boxers;
   if(t<holgerBoxersUntil)return true;
   if(tableTalk.active?.shirtProtest)return false;
 }
 return name===playerName()?evening.autoBoxers:personAlcohol(name,t)>=(name==='Holger'?holgerPantsLevel:pantsLevel);
}
function recordPlayerDrink(value){
 ledger.alcohol=Math.min(playerSleepThreshold(),ledger.alcohol+value);
 const {stats}=eveningProgress();
 stats.peak=Math.max(stats.peak,ledger.alcohol);
}
function recordGuestDrink(name,value){guestPromille.set(name,(guestPromille.get(name)??0)+value);}
function slurLine(name,words){
 const alcohol=personAlcohol(name);
 if(alcohol<slurLevel||alcohol>=(name===playerName()?playerSleepThreshold():sleepLevel)||typeof words!=='string'||words.includes(' DM')||
   name==='Idde'&&words.startsWith(iddeHomeLine)||name==='Hogan'&&words.startsWith(hoganSpiceThreat))return words;
 return words.replace(/\b(also|noch|nein|schon|komm|ich)\b/i,part=>part+' … '+part.toLowerCase());
}
function playerDrunkLabel(){
 if(playerAsleep())return 'Eingeschlafen';
 const value=ledger.alcohol;
 const count=ledger.day===1?firstEveningDrinkCount():0;
 if((value>=shirtLevel&&(ledger.day!==1||count>=3))||(count>=4&&value>=120))return 'Stark betrunken';
 if(count>=3&&value>=slurLevel)return 'Betrunken';
 if(value>=slurLevel)return 'Angetrunken';
 return value>0?'Beschwipst':'Nüchtern';
}
function reflectPromille(){
 document.querySelector('#drunkenness').textContent=formatPromille(ledger.alcohol)+' · '+playerDrunkLabel();
}
function advanceFirstEveningDrinkRemark(){
 const canSpeak=()=>state.room==='ground'&&!hallwayVisible()&&!dartFocus()&&!playerAsleep()&&
   ledger.day===1&&!ledger.stories.lissyFirstDrinkRemark&&!phoneActor('Lissy')&&Boolean(sceneSpeechActor('Lissy'));
 if(!canSpeak()||evening.sip||firstEveningDrinkCount()<3)return;
 showSceneSpeech('Lissy','Saifst du a so viel wie die onnern?',5,{
   nearby:canSpeak,
   onStart:()=>{
     ledger.stories.lissyFirstDrinkRemark=true;
     storeLedger();
   },
 });
}
function inspectPromille(name){
 const node=document.querySelector('#guest-promille');
 node.textContent=displayGuestName(name)+' · '+formatPromille(personAlcohol(name));
 node.hidden=false;
}
function resetPromille(){
 guestPromille.clear();
 evening.sleeping=false;
 evening.autoShirt=false;
 evening.autoBoxers=false;
 nextPromilleRefresh=0;nextSinging=0;lissyNext=0;lissyAside=0;
 document.querySelector('#guest-promille').hidden=true;
}
function refreshGuestPromille(t){
 if(!document.querySelector('#promille-panel').open||t<nextPromilleRefresh)return;
 nextPromilleRefresh=t+1;
 const names=evening.arrived.filter(name=>name!==playerName()&&!(name==='Elleg'&&evening.ellegLeaving!==null)&&!(name==='Idde'&&evening.leaving));
 if(state.room==='ground'){
   names.push('Werner');
   if(hoganVisible())names.push('Hogan');
   if(raymundoVisible())names.push('Raymundo');
   if(kaiVisible())names.push('Kai');
   if(erwinSeat())names.push('Erwin');
 }
 if(holgerAtTable(t))names.push('Holger');
 if(kaiStairActive())names.push('Kai');
 if(corner.seated)names.push('GastBraun','GastPflaume');
 if(kerb.active)names.push(...kerbGuests.filter(guest=>t>=kerb.begin+guest.delay).map(guest=>guest.name));
 presentPromille.replaceChildren(...names.map(name=>{
   const row=document.createElement('li');
   row.textContent=displayGuestName(name)+' · '+formatPromille(personAlcohol(name,t));
   return row;
 }));
}
function resumeHaschertFuelAfterNap(){
 if(!haschertFuelWaiting()||!playerAsleep())return;
 ledger.alcohol=Math.min(ledger.alcohol,playerSleepThreshold()-1);
 evening.sleeping=false;
 storeLedger();
 const outside=state.room==='street';
 speak(playerName(),'Wieder wach. Haschert wartet noch am Mofa.',
   outside?streetOptions:pubClosedForNight()?[homeDayAction()]:locationActions);
 actionsMenu.open=true;
}
const maxPromilleMessage='Maximale Promille erreicht. Du hast viel zu viel getrunken.';
const maxPromillePanel=document.querySelector('#max-promille-home');
const maxPromilleHomeDock=maxPromillePanel.parentNode;
function maxPromilleHomeAvailable(){
 return gameStarted&&ledger.alcohol>=playerSleepThreshold()&&
   !eveningSummary.open&&!homeDream.open&&!finaleDialog.open;
}
function updateMaxPromilleHome(){
 const available=maxPromilleHomeAvailable();
 if(!available){
   maxPromillePanel.hidden=true;
   if(maxPromillePanel.parentNode!==maxPromilleHomeDock)maxPromilleHomeDock.prepend(maxPromillePanel);
   return;
 }
 const currentDialog=document.activeElement?.closest('dialog[open]')??
   [...document.querySelectorAll('dialog:modal')].at(-1);
 const container=currentDialog??maxPromilleHomeDock;
 if(maxPromillePanel.parentNode!==container)container.prepend(maxPromillePanel);
 maxPromillePanel.hidden=false;
}
function goHomeAtMaxPromille(){
 if(!maxPromilleHomeAvailable())return;
 evening.sleeping=true;
 evening.order=null;
 eveningScenes.homeward=true;
 if(ledger.stories.home?.day!==ledger.day)ledger.stories.home={day:ledger.day,name:null,mentioned:false};
 maxPromillePanel.hidden=true;
 maxPromilleHomeDock.prepend(maxPromillePanel);
 for(const dialog of [...document.querySelectorAll('dialog[open]')].reverse())dialog.close();
 stopStereo();
 storeLedger();
 startHomeDream();
}
document.querySelector('#max-promille-home-button').addEventListener('click',goHomeAtMaxPromille);

function advancePromille(t){
 updateFigurePromille(t);
 refreshGuestPromille(t);
 if(!playerAsleep()&&ledger.alcohol>=playerSleepThreshold()&&!evening.sip){
   evening.sleeping=true;
   evening.group=null;evening.smoke=null;
   state.trail=[];state.freeTarget=null;state.queued=null;
   closeDart3d();
   storeLedger();
   const options=[['Jetzt nach Hause gehen',goHomeAtMaxPromille]];
   if(haschertFuelWaiting())options.unshift(['Kurz ausruhen und dann Haschert helfen',resumeHaschertFuelAfterNap]);
   speak(playerName(),maxPromilleMessage,options);
   return;
 }
 if(playerAsleep())return;
 const holger=playerName()==='Holger'||playerName()==='Kai';
 if(shirtlessArt[playerName()]&&ledger.alcohol>=(holger?holgerShirtLevel:shirtLevel)&&!evening.autoShirt&&!evening.sip){
   evening.autoShirt=true;
   if(state.shirtOn){
     if(playerName()==='Raymundo')mundiShirtMotion(t);
     state.shirtOn=false;
     refreshClothes();
     if(actionMenuSource===locationActions)refreshLocationMenu();
     reactFromTheBar(t);
   }
 }
 if(shirtlessArt[playerName()]&&ledger.alcohol>=(holger?holgerPantsLevel:pantsLevel)&&!evening.autoBoxers&&!evening.sip&&
   !(holger&&tableTalk.active?.shirtProtest))evening.autoBoxers=true;
 if(state.room!=='ground'||dartFocus()||!pubRemark.hidden)return;
 if(evening.minutes>=(kerb.active?closingTimeFor()-55:tvTime)&&evening.minutes<lastCallFor()&&t>=lissyNext&&!phoneActor('Lissy')){
   const lines=['Macht euch heim!','Habt ihr kein Zuhause?'];
   showPubRemark('Lissy',lines[lissyAside++%lines.length],t,6);
   lissyNext=t+27+(lissyAside%3)*6;
   return;
 }
 if(t<nextSinging)return;
 const names=[playerName(),...evening.arrived.filter(name=>name!=='Elleg')];
 if(kerb.active)names.push(...kerbGuests.filter(g=>t>=kerb.begin+g.delay+2).map(g=>g.name));
 const singer=names.find(name=>personAlcohol(name,t)>=singLevel&&!personAsleep(name,t));
 if(singer){
   showPubRemark(singer,slurLine(singer,kerb.active?'Heidi heido, heidi heida!':'La la la … kennt ihr den Refrain?'),t,4.8);
   nextSinging=t+22;
 }
}
