'use strict';

const mayTuvChecks=[
 ['Bremse prüfen',1,'Der Wagen rollt über den Kreidestrich. Patrick: „Also halten tut er. Bloß zwei Meter später.“'],
 ['Spur prüfen',2,'Der Wagen zieht nach links. Idde: „Dann fahr halt rechts los.“'],
 ['Zapfhahn prüfen',4,'Idde hält seinen Schwenker drunter. Kein Tropfen geht daneben.'],
];
const mayTuvDialog=document.querySelector('#may-tuev-theke');
const mayTuvNext=document.querySelector('#may-tuev-next');
const mayTuvPhoto=document.querySelector('#may-tuev-photo');
const mayTuvSpeaker=document.querySelector('#may-tuev-speaker');
const mayTuvWords=document.querySelector('#may-tuev-words');
const mayTuvControls=document.querySelector('#may-cart-tuev-controls');
let mayTuvActive=false,mayTuvCounterStep=0,mayTuvPause=0,mayTuvTimer;
let mayTuvMotion=null,mayTuvFrame=0;
let mayElekAtBooth=false,mayElekShot=null;
const mayElekAimTime=780,mayElekShotLength=1490;

function checkedMayTuv(saved,assembled){
 const n=saved?.tuevChecks;
 const tuevChecks=assembled&&Number.isInteger(n)&&n>=0&&n<=7?n:0;
 return {tuevChecks,tuevHandedOver:tuevChecks===7&&saved?.tuevHandedOver===true,
   elekBoothSeen:assembled&&saved?.elekBoothSeen===true};
}
function hasMayTuvNote(){
 const cart=mayCartState();
 return cart.tuevChecks===7&&!cart.tuevHandedOver;
}
function refreshMayTuv(){
 mayTuvControls.replaceChildren();
 const cart=mayCartState();
 if(!mayFestUnlocked()||mayRace?.running||mayCartToastStage||cart.tuevHandedOver)return;
 if(hasMayTuvNote()){addButton(mayTuvControls,'TÜV-Zettel ansehen',()=>inspectMayTuvNote());return;}
 if(!mayTuvActive){
   addButton(mayTuvControls,'Bollerwagen-TÜV starten',()=>{
     stopMayCartParty();
     mayRace=null;
     mayTuvActive=true;
     mayCartText.textContent='Manu hat vor der Bushalle eine Kreidelinie gezogen. Patrick zieht, Idde sitzt als Prüfgewicht im Wagen. Womit fangen wir an?';
     refreshMayCartControls();
     paintMayCart();
   });
   return;
 }
 for(const [label,bit,words] of mayTuvChecks){
   const done=(cart.tuevChecks&bit)!==0;
   const button=addButton(mayTuvControls,label+(done?' ✓':''),()=>{
     if(mayTuvMotion||(cart.tuevChecks&bit))return;
     const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:900;
     mayTuvMotion={bit,start:performance.now(),duration};
     if(bit===4)playActionSound('./fass-zapfkopf.wav',.5);
     refreshMayCartControls();
     const finish=now=>{
       if(!mayCartDialog.open||!mayTuvMotion)return;
       if(now-mayTuvMotion.start<duration){
         paintMayCart();
         mayTuvFrame=requestAnimationFrame(finish);
         return;
       }
       mayTuvMotion=null;
       cart.tuevChecks|=bit;
       mayCartText.textContent=words;
       if(cart.tuevChecks===7){
         mayTuvActive=false;
         mayCartText.textContent+='\nManu: „Bestanden.“ Patrick: „Was hat er denn jetzt bestanden?“ Idde: „Die Schankprüfung.“ Manu drückt dir den Zettel in die Hand.';
         progressAchievement('Bollerwagen-TÜV bestanden',5,true,false);
       }else storeLedger();
       refreshMayCartControls();
       paintMayCart();
     };
     mayTuvFrame=requestAnimationFrame(finish);
   });
   button.disabled=done||mayTuvMotion!==null;
 }
}
function stopMayTuv(){
 cancelAnimationFrame(mayTuvFrame);
 mayTuvMotion=null;
 mayTuvActive=false;
}
function mayTuvOffset(){
 if(!mayTuvMotion?.duration)return [0,0];
 const {bit,start,duration}=mayTuvMotion;
 const p=Math.min(1,(performance.now()-start)/duration);
 const move=Math.sin(Math.PI*p);
 return bit===1?[16*move,-4*move]:bit===2?[9*move,9*move]:[0,0];
}
function paintMayTuvMark(p){
 if(!mayTuvActive)return;
 p.save();
 p.strokeStyle='#e7d8b5aa';
 p.lineWidth=2;
 p.setLineDash([12,3,7,3]);
 p.beginPath();
 p.moveTo(238,247);
 p.lineTo(324,233);
 p.stroke();
 p.restore();
}
function mayTuvPaper(){
 return questNoteImage('Bollerwagen-TÜV',['Rimhorn · 1. Mai','Prüfer: Manu','Bremse: hinterm Strich.',
   'Spur: zieht nach links.','Zapfhahn: kein Tropfen daneben.','Schankprüfung: BESTANDEN.']);
}
function canShowMayTuvToWerner(){return hasMayTuvNote()&&pubEveningOpen()&&!personAsleep('Werner');}
function inspectMayTuvNote(handOver=false){
 if(!hasMayTuvNote())return;
 openQuestItemDetail(mayTuvPaper,'Bollerwagen-TÜV','Manus Prüfzettel von der Bushalle.',
   handOver&&canShowMayTuvToWerner()?['Zettel rüberreichen',openMayTuvCounter]:null);
}
function mayTuvInventoryItems(){
 return hasMayTuvNote()?[['📄','Bollerwagen-TÜV',mayTuvPaper,null,()=>inspectMayTuvNote(readyAt('stools'))]]:[];
}
function openMayTuvCounter(){
 if(!canShowMayTuvToWerner()||mayTuvDialog.open)return;
 mayTuvPause=performance.now()/1000;
 mayTuvCounterStep=0;
 mayTuvPhoto.src=questItemImage('maiwagen-theke-nah.webp');
 mayTuvSpeaker.textContent='Lissy';
 mayTuvWords.textContent='Ach guck. Da steht sogar die Bremsprobe.';
 mayTuvNext.textContent='Weiter';
 mayTuvNext.disabled=false;
 mayTuvDialog.showModal();
}
mayTuvNext.addEventListener('click',()=>{
 if(mayTuvCounterStep===0){
   mayTuvCounterStep=1;
   mayTuvWords.textContent='Drei Mann ham gerufe: Halt!';
   mayTuvPhoto.src=questItemImage('maiwagen-theke-runde.webp');
   mayTuvNext.disabled=true;
   playTableLaughter(4,.65);
   mayTuvTimer=setTimeout(()=>{mayTuvNext.disabled=false;mayTuvNext.focus();},10650);
 }else if(mayTuvCounterStep===1){
   mayTuvCounterStep=2;
   mayTuvSpeaker.textContent='Werner';
   mayTuvWords.textContent='Schank, das ist gut. Endlich der Beweis, dass hier alles glatt läuft. Damit kann ich meine neue Schanklizenz beantragen!';
   mayTuvNext.textContent='Zurück zur Theke';
   mayCartState().tuevHandedOver=true;
   storeLedger();
   if(inventoryDialog.open)renderInventoryItems();
 }else mayTuvDialog.close();
});
mayTuvDialog.addEventListener('close',()=>{
 clearTimeout(mayTuvTimer);
 if(!onlineSession&&mayTuvPause)evening.clockStart+=performance.now()/1000-mayTuvPause;
 mayTuvPause=0;
 if(gameStarted&&pubEveningOpen())setActionMenu(counterActions);
});

function mayElekBoothAction(){
 return currentVillagePlace===villagePlaces.bushalle&&mayFestUnlocked()&&!mayCartState().elekBoothSeen?
   [['Elek an der Schießbude ansprechen',startMayElekBooth]]:[];
}
function showMayElekBooth(phase,speaker,words,label,next){
 mayElekAtBooth=phase;
 villagePicture.setAttribute('data-elek-booth','');
 setVillageScene(speaker,words,label,next);
}
function playMayElekShot(target,after){
 if(mayElekShot)return;
 const shot={target,start:performance.now(),fireTimer:null,endTimer:null};
 mayElekShot=shot;
 showMayElekBooth('shooting','Elleg',target==='rose'?'Für die Lissy.':'Und noch eine …');
 shot.fireTimer=setTimeout(()=>{
   if(villageDialog.open&&atMayFest())playActionSound('./tuerklopfen.wav',.5);
 },mayElekAimTime);
 shot.endTimer=setTimeout(()=>{
   mayElekShot=null;
   if(villageDialog.open&&atMayFest())after();
 },mayElekShotLength);
}
function startMayElekBooth(){
 if(!atMayFest()||mayCartState().elekBoothSeen||mayElekAtBooth)return;
 showMayElekBooth('start','Elleg','Schießen? Ei klar. Für die Lissy treff ich die Rose da links.','Weiter',()=>{
   playMayElekShot('rose',()=>showMayElekBooth('rose','Lissy','Ei, die Rose ist ja für mich. Danke, Elleg!','Weiter',()=>{
     playMayElekShot('tool',()=>showMayElekBooth('tool','Elleg',
       'Die zweite ist auch für dich, Lissy. Ach, guck. Ein Schraubenzieher.',
       'Den Schraubenzieher überreichen',()=>showMayElekBooth('tool','Lissy','Elleg, was soll ich denn damit?',
         'Werner antworten lassen',()=>showMayElekBooth('accepted','Werner',
           'Ach wunderbar, gib her. Den kann ich gut gebrauchen. Der Zapfhahn quietscht schon die ganze Zeit.','Weiterfeiern',()=>{
             mayCartState().elekBoothSeen=true;
             resetMayElekBooth();
             storeLedger();
             showBushalleMemory('Lissy behält die Rose. Werner steckt den Schraubenzieher ein.');
           }))));
   }));
 });
}
function resetMayElekBooth(){
 clearTimeout(mayElekShot?.fireTimer);
 clearTimeout(mayElekShot?.endTimer);
 mayElekShot=null;
 mayElekAtBooth=false;
 villagePicture.removeAttribute('data-elek-booth');
}
