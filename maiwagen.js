'use strict';

const mayCartParts=[
 {id:'wheels',label:'Patrick und Toady, montiert die Räder',
   tip:'Patrick: „Toady, halt die Achse. Erst die Räder, dann können wir den Karren wenigstens wegschieben, wenn’s schiefgeht.“'},
 {id:'tail',label:'Idde und Kai, baut die Deichsel an',
   tip:'Idde: „Kai, gib mir den langen Bolzen. Wenn der Wagen schneller ist als wir, brauchen wir wenigstens was zum Festhalte.“'},
 {id:'bottle',label:'Patrick und Michael, befestigt die Asbach-Bombe',
   tip:'Michael: „Patrick, reich mal die Schelle. Die Bombe hängt vorne kopfüber. Der Hahn muss frei bleiben!“'},
 {id:'roll',label:'Kai und Toady, schraubt den Klopapierhalter an',
   tip:'Kai: „Toady, halt mal die Rolle. Die kommt hinten dran. Wer hat hier eigentlich den Zollstock?“'},
 {id:'grill',label:'Holger und Mundi, montiert den Grill',
   tip:'Holger: „Raymundo, halt die Schale. Das A-Team baut aus Schrott ’nen Panzer. Wir kriegen doch wohl ’nen Grill anne Seitenwand!“'},
 {id:'beer',label:'Michael und Tim, setzt den Bierkasten ein',
   tip:'Tim: „Michael, schieb den Kasten zwischen die Leisten. Das Urquell muss die Probefahrt überleben.“'},
 {id:'paint',label:'Manu, mal die Fahne',
   tip:'Manu: „Ich mal die Fahne. Erst kommt der rote Kreis, dann die Faust. Und jetzt lässt jeder die Finger von der Farbe.“'},
 {id:'flag',label:'Manu und Patrick, steckt die Fahne auf',
   tip:'Manu: „Fertig gemalt! Patrick, halt die Stange grade. Dann kann unser A-Team los.“'},
];
const mayCartStage=Object.fromEntries(mayCartParts.map(({id},index)=>[id,index+1]));
const mayCartCasePosition={x:24,y:-51,scale:.30};
// Coordinates in the workshop canvas, far row first so the foreground overlaps correctly.
const mayCartBuilders=[
 ['Kai',101,172,54],['Toady',207,167,61],['Michael',244,170,54],['Raymundo',311,170,57],
 ['Manu',130,201,65],['Tim',170,187,55],['Patrick',278,191,64],['Idde',334,195,64],['Holger',375,191,57],
];
const mayCartShotMl=20;
const mayCartToastAsbach=['Toady','Idde','Holger','Raymundo'];
function checkedMayCart(saved){
 const invited=saved?.invited===true;
 const savedBuilt=saved?.assemblyVersion===1?saved.built:[0,1,2,mayCartStage.beer,mayCartStage.flag][saved?.built];
 const built=invited&&Number.isInteger(savedBuilt)?Math.max(0,Math.min(mayCartParts.length,savedBuilt)):0;
 const remaining=saved?.asbachMl;
 const asbachMl=built>=mayCartStage.bottle&&Number.isSafeInteger(remaining)&&remaining>=0&&remaining<=asbachCapacity&&remaining%mayCartShotMl===0?
   remaining:asbachCapacity;
 const won=built===mayCartParts.length&&saved?.won===true;
 const toastDrink=won&&['beer','asbach'].includes(saved?.toastDrink)?saved.toastDrink:null;
 const toastShots=toastDrink&&Array.isArray(saved.toastShots)?
   mayCartToastAsbach.filter(name=>saved.toastShots.includes(name)):null;
 return {invited,built,assemblyVersion:1,won,asbachMl,...checkedMayTuv(saved,built===mayCartParts.length),
   asbachPoured:asbachMl<asbachCapacity&&saved?.asbachPoured===true,
   toastDrink,toastShots,toasted:toastDrink!==null&&saved?.toasted===true,
   toastPlayerDrank:toastDrink!==null&&(saved?.toastPlayerDrank===true||saved?.toasted===true)};
}
function mayCartState(){return ledger.stories.mayCart;}
function mayFestUnlocked(){return mayCartState().built===mayCartParts.length;}
const mayCartDialog=document.querySelector('#may-cart');
const mayCartCanvas=document.querySelector('#may-cart-art');
const mayCartPaint=mayCartCanvas.getContext('2d');
const mayCartSprite=document.createElement('canvas');
mayCartSprite.width=112;
mayCartSprite.height=68;
const mayCartSpritePaint=mayCartSprite.getContext('2d');
const mayCartText=document.querySelector('#may-cart-line');
const mayCartBuild=document.querySelector('#may-cart-build');
const mayCartAssign=document.querySelector('#may-cart-assign');
const mayCartRaceControls=document.querySelector('#may-cart-race-controls');
const mayCartRaceStatus=document.querySelector('#may-cart-race-status');
const mayCartRaceButton=document.querySelector('#may-cart-race-start');
const mayCartFlagButton=document.querySelector('#may-cart-flag');
const mayCartBeerButton=document.querySelector('#may-cart-beer');
const mayCartTapButton=document.querySelector('#may-cart-tap');
const mayCartToastChoice=document.querySelector('#may-cart-toast-choice');
const mayCartToastBeer=document.querySelector('#may-cart-toast-beer');
const mayCartToastShot=document.querySelector('#may-cart-toast-shot');
const mayCartToastNext=document.querySelector('#may-cart-toast-next');
const mayCartCrew=document.querySelector('#bushalle-may-crew');
const mayCartVenuePath='bushalle-erster-mai.webp?v=508';
const mayCartBackdrop=new Image();
mayCartBackdrop.src='./'+mayCartVenuePath;
const mayCartAsbach=new Image();
mayCartAsbach.src='./asbach-drei-liter.png';
const mayCartHumps=[20,42,64,87];
let mayRace=null,mayRaceFrame=0,mayCartPourTimer=null,mayCartToastStage=0;

function mayCartGuestActions(name){
 if(!['Manu','Patrick'].includes(name)||!pubEveningOpen())return [];
 if(mayCartState().invited)return [['Nach dem Bollerwagen fragen',()=>remindMayCart(name)]];
 return [['Über den Bollerwagen zum 1. Mai reden',()=>talkMayCart(name)]];
}
function remindMayCart(name){
 speak(name,mayCartState().built===mayCartParts.length?
   'Der Wagen steht an de Bushalle. Was meinste, drehen wir noch ’ne Runde?':
   'Die Jungs sind hinten an de Bushalle. Komm, bevor se die Räder verkehrt rum dranschraube.',[
     ['Zur Bushalle gehen',goToBushalle],['Später',()=>setActionMenu(locationActions)],
   ]);
}
function talkMayCart(name){
 if(mayCartState().invited||!pubEveningOpen())return;
 const other=name==='Manu'?'Patrick':'Manu';
 const lines={
   Manu:'Was machen wir dies Jahr am Ersten Mai? Den Bollerwagen bauen wir wieder selbst, oder?',
   Patrick:'Aber diesmal kommt das Klopapier außen dran. Letztes Jahr hat’s unter der Asbach-Bombe gelegen.',
 };
 openStoryChoice(name,lines[name],[
   ['Mit '+other+' absprechen',()=>{
     const reply=playerName()===other?playerName():other;
     openStoryChoice(reply,lines[other],[
       ['Jawohl, wir bauen den Wagen',()=>{
         if(mayCartState().invited)return;
         mayCartState().invited=true;
         storeLedger();
         remindMayCart(name);
       }],
       ['Später',()=>setActionMenu(locationActions)],
     ]);
   }],
   ['Später',()=>setActionMenu(locationActions)],
 ]);
}
function mayCartBushalleActions(){
 const cart=mayCartState();
 if(!cart.invited)return [];
 return [[cart.built===mayCartParts.length?'Zum fertigen Bollerwagen':'Mit den Jungs den Bollerwagen bauen',openMayCart]];
}
function mayCartJournalHint(){
 const cart=mayCartState();
 if(cart.won)return 'Der Bollerwagen ist gebaut und das Rennen geschafft.';
 if(cart.built===mayCartParts.length)return 'Zieh den Wagen beim Rennen. Vor den Bodenwellen abbremsen.';
 return 'Triff Manu, Patrick und die Jungs an der geschmückten Bushalle.';
}
function showMayCartCrew(visible){
 mayCartCrew.hidden=!visible;
 if(!visible){mayCartCrew.replaceChildren();return;}
 if(mayCartCrew.childElementCount)return;
 mayCartBuilders.forEach(([name,x,y,height])=>{
   const actor=document.createElement('img');
   actor.alt=displayGuestName(name);
   actor.src=characterArt[name].src;
   actor.style.left=(x/472*100)+'%';
   // Project the same crew positions back into the full Bushalle photograph.
   actor.style.top=(13.36+y/268*75.71)+'%';
   actor.style.height=(height/268*75.71)+'%';
   mayCartCrew.append(actor);
 });
}
function openMayCart(){
 if(mayCartDialog.open||currentVillagePlace!==villagePlaces.bushalle||!mayCartState().invited)return;
 mayRace=null;
 const cart=mayCartState();
 mayCartToastStage=cart.toastDrink&&!cart.toasted?1:0;
 refreshMayCartControls();
 mayCartText.textContent=mayCartParts[cart.built]?.tip??
   (mayCartToastStage?'Patrick: „Jeder hat was. Dann hoch damit!“':
     cart.won&&!cart.toasted?'Patrick: „Die Probefahrt ist geschafft. Auf den Wagen trinken wir einen!“':
     cart.toasted?'Die Jungs stehen noch am Bollerwagen.':
     'Die Fahne sitzt. '+mayCartPassenger()+' ist schon ordentlich angetrunken. Na, wer zieht?');
 paintMayCart();
 mayCartDialog.showModal();
 if(cart.toastDrink)startMayCartParty();
}
function fitMayCartPart(id){
 if(!mayCartDialog.open||mayRace?.running||mayCartPourTimer!==null)return;
 const cart=mayCartState(),part=mayCartParts[cart.built];
 if(!part)return;
 if(id!==part.id){
   mayCartText.textContent='Wart, das gehört erst später dran. '+part.tip;
   return;
 }
 cart.built++;
 if(cart.built===mayCartParts.length){
   progressAchievement('Bollerwagen für den Ersten Mai gebaut',15,true,false);
   refreshMayFestVenue();
   mayCartText.textContent='Manu: „Ich liebe es, wenn ein Plan funktioniert.“ '+mayCartPassenger()+' will im Wagen mitfahren. Wer zieht ihn bis ins Ziel?';
 }else{
   storeLedger();
   mayCartText.textContent=mayCartParts[cart.built].tip;
 }
 refreshMayCartControls();
 paintMayCart();
}
function mayCartPassenger(){return playerName()==='Patrick'?'Manu':'Patrick';}
function refreshMayCartControls(){
 const cart=mayCartState(),built=cart.built;
 const toasting=mayCartToastStage>0;
 mayCartToastChoice.hidden=!cart.won||toasting||mayRace?.running===true;
 mayCartToastBeer.textContent=cart.toasted?'Noch ein Urquell nehmen':'Ein Urquell nehmen';
 mayCartToastShot.textContent=cart.toasted?'Noch einen Asbach zapfen':'Asbach zum Anstoßen zapfen';
 mayCartToastBeer.disabled=mayCartPourTimer!==null;
 mayCartToastShot.disabled=mayCartPourTimer!==null||(cart.asbachMl<mayCartShotMl&&!cart.asbachPoured);
 mayCartToastNext.hidden=!toasting;
 mayCartToastNext.textContent=['','Auf den Bollerwagen anstoßen','Auf die Fahne anstoßen','Weiter'][mayCartToastStage];
 mayCartBeerButton.hidden=built<mayCartStage.beer||mayRace?.running===true;
 mayCartTapButton.hidden=built<mayCartStage.bottle||mayRace?.running===true||toasting;
 mayCartTapButton.disabled=mayCartPourTimer!==null||(cart.asbachMl===0&&!cart.asbachPoured);
 mayCartTapButton.textContent=mayCartPourTimer!==null?'Asbach läuft …':cart.asbachPoured?'Asbach trinken':cart.asbachMl?'Asbach zapfen':'Asbach-Bombe leer';
 mayCartBuild.hidden=built===mayCartParts.length;
 mayCartAssign.textContent=mayCartParts[built]?.label??'';
 mayCartAssign.disabled=mayCartPourTimer!==null;
 mayCartFlagButton.hidden=built<mayCartStage.paint||mayRace?.running===true;
 mayCartRaceButton.hidden=built!==mayCartParts.length||mayRace?.running===true||toasting;
 mayCartRaceButton.disabled=mayCartPourTimer!==null;
 mayCartRaceButton.textContent=mayRace?'Nochmal fahren':'Bollerwagen-Rennen starten';
 mayCartRaceControls.hidden=mayRace?.running!==true;
 mayCartDialog.toggleAttribute('data-racing',!mayCartRaceControls.hidden);
 if(mayTuvActive){
   mayCartToastChoice.hidden=true;
   mayCartTapButton.hidden=true;
   mayCartRaceButton.hidden=true;
 }
 refreshMayTuv();
 mayCartRaceStatus.hidden=mayRace===null;
}
function useMayCartTap(){
 if(!mayCartDialog.open||mayRace?.running||mayCartToastStage||mayCartPourTimer!==null||mayCartState().built<mayCartStage.bottle||
   !canVisitVillagePlaces(villagePlaces.bushalle)||maxPromilleHomeAvailable())return;
 const cart=mayCartState();
 if(cart.asbachPoured){
   cart.asbachPoured=false;
   recordPlayerDrink(Math.round(drinks.asbach.alcohol*mayCartShotMl/asbachServing));
   recordPlayerFluid(mayCartShotMl);
   progressConsumption('maiwagen:asbach',mayCartShotMl);
   mayCartText.textContent='Ein kleiner Asbach vom Bollerwagen.';
 }else{
   if(cart.asbachMl<mayCartShotMl)return;
   cart.asbachMl-=mayCartShotMl;
   cart.asbachPoured=true;
   playActionSound('./fass-zapfkopf.wav',.5);
   mayCartText.textContent='Der Asbach läuft ins Glas.';
   mayCartPourTimer=setTimeout(()=>{
     mayCartPourTimer=null;
     if(!mayCartDialog.open)return;
     mayCartText.textContent='Der Hahn ist wieder zu. Ein Asbach steht eingeschenkt.';
     refreshMayCartControls();
     paintMayCart();
   },600);
 }
 storeLedger();
 if(maxPromilleHomeAvailable()){
   mayCartDialog.close();
   updateMaxPromilleHome();
   return;
 }
 refreshMayCartControls();
 paintMayCart();
}
function inspectMayCartBeer(){
 if(!mayCartDialog.open||mayRace?.running||mayCartState().built<mayCartStage.beer)return;
 openQuestItemDetail(mayCartBeerInspection,'Bierkasten · Rimmener Urquell','',
   null,'Roter Bierkasten mit braunen Flaschen und der Aufschrift Rimmener Urquell.');
}
function drinkAtMayCart(drink){
 const item=drinks[drink];
 const volume=drink==='asbach'?mayCartShotMl:item.ml;
 const serving=drink==='asbach'?asbachServing:item.ml;
 recordPlayerDrink(Math.round(item.alcohol*volume/serving));
 recordPlayerFluid(volume);
 progressConsumption(drink==='asbach'?'maiwagen:asbach':'beer',volume);
 storeLedger();
 if(maxPromilleHomeAvailable()){
   mayCartDialog.close();
   updateMaxPromilleHome();
 }
}
function takeMayCartToastDrink(drink){
 const cart=mayCartState();
 if(!mayCartDialog.open||!cart.won||mayCartToastStage||mayRace?.running||mayCartPourTimer!==null||
   !canVisitVillagePlaces(villagePlaces.bushalle)||maxPromilleHomeAvailable())return;
 if(drink==='asbach'){
   if(cart.asbachPoured)cart.asbachPoured=false;
   else if(cart.asbachMl>=mayCartShotMl)cart.asbachMl-=mayCartShotMl;
   else return;
 }
 mayRace=null;
 if(cart.toasted){
   cart.toastDrink=drink;
   startMayCartParty();
   cueMayCartSip();
   drinkAtMayCart(drink);
   paintMayCart();
   refreshMayCartControls();
   return;
 }
 cart.toastDrink=drink;
 cart.toastShots=mayCartToastAsbach.filter(name=>name!==playerName()).slice(0,cart.asbachMl/mayCartShotMl);
 cart.asbachMl-=cart.toastShots.length*mayCartShotMl;
 storeLedger();
 mayCartToastStage=1;
 playActionSound(drink==='asbach'?'./fass-zapfkopf.wav':'./glas-abstellen.wav',.5);
 mayCartText.textContent='Patrick: „Jeder holt sich was. Das Urquell steht im Kasten, Asbach ist am Hahn.“';
 startMayCartParty();
 refreshMayCartControls();
 paintMayCart();
 mayCartToastNext.focus();
}
function advanceMayCartToast(){
 if(!mayCartDialog.open||!mayCartToastStage)return;
 const cart=mayCartState();
 if(mayCartToastStage===3){
   mayCartToastStage=0;
   sayAtMayCart('Manu: „Die Fahne bleibt oben. Die nehmen wir nächstes Jahr wieder.“');
 }else{
   mayCartToastStage++;
   const onCart=mayCartToastStage===2;
   sayAtMayCart(onCart?'Patrick: „Auf den Bollerwagen!“':'Manu: „Und vor allem auf die Fahne!“');
   cueMayCartSip();
   if(!cart.toastPlayerDrank){
     cart.toastPlayerDrank=true;
     drinkAtMayCart(cart.toastDrink);
     if(maxPromilleHomeAvailable())return;
   }
   if(!onCart){
     cart.toasted=true;
     storeLedger();
   }
 }
 refreshMayCartControls();
 paintMayCart();
}
function startMayCartRace(){
 if(!mayCartDialog.open||mayCartState().built!==mayCartParts.length||mayRace?.running||mayCartToastStage||mayCartPourTimer!==null)return;
 stopMayCartParty();
 mayRace={running:true,distance:0,speed:5,wobble:0,hump:0,last:performance.now()};
 mayCartText.textContent='Zieh an. Brems vor den Bodenwellen, damit '+mayCartPassenger()+' sitzen bleibt.';
 refreshMayCartControls();
 updateMayCartRaceStatus();
 paintMayCart();
 document.querySelector('#may-cart-pull').focus({preventScroll:true});
 mayRaceFrame=requestAnimationFrame(advanceMayCartRace);
}
function changeMayCartSpeed(amount){
 if(!mayRace?.running)return;
 mayRace.speed=Math.max(0,Math.min(26,mayRace.speed+amount));
 updateMayCartRaceStatus();
}
function advanceMayCartRace(now){
 if(!mayCartDialog.open||!mayRace?.running)return;
 const dt=Math.max(0,Math.min(.075,(now-mayRace.last)/1000));
 mayRace.last=now;
 mayRace.speed=Math.max(0,mayRace.speed-dt*1.5);
 mayRace.distance=Math.min(100,mayRace.distance+mayRace.speed*dt);
 mayRace.wobble=Math.max(0,mayRace.wobble-dt*(mayRace.speed<=10?12:2));
 if(mayRace.distance>=mayCartHumps[mayRace.hump]){
   mayRace.hump++;
   mayRace.wobble+=Math.max(0,mayRace.speed-9)*3.3;
   mayCartText.textContent=mayRace.speed>12?
     'Holper! '+mayCartPassenger()+': „Langsamer! Ich hock hier ohne Gurt!“':
     'Sachte über die Welle. '+mayCartPassenger()+' bleibt sitzen.';
 }
 if(mayRace.wobble>=100)finishMayCartRace(false);
 else if(mayRace.distance===100)finishMayCartRace(true);
 updateMayCartRaceStatus();
 paintMayCart();
 if(mayRace.running)mayRaceFrame=requestAnimationFrame(advanceMayCartRace);
}
function updateMayCartRaceStatus(){
 const next=mayCartHumps[mayRace.hump];
 mayCartRaceStatus.textContent=Math.floor(mayRace.distance)+' m / 100 m · Tempo '+Math.round(mayRace.speed)+
   ' · Halt '+Math.max(0,Math.round(100-mayRace.wobble))+' %'+(next===undefined?'':' · Bodenwelle bei '+next+' m');
}
function finishMayCartRace(won){
 mayRace.running=false;
 mayCartText.textContent=won?'Im Ziel! '+mayCartPassenger()+': „Ich war die ganze Zeit bombenfest. Bloß meine Mütze weiß nix davon.“':
   mayCartPassenger()+' ist auf dem Gras gelandet. „Ei, ich wollt aussteige, aber so schnell auch wieder net!“';
 if(won&&!mayCartState().won){
   mayCartState().won=true;
   progressAchievement('Bollerwagen-Rennen am Ersten Mai geschafft',25,true,false);
   mayCartText.textContent+=' Patrick: „Jetzt trinken wir auf den Wagen!“';
 }
 refreshMayCartControls();
}
function closeMayCart(){
 stopMayTuv();
 mayCartDialog.removeAttribute('data-racing');
 mayCartToastStage=0;
 stopMayCartParty();
 clearTimeout(mayCartPourTimer);
 mayCartPourTimer=null;
 cancelAnimationFrame(mayRaceFrame);
 mayRaceFrame=0;
 mayRace=null;
}
mayCartDialog.addEventListener('close',()=>{if(!mayCartDialog.open)closeMayCart();});
mayCartDialog.addEventListener('keydown',event=>{
 if(!mayRace?.running||event.repeat||!['ArrowRight','ArrowLeft'].includes(event.key))return;
 event.preventDefault();
 changeMayCartSpeed(event.key==='ArrowRight'?5:-8);
});
mayCartAssign.addEventListener('click',()=>fitMayCartPart(mayCartParts[mayCartState().built]?.id));
mayCartRaceButton.addEventListener('click',startMayCartRace);
mayCartBeerButton.addEventListener('click',inspectMayCartBeer);
mayCartTapButton.addEventListener('click',useMayCartTap);
mayCartToastBeer.addEventListener('click',()=>takeMayCartToastDrink('beer'));
mayCartToastShot.addEventListener('click',()=>takeMayCartToastDrink('asbach'));
mayCartToastNext.addEventListener('click',advanceMayCartToast);
mayCartCanvas.addEventListener('click',event=>{
 if(mayRace||mayTuvActive)return;
 const rect=mayCartCanvas.getBoundingClientRect();
 const pose=mayCartPose();
 const x=((event.clientX-rect.left)*mayCartCanvas.width/rect.width-pose.x)/pose.depth;
 const y=((event.clientY-rect.top)*mayCartCanvas.height/rect.height-pose.y)/pose.depth;
 const crate=mayCartCasePosition;
 if(x>=crate.x&&x<=crate.x+160*crate.scale&&y>=crate.y&&y<=-28)inspectMayCartBeer();
 else if(x>=108&&x<=152&&y>=-74&&y<=10)useMayCartTap();
});
document.querySelector('#may-cart-pull').addEventListener('click',()=>changeMayCartSpeed(5));
document.querySelector('#may-cart-brake').addEventListener('click',()=>changeMayCartSpeed(-8));
mayCartFlagButton.addEventListener('click',()=>openQuestItemDetail(mayCartFlagInspection,'Die Bollerwagen-Fahne','',null,
 'Manus gemalte Faust im roten Kreis. Die Finger zeigen steil nach unten, die Nägel sind sichtbar.'));
for(const art of [mayCartBackdrop,mayCartAsbach])art.addEventListener('load',()=>{if(mayCartDialog.open)paintMayCart();});

function paintMayCartFlag(p,x,y,scale,flutter=0){
 p.save();
 p.translate(x,y);
 p.scale(scale,scale);
 p.beginPath();
 p.moveTo(1,4);
 p.bezierCurveTo(17,-5,37,11,65,2+flutter);
 p.bezierCurveTo(62,11+flutter,70,21+flutter,67,35+flutter);
 p.bezierCurveTo(42,45,19,32,1,39);
 p.closePath();
 p.fillStyle='#f8eab9';
 p.fill();
 p.strokeStyle='#72412d';
 p.lineWidth=1.6;
 p.stroke();
 p.clip();
 p.beginPath();
 p.moveTo(0,7);
 p.bezierCurveTo(15,-3,38,13,67,5+flutter);
 p.moveTo(0,36);
 p.bezierCurveTo(19,28,41,43,69,32+flutter);
 p.strokeStyle='#b46144';
 p.lineWidth=3.1;
 p.stroke();
 p.beginPath();
 p.moveTo(45,9);
 p.bezierCurveTo(54,12,57,14,66,9+flutter);
 p.moveTo(46,31);
 p.bezierCurveTo(56,34,61,31,68,26+flutter);
 p.moveTo(4,17);
 p.quadraticCurveTo(10,12,16,15);
 p.moveTo(4,27);
 p.quadraticCurveTo(11,23,16,26);
 p.strokeStyle='#e2c58d';
 p.lineWidth=1.5;
 p.stroke();
 p.beginPath();
 p.moveTo(3,5);
 p.lineTo(3,38);
 p.strokeStyle='#966342';
 p.lineWidth=2;
 p.stroke();
 p.beginPath();
 p.ellipse(36,22,14.4,14.7,-.12,0,Math.PI*2);
 p.fillStyle='#bc302e';
 p.fill();
 p.strokeStyle='#9e3632';
 p.lineWidth=1.15;
 p.stroke();
 // The emblem uses the front-on pose from the reference, with its exposed wrist.
 p.translate(21.3,7.1);
 p.scale(.75,.77);
 function paintedShape(color,outline,draw){
   p.beginPath();
   draw();
   p.closePath();
   p.fillStyle=color;
   p.fill();
   p.strokeStyle=outline;
   p.lineJoin='round';
   p.lineWidth=.85;
   p.stroke();
 }
 paintedShape('#e58265','#a7493d',()=>{
   p.moveTo(14.6,34.9);
   p.bezierCurveTo(16.1,32,14.7,29.3,11.8,27);
   p.bezierCurveTo(8.7,24.3,8.2,21.5,8.5,18.9);
   p.bezierCurveTo(8.8,16.9,13,14.5,15.2,12.4);
   p.quadraticCurveTo(16.1,10.2,17.4,8.8);
   p.bezierCurveTo(17.2,6.6,18.2,3.8,20.1,2.7);
   p.bezierCurveTo(22.5,1.3,23.4,3.3,22.4,5.8);
   p.bezierCurveTo(25.3,4.2,29.8,3.7,30.2,7.7);
   p.bezierCurveTo(30.5,10.5,29.9,13.7,28.6,15.5);
   p.bezierCurveTo(28.7,18.4,30.5,20.4,29.6,23.4);
   p.bezierCurveTo(29,26.1,25.9,27.8,24.8,30.1);
   p.quadraticCurveTo(24.6,32.2,26.2,34.8);
   p.quadraticCurveTo(20.3,37,14.6,34.9);
 });
 const crease='#ba5c4a';
 paintedShape('#e98d70',crease,()=>{
   p.moveTo(10.3,17.3);
   p.bezierCurveTo(8.1,18.4,8.3,21.7,9.7,23.5);
   p.bezierCurveTo(11.5,26,13.8,26.9,15,25.3);
   p.bezierCurveTo(16.4,23.7,14,20.6,12.8,18.2);
   p.quadraticCurveTo(11.8,16.3,10.3,17.3);
 });
 paintedShape('#ed977b',crease,()=>{
   p.moveTo(13.9,13.6);
   p.bezierCurveTo(11.5,14.6,11.7,17.6,13.3,20.2);
   p.bezierCurveTo(14.7,22.7,17.3,24.5,19,23.2);
   p.bezierCurveTo(20.7,21.7,18.7,17.7,17,14.8);
   p.quadraticCurveTo(15.7,12.7,13.9,13.6);
 });
 paintedShape('#f0a184',crease,()=>{
   p.moveTo(18.5,8.7);
   p.bezierCurveTo(15.7,9.1,15.1,12.8,16.8,16.1);
   p.bezierCurveTo(18.1,18.7,20.4,21.1,22.2,19.5);
   p.bezierCurveTo(24,18.1,22.5,13.2,21.7,10.5);
   p.quadraticCurveTo(20.9,8.3,18.5,8.7);
 });
 paintedShape('#f3a98b','#b85344',()=>{
   p.moveTo(25.8,4.5);
   p.bezierCurveTo(29.3,3.8,30.5,6.6,29.7,9.4);
   p.bezierCurveTo(29.2,12.2,28,16.3,25.5,16.7);
   p.bezierCurveTo(22.7,17.1,21.1,14.8,21.5,11.8);
   p.bezierCurveTo(21.7,8.5,23.5,5.2,25.8,4.5);
 });
 // Small nail crescents follow the curled tips down the diagonal.
 for(const [x,y,angle,width,height] of [
   [21.1,4.35,.18,1.55,2],[13.2,24.0,-.7,2.15,2.45],
   [17.4,21.4,-.52,2.5,2.8],[20.7,17.8,-.4,2.7,3.1],[24.6,14.1,.08,3.1,3.4],
 ]){
   p.beginPath();
   p.ellipse(x,y,width/2,height/2,angle,0,Math.PI*2);
   p.fillStyle='#ffbfa2';
   p.fill();
   p.strokeStyle='#c97260';
   p.lineWidth=.42;
   p.stroke();
 }
 p.restore();
}
function mayCartFlagInspection(){
 const art=document.createElement('canvas');
 art.width=360;art.height=260;
 const p=art.getContext('2d');
 p.fillStyle='#372a2d';p.fillRect(0,0,360,260);
 paintMayCartFlag(p,12,18,4.7);
 return art.toDataURL();
}
function paintMayCartRoll(p){
 p.save();
 p.translate(5,-30);
 p.scale(-.70,.70);
 p.beginPath();
 p.moveTo(3,-2);
 p.lineTo(21,-7);
 p.bezierCurveTo(29,-9,34,-1,35,6);
 p.lineTo(34,12);
 p.lineTo(15,18);
 p.bezierCurveTo(8,19,3,14,0,7);
 p.fillStyle='#eae2ca';
 p.fill();
 p.beginPath();
 p.moveTo(16,12);
 p.lineTo(34,7);
 p.bezierCurveTo(32,14,37,19,35,24);
 p.lineTo(17,30);
 p.bezierCurveTo(20,25,15,20,16,12);
 p.fillStyle='#faf1d8';
 p.fill();
 p.strokeStyle='#bcb19b';
 p.lineWidth=1;
 p.stroke();
 p.beginPath();
 p.ellipse(6,8,7.5,10,.34,0,Math.PI*2);
 p.fillStyle='#faf3db';
 p.fill();
 p.strokeStyle='#8c8180';
 p.stroke();
 p.beginPath();
 p.ellipse(6,8,3.8,5.3,.34,0,Math.PI*2);
 p.fillStyle='#786956';
 p.fill();
 p.strokeStyle='#b5a286';
 p.stroke();
 p.fillStyle='#aba7a0';
 p.fillRect(-6,8,13,2);
 p.fillStyle='#696267';
 p.fillRect(-7,7,3,6);
 p.beginPath();
 p.moveTo(17,24);
 p.lineTo(34,19);
 p.setLineDash([1,1]);
 p.strokeStyle='#c2b9a2';
 p.stroke();
 p.restore();
}
function paintMayCartBeerCase(p){
 const rect=(color,x,y,w,h)=>{p.fillStyle=color;p.fillRect(x,y,w,h);};
 const plane=(color,points)=>{
   p.beginPath();
   p.moveTo(...points[0]);
   for(const point of points.slice(1))p.lineTo(...point);
   p.closePath();
   p.fillStyle=color;
   p.fill();
 };
 plane('#542229',[[4,37],[105,9],[157,31],[155,89],[58,110],[4,87]]);
 plane('#a43e32',[[4,36],[105,9],[157,31],[57,57]]);
 plane('#482629',[[17,38],[105,15],[144,33],[58,53]]);
 for(const [x,y] of [[85,10],[106,6],[123,14],[57,18],[79,21],[100,19],[121,26],[34,25],[53,29],[75,30],[93,34],[112,33]]){
   plane('#392620',[[x,y],[x+7,y],[x+7,y+6],[x+9,y+10],[x+9,y+19],[x-3,y+19],[x-3,y+10],[x,y+6]]);
   rect('#755037',x,y+7,2,10);
   rect('#9a4235',x-1,y,9,3);
   rect('#ead3a2',x,y,5,1.5);
 }
 plane('#8c322d',[[4,35],[57,54],[57,109],[4,88]]);
 plane('#af4235',[[57,54],[157,29],[155,89],[57,109]]);
 plane('#cb6950',[[4,35],[57,52],[157,29],[157,34],[57,59],[4,41]]);
 plane('#ddc391',[[9,46],[51,60],[51,100],[9,85]]);
 plane('#422929',[[16,53],[42,62],[42,69],[17,61]]);
 plane('#e8d2a3',[[63,62],[150,40],[148,84],[63,101]]);
 p.save();
 p.transform(1,-.24,0,1,62,64);
 rect('#a13b30',3,2,82,33);
 rect('#f1d8a2',5,4,78,29);
 p.textAlign='center';
 p.fillStyle='#742d29';
 p.font='bold 9px serif';
 p.fillText('RIMMENER',44,15);
 p.font='bold 17px serif';
 p.fillText('Urquell',44,29);
 p.restore();
 plane('#6a2a27',[[5,83],[57,103],[155,84],[155,89],[57,109],[5,88]]);
}
function mayCartBeerInspection(){
 const canvas=document.createElement('canvas');
 canvas.width=360;
 canvas.height=260;
 const p=canvas.getContext('2d');
 p.fillStyle='#372a2d';
 p.fillRect(0,0,360,260);
 // Enlarge the same crate seen in the wagon on a fixed pixel grid.
 const sprite=document.createElement('canvas');
 sprite.width=160;
 sprite.height=112;
 paintMayCartBeerCase(sprite.getContext('2d'));
 p.imageSmoothingEnabled=false;
 p.drawImage(sprite,20,18,320,224);
 return canvas.toDataURL();
}
function paintMayCartGrill(pixel,fill){
 // The steel tray hangs on two straps with the grate resting on its rim.
 fill('#cfb389',46,-23,4,8);
 fill('#cfb389',75,-23,4,8);
 pixel('#332a2b',[[44,-17],[79,-17],[98,-7],[97,1],[93,8],[60,8],[56,5],[44,-7]]);
 pixel('#777675',[[45,-15],[56,-5],[61,4],[95,4],[93,7],[61,7],[56,4],[45,-6]]);
 pixel('#3e3639',[[59,-3],[95,-4],[94,3],[61,3]]);
 pixel('#251f24',[[47,-16],[80,-16],[96,-7],[62,-7]]);
 for(const [x,y] of [[53,-14],[61,-14],[70,-14],[79,-12],[88,-9],[59,-10],[68,-10],[77,-9],[67,0],[79,0],[89,0]]){
   fill('#a5382c',x,y,5,3);
   fill('#f27d54',x+1,y,3,2);
   fill('#ffeaca',x+1,y,2,1.5);
 }
 for(let x=51;x<=79;x+=6)pixel('#a7aeab',[[x,-16],[x+2,-16],[x+16,-7],[x+14,-7]]);
 fill('#bdc1b6',47,-17,34,2);
 fill('#d1d1bc',61,-8,35,2);
 fill('#a2a19a',61,5,32,1);
 for(const [x,y] of [[52,-17],[65,-17],[76,-13]]){
   pixel('#713b29',[[x,y],[x+5,y-3],[x+11,y-3],[x+13,y],[x+11,y+3],[x+5,y+5],[x+1,y+4]]);
   pixel('#bb743f',[[x+2,y],[x+6,y-2],[x+10,y-2],[x+11,y],[x+8,y+2],[x+3,y+3]]);
   fill('#e29a5a',x+4,y-1,4,1.5);
   fill('#794029',x+8,y-1,2,3);
 }
}
function paintMayCartBottle(p,fill){
 fill('#4b3b39',115,-67,16,58);
 fill('#645053',110,-30,10,6);
 fill('#c0a184',112,-28,3,2);
 fill('#645053',109,-20,11,6);
 fill('#c0a184',111,-18,3,2);
 fill('#9c826a',116,-65,2,55);
 if(mayCartAsbach.naturalWidth){
   const height=62,width=Math.round(height*mayCartAsbach.naturalWidth/mayCartAsbach.naturalHeight);
   p.save();
   p.translate(124,-39);
   p.rotate(Math.PI);
   p.drawImage(mayCartAsbach,-width/2,-height/2,width,height);
   p.restore();
 }
 for(const y of [-62,-33]){
   fill('#55484b',115,y,19,4);
   fill('#a5a296',116,y,16,2);
   fill('#e5cfa5',130,y,2,2);
 }
 fill('#3d3437',121,-12,7,6);
 fill('#b4a58c',123,-11,11,3);
 fill('#ad9b81',131,-9,4,4);
 fill('#e2c6a0',134,-9,2,4);
 if(mayCartPourTimer!==null||mayTuvMotion?.bit===4||mayCartParty?.now.some(guest=>guest.atTap)){
   fill('#a74438',128,-14,8,2);
   fill('#c0804d',134,-5,2,9);
 }else{
   fill('#9b4642',130,-15,3,6);
   fill('#b46b52',128,-15,7,2);
 }
 if(mayCartState().asbachPoured){
   fill('#a9a09a',130,-3,9,10);
   fill('#5d382c',132,1,5,4);
   fill('#c98349',132,1,5,1.5);
   fill('#e0d9c5',131,5,7,2);
 }
}
function paintMayCartBox(p,step,beforeSide){
 const fill=(color,x,y,width,height)=>{p.fillStyle=color;p.fillRect(x,y,width,height);};
 function pixel(color,points){
   p.beginPath();
   p.moveTo(...points[0]);
   for(const point of points.slice(1))p.lineTo(...point);
   p.closePath();
   p.fillStyle=color;
   p.fill();
 }
 function wheel(x,y,far=false){
   p.save();
   p.translate(x,y);
   pixel('#25242a',[[-6,-15],[7,-15],[12,-9],[14,-3],[14,6],[9,13],[4,16],[-6,16],[-12,10],[-14,4],[-14,-6],[-10,-12]]);
   if(!far){
     pixel('#4c494d',[[-9,-10],[-5,-13],[4,-13],[9,-8],[12,-2],[12,4],[9,9],[6,11],[-5,11],[-10,7],[-12,1],[-12,-5]]);
     for(const [tx,ty] of [[-10,-9],[-6,-13],[0,-14],[6,-12],[10,-8],[-13,-3],[-13,3],[-10,8],[6,10],[9,6],[11,1]])fill('#666064',tx,ty,3,2);
     pixel('#a23f32',[[-4,-9],[3,-9],[7,-4],[7,4],[3,8],[-4,8],[-8,4],[-8,-4]]);
     pixel('#cb6950',[[-4,-8],[2,-8],[5,-5],[5,4],[2,6],[-4,6],[-6,3],[-6,-4]]);
     const spoke=Math.round((mayRace?.distance??0)/3)%3;
     fill('#79392e',-4+spoke,-5,2,2);
     fill('#79392e',2,2-spoke,2,2);
     fill('#ebc48e',-2,-2,4,4);
     fill('#815a4b',-1,-1,2,2);
   }
   p.restore();
 }
 if(step){
   wheel(14,6,true);
   wheel(100,6,true);
   fill('#372b2c',-4,9,119,6);
   fill('#807067',-2,9,115,2);
 }
 if(step>=2){
   pixel('#33282e',[[104,-2],[149,-6],[161,-10],[163,-6],[152,-1],[104,5]]);
   pixel('#a48d72',[[105,0],[150,-4],[160,-8],[160,-6],[151,-2],[105,3]]);
   fill('#413638',156,-9,8,4);
 }
 pixel('#563833',[[-2,-28],[16,-42],[129,-42],[109,-26],[109,9],[-2,9]]);
 pixel('#c68e54',[[0,-28],[17,-41],[127,-41],[108,-27]]);
 pixel('#573733',[[12,-30],[21,-37],[113,-37],[103,-30]]);
 pixel('#754837',[[14,-30],[22,-36],[113,-36],[107,-31]]);
 // A drilled bottle rail sits on the back wall, as on the reference cart.
 pixel('#e6bb7c',[[17,-39],[109,-39],[114,-36],[23,-36]]);
 for(const x of [25,38,51,64,77,90,103]){
   fill('#765044',x,-38,5,2);
   fill('#533739',x+1,-38,2,1);
 }
 if(step>=mayCartStage.beer){
   p.save();
   // Paint the case before the near board so only the rim of the crate and bottles protrude.
   const {x,y,scale}=mayCartCasePosition;
   p.translate(x,y);
   p.scale(scale,scale);
   paintMayCartBeerCase(p);
   p.restore();
 }
 beforeSide();
 pixel('#5d3c31',[[108,-27],[129,-42],[127,-6],[108,9]]);
 pixel('#a16b45',[[110,-26],[127,-39],[126,-9],[110,5]]);
 for(const y of [-20,-10,0])pixel('#704735',[[110,y],[127,y-13],[127,y-11],[110,y+2]]);
 fill('#51372f',-1,-27,111,36);
 for(const [y,color,grain] of [[-25,'#bb814e','#a26945'],[-14,'#a86d42','#8f593b'],[-3,'#9b613d','#815038']]){
   fill(color,1,y,107,10);
   fill('#d19b61',2,y,105,1);
   fill('#714632',2,y+9,105,1);
   fill(grain,15,y+3,18,1);
   fill(grain,29,y+4,18,1);
   fill(grain,57,y+6,25,1);
   fill(grain,74,y+7,15,1);
   fill(grain,88,y+3,12,1);
 }
 fill('#ddaa70',0,-28,109,3);
 fill('#604235',0,7,109,2);
 for(const x of [5,101]){
   fill('#4b4145',x,-26,5,32);
   fill('#918276',x,-25,2,29);
   for(const y of [-20,-9,2])fill('#d1baa0',x+1,y,2,2);
 }
 pixel('#753028',[[113,-11],[121,-17],[123,-8],[113,-4]]);
 pixel('#d26745',[[115,-10],[120,-14],[121,-9],[115,-7]]);
 if(step){
   wheel(13,15);
   wheel(94,15);
 }
 if(step>=mayCartStage.roll)paintMayCartRoll(p);
 if(step>=mayCartStage.grill)paintMayCartGrill(pixel,fill);
 if(step>=mayCartStage.bottle)paintMayCartBottle(p,fill);
 if(step===mayCartParts.length){
   fill('#583921',4,-93,4,70);
   fill('#c19463',4,-93,2,69);
   paintMayCartFlag(p,7,-90,.75,mayRace?.running?Math.sin(mayRace.distance*.43)*2.1:0);
 }
}
function mayCartPose(){
 const distance=(mayRace?.distance??0)/100;
 const depth=mayRace?1-distance*.44:1;
 const bob=mayRace?.running?Math.round(Math.sin(mayRace.distance*.8)*Math.min(2,mayRace.wobble/32)):0;
 return {x:188+21*distance,y:224-73*distance+bob,depth};
}
function paintMayCart(){
 const p=mayCartPaint,w=mayCartCanvas.width,h=mayCartCanvas.height,step=mayCartState().built;
 function figure(context,image,x,y,height){
   if(!image?.naturalWidth)return;
   const sourceHeight=image.naturalHeight,width=height*image.naturalWidth/sourceHeight;
   context.drawImage(image,0,0,image.naturalWidth,sourceHeight,Math.round(x-width/2),Math.round(y-height),Math.round(width),height);
 }
 p.fillStyle='#3b3038';
 p.fillRect(0,0,w,h);
 p.imageSmoothingEnabled=false;
 const art=mayCartBackdrop.naturalWidth?mayCartBackdrop:villageArt;
 if(art.naturalWidth){
   const cropHeight=art.naturalWidth*h/w;
   p.drawImage(art,0,(art.naturalHeight-cropHeight)*.55,art.naturalWidth,cropHeight,0,0,w,h);
 }
 paintMayTuvMark(p);
 if(mayCartParty)paintMayCartParty(p,false);
 if(!mayRace&&!mayCartParty){
   mayCartBuilders.forEach(([name,x,y,height])=>{
     const image=characterArt[name];
     figure(p,image,x,y,height);
   });
   if(step===mayCartStage.paint){
     // Manu's freshly painted cloth rests across the trestle beside him.
     p.fillStyle='#644338';
     p.fillRect(108,186,52,5);
     p.fillRect(112,189,4,22);
     p.fillRect(151,189,4,22);
     paintMayCartFlag(p,107,165,.72);
     p.fillStyle='#a4493d';
     p.fillRect(101,185,5,6);
     p.fillStyle='#dbc3a0';
     p.fillRect(102,181,2,5);
   }
 }
 if(mayRace){paintMayCartFromBehind(p);return;}
 const {x,y,depth}=mayCartPose();
 p.save();
 const [tx,ty]=mayTuvOffset();
 p.translate(x+tx,y+ty);
 p.scale(depth,depth);
 p.beginPath();
 p.ellipse(59,21,76,8,0,0,Math.PI*2);
 p.fillStyle='#211c2878';
 p.fill();

 // Keep the cart and its attached props on a two-screen-pixel grid at the start.
 const sprite=mayCartSpritePaint;
 sprite.clearRect(0,0,mayCartSprite.width,mayCartSprite.height);
 sprite.imageSmoothingEnabled=false;
 sprite.save();
 sprite.scale(.5,.5);
 sprite.translate(44,100);
 paintMayCartBox(sprite,step,()=>{});
 sprite.restore();
 p.drawImage(mayCartSprite,-44,-100,224,136);
 p.restore();
 if(mayCartParty)paintMayCartParty(p,true);
}

function paintMayCartRearFigure(p,name,x,y,height,step=0,seated=false){
 const width=height*.36,top=y-height;
 const column=seatedRoles.indexOf(name);
 p.save();
 p.translate(Math.round(x),Math.round(top));
 const draw=(color,x,y,w,h)=>{p.fillStyle=color;p.fillRect(x,y,w,h);};
 const shirt=seatedSleeves[name]??['#41343b','#645665'];
 if(!seated){
   for(const direction of [-1,1]){
     const stride=Math.round(step*direction*2);
     draw('#383247',direction*width*.17-width*.12,height*.54,width*.24,height*.35+stride);
     draw('#25262d',direction*width*.17-width*.15,height*.9+stride,width*.29,height*.1);
     draw('#6b6056',direction*width*.17-width*.14,height*.97+stride,width*.26,1);
   }
 }
 if(column>=0&&verticalSeatArt.naturalWidth){
   p.drawImage(verticalSeatArt,column*verticalSeatTileWidth+12,108,40,59,
     -width*.59,0,width*1.18,height*.62);
 }else{
   draw(shirt[0],-width*.48,height*.22,width*.96,height*.40);
   draw(shirt[1],-width*.4,height*.25,width*.78,height*.25);
   draw('#754f40',-width*.19,2,width*.38,height*.19);
   draw('#3d2c2d',-width*.22,0,width*.44,height*.15);
 }
 if(!seated){
   draw(shirt[0],width*.34,height*.30,width*.17,height*.22);
   draw('#bb8563',width*.42,height*.52,width*.14,height*.17);
   draw('#d59f77',width*.39,height*.66,width*.17,height*.072);
 }
 p.restore();
}
// The road, cart and actors use the same projection. Depth changes size,
// not just vertical position. All standing figures are anchored at the soles.
function mayCartRaceLayout(distance){
 const x=Math.round(251-33*distance), y=Math.round(247-84*distance);
 const atGround=groundY=>1-(247-groundY)*.49/84;
 const depth=atGround(y);
 const pullerY=y-Math.round(30*depth);
 const pullerX=x+Math.round(26*depth);
 // Put the passenger on the verge beside/behind the wagon, not in the fence.
 const fallenY=Math.max(207,y+5);
 const fallenX=Math.round(213-(fallenY-131)*.47)-4;
 return {x,y,depth,pullerX,pullerY,pullerHeight:Math.round(64*atGround(pullerY)),
   fallenX,fallenY,fallenHeight:Math.round(64*atGround(fallenY))};
}
function paintMayCartGroundShadow(p,x,y,rx,ry){
 p.beginPath();p.ellipse(x,y,rx,ry,0,0,Math.PI*2);p.fillStyle='#24202b82';p.fill();
}
function paintMayCartFromBehind(p){
 const distance=mayRace.distance/100;
 const {x,y,depth,pullerX,pullerY,pullerHeight,fallenX,fallenY,fallenHeight}=mayCartRaceLayout(distance);
 const moving=mayRace.running&&mayRace.speed>.3;
 const step=moving?Math.sin(mayRace.distance*1.3):0;
 const sway=step*Math.min(3,mayRace.wobble*.05);
 const fell=!mayRace.running&&mayRace.wobble>=100;
 if(fell){
   paintMayCartGroundShadow(p,fallenX-fallenHeight*.5,fallenY,fallenHeight*.52,fallenHeight*.12);
   p.save();
   p.translate(fallenX,fallenY-fallenHeight*.08);
   p.rotate(-Math.PI/2);
   paintMayCartRearFigure(p,mayCartPassenger(),0,0,fallenHeight);
   p.restore();
 }
 paintMayCartGroundShadow(p,pullerX,pullerY,pullerHeight*.18,pullerHeight*.065);
 // The shaft joins the centre of the front axle to the puller's hand.
 const gripX=pullerX+pullerHeight*.36*.47,gripY=pullerY-pullerHeight*.30;
 p.save();
 p.lineCap='round';
 for(const [color,width] of [['#422e2c',5],['#ab7950',2]]){
   p.beginPath();p.moveTo(x,y-38*depth);p.lineTo(gripX,gripY);p.strokeStyle=color;p.lineWidth=width*depth;p.stroke();
 }
 p.restore();
 paintMayCartRearFigure(p,playerName(),pullerX,pullerY,pullerHeight,step);
 p.save();
 p.translate(x,y);
 p.scale(depth,depth);
 const fill=(color,x,y,w,h)=>{p.fillStyle=color;p.fillRect(x,y,w,h);};
 const pixel=(color,points)=>{
   p.beginPath();p.moveTo(...points[0]);points.slice(1).forEach(point=>p.lineTo(...point));
   p.closePath();p.fillStyle=color;p.fill();
 };
 paintMayCartGroundShadow(p,0,4,43,9);
 for(const x of [-35,24]){
   fill('#2d2931',x,-17,12,24);
   fill('#474049',x+2,-15,8,21);
   for(const y of [-12,-6,0])fill('#5b5256',x+1,y+Math.round(step),10,1);
 }
 pixel('#3c2d2b',[[-34,-16],[33,-16],[25,-53],[-24,-53]]);
 pixel('#8b5636',[[-31,-17],[29,-17],[22,-48],[-21,-48]]);
 pixel('#5a3b2e',[[-29,-22],[27,-22],[20,-48],[-19,-48]]);
 fill('#b48056',-23,-53,47,5);
 fill('#edb978',-23,-53,47,2);
 fill('#4b3331',11,-62,5,14);
 fill('#b5985d',12,-59,3,8);
 p.save();
 p.translate(-16,-44);p.scale(.22,.22);paintMayCartBeerCase(p);p.restore();
 if(!fell)paintMayCartRearFigure(p,mayCartPassenger(),6+sway,-16,61,0,true);
 pixel('#ad764b',[[-34,-27],[-23,-53],[-19,-51],[-29,-24]]);
 pixel('#a96f46',[[33,-27],[24,-53],[20,-51],[27,-24]]);
 fill('#55382f',-35,-28,71,29);
 for(const [y,color] of [[-25,'#b67c4e'],[-16,'#a96b43'],[-7,'#995e3c']]){
   fill(color,-32,y,65,8);
   fill('#cd9562',-31,y,63,1);
   fill('#805135',-23,y+4,15,1);
   fill('#885838',13,y+5,16,1);
 }
 fill('#d2a270',-35,-29,71,3);
 for(const x of [-30,28]){
   fill('#56494b',x,-25,4,27);
   fill('#a38f7c',x,-23,1,23);
   fill('#cfae88',x+1,-20,2,2);
   fill('#cfae88',x+1,-4,2,2);
 }
 fill('#4a3635',-37,0,75,3);
 fill('#b65b45',-25,-5,9,3);
 fill('#b65b45',18,-5,9,3);
 fill('#ece0c7',-9,-6,19,5);
 fill('#6d5149',-6,-4,13,1);
 p.save();p.translate(-35,-12);p.scale(.7,.7);p.translate(16,0);paintMayCartRoll(p);p.restore();
 fill('#54494a',35,-18,13,9);
 fill('#9c9084',36,-18,10,2);
 for(const [x,y] of [[38,-12],[42,-14],[45,-11]])fill('#e19c63',x,y,2,2);
 fill('#523221',-28,-100,3,74);
 fill('#d4a36a',-27,-100,1,74);
 paintMayCartFlag(p,-25,-98,.57,step*2.4);
 p.restore();
}
