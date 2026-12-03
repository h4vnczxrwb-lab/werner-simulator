'use strict';

const lostItemNames={jacket:'Jacke',cd:'CD',cigarettes:'Zigaretten'};
const forgottenJacketAsset='vergessene-bomberjacke.png';
const forgottenJacketArt=new Image();
forgottenJacketArt.src='./'+forgottenJacketAsset;
const draftDoorHit=[236,271,28,15];
let doorDraft=null;
let draftHappened=false;
let goingBackForItem=false;

function resetEverydayScenes(){
 doorDraft=null;draftHappened=false;goingBackForItem=false;
}
function advanceDoorDraft(t){
 if(doorDraft){
   if(t>=doorDraft.until){
     doorDraft=null;
     if(state.room==='ground')refreshLocationMenu();
   }else if(!doorDraft.warned&&t>=doorDraft.start+1.5&&state.room==='ground'&&pubRemark.hidden){
     doorDraft.warned=true;
     const [guest]=cardGroup('regulars');
     showPubRemark(guest??host(),'Mach die Tür zu, es zieht!',t,5);
   }
   return;
 }
 if(draftHappened||ledger.day%3===0||state.room!=='ground'||dartFocus()||tapGame||wernerStory||sockScene||t-evening.guestStart<18)return;
 const arrival=guestRoutes.find(guest=>{
   if(guest.name===playerName())return false;
   const doorway=guest.plan.points.find(point=>point.pos===nodes.entry);
   if(!doorway)return false;
   const at=evening.guestStart+arrivalDelay(guest)+doorway.length/guest.plan.length*guest.plan.duration;
   return t>=at&&t<at+1.4;
 });
 if(!arrival)return;
 draftHappened=true;
 doorDraft={start:t,until:t+18,warned:false};
 refreshLocationMenu();
}
function closeDraftDoor(){
 if(!doorDraft||state.room!=='ground'||mustUseWc()||playerAsleep())return;
 const from=state.seat;
 const shut=()=>{
   if(!doorDraft)return;
   doorDraft=null;
   const t=performance.now()/1000;
   const holgerOutside=t-evening.guestStart>=holgerTripStart&&t-evening.guestStart<holgerGagTime;
   if(holgerOutside&&playerName()!=='Holger')showPubRemark('Holger','Ich komm doch gleich wieder rein!',t,4);
   const options=from?[['Zurück zum '+nameOf(from),()=>travel(from,()=>from==='stools'?bar():tableVisit(from))]]:[];
   speak(playerName(),'Tür ist zu. Jetzt zieht’s am Tisch nicht mehr.',options);
   if(options.length)actionsMenu.open=true;
 };
 if(readyAt('entry'))shut();else travel('entry',shut);
}
function drawDraftDoor(t){
 if(!doorDraft){door(250,280);return;}
 box(237,277,26,6,'#251d24');
 box(238,277,3,7,'#ad7651');
 line([[240,279],[230,268],[230,264]],'#b38055',2);
 for(let i=0;i<3;i++){
   const offset=(t-doorDraft.start)*13%12;
   line([[244-i*4,274-offset],[236-i*5,271-offset]],'#d3bb90');
 }
}
function recordForgottenItem(at){
 if(!Object.hasOwn(seats,at)||evening.minutes<24*60||ledger.day%4===0||
   ledger.stories.lost||ledger.stories.forgotDay===ledger.day)return;
 const choices=ledger.cigarettes?['jacket','cd','cigarettes']:['jacket','cd'];
 const item=choices[(ledger.day-1)%choices.length];
 const cigarettes=item==='cigarettes'?ledger.cigarettes:0;
 if(cigarettes)ledger.cigarettes=0;
 ledger.stories.lost={day:ledger.day,at,item,cigarettes};
 ledger.stories.forgotDay=ledger.day;
}
function forgottenAt(){
 const item=ledger.stories.lost;
 return item?(item.day===ledger.day?item.at:'stools'):null;
}
function forgottenItemSpot(at){
 const [,,left,top]=seats[at];
 return [left-8,top-5];
}
function inspectForgottenJacket(){
 const at=forgottenAt();
 if(!at||ledger.stories.lost?.item!=='jacket'||!readyAt(at))return;
 openQuestItemDetail(forgottenJacketAsset,'Vergessene Bomberjacke','Olivgrüner Nylonstoff mit orangefarbenem Futter.',
   ['Jacke mitnehmen',takeForgottenItem]);
}
function clickForgottenJacket(x,y){
 const at=forgottenAt();
 if(!at||ledger.stories.lost?.item!=='jacket'||dartFocus()||hallwayVisible())return false;
 const [left,top]=forgottenItemSpot(at);
 if(!hitRegion([left-1,top-2,14,10],x,y))return false;
 if(readyAt(at))inspectForgottenJacket();
 else travel(at,inspectForgottenJacket);
 return true;
}
function forgottenReturnActions(){
 const item=ledger.stories.lost;
 return item?.day===ledger.day&&ledger.day%3!==0?
   [['Noch mal rein: '+lostItemNames[item.item]+' holen',returnForForgottenItem]]:[];
}
function returnForForgottenItem(){
 if(state.room!=='street'||!forgottenAt()||frontEntry.disabled)return;
 goingBackForItem=true;
 enterPub();
}
function continueForgottenReturn(){
 if(!goingBackForItem)return false;
 goingBackForItem=false;
 const at=forgottenAt();
 if(!at)return false;
 travel(at,()=>{
   state.seat=at;
   const item=ledger.stories.lost;
   speak(playerName(),'Da liegt’s ja. Meine '+lostItemNames[item.item]+'.',locationActions);
   actionsMenu.open=true;
 });
 return true;
}
function takeForgottenItem(){
 const item=ledger.stories.lost;
 const at=forgottenAt();
 if(!item||!readyAt(at))return;
 ledger.cigarettes+=item.cigarettes;
 ledger.stories.lost=null;
 storeLedger();
 const paths=ledger.stories.home?.day===ledger.day?
   [['Jetzt heimgehen',()=>leavePub(()=>speak(playerName(),'Jetzt hab ich alles. Bis morgen beim Werner.',[['Nächster Abend',startHomeDream]]))]]:locationActions;
 speak(item.day===ledger.day?playerName():'Lissy',item.day===ledger.day?
   'Wieder eingesteckt. Jetzt hab ich alles.':'Da, bitteschön. Hat seit gestern hinterm Tresen gelegen.',paths);
 actionsMenu.open=true;
}
function drawForgottenItem(){
 const item=ledger.stories.lost;
 const at=forgottenAt();
 if(!item||!at)return;
 const [x,y]=forgottenItemSpot(at);
 atTableDepth(at,y,()=>{
 if(item.item==='jacket'){
   if(forgottenJacketArt.complete&&forgottenJacketArt.naturalWidth)ctx.drawImage(forgottenJacketArt,x,y-1,12,8);
   else{
     box(x,y,11,6,'#404936');box(x+2,y,7,5,'#687052');box(x+4,y,2,2,'#bb5d34');
   }
 }else if(item.item==='cd'){
   box(x,y-1,8,7,'#3d3c4c');oval(x+4,y+2,3,2.4,'#a6bdc2');box(x+4,y+2,1,1,'#e1d49f');
 }else{
   box(x+1,y,5,7,'#e6d3aa');box(x+1,y,5,2,'#ac6555');box(x+2,y+2,3,1,'#65524f');
 }
 });
}
