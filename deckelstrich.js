'use strict';

const deckSlipPanel=document.querySelector('#deck-slip');
const deckSlipDelay=24;
let deckSlipCountAt=null;

function checkedDeckSlip(saved,day){
 if(!saved||saved.day!==day||!['offen','warten','korrigiert','nachgezaehlt'].includes(saved.phase)||
   !Number.isInteger(saved.due)||saved.due<0||saved.due>=30*60)return null;
 return {day,phase:saved.phase,due:saved.due};
}
function resetDeckSlip(){
 deckSlipPanel.hidden=true;
 deckSlipCountAt=null;
}
function deckSlipGuests(t){
 return ['Patrick','Toady'].every(name=>name===playerName()||name===onlineGuest()?.role||isHere(name,t));
}
function deckSlipAction(){
 const slip=ledger.stories.deckSlip;
 if(slip?.phase==='warten'&&evening.minutes>=slip.due&&readyAt('stools')){
   return ['Toady beim Bezahlen zusehen',finishDeckSlip];
 }
 if(readyAt('stools')&&evening.minutes<tvTime&&ledger.day%3===1&&(!slip||slip.phase==='offen')&&
   (slip||deckSlipGuests(performance.now()/1000))){
   return ['Patrick und Toadys Deckel ansehen',openDeckSlip];
 }
 return null;
}
function paintDeckSlip(correct){
 const counts=[['Toady',correct?12:13],['Patrick',correct?5:4]];
 deckSlipPanel.replaceChildren(...counts.map(([name,count])=>{
   const coaster=document.createElement('div');
   const label=document.createElement('strong');
   label.textContent=name;
   const tally=document.createElement('span');
   tally.setAttribute('aria-hidden','true');
   tally.textContent=('╫╫╫╫̸ ').repeat(Math.floor(count/5))+'│'.repeat(count%5);
   coaster.setAttribute('aria-label','Bierdeckel von '+name+' mit '+count+' Strichen');
   coaster.append(label,tally);
   return coaster;
 }));
 deckSlipPanel.hidden=false;
 wrongCoaster.hidden=true;
}
function openDeckSlip(){
 const action=deckSlipAction();
 if(action?.[1]!==openDeckSlip)return;
 if(!ledger.stories.deckSlip){
   ledger.stories.deckSlip={day:ledger.day,phase:'offen',due:0};
   storeLedger();
 }
 paintDeckSlip(false);
 speak('Werner','Ein Bier für Patrick. Zack, ein Strich …',[
   ['Werner, der Strich gehört auf Patricks Deckel',()=>resolveDeckSlip(true)],
   ['Warten, bis Toady bezahlt',()=>resolveDeckSlip(false)],
 ]);
 actionsMenu.open=true;
}
function resolveDeckSlip(correct){
 const slip=ledger.stories.deckSlip;
 if(!readyAt('stools')||slip?.phase!=='offen')return;
 slip.phase=correct?'korrigiert':'warten';
 slip.due=correct?0:Math.min(closingTimeFor()-1,evening.minutes+deckSlipDelay);
 storeLedger();
 if(correct){
   paintDeckSlip(true);
   speak('Werner','Ach, der Patrick. Hier, ich streich ihn beim Toady weg und schreib ihn beim Patrick drauf.',locationActions);
   queuePubReaction('Patrick','Passt. Das war mein Bier.',performance.now()/1000,1.2);
 }else{
   deckSlipPanel.hidden=true;
   speak(playerName(),'Ich warte ab, bis Toady seinen Deckel bezahlt.',locationActions);
 }
}
function finishDeckSlip(){
 const slip=ledger.stories.deckSlip;
 if(!readyAt('stools')||slip?.phase!=='warten'||evening.minutes<slip.due)return;
 slip.phase='nachgezaehlt';
 storeLedger();
 paintDeckSlip(true);
 speak('Toady','Moment mal. Dreizehn Striche? Zwölf hatte ich. Patrick, das letzte Bier war doch deins!',locationActions);
 const at=performance.now()/1000;
 queuePubReaction('Patrick','Ja, das war meins. Setz den Strich bei mir drauf.',at,1.3);
 queuePubReaction(host(),'Jetzt stimmt’s. Zwölf bei Toady und fünf bei Patrick.',at,6);
}
function advanceDeckSlip(t){
 const slip=ledger.stories.deckSlip;
 if(slip?.phase!=='warten'||evening.minutes<slip.due||!readyAt('stools')||
   state.freeTarget||state.seat!=='stools'||actionMenuSource!==locationActions||evening.order||tapGame)return;
 if(deckSlipCountAt===null){
   if(!pubRemark.hidden)return;
   deckSlipCountAt=t+3.8;
   showPubRemark('Toady','So, ich bezahl. Gib mal den Deckel, ich zähl erst nach.',t,6);
   refreshLocationMenu();
 }else if(t>=deckSlipCountAt)finishDeckSlip();
}
