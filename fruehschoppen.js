'use strict';

const afterKerbStart=10*60;
const afterKerbEnd=13*60;
const afterKerbButton=document.querySelector('#after-kerb');
let morningRemarkAt=0,morningRemarkIndex=0;
const morningStories=[
 ['Idde','Ich hab gestern um zwölf gesagt, ich mach heim. Das war doch gar nicht so spät.'],
 ['Toady','Um sechs ging die Musik aus. Da wusste ich erst, wie spät es war.'],
 ['Patrick','Heute bleib ich nur kurz. Hab ich gestern übrigens auch gesagt.'],
 ['Manu','Wer hat gestern eigentlich das letzte Lied bestellt? Ich hab’s anders in Erinnerung.'],
 ['Holger','War ich gestern der Letzte? Also ich weiß nur noch, dass das Licht schon an war.']
];

function isAfterKerbMorning(minute=evening.minutes){
 return ledger.kerbMorningDay===ledger.day&&minute>=afterKerbStart&&minute<afterKerbEnd;
}
function afterKerbAvailable(){
 return !onlineSession&&!haschertFuelWaiting()&&kerb.active&&evening.minutes>=closingTimeFor();
}
function refreshAfterKerb(){
 afterKerbButton.hidden=!afterKerbAvailable();
 document.querySelector('#evening-year').textContent=isAfterKerbMorning()?'1995 · Frühschoppen nach der Kerb':'1995';
 if(kerb.active){
   const meal=kerbMealAt();
   const label={morning:'Frühschoppen',hering:'Heringsessen',bratwurst:'Bratwurst vom Grill'}[meal];
   document.querySelector('#evening-year').textContent='Kerb · 1995'+(label?' · '+label:'');
 }
}
function beginAfterKerb(){
 if(!afterKerbAvailable())return;
 nextEvening(true);
}
function advanceAfterKerbMorning(t,previous){
 if(isAfterKerbMorning(previous)&&!isAfterKerbMorning()){
   refreshAfterKerb();
   refreshLocationMenu();
 }
 if(!isAfterKerbMorning()||state.room!=='ground'||state.node==='foyer'||dartFocus()||!pubRemark.hidden)return;
 morningRemarkAt||=t+8;
 if(t<morningRemarkAt)return;
 if(morningRumorRemark(t)){morningRemarkAt=t+26;return;}
 const available=morningStories.filter(([name])=>name!==playerName()&&name!==onlineGuest()?.role&&
   (evening.arrived.includes(name)||name==='Holger'&&holgerAtTable(t))&&
   !hasGuestWcTrip(name)&&!personAsleep(name,t));
 if(!available.length)return;
 const [name,words]=available[morningRemarkIndex++%available.length];
 showPubRemark(name,words,t,5.6);
 morningRemarkAt=t+26;
}
function greetAfterKerb(){
 speak('Lissy','Morsche! Ein paar von gestern sitzen schon wieder da. Hering mit Pellkartoffeln gibt’s bis eins.',locationActions);
}
afterKerbButton.addEventListener('click',beginAfterKerb);
