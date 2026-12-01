'use strict';

const selfServiceMinutes=18;
const shiftSeconds=42;
const tapPanel=document.querySelector('#bar-tap-game');
const tapTitle=document.querySelector('#bar-tap-heading');
const tapInfo=document.querySelector('#bar-tap-info');
const tapFill=document.querySelector('#bar-tap-level');
const tapBeer=document.querySelector('#bar-tap-beer');
const tapTime=document.querySelector('#bar-tap-time');
const tapButtons=document.querySelector('#bar-tap-actions');
const tapExit=document.querySelector('#bar-tap-close');
let tapGame=null;
let selfAnnounced=false,selfReturned=false,shiftOffered=false,barDutyOffer=null;

function selfServiceOpen(){
 const since=evening.selfServiceFrom??tvTime;
 return state.late&&evening.minutes>=since&&evening.minutes<since+selfServiceMinutes;
}
function resetBarDuty(){
 closeTapGame();
 selfAnnounced=false;selfReturned=false;shiftOffered=false;barDutyOffer=null;
}
function advanceBarDuty(t){
 if(barDutyOffer&&(t>=barDutyOffer.until||!readyAt('stools')))barDutyOffer=null;
 if(selfServiceOpen()&&state.room==='ground'&&!selfAnnounced){
   selfAnnounced=true;
   showPubRemark('Werner','Ich geh nach hinten. Macht ihr euch eure Striche selbst!',t,8);
   refreshLocationMenu();
 }
 if(state.late&&evening.minutes>=(evening.selfServiceFrom??tvTime)+selfServiceMinutes&&state.room==='ground'&&!selfReturned){
   selfReturned=true;
   if(selfAnnounced)showPubRemark('Lissy','So, ich bin wieder da. Habt ihr euch auch eure Striche gemacht?',t,7);
   refreshLocationMenu();
 }
 if(!shiftOffered&&barDutyAvailable()&&readyAt('stools')){
   shiftOffered=true;
   showPubRemark('Werner','Kannst du mal für mich kurz die Stellung übernehmen?',t,7);
   refreshLocationMenu();
 }
}
function barDutyAvailable(){
 return !state.late&&evening.minutes>=20*60+24&&evening.minutes<tvTime-3&&ledger.barDutyDay!==ledger.day&&
   !evening.order&&!cleanupJob&&!wernerCopyScene&&!sockScene&&!corner.delivery&&nightProgress.beerStart===null&&
   currentTill(performance.now()/1000)===null&&!phoneActor('Lissy')&&!tapGame&&!wernerStory&&barDutyCustomers().length>=2;
}
function barDutyCustomers(){
 return roles.filter(name=>name!==playerName()&&(name==='Holger'?holgerAtTable(performance.now()/1000):canJoinTable(name)));
}
function askBarDuty(){
 if(!readyAt('stools')){
   if(state.room==='ground'&&!mustUseWc()&&!playerAsleep())travel('stools',askBarDuty);
   return;
 }
 if(!barDutyAvailable()){
   speak('Werner','Grad geht’s nicht. Frag mich gleich noch mal.',locationActions);
   return;
 }
 barDutyOffer={until:performance.now()/1000+25};
 speak('Werner','Kannst du mal für mich kurz die Stellung übernehmen? Nimm die Bestellungen an, zapf und schreib’s auf den richtigen Deckel.',[
   ['Ja, ich übernehme die Theke',()=>startBarDuty(performance.now()/1000)],
   ['Nein, ich bleib auf meiner Seite',()=>{
     barDutyOffer=null;
     ledger.barDutyDay=ledger.day;storeLedger();
     speak('Werner','Na gut, dann mach ich’s selber.',locationActions);
   }],
 ]);
 actionsMenu.open=true;
}
function startBarDuty(t){
 barDutyOffer=null;
 if(!readyAt('stools')||!barDutyAvailable()){
   speak('Werner','Grad geht’s nicht. Frag mich gleich noch mal.',locationActions);
   return;
 }
 const customers=barDutyCustomers();
 const start=(ledger.day-1)%customers.length;
 const queue=Array.from({length:4},(_,i)=>customers[(i+start)%customers.length]);
 ledger.barDutyDay=ledger.day;storeLedger();
 tapGame={type:'shift',phase:'order',deadline:t+shiftSeconds,queue,customers,done:0,correct:0,pourStart:null,level:0};
 showTapGame();
}
function openSelfTap(){
 if(!readyAt('stools')||tapGame||ledger.servings.stools||evening.order)return;
 if(!selfServiceOpen()&&!ledger.selfTapPending)return;
 tapGame={type:'self',phase:ledger.selfTapPending?'tab':'pour',pourStart:null,level:ledger.selfTapPending?1:0};
 showTapGame();
}
function showTapGame(){
 tapPanel.hidden=false;
 renderTapGame();
}
function closeTapGame(){
 tapGame=null;
 tapPanel.hidden=true;
}
function renderTapGame(){
 const game=tapGame;
 if(!game)return;
 const shift=game.type==='shift';
 const customer=game.queue?.[game.done];
 tapTitle.textContent=shift?'Werners Theke':'Bier selbst zapfen';
 tapTime.hidden=!shift;
 updateTapFill(game.level);
 tapButtons.replaceChildren();
 if(game.phase==='order'){
   tapInfo.textContent=customer+': „Ein Bier für mich. Schreibst du’s auf den Deckel?“ · '+game.done+' von '+game.queue.length;
   addButton(tapButtons,'Bestellung von '+customer+' annehmen',()=>{
     if(tapGame!==game)return;
     game.phase='pour';game.level=0;renderTapGame();
   });
 }else if(game.phase==='pour'){
   tapInfo.textContent=(shift?customer+' wartet. ':'')+'Hahn auf, bei knapp vollem Glas wieder zu.';
   addButton(tapButtons,game.pourStart===null?'Zapfhahn auf':'Zapfhahn zu',()=>useTap(performance.now()/1000));
 }else if(shift){
   tapInfo.textContent=(game.good?'Das Glas passt. ':'Das Glas ist nicht richtig voll. ')+'Auf wessen Deckel kommt das Bier?';
   for(const name of game.customers)addButton(tapButtons,'Strich auf '+name+'s Deckel',()=>bookShiftTap(name));
 }else{
   tapInfo.textContent='Bier ist gezapft. Machst du einen Strich auf deinen Deckel?';
   addButton(tapButtons,'Einen Strich machen · '+mark(drinks.beer.cost),()=>finishSelfTap(true));
   addButton(tapButtons,'Keinen Strich machen',()=>finishSelfTap(false));
 }
}
function updateTapFill(level){
 tapFill.value=level;
 tapBeer.style.height=Math.round(Math.min(1,level)*100)+'%';
}
function useTap(t){
 const game=tapGame;
 if(!game||game.phase!=='pour'||!readyAt('stools'))return;
 if(game.type==='shift'&&t>=game.deadline){finishBarDuty(false);return;}
 if(game.pourStart===null){
   if(game.type==='self'&&!selfServiceOpen()){closeTapGame();bar();return;}
   game.pourStart=t;
 }else{
   game.level=Math.min(1.2,(t-game.pourStart)/1.65);
   game.good=game.level>=.84&&game.level<=1.05;
   if(game.type==='self'&&game.level<.62){
     game.pourStart=null;game.level=0;renderTapGame();return;
   }
   game.phase='tab';game.pourStart=null;
   if(game.type==='self'){
     ledger.selfTapPending=true;
     storeLedger();
   }
 }
 renderTapGame();
}
function bookShiftTap(name){
 const game=tapGame;
 if(game?.type!=='shift'||game.phase!=='tab')return;
 if(performance.now()/1000>=game.deadline){finishBarDuty(false);return;}
 if(name===game.queue[game.done]&&game.good)game.correct++;
 if(++game.done===game.queue.length){finishBarDuty(false);return;}
 game.phase='order';game.level=0;
 renderTapGame();
}
function finishBarDuty(left){
 const game=tapGame;
 if(game?.type!=='shift')return;
 noteHighScore('theke',game.correct);
 closeTapGame();
 if(!readyAt('stools'))return;
 const line=left?'Ich übernehm wieder.':game.correct===game.queue.length?'Sauber! Ich könnt dich öfter hinter die Theke stellen.':
   game.correct>=2?'Geht doch. Bei den Deckeln musst du nur noch aufpassen.':'Da guck ich lieber noch mal selbst nach den Deckeln.';
 speak('Werner',line+' '+game.correct+' von '+game.queue.length+' Bestellungen richtig.',locationActions);
}
function finishSelfTap(strike){
 if(tapGame?.type!=='self'||tapGame.phase!=='tab'||!ledger.selfTapPending||!readyAt('stools')||ledger.servings.stools)return;
 if(strike){
   if(!ledger.tab)ledger.tabSince=ledger.day;
   ledger.tab+=drinks.beer.cost;
 }
 ledger.selfTapPending=false;
 ledger.servings.stools='beer';
 const seat=playerSeatAt('stools',performance.now()/1000);
 if(seat)ledger.glassSeats.stools=seating.stools.indexOf(seat);
 clearServingPreparation('stools');
 state.seat='stools';
 closeTapGame();storeLedger();
 speak(playerName(),strike?'Ein Strich auf meinem Deckel. Prost.':'Ich lass den Strich weg. Prost.',locationActions);
}
function paintBarTap(t){
 const game=tapGame;
 if(!game)return;
 if(!readyAt('stools')){closeTapGame();return;}
 if(game.type==='shift'){
   if(t>=game.deadline){finishBarDuty(false);return;}
   tapTime.textContent=Math.ceil(game.deadline-t)+' Sekunden';
 }else if(!selfServiceOpen()&&game.phase==='pour'&&game.pourStart===null){
   closeTapGame();bar();return;
 }
 if(game.pourStart!==null){
   game.level=Math.min(1.2,(t-game.pourStart)/1.65);
   updateTapFill(game.level);
 }
}
tapExit.addEventListener('click',()=>{
 if(tapGame?.type==='shift')finishBarDuty(true);
 else{closeTapGame();if(readyAt('stools'))bar();}
});
