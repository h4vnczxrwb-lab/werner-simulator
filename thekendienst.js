'use strict';

const selfServiceMinutes=18;
const shiftSeconds=42;
const asbachGlassTravel=.38;
const himbiBottleLift=.18;
const tapStations=[
 ['asbach','← Asbach-Cola'],
 ['beer','Zapfanlage'],
 ['himbi','Himbi →'],
];
const tapPanel=document.querySelector('#bar-tap-game');
const tapTitle=document.querySelector('#bar-tap-heading');
const tapInfo=document.querySelector('#bar-tap-info');
const tapFill=document.querySelector('#bar-tap-level');
const tapTime=document.querySelector('#bar-tap-time');
const tapButtons=document.querySelector('#bar-tap-actions');
const tapExit=document.querySelector('#bar-tap-close');
let tapGame=null;
let selfAnnounced=false,selfReturned=false,shiftOffered=false;
let lissyShiftBreak=null;

function selfServiceOpen(){
 const since=evening.selfServiceFrom??tvTime;
 return state.late&&evening.minutes>=since&&evening.minutes<since+selfServiceMinutes;
}
function resetBarDuty(){
 closeTapGame();
 selfAnnounced=false;selfReturned=false;shiftOffered=false;lissyShiftBreak=null;
}
function advanceBarDuty(t){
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
 if(skillLevel('glasses')>=3&&ledger.stories.busyShiftOfferDay!==ledger.day&&ledger.barDutyDay!==ledger.day&&
   state.room==='ground'&&!hallwayVisible()&&!state.late&&!tapGame&&!evening.order&&!playerAsleep()&&!mustUseWc()&&
   !dartFocus()&&!dialogueIsPending(t)&&barDutyCustomers().length>=5&&sceneSpeechDistance({name:'Werner'})<=85){
   showSceneSpeech('Werner','Hier ist alles voll! '+playerName()+', kannst du mich kurz an der Theke ablösen?',5,{
     onStart:()=>{ledger.stories.busyShiftOfferDay=ledger.day;shiftOffered=true;storeLedger();refreshLocationMenu();},
   });
 }
 if(!shiftOffered&&!state.late&&!tapGame&&readyAt('stools')){
   shiftOffered=true;
   showPubRemark('Werner','Kannst du mal für mich kurz die Stellung übernehmen?',t,7);
   refreshLocationMenu();
 }
}
function barDutyCustomers(){
 const regulars=roles.filter(name=>name!==playerName()&&(name==='Holger'?holgerAtTable(performance.now()/1000):canJoinTable(name)));
 return regulars.length>=2?regulars:[...regulars,'Gast am Tresen','Gast am Fenster'];
}
function askBarDuty(){
 if(!readyAt('stools')){
   if(state.room==='ground'&&!mustUseWc()&&!playerAsleep())travel('stools',askBarDuty);
   return;
 }
 if(tapGame?.type==='shift')return;
 startBarDuty(performance.now()/1000);
}
function askLissyShift(){
 const {shift}=pubEvenings();
 if(!readyAt('stools')||!pubEveningOpen()||!shift||shift.day>=ledger.day||shift.correct<3||
   ledger.barDutyDay===ledger.day||state.late||tapGame||evening.order)return;
 startBarDuty(performance.now()/1000,true);
}
function startBarDuty(t,withLissy=false){
 if(!readyAt('stools')||tapGame?.type==='shift')return;
 const customers=barDutyCustomers();
 const start=(ledger.day-1)%customers.length;
 const featured=['Holger','Toady'].filter(name=>customers.includes(name));
 const others=customers.filter(name=>!featured.includes(name));
 const rotated=[...others.slice(start%Math.max(1,others.length)),...others.slice(0,start%Math.max(1,others.length))];
 const lineup=[...featured,...rotated];
 const queue=Array.from({length:4},(_,i)=>lineup[i%lineup.length]);
 const sequence=queue[1]==='Toady'?['himbi','beer','asbach','beer']:
   queue[0]==='Toady'?['beer','himbi','beer','asbach']:['beer','asbach','himbi','beer'];
 let asbachInStock=asbachAvailable();
 const orders=sequence.map((key,i)=>{
   if(key!=='asbach')return key;
   if(queue[i]==='Toady'||asbachInStock<asbachServing)return 'beer';
   asbachInStock-=asbachServing;
   return 'asbach';
 });
 ledger.barDutyDay=ledger.day;
 tapGame={type:'shift',phase:'order',deadline:t+shiftSeconds,queue,orders,customers,done:0,correct:0,pourStart:null,level:0,station:'beer',withLissy};
 storeLedger();
 showTapGame();
 tapPanel.scrollIntoView?.({block:'nearest'});
 tapButtons.querySelector('button')?.focus({preventScroll:true});
}
function openSelfTap(){
 if(!readyAt('stools')||tapGame||ledger.servings.stools||evening.order)return;
 if(!selfServiceOpen()&&!ledger.selfTapPending)return;
 if(!ledger.selfTapPending&&!canUseTab()&&cashAvailable()<drinks.beer.cost){
   speak(playerName(),'Mein Bargeld reicht nicht. Einen Deckel gibt’s ab Grallegänger.',locationActions);
   return;
 }
 tapGame={type:'self',phase:ledger.selfTapPending?'tab':'pour',pourStart:null,level:ledger.selfTapPending?1:0,station:'beer'};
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
 const order=game.orders?.[game.done]??'beer';
 const asbach=order==='asbach';
 const himbi=order==='himbi';
 tapTitle.textContent=shift?(game.withLissy?'Für Lissy an der Theke':'Werners Theke'):'Bier selbst zapfen';
 tapTime.hidden=!shift;
 updateTapFill(game.level);
 tapButtons.replaceChildren();
 if(shift&&(game.phase==='order'||game.phase==='pour'&&game.pourStart===null)){
   for(const [station,label] of tapStations){
     const button=addButton(tapButtons,label,()=>{
       if(tapGame!==game||game.pourStart!==null||!['order','pour'].includes(game.phase))return;
       game.station=station;
       renderTapGame();
     });
     button.setAttribute('aria-pressed',String(game.station===station));
   }
 }
 drawTapScene(game,performance.now()/1000);
 if(game.phase==='order'){
   const line=asbach?customer+': „En Schwazze für mich. Schreibst du’s auf den Deckel?“':
     himbi?customer+': „Einen Himbi! Schreib ihn auf meinen Deckel.“':
     customer==='Holger'?'Holger ruft vom Tisch: „Ein Bier! Auf meinen Deckel!“':
     customer+': „Ein Bier für mich. Schreibst du’s auf den Deckel?“';
   tapInfo.textContent=(game.withLissy&&game.done===0?'Lissy: „Ich setz mich kurz an den Stammtisch.“ ':'')+
     (game.comment?game.comment+' ':'')+line+' · '+game.done+' von '+game.queue.length;
   addButton(tapButtons,'Bestellung von '+customer+' annehmen',()=>{
     if(tapGame!==game||game.phase!=='order')return;
     game.small=false;
     game.phase=order==='beer'&&customer==='Toady'&&!game.toadyChanged?'change':'pour';
     game.level=0;
     renderTapGame();
   });
 }else if(game.phase==='change'){
   tapInfo.textContent='Toady: „Wart, ich nehm doch nur ein kleines!“';
   for(const [label,small] of [['Das kleine Bier bestätigen',true],['Bei der ersten Bestellung bleiben',false]]){
     addButton(tapButtons,label,()=>{
       if(tapGame!==game||game.phase!=='change')return;
       game.small=true;
       game.orderCorrect=small;
       game.toadyChanged=true;
       game.phase='pour';
       renderTapGame();
     });
   }
 }else if(game.phase==='pour'){
   const instruction=asbach?'Schwenker an den Spender drücken und bis zur 4-cl-Markierung füllen.':
     himbi?'Schnapsglas bis zur 2-cl-Markierung füllen.':
     game.small?'Hahn ungefähr beim halben Glas wieder zu.':'Biertulpe zapfen. Bei knapp vollem Glas den Hahn schließen.';
   const correctStation=game.station===order;
   tapInfo.textContent=(shift?customer+' wartet. ':'')+(correctStation?instruction:
     asbach?'Für Asbach-Cola zur linken Station wechseln.':
     himbi?'Für Himbi zur Himbeerflasche rechts wechseln.':'Für die Biertulpe zur Zapfanlage wechseln.');
   if(correctStation)addButton(tapButtons,asbach?(game.pourStart===null?'Schwenker hochdrücken':'Schwenker absetzen'):
     himbi?(game.pourStart===null?'Himbi einschenken':'Himbi absetzen'):
     (game.pourStart===null?'Zapfhahn auf':'Zapfhahn zu'),()=>useTap(performance.now()/1000));
 }else if(game.phase==='settling'){
   tapInfo.textContent='Der Schwenker wird für die Coca-Cola abgestellt.';
 }else if(game.phase==='cola'){
   tapInfo.textContent=game.colaAt===null?'Asbach ist drin. Jetzt fehlt noch die Coca-Cola.':'Die Cola schäumt kurz auf.';
   if(game.colaAt===null)addButton(tapButtons,'Mit Coca-Cola auffüllen',()=>{
     if(tapGame!==game||game.phase!=='cola'||game.colaAt!==null||!readyAt('stools'))return;
     game.colaAt=performance.now()/1000;
     renderTapGame();
   });
 }else if(shift){
   tapInfo.textContent=(game.good?'Das Glas passt. ':'Die Füllmenge stimmt nicht. ')+
     'Auf wessen Deckel kommt '+(asbach?'der Asbach-Cola?':himbi?'der Himbi?':'das Bier?');
   for(const name of game.customers)addButton(tapButtons,'Strich auf '+name+'s Deckel',()=>bookShiftTap(name));
 }else if(!canUseTab()){
   tapInfo.textContent='Bier ist gezapft. Einen Deckel gibt’s ab Grallegänger.';
   const cashButton=addButton(tapButtons,'Bar zahlen · '+mark(drinks.beer.cost),()=>finishSelfTap(false));
   cashButton.disabled=cashAvailable()<drinks.beer.cost;
 }else{
   tapInfo.textContent='Bier ist gezapft. Machst du einen Strich auf deinen Deckel?';
   addButton(tapButtons,'Einen Strich machen · '+mark(drinks.beer.cost),()=>finishSelfTap(true));
   addButton(tapButtons,'Keinen Strich machen',()=>finishSelfTap(false));
 }
}
function updateTapFill(level){
 tapFill.value=level;
}
function useTap(t){
 const game=tapGame;
 if(!game||game.phase!=='pour'||!readyAt('stools'))return;
 if(game.type==='shift'&&t>=game.deadline){finishBarDuty(false);return;}
 const order=game.orders?.[game.done]??'beer';
 if(game.station!==order)return;
 if(game.pourStart===null){
   if(game.type==='self'&&!selfServiceOpen()){closeTapGame();bar();return;}
   game.pourStart=t;
 }else{
   game.level=tapPourLevel(game,t);
   game.good=game.small?game.level>=.45&&game.level<=.65:game.level>=.84&&game.level<=1.05;
   if(game.type==='self'&&game.level<.62){
     game.pourStart=null;game.level=0;renderTapGame();return;
   }
   if(order==='asbach'){
     game.glassDownAt=t;
     game.glassDownFrom=limit((t-game.pourStart)/asbachGlassTravel);
   }
   game.phase=order==='asbach'?'settling':'tab';
   game.colaAt=null;game.pourStart=null;
   if(game.type==='self'){
     ledger.selfTapPending=true;
     storeLedger();
   }
 }
 renderTapGame();
}
function tapPourLevel(game,t){
 const order=game.orders?.[game.done]??'beer';
 const lift=order==='asbach'?asbachGlassTravel:order==='himbi'?himbiBottleLift:0;
 const fillSeconds=order==='asbach'?1.12:order==='himbi'?.92:1.65;
 return Math.max(0,Math.min(1.2,(t-game.pourStart-lift)/fillSeconds));
}
function bookShiftTap(name){
 const game=tapGame;
 if(game?.type!=='shift'||game.phase!=='tab')return;
 if(performance.now()/1000>=game.deadline){finishBarDuty(false);return;}
 const asbach=game.orders[game.done]==='asbach';
 const inStock=!asbach||asbachAvailable()>=asbachServing;
 if(asbach&&inStock)useAsbachStock(asbachServing);
 const correct=name===game.queue[game.done]&&game.good&&game.orderCorrect!==false&&inStock;
 if(correct)game.correct++;
 if(++game.done===game.queue.length){finishBarDuty(false);return;}
 game.comment=correct?'Werner vom Platz aus: „So gehört sich’s.“':'Werner vom Platz aus: „Pass auf, welcher Deckel wohin kommt!“';
 game.phase='order';game.level=0;game.orderCorrect=true;
 storeLedger();
 renderTapGame();
}
function finishBarDuty(left){
 const game=tapGame;
 if(game?.type!=='shift')return;
 noteHighScore('theke',game.correct);
 if(game.correct)progressAchievement('Thekenschicht · '+game.correct+' richtig',Math.min(5,game.correct+1));
 if(game.correct>0&&game.correct===game.queue.length)unlockSecret('thekeperfekt');
 pubEvenings().shift={day:ledger.day,correct:game.correct};
 storeLedger();
 closeTapGame();
 if(!readyAt('stools'))return;
 if(game.withLissy)startLissyShiftBreak();
 const line=left?'Ich übernehm wieder.':game.correct===game.queue.length?'Sauber! Ich könnt dich öfter hinter die Theke stellen.':
   game.correct>=2?'Geht doch. Bei den Deckeln musst du nur noch aufpassen.':'Da guck ich lieber noch mal selbst nach den Deckeln.';
 speak('Werner',line+' '+game.correct+' von '+game.queue.length+' Bestellungen richtig.',locationActions);
 if(!game.withLissy)showSceneSpeech('Lissy',game.correct>=3?'Wenn du morgen wieder so zapfst, setz ich mich mal fünf Minuten dazu.':
   'Beim nächsten Versuch erst zuhören, dann den Hahn aufdrehen.',4,{defer:true});
}
function startLissyShiftBreak(){
 const t=performance.now()/1000;
 const occupied=occupiedSeats('regulars',t);
 const spot=seating.regulars.find(seat=>seat.kind==='bench'&&!occupied.has(seat));
 if(!spot)return;
 const path=walkPlan([[80,130],nodes.kitchen,...route('kitchen','regulars').map(id=>nodes[id]),spot.pos],78);
 lissyShiftBreak={t,spot,path,seatedFor:5*eveningClockMinuteSeconds()};
}
function drawLissyShiftBreak(t){
 if(!lissyShiftBreak)return false;
 const {t:start,spot,path,seatedFor}=lissyShiftBreak;
 const elapsed=t-start;
 if(evening.order?.name==='Lissy'||cleanupJob?.name==='Lissy'||phoneActor('Lissy')||lissyAtStereo()||
   sockScene||wernerStory||elapsed>=path.duration*2+seatedFor){
   lissyShiftBreak=null;
   return false;
 }
 const returning=elapsed>=path.duration+seatedFor;
 const position=returning?1-(elapsed-path.duration-seatedFor)/path.duration:elapsed/path.duration;
 const sitting=!returning&&position>=1;
 const [x,y]=sitting?spot.pos:along(path,position);
 sprite(x,y,'Lissy',t,!sitting,null,returning?-1:1,null,sitting?spot:null);
 return true;
}
function finishSelfTap(strike){
 if(tapGame?.type!=='self'||tapGame.phase!=='tab'||!ledger.selfTapPending||!readyAt('stools')||ledger.servings.stools)return;
 const cash=!canUseTab();
 if(cash&&(strike||cashAvailable()<drinks.beer.cost))return;
 if(cash)changeCash(-drinks.beer.cost,'stools','Werner');
 if(strike){
   if(!ledger.tab)ledger.tabSince=ledger.day;
   ledger.tab+=drinks.beer.cost;
   eveningProgress().stats.tab+=drinks.beer.cost;
 }
 ledger.selfTapPending=false;
 ledger.servings.stools='beer';
 useBeerSupply(1);
 const seat=playerSeatAt('stools',performance.now()/1000);
 if(seat)ledger.glassSeats.stools=seating.stools.indexOf(seat);
 clearServingPreparation('stools');
 state.seat='stools';
 closeTapGame();storeLedger();
 speak(playerName(),cash?'Bar bezahlt. Prost.':strike?'Ein Strich auf meinem Deckel. Prost.':'Ich lass den Strich weg. Prost.',locationActions);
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
   game.level=tapPourLevel(game,t);
   updateTapFill(game.level);
 }
 if(game.phase==='settling'&&t-game.glassDownAt>=asbachGlassTravel){
   game.phase='cola';
   renderTapGame();
 }
 if(game.phase==='cola'&&game.colaAt!==null&&t-game.colaAt>=.68){
   game.level=1;
   game.phase='tab';
   renderTapGame();
 }
 drawTapScene(game,t);
}
tapExit.addEventListener('click',()=>{
 if(tapGame?.type==='shift')finishBarDuty(true);
 else{closeTapGame();if(readyAt('stools'))bar();}
});
