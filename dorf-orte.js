'use strict';

const villageDialog=document.querySelector('#village-place');
const villagePicture=document.querySelector('#village-place-picture');
const villageWalker=document.querySelector('#village-walker');
const villageContinue=document.querySelector('#village-place-continue');
const fireStationBell=document.querySelector('#fire-station-bell');
const churchDoor=document.querySelector('#church-door');
const churchWine=document.querySelector('#church-wine');
const churchTowerSpeaker='Schott’s Inge · aus dem Glockenturm';
const youthClubSpeaker='Otto · aus dem Jugendtreff';
const churchVoice='Ich bin oben im Glockenturm und putz grad die Kirchenglocke. Du könntest mir helfen: Der Pfarrer sucht seinen Messwein.';
let churchInside=false,churchUtterance=null;
const villageReducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const villageTitle=document.querySelector('#village-place-title');
const villageArt=document.querySelector('#village-place-art');
const villageSpeech=document.querySelector('#village-place-dialogue');
const villageSpeaker=document.querySelector('#village-place-speaker');
const villageDialogue=document.querySelector('#village-place-line');
const villageItemArt=document.querySelector('#village-item-art');
const villageItemPreview=document.querySelector('#village-item-preview');
const villageAction=document.querySelector('#village-place-action');
const villageClose=document.querySelector('#village-place-close');
const villageAlternative=document.querySelector('#village-place-alternative');
const villageExtra=document.querySelector('#village-place-extra');
const villageErrandButtons=document.querySelector('#village-errand-actions');
let villageExtraAct=null;
const gralleWindow=document.querySelector('#gralle-window');
const gralleDoor=document.querySelector('#gralle-door');
const gralleScenery=document.querySelector('#gralle-scenery');
const gralleDoorLeaf=document.querySelector('#gralle-door-leaf');
const gralleElke=document.querySelector('#gralle-elke');
let villageAct=null,villageOtherAct=null;
let gralleTimeout=null;
let currentVillagePlace=null,villageWalkFrame=null,villagePauseTimer=null;
let villageWalkerPosition=null,villageWalkerFacing=1;
const villageRouteDialog=document.querySelector('#village-route');
const villageRouteTitle=document.querySelector('#village-route-title');
const villageRouteChoices=document.querySelector('#village-route-choices');
const villageBushalle=document.querySelector('#village-place-bushalle');
const bushalleSwing=document.querySelector('#bushalle-swing');
const bushalleBooth=document.querySelector('#bushalle-booth');
const bushalleTripSign=document.querySelector('#bushalle-trip-sign');
const bushalleTripPrint=bushalleTripSign.querySelector('img');
const youthCrates=document.querySelector('#youth-club-crates');
const youthClubStream=document.querySelector('#youth-club-stream');
let youthClubReliefTimer=null;
const youthCratesPerStack=5;
const villagePlaces={
 gralle:{title:'Café zur schönen Aussicht · Die Gralle',path:'gralle-rimhorn.webp',
   image:'Die Gralle mit cremefarbener Fassade, brauner Klinkerseite und Eingang an der Straße.',
   door:{actions:[knockAtGralle],focus:[18,60],path:[[34,86],[23,77],[19,70],[18,67]]},
   option:'Zur Gralle',walk:[28,286],anchor:'frontStreet',arrive:visitGralle},
 fire:{title:'Feuerwehrhaus Rimhorn',path:'feuerwehrhaus-rimhorn.webp',
   image:'Weißes Feuerwehrhaus mit rotem Ziegeldach und gepflastertem Hof.',
   door:{actions:[ringAtFireStation],focus:[49,66],path:[[41,93],[46,86],[49,79],[49,76]]},
   option:'Zum Feuerwehrhaus',walk:[18,286],anchor:'frontStreet',arrive:visitFireStation},
 michaelHome:{title:'Michaels Elternhaus',path:'michaels-elternhaus.webp',
   image:'Weißes Fachwerkhaus mit rotem Ziegeldach, gepflastertem Hof und Sandsteinmauer.',
   door:{actions:[ringAtMichaelsHome],focus:[53,60],path:[[37,94],[45,87],[50,76],[52,68]]},
   option:'Zu Michael',walk:[20,287],anchor:'frontStreet',arrive:visitMichaelsHome},
 raymundoHome:{title:'Bei Raymundo und Lupita',path:'raymundos-zuhause.webp',
   image:'Rotes Sandsteinhaus an einer Straßenecke mit gemusterten Stufen vor der Haustür.',
   door:{actions:[ringAtRaymundosHome],focus:[52,68],path:[[35,94],[45,91],[52,88],[53,84]]},
   option:'Zu Raymundo',walk:[20,287],anchor:'frontStreet',arrive:visitRaymundosHome},
 kaiHome:{title:'Kais Elternhaus',path:'kais-elternhaus.webp',
   image:'Weißer Bungalow mit flachem Walmdach, überdachtem Eingang, Vorgarten und grüner Böschung links.',
   door:{actions:[ringAtKaisHome],focus:[38,51],path:[[23,72],[29,68],[32,62],[36,58]]},
   option:'Zu Kai',walk:[16,285],anchor:'frontStreet',arrive:visitKaisHome},
 pitch:{title:'Sportplatz des 1. FC Rimhorn',path:'sportplatz-rimhorn.webp',
   image:'Fußballplatz vor dem Vereinsheim mit bewaldetem Hang dahinter.',
   option:'Zum Sportplatz',walk:[420,294],anchor:'frontSteps',arrive:visitFootballPitch},
 bushalle:{playerAt:[53,91],title:'Bushalle',path:'bushalle-rimhorn.webp',
   image:'Die Bushalle mit ihren Holztoren. Auf dem Platz davor steht eine rote Schiffschaukel.',
   option:'Zur Bushalle',walk:[420,294],anchor:'frontSteps',arrive:visitBushalle},
 youthClub:{playerAt:[57,89],title:'Ottos Jugendtreff',path:'ottos-jugendtreff.webp',
   image:'Helles Eckhaus mit grünen Fensterläden, gepflastertem Hof und dunklem Holzzaun.',
   option:'Zu Ottos Jugendtreff',walk:[312,287],anchor:'frontSteps',arrive:visitYouthClub},
 church:{playerAt:[47,94],title:'Rimhorner Kirche',path:'rimhorner-kirche.webp',
   image:'Kopfsteinpflaster und Treppen führen durch einen steinernen Torbogen zur Kirche hinauf.',
   option:'Hoch zur Rimhorner Kirche',walk:[312,287],anchor:'frontSteps',arrive:visitVillageChurch},
 home:{title:'Holgers Elternhaus',path:'holgers-elternhaus.webp',
   image:'Helles Klinkerhaus mit rotem Ziegeldach und einem schmalen Weg am bewaldeten Hang.',
   door:{actions:[ringToFindHolger,ringWithHolger,takeHolgerUpstairs],focus:[32,60],path:[[24,93],[26,81],[29,72],[31,67]]},
   option:'Zu Holgers Elternhaus',walk:[420,294],anchor:'frontSteps',arrive:visitHolgersHome},
 pubYard:{title:'Hof hinterm Werner',path:'werner-hof.webp?v=236',
   image:'Gepflasterter Hof hinter der Kneipe mit zwei WC-Türen neben dem weißen Auto.',
   option:'Um die Kneipe in den Hof',anchor:'frontYard',arrive:visitPubYard},
 neighbors:{title:'Bei Idde und Toady',path:'idde-toady-haeuser.webp',
   image:'Zwei Nachbarhäuser im Abendlicht. Toady wohnt links, Idde rechts am Garten mit dem Blumenbalkon.',
   option:'Zu Idde und Toady',walk:[22,289],anchor:'frontStreet',arrive:visitNeighborHouses},
 timHome:{title:'Tims Elternhaus',path:'tims-elternhaus.webp',
   image:'Helles Wohnhaus mit dunklem Holzbalkon und Gartentor.',
   door:{actions:[ringAtTimsHome],focus:[30.6,69],path:[[40,94],[36,91],[32,87],[30.6,84.5]]},
   option:'Zu Tims Elternhaus',walk:[22,289],anchor:'frontStreet',arrive:visitTimsHome},
 patrickManuelHome:{title:'Patricks und Manuels Haus',path:'patrick-manuel-elternhaus.webp',
   image:'Weißes Haus mit dunklem Ziegeldach, gepflastertem Hof und Sprechanlage am Eingang.',
   door:{actions:[ringAtPatrickManuelHome],focus:[34,58],path:[[46,91],[39,81],[36,73],[34,70]]},
   option:'Zu Patrick und Manuel',walk:[22,289],anchor:'frontStreet',arrive:visitPatrickManuelHome},
};
const churchStreetRoute={title:'Kirchstraße · am Kaugummiautomaten',arrow:'↗',sign:'↗ Kirchstraße',
 hit:[273,284,103,32],walk:[312,287],anchor:'frontSteps',
 places:['youthClub','church','bushalle','raymundoHome','neighbors','michaelHome','timHome']};
const villageRoutes=[
 {title:'Bergauf',arrow:'↖',hit:[8,284,49,32],places:['gralle','fire','neighbors','timHome','patrickManuelHome','michaelHome','raymundoHome','kaiHome']},
 churchStreetRoute,
 {title:'Bergab',arrow:'↘',hit:[384,284,49,32],places:['bushalle','pitch','home','pubYard']},
];
const walletFindCash=500;
const gralleErrandCash=1000;

function canVisitVillagePlaces(place=null){
 const nightPitch=place===villagePlaces.pitch&&haschertFuelNightPitch();
 return (!pubClosedForNight()||nightPitch)&&gameStarted&&state.room==='street'&&!playerAsleep()&&!mustUseWc()&&
   !frontEntry.disabled&&frontDoorAt===null&&!eveningScenes.homeward&&playerStreetSick===null;
}
function villageRouteActions(){
 if(!canVisitVillagePlaces())return [];
 return villageRoutes.map(route=>[route.arrow+' '+route.title,()=>openVillageRoute(route)]);
}
function openVillageRoute(route=null){
 if(pubClosedForNight()&&villageDialog.open){
   if(currentVillagePlace===villagePlaces.pitch&&haschertFuelNightPitch()){returnToWernerStreet();return;}
   setVillageScene(playerName(),'Für heute reicht’s. Ich gehe heim.',homeDayLabel,finishDayHome);
   return;
 }
 if(!canVisitVillagePlaces()||villageRouteDialog.open)return;
 const fromVillage=villageDialog.open;
 if(route&&fromVillage)return;
 villageRouteTitle.textContent=route?.title??'Wohin weiter?';
 villageRouteChoices.replaceChildren();
 const add=(words,action)=>addButton(villageRouteChoices,words,()=>{
   villageRouteDialog.close();
   if(canVisitVillagePlaces())action();
 });
 if(fromVillage)add('Zum Werner',goToWernerFromVillage);
 for(const key of route?.places??new Set(villageRoutes.flatMap(({places})=>places))){
   const place=villagePlaces[key];
   if(place===currentVillagePlace)continue;
   add(!route&&place===villagePlaces.pubYard?'In Werners Hof':place.option,()=>{
     if(fromVillage)showVillagePlace(place,place.arrive,true);
     else walkToVillagePlace(place,place.arrive,route);
   });
 }
 villageRouteDialog.showModal();
}
function clickVillageRoute(x,y){
 const route=villageRoutes.find(({hit})=>hitRegion(hit,x,y));
 if(!route)return false;
 if(pubClosedForNight()&&haschertFuelNightPitch()&&villageErrandState('haschertkanister').step===2&&route.places.includes('pitch')){
   walkToVillagePlace(villagePlaces.pitch);
   return true;
 }
 if(!canVisitVillagePlaces())return false;
 openVillageRoute(route);
 return true;
}
function drawVillageArrows(){
 const nightOnly=pubClosedForNight();
 if(nightOnly&&(!haschertFuelNightPitch()||villageErrandState('haschertkanister').step!==2))return;
 for(const {hit:[x,y,w,h],arrow,sign,places} of villageRoutes){
   if(nightOnly&&!places.includes('pitch'))continue;
   box(x,y,w,h,'#30252d');
   outline(x,y,w,h,'#ce9e63');
   label(sign??arrow,x+w/2,y+(sign?20:23),'#ffe0a2',sign?10:19);
 }
}
function walkToVillagePlace(place,arrive=place.arrive,route=null){
 if(!canVisitVillagePlaces(place)||villageDialog.open)return;
 const show=()=>showVillagePlace(place,arrive);
 const walk=route?.walk??place.walk;
 if(walk)walkOnFloor(...walk,route?.anchor??place.anchor,show);
 else travel(place.anchor,show);
}
function showVillagePlace(place,arrive=place.arrive,fromVillage=false){
 if(villageDialog.open!==fromVillage)return;
 const yardAtFootOfStairs=place===villagePlaces.pubYard&&!fromVillage&&gameStarted&&state.room==='street'&&
   state.node==='frontYard'&&!playerAsleep();
 if(!canVisitVillagePlaces(place)&&!yardAtFootOfStairs)return;
 resetVillagePlace();
 currentVillagePlace=place;
 if(fromVillage)placeTim(place.anchor);
 const mayFest=place===villagePlaces.bushalle&&mayCartState().invited;
 villagePicture.toggleAttribute('data-may-fest',mayFest);
 villageTitle.textContent=place.title+' · '+(mayFest?(mayFestUnlocked()?'1. Mai':'Aufbau zum 1. Mai'):villageSeason());
 villageArt.src='./'+(mayFest?mayCartVenuePath:place.path);
 villageArt.alt=mayFest?'Die Bushalle mit offenen Toren, Lichterketten und Wimpeln. Links am Bordstein steht die Schießbude mit Wildschwein, Hase, Blumen und Schraubenziehern.':place.image;
 if(mayFest)document.querySelector('#village-season-art').hidden=true;
 else showVillageSeason(place);
 showMayCartCrew(mayFest&&!mayFestUnlocked());
 showMayFestVisitors(mayFest&&mayFestUnlocked());
 if(place===villagePlaces.youthClub){
   const paint=youthCrates.querySelector('canvas').getContext('2d');
   paint.clearRect(0,0,paint.canvas.width,paint.canvas.height);
   drawYouthCrates(paint,villageSeason()==='Winter');
 }
 villageClose.textContent=place===villagePlaces.pubYard?'Vorne herum':
   place===villagePlaces.pitch&&haschertFuelNightPitch()?'Zurück zu Hascherts Mofa':'Zum Werner';
 const arrivalPosition=place.door?.path[0]??place.playerAt;
 if(arrivalPosition)showVillageWalker(arrivalPosition);
 arrive();
 if(!fromVillage)villageDialog.showModal();
 else villageContinue.focus();
 refreshMayHallWc();
}
function resetVillagePlace(){
 currentVillagePlace=null;
 resetMayElekBooth();
 resetMayHallWc();
 resetMayFestPlayer();
 positionVillageSpeech(null);
 villagePicture.removeAttribute('data-may-fest');
 villagePicture.removeAttribute('data-may-hall');
 showMayCartCrew(false);
 showMayFestVisitors(false);
 churchInside=false;
 churchWine.hidden=true;
 if(churchUtterance){window.speechSynthesis?.cancel();churchUtterance=null;}
 bushalleSwing.hidden=true;
 bushalleBooth.hidden=true;
 bushalleTripSign.hidden=true;
 youthCrates.hidden=true;
 youthClubStream.hidden=true;
 clearTimeout(youthClubReliefTimer);
 youthClubReliefTimer=null;
 villageBushalle.hidden=true;
 villageItemPreview.hidden=true;
 cancelAnimationFrame(villageWalkFrame);
 clearTimeout(villagePauseTimer);
 villageWalkFrame=villagePauseTimer=null;
 villageWalkerPosition=null;
 villageWalkerFacing=1;
 villageWalker.hidden=true;
 clearVillageDoorFocus();
 resetGralleScene();
 resetFootballPitch();
 resetHolgersHome();
 resetPubYard();
 resetNeighborHouses();
 resetFamilyHomes();
}
function goToWernerFromVillage(){
 if(pubClosedForNight()&&currentVillagePlace===villagePlaces.pubYard&&haschertFuelWaiting()){walkAroundPubFront();return;}
 if(pubClosedForNight()&&currentVillagePlace===villagePlaces.pitch&&haschertFuelNightPitch()){returnToWernerStreet();return;}
 if(pubClosedForNight()){openVillageRoute();return;}
 if(currentVillagePlace===villagePlaces.pubYard)walkAroundPubFront();
 else returnToWernerStreet();
}
function returnToWernerStreet(){
 if(!villageDialog.open)return;
 villageDialog.close();
 placeTim('frontSteps');
 restorePubAudio();
 refresh();
 setActionMenu(streetOptions);
}
function focusVillageDoor(x,y){
 villagePicture.style.setProperty('--door-x',x+'%');
 villagePicture.style.setProperty('--door-y',y+'%');
 villagePicture.style.setProperty('--door-shift',((50-x)*.26)+'%');
 villagePicture.dataset.doorFocus='';
}
function clearVillageDoorFocus(){delete villagePicture.dataset.doorFocus;}
function showVillageWalker(position){
 villageWalker.src=outdoorPlayerSource();
 placeVillageWalker(position);
 villageWalker.hidden=false;
}
function placeVillageWalker([x,y],bob=0){
 if(villageWalkerPosition&&Math.abs(x-villageWalkerPosition[0])>.01){
   villageWalkerFacing=Math.sign(x-villageWalkerPosition[0]);
 }
 villageWalkerPosition=[x,y];
 villageWalker.style.left=x+'%';
 villageWalker.style.top=(y-bob)+'%';
 const height=currentVillagePlace===villagePlaces.bushalle&&mayFestUnlocked()?
   mayFestGuestHeight(y*.01*mayVisitorCanvas.height)*100/mayVisitorCanvas.height:
   (currentVillagePlace===villagePlaces.gralle?14:9)+(y-55)*.17;
 villageWalker.style.height=height+'%';
 villageWalker.style.transform='translate(-50%,-100%) scaleX('+villageWalkerFacing+')';
}
function walkAtVillagePlace(path,arrive=null){
 const visit=currentVillagePlace;
 const walk=walkPlan([villageWalkerPosition,...path],25);
 const start=performance.now();
 function step(now){
   if(!villageDialog.open||currentVillagePlace!==visit)return;
   const elapsed=Math.max(0,now-start)/1000;
   const moving=!villageReducedMotion.matches&&elapsed<walk.duration;
   placeVillageWalker(along(walk,moving?elapsed/walk.duration:1),moving?Math.abs(Math.sin(elapsed*21))*.45:0);
   if(moving)villageWalkFrame=requestAnimationFrame(step);
   else{
     villageWalkFrame=null;
     arrive?.();
   }
 }
 villageWalkFrame=requestAnimationFrame(step);
}
function finishVillageDoorVisit(pause=4000){
 clearTimeout(villagePauseTimer);
 villagePauseTimer=setTimeout(()=>{
   villagePauseTimer=null;
   const door=currentVillagePlace?.door;
   if(!villageDialog.open||!door)return;
   clearVillageDoorFocus();
   leoOnBalcony.hidden=true;
   walkAtVillagePlace(door.path.slice(0,-1).reverse());
 },pause);
}
function performVillageAction(action){
 if(!villageDialog.open||!action||villageWalkFrame!==null||youthClubReliefTimer!==null||mayHallWcTimer!==null)return;
 if(action===finishDayHome){action();return;}
 if(currentVillagePlace===villagePlaces.youthClub&&(action===useYouthClubWall||action===returnMcTwoBottle)){
   action();
   return;
 }
 if(currentVillagePlace===villagePlaces.pubYard&&(action===walkToPubYardMen||action===walkToPubYardWomen)){action();return;}
 if(!canVisitVillagePlaces(currentVillagePlace)){
   if(pubClosedForNight())openVillageRoute();
   return;
 }
 const door=currentVillagePlace?.door;
 if(!door?.actions.includes(action)){action();return;}
 const [x,y]=door.path.at(-1);
 const [startX,startY]=door.path[0];
 const fromStreet=Math.hypot(villageWalkerPosition[0]-startX,villageWalkerPosition[1]-startY)<1;
 clearTimeout(villagePauseTimer);
 setVillageScene(villageSpeaker.textContent,villageDialogue.textContent);
 walkAtVillagePlace(fromStreet?door.path.slice(1):[[x,y]],()=>{
   focusVillageDoor(...door.focus);
   action();
   if(action===takeHolgerUpstairs)return;
   const side=startX>=x?1:-1;
   walkAtVillagePlace([[x+side*7,y+2]],()=>{
     villageWalkerFacing=-side;
     placeVillageWalker(villageWalkerPosition);
   });
 });
}
function showVillageErrandActions(actions){
 villageErrandButtons.replaceChildren();
 for(const [label,action] of actions)addButton(villageErrandButtons,label,()=>performVillageAction(action));
}
function showVillageItem(asset,name){
 villageItemArt.src=questItemImage(asset);
 villageItemPreview.setAttribute('aria-label',name+' vergrößern');
 villageItemPreview.onclick=()=>openQuestItemDetail(asset,name);
 villageItemPreview.hidden=false;
}
function positionVillageSpeech(origin){
 if(origin){
   if(villageSpeech.parentNode!==villagePicture)villagePicture.append(villageSpeech);
   villageSpeech.dataset.origin=origin;
 }else if(villageSpeech.dataset.origin){
   delete villageSpeech.dataset.origin;
   villageItemPreview.before(villageSpeech);
 }
}
function setVillageScene(speaker,words,action='',next=null,alternative=null,extra=null,speechOrigin=null){
 villageItemPreview.hidden=true;
 showVillageErrandActions([]);
 positionVillageSpeech(speechOrigin);
 villageSpeech.hidden=!speaker&&!words;
 villageSpeaker.textContent=speaker;
 villageDialogue.textContent=words;
 villageAction.textContent=action;
 villageAction.hidden=!action;
 gralleDoor.hidden=next!==knockAtGralle;
 gralleWindow.hidden=gralleDoor.hidden;
 if(next===knockAtGralle)alternative=['Vorsichtig durchs Fenster schauen',peekIntoGralle];
 document.querySelector('#fire-board').hidden=currentVillagePlace!==villagePlaces.fire;
 fireStationBell.hidden=next!==ringAtFireStation;
 churchDoor.hidden=churchInside||next!==enterVillageChurch;
 villageAct=next;
 villageAlternative.textContent=alternative?.[0]??'';
 villageAlternative.hidden=!alternative;
 villageOtherAct=alternative?.[1]??null;
 villageExtra.textContent=extra?.[0]??'';
 villageExtra.hidden=!extra;
 villageExtraAct=extra?.[1]??null;
 bushalleSwing.hidden=currentVillagePlace!==villagePlaces.bushalle;
 const festivalOpen=!bushalleSwing.hidden&&mayFestUnlocked();
 bushalleSwing.setAttribute('aria-label',festivalOpen?'Schiffschaukel fahren':'Schiffschaukel ansehen');
 bushalleBooth.hidden=!festivalOpen;
 bushalleTripSign.hidden=bushalleSwing.hidden||festivalOpen;
 document.querySelector('#village-may-inventory').hidden=!festivalOpen;
 document.querySelector('#village-may-quests').hidden=!festivalOpen;
 refreshMayHallWc();
 if(!bushalleTripSign.hidden&&!bushalleTripPrint.hasAttribute('src')){
   bushalleTripPrint.src=bushalleTripPoster().toDataURL();
 }
 youthCrates.hidden=currentVillagePlace!==villagePlaces.youthClub;
 villageBushalle.hidden=!currentVillagePlace||currentVillagePlace===villagePlaces.bushalle||pubClosedForNight();
 holgerHomeDoor.hidden=next!==ringToFindHolger&&next!==ringWithHolger;
 timHomeBell.hidden=next!==ringAtTimsHome;
 patrickManuelHomeBell.hidden=next!==ringAtPatrickManuelHome;
 michaelHomeBell.hidden=next!==ringAtMichaelsHome;
 michaelBarnGate.hidden=michaelHomeBell.hidden;
 raymundoHomeBell.hidden=next!==ringAtRaymundosHome;
 kaiHomeBell.hidden=next!==ringAtKaisHome;
 hidePubYardControls();
}
document.querySelector('#village-may-quests').addEventListener('click',()=>document.querySelector('#quest-journal-open').click());
villageAction.addEventListener('click',()=>performVillageAction(villageAct));
villageAlternative.addEventListener('click',()=>performVillageAction(villageOtherAct));
villageExtra.addEventListener('click',()=>performVillageAction(villageExtraAct));
villageContinue.addEventListener('click',()=>openVillageRoute());
villageBushalle.addEventListener('click',goToBushalle);
villageClose.addEventListener('click',goToWernerFromVillage);
gralleWindow.addEventListener('click',()=>performVillageAction(peekIntoGralle));
gralleDoor.addEventListener('click',()=>villageAction.click());
fireStationBell.addEventListener('click',()=>villageAction.click());
churchDoor.addEventListener('click',()=>performVillageAction(enterVillageChurch));
bushalleSwing.addEventListener('click',()=>performVillageAction(useBushalleSwing));
bushalleBooth.addEventListener('click',()=>performVillageAction(()=>openMayFestGame('booth')));
bushalleTripSign.addEventListener('click',()=>performVillageAction(inspectBushalleTripPoster));
youthCrates.addEventListener('click',()=>performVillageAction(inspectYouthCrates));
villageDialog.addEventListener('close',()=>{
 if(!villageDialog.open)resetVillagePlace();
});
function visitBushalle(){
 showBushalleMemory(mayFestUnlocked()?'Der Bollerwagen ist fertig. Die Schiffschaukel und die Schießbude sind offen.':mayCartState().invited?
   'Die Tore sind offen, die Wimpel hängen und die Jungs warten schon auf den Bollerwagen.':
   'Das ist die Bushalle. Hier feiern wir jedes Jahr den Ersten Mai.');
}
function visitYouthClub(){
 discoverDetail('Ottos Jugendtreff');
 const words='Hier ist Otto’s Jugendtreff. Eine alkohol- und nikotinfreie Veranstaltung.\n\n'+
   'Na wunderbar. Fehlt bloß noch ein Verbot für gute Laune.';
 showYouthClubScene(playerName(),words);
}
function showYouthClubScene(speaker,words){
 const crate=ledger.stories.mcTwoCrate;
 setVillageScene(speaker,words,
   crate.holdingEmpty?'Leere Flasche zurück in den Kasten':'',
   crate.holdingEmpty?returnMcTwoBottle:null,
   ['McTwo-Kisten ansehen',inspectYouthCrates],['Hoch zur Kirche',walkUpToChurch],
   speaker===youthClubSpeaker?'youth-club':null);
 if(mustUseWc())showVillageErrandActions([['An die Mauer pinkeln',useYouthClubWall]]);
}
function atYouthClub(){
 return villageDialog.open&&currentVillagePlace===villagePlaces.youthClub&&gameStarted&&
   state.room==='street'&&!playerAsleep();
}
function drinkMcTwo(){
 if(!atYouthClub()||!canVisitVillagePlaces(villagePlaces.youthClub))return;
 const crate=ledger.stories.mcTwoCrate;
 if(crate.holdingEmpty||crate.drunk>=mcTwoBottleCount)return;
 crate.drunk++;
 crate.holdingEmpty=true;
 recordPlayerDrink(20);
 recordPlayerFluid(330);
 progressConsumption('mctwo',330);
 storeLedger();
 showYouthClubScene(playerName(),mustUseWc()?
   'Jetzt muss ich schiffen. Da drüben ist die Mauer.':
   'Das McTwo ist leer. Die Flasche kommt zurück in den Kasten.');
}
function returnMcTwoBottle(){
 if(!atYouthClub())return;
 const crate=ledger.stories.mcTwoCrate;
 if(!crate.holdingEmpty)return;
 crate.holdingEmpty=false;
 playActionSound('./glas-abstellen.wav',.84);
 const empty=crate.drunk===mcTwoBottleCount;
 if(empty)progressAchievement('Alle 20 McTwo-Flaschen ausgetrunken',30,true,false);
 else storeLedger();
 showYouthClubScene(youthClubSpeaker,empty?
   'Isch hab disch genau gesehn du Blitz du elender!':'Isch da wer?');
}
function useYouthClubWall(){
 if(!atYouthClub()||!mustUseWc()||villageWalkFrame!==null||youthClubReliefTimer!==null)return;
 showVillageWalker(villageWalkerPosition??[65,87]);
 prepareRoomAudio();
 walkAtVillagePlace([[74,88],[81,87]],()=>{
   const picture=villagePicture.getBoundingClientRect();
   const actor=villageWalker.getBoundingClientRect();
   const hipX=actor.left+actor.width*.58;
   const hipY=actor.top+actor.height*.57;
   youthClubStream.style.left=((hipX-picture.left)/picture.width*100)+'%';
   youthClubStream.style.top=((hipY-picture.top)/picture.height*100)+'%';
   youthClubStream.hidden=false;
   playRoomSound('./pissoir-strahl.wav',0,.28,1,.95);
   youthClubReliefTimer=setTimeout(()=>{
     youthClubReliefTimer=null;
     youthClubStream.hidden=true;
     if(!atYouthClub())return;
     ledger.bladder=0;
     nextBladderWarning=0;
     progressRoutineAction('wc');
     storeLedger();
     showYouthClubScene(playerName(),'So. Das musste raus.');
   },950);
 });
}
function inspectYouthCrates(){
 const crate=ledger.stories.mcTwoCrate;
 const remaining=mcTwoBottleCount-crate.drunk;
 const caption=remaining===0?'Im Kasten stehen nur noch leere Flaschen.':
   remaining+' von '+mcTwoBottleCount+' Flaschen sind noch voll.';
 const action=crate.holdingEmpty?['Leere Flasche zurück in den Kasten',returnMcTwoBottle]:
   remaining>0&&!mustUseWc()?['McTwo trinken',drinkMcTwo]:null;
 openQuestItemDetail(youthCratesCloseup,'Zehn McTwo-Kisten',caption,action,'Zwei Stapel McTwo-Kästen mit grünen Flaschen und gelben Etiketten',
   {speaker:playerName(),words:'Hmmmm, McTwo. Das haben wir getrunken, bevor wir Alkohol trinken durften.'},
   mustUseWc()?['An die Mauer pinkeln',useYouthClubWall]:null);
}
function youthCratesCloseup(){
 const art=document.createElement('canvas');
 art.width=256;
 art.height=187;
 const p=art.getContext('2d');
 p.fillStyle='#59463e';
 p.fillRect(0,0,art.width,art.height);
 const winter=villageSeason()==='Winter';
 if(villageArt.naturalWidth){
   const background=winter?villageSeasonArt(villageArt,'youthClub'):villageArt;
   const width=background.naturalWidth??background.width,height=background.naturalHeight??background.height;
   p.drawImage(background,width*.54,height*.65,width*.36,height*.35,0,0,art.width,art.height);
 }
 p.fillStyle='#31271f30';
 p.fillRect(0,0,art.width,art.height);
 const stackStep=43;
 for(const [x,y,crate] of [[-86,35,null],[60,47,ledger.stories.mcTwoCrate]]){
   for(let level=youthCratesPerStack-1;level>=0;level--){
     drawMcTwoCrateDetail(p,x,y+level*stackStep,level===0,winter,crate);
   }
 }
 const canvas=document.createElement('canvas');
 canvas.width=art.width*3;
 canvas.height=art.height*3;
 const output=canvas.getContext('2d');
 output.imageSmoothingEnabled=false;
 output.drawImage(art,0,0,canvas.width,canvas.height);
 return canvas.toDataURL();
}
function walkUpToChurch(){
 showVillagePlace(villagePlaces.church,visitVillageChurch,true);
}
function visitVillageChurch(){
 discoverDetail('Rimhorner Kirche');
 const name=playerName();
 const memory=name==='Raymundo'?
   'Hier wurdet ihr konfirmiert. Die Lizenz zum Alkohol gab’s von Schott’s Inge. Ich bin katholisch. Meine Firmung war in einer anderen Kirche.':
   'Hier wurden wir konfirmiert. Die Lizenz zum Alkohol gab’s von Schott’s Inge.';
 setVillageScene(name,memory,
   'In die Kirche gehen',enterVillageChurch,
   ['Runter zum Jugendtreff',()=>showVillagePlace(villagePlaces.youthClub,visitYouthClub,true)]);
}
function speakFromChurchTower(words){
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance||externalGameMusic&&!externalAudioCanMix())return;
 const voices=window.speechSynthesis.getVoices();
 const german=voices.find(voice=>voice.localService&&voice.lang.toLowerCase()==='de-de')??
   voices.find(voice=>voice.localService&&voice.lang.toLowerCase().startsWith('de'));
 if(voices.length&&!german)return;
 if(churchUtterance)window.speechSynthesis.cancel();
 const utterance=new window.SpeechSynthesisUtterance(words);
 utterance.lang='de-DE';
 if(german)utterance.voice=german;
 utterance.volume=.52;
 utterance.rate=.92;
 utterance.onend=utterance.onerror=()=>{
   if(churchUtterance===utterance)churchUtterance=null;
 };
 churchUtterance=utterance;
 window.speechSynthesis.speak(utterance);
}
function exitVillageChurch(){
 showVillagePlace(villagePlaces.church,visitVillageChurch,true);
}
function showChurchInterior(speaker,words,action='',next=null){
 setVillageScene(speaker,words,action,next,['Kirche verlassen',exitVillageChurch],null,
   speaker===churchTowerSpeaker?'church-tower':null);
 const done=villageErrandState('messwein').step===villageErrandFinished;
 churchWine.hidden=!done;
 if(done&&!churchWine.hasAttribute('src'))churchWine.src=messweinBottleArt(true);
}
function enterVillageChurch(){
 if(currentVillagePlace!==villagePlaces.church||churchInside)return;
 churchInside=true;
 clearVillageDoorFocus();
 showVillageWalker([42,94]);
 document.querySelector('#village-season-art').hidden=true;
 villageTitle.textContent='In der Rimhorner Kirche';
 villageArt.src='./rimhorner-kirche-innen.webp';
 villageArt.alt='Kirchenraum mit Orgel, Taufstein und rotbraunem Steinboden.';
 showChurchInterior('','','Bei Inge klingeln',ringAtVillageChurch);
}
function ringAtVillageChurch(){
 if(currentVillagePlace!==villagePlaces.church||!churchInside)return;
 playDoorbell();
 const {step}=villageErrandState('messwein');
 if(step===0){
   const [label,accept]=openVillageErrandActions('Schott’s Inge')[0];
   const words=churchVoice+' Der Werner hat ihn sich ausgeliehen, weil ihm der Rotwein ausgegangen ist. Fragst du ihn, ob er ihn zurückbringt?';
   showChurchInterior(churchTowerSpeaker,words,label,()=>{
     accept();
     showChurchInterior(churchTowerSpeaker,villageErrands.messwein.steps[0].line);
   });
   speakFromChurchTower(churchVoice);
 }else if(step===3){
   const [label,leave]=openVillageErrandActions('Kirche')[0];
   const words='Stell den Wein einfach unten auf den Boden. Ich hab hier oben beide Hände voll.';
   showChurchInterior(churchTowerSpeaker,words,label,leave);
   speakFromChurchTower(words);
 }else{
   const words=step===villageErrandFinished?'Die Flasche steht noch da, wo ich sie abgestellt hab.':
     'Oben im Turm hört man Inge mit der Bürste an der Glocke schrubben.';
   showChurchInterior(playerName(),words);
 }
}
function leaveChurchWine(){
 if(currentVillagePlace!==villagePlaces.church||!churchInside||
   !moveVillageErrand('messwein',3,villageErrandFinished))return;
 playRoomSound('./glas-abstellen.wav',0,.52);
 showChurchInterior(playerName(),'Eine Flasche Rotwein am Boden, eine blitzblanke Glocke oben. Der Pfarrer kann kommen.');
}
const bushalleTirePosterBounds=[122,7,46,57];
function inspectBushalleWineTires(stack='loose'){
 if(currentVillagePlace!==villagePlaces.bushalle||villageErrandState('messwein').step!==2)return;
 const secured=stack==='wedged';
 const fallen=stack==='fallen';
 const words=secured?'Der Türkeil sitzt. Jetzt komm ich an die Flasche, wenn ich sie vorsichtig am Hals rausziehe.':
   fallen?'RUMMS! Na prima. Jetzt weiß das halbe Dorf, dass hier noch aufgeräumt werden muss. Die Flasche ist heil.':
     'Da hinten steckt die Flasche. Der oberste Reifen sitzt schief. Daneben liegt ein alter Türkeil. Wenn ich einfach ziehe, kommt mir der ganze Stapel entgegen.';
 const action=secured?['Die Flasche vorsichtig herausziehen',findBushalleWine]:
   fallen?['Die Reifen wieder aufstapeln',()=>inspectBushalleWineTires()]:
     ['Den Stapel mit dem Türkeil sichern',()=>inspectBushalleWineTires('wedged')];
 const alternative=stack==='loose'?['Einfach an der Flasche ziehen',()=>{
   playRoomSound('./tuerklopfen.wav',0,.62,.72);
   playRoomSound('./tuerklopfen.wav',.18,.44,.61);
   inspectBushalleWineTires('fallen');
 }]:null;
 openQuestItemDetail(()=>bushalleWineTireArt(stack),'Hinterm Ausschanktisch','',action,
   fallen?'Alte Reifen liegen vor der unbeschädigten Rotweinflasche am Boden.':
     'Hinter drei großen Busreifen steht eine Rotweinflasche. Vorn liegt der hölzerne Türkeil, an der Wand hängt das Südtirol-Plakat.',
   {speaker:playerName(),words},alternative,null,{
     label:'Südtirol-Plakat ansehen',
     bounds:bushalleTirePosterBounds.map((value,i)=>value/(i%2===0?180:120)),
     open:()=>inspectBushalleTripPoster(()=>inspectBushalleWineTires(stack)),
   });
}
function bushalleWineTireArt(stack){
 const art=document.createElement('canvas');
 art.width=720;
 art.height=480;
 const p=art.getContext('2d');
 p.scale(4,4);
 p.fillStyle='#594239';
 p.fillRect(0,0,180,120);
 if(villageArt.naturalWidth){
   const image=villageSeason()==='Winter'?villageSeasonArt(villageArt,'bushalle'):villageArt;
   const width=image.naturalWidth??image.width,height=image.naturalHeight??image.height;
   p.drawImage(image,width*.66,height*.36,width*.34,height*.42,0,0,180,120);
 }
 p.fillStyle='#20171545';
 p.fillRect(0,0,180,120);
 p.fillStyle='#281e1aa0';
 p.fillRect(124,9,47,58);
 p.drawImage(bushalleTripPoster(),...bushalleTirePosterBounds);
 const ellipse=(color,x,y,rx,ry)=>{
   p.beginPath();
   p.ellipse(x,y,rx,ry,0,0,Math.PI*2);
   p.fillStyle=color;
   p.fill();
 };
 function tire(x,y){
   ellipse('#241a1baa',x+2,y+17,37,5);
   ellipse('#202126',x,y+8,37,15);
   ellipse('#474348',x,y+1,37,14);
   ellipse('#373439',x,y,34,12);
   ellipse('#1a181d',x,y,22,8);
   ellipse('#635655',x,y+4,20,5);
   p.fillStyle='#635d5a';
   for(let tread=-30;tread<=30;tread+=5){
     const edge=Math.floor(tread*tread/162);
     p.fillRect(x+tread,y+13-edge,2,5);
     p.fillRect(x+tread-1,y+15-edge,4,1);
   }
 }
 p.save();
 p.translate(103,64);
 p.scale(.42,.42);
 p.translate(-66,-10);
 drawMessweinBottle(p);
 p.restore();
 const positions=stack==='fallen'?[[28,100],[80,102],[143,101]]:
   [[65,95],[65,75],[stack==='wedged'?65:60,55]];
 for(const [x,y] of positions)tire(x,y);
 const [x,y]=stack==='wedged'?[89,114]:[121,103];
 p.beginPath();
 p.moveTo(x,y);
 p.lineTo(x+17,y);
 p.lineTo(x+16,y-7);
 p.closePath();
 p.fillStyle='#a97b46';
 p.fill();
 p.fillStyle='#d5aa6b';
 p.fillRect(x+10,y-4,5,1);
 return art.toDataURL();
}
let bushalleTripPosterArt;
function bushalleTripPoster(){
 if(bushalleTripPosterArt)return bushalleTripPosterArt;
 const art=document.createElement('canvas');
 art.width=460;
 art.height=570;
 const p=art.getContext('2d');
 p.scale(2,2);
 const fill=(color,x,y,w,h)=>{p.fillStyle=color;p.fillRect(x,y,w,h);};
 const print=(color,font,words,x,y,align='left')=>{
   p.fillStyle=color;
   p.textAlign=align;
   p.font=font;
   p.fillText(words,x,y);
 };
 const wheel=(color,x,y,radius)=>{
   p.beginPath();
   p.arc(x,y,radius,0,Math.PI*2);
   p.fillStyle=color;
   p.fill();
 };
 fill('#543c29',0,0,230,285);
 fill('#efe0b5',3,3,224,279);
 fill('#b6925d',7,7,216,271);
 fill('#f7eaca',8,8,214,269);
 fill('#263c4b',11,11,208,60);
 fill('#daab62',11,69,208,2);
 print('#f7e7bf','bold 12px Georgia, serif','BUSREISE NACH',115,34,'center');
 print('#ffedc5','bold 27px Georgia, serif','SÜDTIROL',115,62,'center');
 fill('#bfcfd0',11,72,208,70);
 for(const [x,y,w,h] of [[11,105,19,28],[20,97,32,31],[30,88,18,40],[43,94,17,34],
   [56,103,34,26],[80,96,23,32],[93,85,17,39],[102,79,15,45],[116,87,19,37],
   [129,95,20,33],[143,100,26,29],[165,91,14,39],[178,85,10,46],[185,92,16,39],[198,101,21,30]]){
   fill('#7e9d99',x,y,w,h);
 }
 for(const [x,y,w] of [[31,89,13],[37,93,13],[105,80,10],[101,85,19],[109,89,14],[178,86,9],[174,90,17]]){
   fill('#edf0db',x,y,w,4);
 }
 fill('#52675d',11,126,208,16);
 fill('#4b5150',34,132,162,5);
 fill('#ded7b5',39,103,145,22);
 fill('#f9efce',43,100,132,4);
 fill('#f9efce',174,105,13,16);
 fill('#283d49',46,107,117,11);
 for(let x=50;x<158;x+=16){
   fill('#577783',x,109,12,7);
   fill('#a5b9b4',x,109,12,1);
 }
 fill('#456674',168,108,11,11);
 fill('#3c5965',180,109,5,10);
 fill('#a44537',39,120,148,5);
 fill('#d7b27a',41,125,145,5);
 fill('#f5df8b',184,123,4,3);
 fill('#91392f',39,122,3,4);
 fill('#f7eaca',76,118,78,11);
 print('#263c4b','bold 7.7px sans-serif','Omnibus Friedrich',115,126,'center');
 for(const x of [65,159]){
   wheel('#25313a',x,130,8);
   wheel('#7e827a',x,130,4);
   wheel('#d9ccaa',x,130,2);
 }
 fill('#a44537',11,143,208,37);
 print('#fff0cb','bold 12px sans-serif','1 WOCHE WASSER UND BROT',115,156,'center');
 print('#fff0cb','bold 18px Georgia, serif','199 DM',115,175,'center');
 print('#293d48','bold 10px sans-serif','TEILNEHMERLISTE',20,195);
 for(let i=0;i<8;i++){
   const y=204+i*9;
   fill('#ae966e',19,y+1,190,1);
 }
 for(const [i,name] of ['Ellek','Ralfi','Schuhbeddsches'].entries()){
   print('#364858','italic 10px Georgia, serif',name,23,204+i*9);
 }
 for(const [x,y] of [[13,13],[215,13],[13,274],[215,274]])fill('#ad8755',x,y,2,2);
 bushalleTripPosterArt=art;
 return art;
}
function inspectBushalleTripPoster(back=null){
 if(atMayFest())return;
 const action=back?['Zurück zu den Reifen',back]:null;
 openQuestItemDetail(()=>bushalleTripPoster().toDataURL(),'Busreise nach Südtirol','',action,
   'Plakat mit einem Reisebus von Omnibus Friedrich vor den Alpen. Eine Woche Wasser und Brot für 199 DM. Teilnehmer: Ellek, Ralfi, Schuhbeddsches und fünf freie Zeilen.');
}
function findBushalleWine(){
 if(currentVillagePlace!==villagePlaces.bushalle||!moveVillageErrand('messwein',2,3))return;
 showBushalleMemory('Die Flasche ist noch zu. Auf dem Zettel steht „1. Mai · Reserve“. Die Reifen können hierbleiben. Die müssen nicht auch noch zur Messe.');
 showVillageItem(villageErrands.messwein.asset,villageErrands.messwein.item);
}
function messweinBottleArt(floorProp=false){
 const art=document.createElement('canvas');
 art.width=floorProp?51:264;
 art.height=floorProp?108:240;
 const p=art.getContext('2d');
 const fill=(color,x,y,w,h)=>{p.fillStyle=color;p.fillRect(x,y,w,h);};
 if(floorProp){
   p.translate(-41,-7);
   fill('#251b2166',41,106,51,5);
 }else{
   p.scale(2,2);
   fill('#392b30',0,0,132,120);
   fill('#564043',0,96,132,24);
   fill('#67474a',0,97,132,2);
   fill('#2b2025',32,108,71,5);
 }
 drawMessweinBottle(p);
 return art.toDataURL();
}
function drawMessweinBottle(p){
 const fill=(color,x,y,w,h)=>{p.fillStyle=color;p.fillRect(x,y,w,h);};
 fill('#191d1b',58,10,16,30);
 fill('#52613e',60,16,10,23);
 fill('#928152',59,9,14,9);
 fill('#b7a16b',60,10,11,2);
 fill('#1d2b24',54,38,24,8);
 fill('#263d2c',49,43,34,8);
 fill('#202d25',46,49,40,59);
 fill('#4b593b',50,49,7,55);
 fill('#394334',76,51,6,54);
 fill('#76825b',51,48,3,14);
 fill('#3d3128',47,100,38,6);
 fill('#e0c58d',47,61,38,28);
 fill('#f2dcab',49,62,34,3);
 fill('#a38a59',48,87,36,2);
 p.fillStyle='#653a34';
 p.textAlign='center';
 p.font='bold 7px sans-serif';
 p.fillText('1. MAI',66,73);
 p.font='5px sans-serif';
 p.fillText('ROTWEIN',66,82);
}
const mcTwoLetters=[
 ['10001','11011','10101','10001','10001'],
 ['000','011','100','100','011'],
 ['11111','00100','00100','00100','00100'],
 ['00000','10001','10101','10101','01010'],
 ['000','010','101','101','010'],
];
const mcTwoCaptionGlyphs={
 B:['110','101','110','101','110'],
 i:['1','0','1','1','1'],
 e:['000','010','101','110','011'],
 r:['000','101','110','100','100'],
 m:['00000','11010','10101','10101','10101'],
 x:['000','101','010','101','101'],
 g:['000','011','101','011','001','110'],
 t:['010','111','010','010','011'],
 ä:['101','000','011','101','011'],
 n:['000','110','101','101','101'],
 k:['100','101','110','101','101'],
};
function drawMcTwoCrateDetail(p,x,y,stocked,winter,crate){
 const fill=(color,left,top,width,height)=>{
   p.fillStyle=color;
   p.fillRect(x+left,y+top,width,height);
 };
 function bottle(left,top,back,empty=false){
   const glass=back?'#637d3e':'#87a94f';
   fill('#202b1c',left+4,top+2,8,16);
   fill('#42582e',left+5,top+3,6,16);
   fill(glass,left+6,top+4,2,15);
   fill('#aec06a',left+6,top+5,1,7);
   fill('#242d1f',left+3,top,10,3);
   fill(empty?'#81995d':'#d2b360',left+3,top,10,2);
   fill(empty?'#30452b':'#f1d98a',left+5,top,6,1);
   fill(empty?'#64824c':'#a68b43',left+4,top+2,8,1);
   fill('#293b24',left+2,top+16,12,18);
   fill('#435e32',left+1,top+20,14,13);
   fill(glass,left+2,top+20,3,13);
   fill('#aec06a',left+3,top+20,1,6);
   fill('#b79b50',left+1,top+23,14,7);
   fill('#e5cb70',left+2,top+22,12,7);
   fill('#f2dc8b',left+4,top+21,8,2);
   fill('#52643a',left+4,top+25,8,1);
   fill('#627443',left+6,top+27,4,1);
 }
 // The far rim and pockets sit behind the bottles.
 for(let row=0;row<20;row++){
   fill('#293e2d',21-row,row,111,1);
   fill('#15261e',24-row,row+3,105,1);
 }
 fill('#a3a776',22,0,110,1);
 fill('#4c6243',21,1,112,3);
 if(winter&&stocked){
   fill('#a6bac7',21,0,112,2);
   fill('#e5edf1',24,-1,47,2);
   fill('#d7e5ed',73,0,46,2);
   fill('#eef3f6',120,-1,12,2);
 }
 if(stocked&&crate){
   const remaining=mcTwoBottleCount-crate.drunk;
   for(let slot=0;slot<mcTwoBottleCount;slot++){
     if(crate.holdingEmpty&&slot===remaining)continue;
     const row=Math.floor(slot/7),col=slot%7;
     bottle(23-row*7+col*15,-38+row*11+(col%2),row<2,slot>=remaining);
   }
 }else if(stocked){
   for(let i=0;i<6;i++)bottle(24+i*17,-28+(i%2),true);
   for(let i=0;i<6;i++)bottle(8+i*17,-16+(i%2),false);
 }
 // Stepped edges keep the side and its recessed grip on the pixel grid.
 for(let col=0;col<23;col++){
   const shift=Math.floor(col*4/5);
   fill('#24382a',111+col,18-shift,1,43);
   fill('#56694a',111+col,20-shift,1,2);
   fill('#314933',111+col,24-shift,1,26);
   if(col>3&&col<20){
     fill('#1d2b23',111+col,27-shift,1,7);
     fill('#6d8057',111+col,34-shift,1,1);
   }
   if(col%5===3)fill('#516348',111+col,39-shift,2,14);
   fill('#667454',111+col,55-shift,1,1);
 }
 fill('#24362a',0,18,112,43);
 fill('#61754c',2,19,108,39);
 fill('#91a474',3,19,107,2);
 if(winter&&stocked){
   fill('#a6bac7',2,18,108,2);
   fill('#e0eaf0',5,17,28,2);
   fill('#e7eff3',39,18,45,1);
   fill('#e0eaf0',88,17,20,2);
 }
 fill('#405739',4,23,104,10);
 fill('#1d2c24',41,24,30,7);
 fill('#87996a',42,31,28,1);
 for(const left of [8,17,26,78,87,96]){
   fill('#2b402e',left,24,6,7);
   if(stocked)fill('#8b8050',left+1,26,4,3);
 }
 fill('#344b35',2,35,6,19);
 fill('#819165',3,35,1,16);
 fill('#394f38',104,35,6,19);
 fill('#78875e',105,35,1,16);
 fill('#344b35',8,55,96,2);
 fill('#869368',3,57,106,1);
 fill('#213428',3,59,108,2);
 for(const [left,top,width] of [[4,21,6],[9,56,4],[97,22,6],[104,51,3],[16,57,2],[96,56,5]]){
   fill('#ada37a',left,top,width,1);
 }
 fill('#a28849',11,34,90,22);
 fill('#e3ce83',13,35,86,20);
 fill('#f1dc94',17,35,78,1);
 fill('#cfb26b',13,54,84,1);
 const logoScale=2;
 let letterX=32;
 for(const letter of mcTwoLetters){
   letter.forEach((row,dy)=>[...row].forEach((pixel,dx)=>{
     if(pixel==='1')fill('#2f4d31',letterX+dx*logoScale,36+dy*logoScale,logoScale,logoScale);
   }));
   letterX+=(letter[0].length+1)*logoScale;
 }
 const caption=[...'Biermixgetränk'].map(letter=>mcTwoCaptionGlyphs[letter]);
 const captionWidth=caption.reduce((width,glyph)=>width+glyph[0].length+1,-1);
 letterX=56-Math.floor(captionWidth/2);
 for(const glyph of caption){
   glyph.forEach((row,dy)=>[...row].forEach((pixel,dx)=>{
     if(pixel==='1')fill('#344b31',letterX+dx,48+dy,1,1);
   }));
   letterX+=glyph[0].length+1;
 }
}
function drawYouthCrates(p,winter){
 const fill=(color,x,y,w,h)=>{p.fillStyle=color;p.fillRect(x,y,w,h);};
 const stacks=[[6,12],[53,18]];
 const crateStep=21;
 function drawBottle(x,y,backRow){
   fill('#202b1b',x+2,y,4,8);
   fill(backRow?'#475d32':'#668345',x+3,y+1,2,7);
   fill('#a68b43',x+1,y,6,2);
   fill('#dfc675',x+2,y,4,1);
   fill('#263d28',x+1,y+7,6,8);
   fill('#75954c',x+2,y+7,2,6);
   fill('#d7ba54',x+1,y+10,5,3);
   fill('#eed987',x+2,y+10,3,1);
   fill('#576336',x+2,y+12,3,1);
 }
 function drawCrate(x,y,stocked){
   // The back rim recedes into the courtyard. The front sits above the bottle pockets.
   for(let row=0;row<8;row++){
     fill('#314532',x+8-row,y+row,32,1);
     fill('#6d8050',x+8-row,y+row,1,1);
     fill('#202d23',x+39-row,y+row+1,1,18);
   }
   fill('#18291f',x+7,y+2,29,5);
   fill('#889760',x+9,y,30,1);
   if(stocked){
     for(let bottle=0;bottle<4;bottle++)drawBottle(x+6+bottle*7,y-9,true);
     for(let bottle=0;bottle<4;bottle++)drawBottle(x+2+bottle*7,y-5,false);
   }
   for(let row=0;row<8;row++){
     fill('#41563a',x+32+row,y+7-row,1,19);
     fill('#283d2d',x+32+row,y+10-row,1,3);
     fill('#728254',x+32+row,y+22-row,1,1);
     if(row%3===1)fill('#516645',x+32+row,y+14-row,1,7);
   }
   fill('#233527',x,y+7,33,20);
   fill('#566d44',x+1,y+8,31,17);
   fill('#889962',x+2,y+8,29,1);
   if(winter&&stocked){
     fill('#a6bac7',x+1,y+7,31,1);
     fill('#e0eaf0',x+2,y+6,10,1);
     fill('#e0eaf0',x+21,y+6,10,1);
   }
   fill('#304532',x+3,y+10,27,6);
   fill('#1e3024',x+12,y+11,9,3);
   fill('#748753',x+13,y+14,7,1);
   for(const bottleX of [5,23]){
     fill('#233528',x+bottleX,y+11,5,4);
     if(stocked)fill('#ad954e',x+bottleX+1,y+12,3,2);
   }
   fill('#bbaa58',x+3,y+17,28,7);
   fill('#e5d080',x+4,y+17,26,1);
   fill('#ebd57d',x+4,y+18,26,5);
   let letterX=x+5;
   for(const letter of mcTwoLetters){
     letter.forEach((row,dy)=>[...row].forEach((pixel,dx)=>{
       if(pixel==='1')fill('#34472c',letterX+dx,y+18+dy,1,1);
     }));
     letterX+=letter[0].length+1;
   }
   fill('#748858',x+1,y+24,31,1);
   fill('#354a34',x+1,y+25,30,1);
   fill('#a4a775',x+1,y+16,2,1);
   fill('#6c7849',x+30,y+22,2,1);
 }
 for(const [x,y] of stacks){
   const ground=y+(youthCratesPerStack-1)*crateStep+26;
   fill('#332b2370',x-2,ground,43,4);
   fill('#29231db0',x+1,ground,34,2);
 }
 for(const [x,y] of stacks){
   for(let level=youthCratesPerStack-1;level>=0;level--){
     drawCrate(x,y+level*crateStep,level===0);
   }
 }
}
function canGoToBushalle(){
 if(state.room==='street')return canVisitVillagePlaces(villagePlaces.bushalle);
 return gameStarted&&['ground','basement'].includes(state.room)&&!pubClosedForNight()&&
   !playerAsleep()&&!mustUseWc()&&!eveningScenes.homeward;
}
function goToBushalle(){
 if(!canGoToBushalle()||currentVillagePlace===villagePlaces.bushalle)return;
 const place=villagePlaces.bushalle;
 if(villageDialog.open)showVillagePlace(place,place.arrive,true);
 else if(state.room==='street')walkToVillagePlace(place);
 else if(state.room==='ground')leavePub(goToBushalle);
 else travel('landing',()=>{
   returnToPubYard();
   if(villageDialog.open)goToBushalle();
 });
}
function showBushalleMemory(words){
 const festivalOpen=mayFestUnlocked();
 setVillageScene(playerName(),words,festivalOpen?'Schiffschaukel fahren':'Schiffschaukel ansehen',
   useBushalleSwing,festivalOpen?['An der Schießbude spielen',()=>openMayFestGame('booth')]:
     ['An das Maifest denken',recallBushalleMayDay],openVillageErrandActions('Bushalle')[0]);
 showVillageErrandActions([...mayCartBushalleActions(),festivalOpen?['Leute ansprechen',()=>openFestivalContacts('may')]:
   ['Südtirol-Plakat ansehen',inspectBushalleTripPoster],...(festivalOpen?[...mayElekBoothAction(),['In die Festhalle gehen',openFestivalHall]]:[])]);
}
function refreshMayFestVenue(){
 if(currentVillagePlace!==villagePlaces.bushalle)return;
 showMayCartCrew(false);
 showMayFestVisitors(true);
 if(villageWalkerPosition)placeVillageWalker(villageWalkerPosition);
 villageTitle.textContent=villagePlaces.bushalle.title+' · 1. Mai';
 showBushalleMemory('Der Bollerwagen ist fertig. Die Schiffschaukel und die Schießbude sind offen.');
}
function useBushalleSwing(){
 if(mayFestUnlocked()){openMayFestGame('swing');return;}
 discoverDetail('Schiffschaukel');
 showBushalleMemory('Da war doch was mit em Schuhbeddsches Marco am Ersten Mai. Werner weiß bestimmt noch, wie das mit der Schiffschaukel ausgegangen ist.');
}
function recallBushalleMayDay(){
 showBushalleMemory('Am Ersten Mai steht draußen die Schießbude, und drinnen in der Bushalle ist Fest mit Musik. Da kommen die Leute von überall her. Das Fest wird’s immer geben.');
}
function visitFireStation(){
 const wallet=ledger.stories.fireStationWallet;
 const canRing=!wallet||hasFireKey()||keepsakeFireStationAction()||fireBellActions().length>0||openVillageErrandActions('Jugendwart').length>0;
 const practice=ledger.stories.edwin.practice;
 setVillageScene(playerName(),wallet?'Hier hab ich meinen Geldbeutel wiederbekommen.':'Im Feuerwehrhaus brennt noch Licht. Vielleicht ist jemand da.',
   canRing?'Am Feuerwehrhaus klingeln':'',canRing?ringAtFireStation:null,['Schaukasten ansehen',inspectFireBoard],
   practice==='invited'?['Zur ersten Feuerwehrübung',openFirePractice]:
   practice==='done'?['TSF-W ansehen',viewFirePracticeTruck]:null);
 const lockers=fireLockerVisitAction();
 if(lockers)showVillageErrandActions([lockers]);
}
function ringAtFireStation(){
 playDoorbell(.85);
 const wallet=(questAccess('geldbeutel')||ledger.stories.fireBoardRead)&&!ledger.stories.fireStationWallet;
 const actions=[
   wallet?['Am Helmregal nachsehen',inspectYouthHelmets]:null,
   hasFireKey()?['Nach dem alten Schlüssel fragen',askFireStationAboutKey]:null,
   keepsakeFireStationAction(),
 ].filter(Boolean);
 const [primary,alternative,extra]=actions;
 setVillageScene('Jugendwart',wallet?'Ei, guck mal bei den Jugendhelmen im Flur. Da lag nach der Übung was.':'Ei, was gibt’s?',
   primary?.[0],primary?.[1],alternative,extra);
 showVillageErrandActions([...fireBellActions(),...openVillageErrandActions('Jugendwart')]);
}
function collectFireStationWallet(){
 if((!questAccess('geldbeutel')&&!ledger.stories.fireBoardRead)||ledger.stories.fireStationWallet)return;
 ledger.stories.fireStationWallet=true;
 changeCash(walletFindCash,'frontStreet');
 unlockSecret('feuerwehrgeldbeutel',false);
 storeLedger();
 setVillageScene(playerName(),'Mein Geldbeutel vom Jugendfeuerwehrabend! Der Fünfer ist auch noch drin. +'+mark(walletFindCash)+' · +'+questRewardXp('geldbeutel')+' XP · +1 Skillpunkt',
   hasFireKey()?'Nach dem alten Schlüssel fragen':'Noch mal klingeln',hasFireKey()?askFireStationAboutKey:ringAtFireStation,
   keepsakeFireStationAction());
 showVillageItem('feuerwehr-geldbeutel.png','Geldbeutel vom Jugendfeuerwehrabend');
}
function youthFireStationHint(){
 if(!questAccess('geldbeutel')||ledger.stories.fireStationWallet)return [];
 return [['Lissy nach dem Jugendfeuerwehrabend fragen',()=>{
   speak('Lissy','Hast du nicht nach der letzten Übung im Feuerwehrhaus deinen Geldbeutel gesucht? Frag mal beim Jugendwart nach.',locationActions);
 }]];
}

function resetGralleScene(){
 clearTimeout(gralleTimeout);
 gralleTimeout=null;
 gralleScenery.hidden=true;
 gralleScenery.dataset.phase='closed';
}
function waitAtGralle(delay,next){
 clearTimeout(gralleTimeout);
 gralleTimeout=setTimeout(()=>{
   gralleTimeout=null;
   if(villageDialog.open&&!gralleScenery.hidden)next();
 },delay);
}
function peekIntoGralle(){
 if(currentVillagePlace!==villagePlaces.gralle||gralleWindow.hidden)return;
 notePhotoClue('fassrabatt');
 openQuestItemDetail('gralle-vorrat.webp','Ein Blick in die Gralle',
   'Auf dem Schrank stehen eine staubige Kiste Bier und eine Tüte Pommes. Auf dem Karton steht: „Haltbar bis August 1994“. Am Fensterrahmen klemmt ein alter Bierdeckel.',
   ['Den alten Bierdeckel lesen',()=>inspectElkeCoaster()]);
}
function inspectElkeCoaster(back=false){
 if(back&&!pubFinds().elkedeckel){
   collectPubFind('elkedeckel');
   storeLedger();
 }
 openQuestItemDetail(back?'elke-bierdeckel-hinten.webp?v=462':'elke-bierdeckel-vorn.webp','Elkes alter Bierdeckel',
   back?'Frag Werner nach „Einer ohne“, um die Rückblende zu sehen. Für den Auftrag frag Lissy nach dem rätselhaften Bierdeckel.':'',
   [back?'Vorderseite ansehen':'Bierdeckel umdrehen',()=>inspectElkeCoaster(!back)],
   back?'Einer ohne – Elke':'Rimhorner Stube');
}
function visitGralle(){
 gralleDoorLeaf.style.backgroundImage='url("'+villageArt.src+'")';
 gralleElke.src='./elke-gralle.webp';
 gralleScenery.hidden=false;
 setVillageScene(playerName(),'Bei der Elke brennt noch Licht. Neben der Tür ist ein Fenster.','An der Tür klopfen',knockAtGralle);
}
function knockAtGralle(){
 playDoorKnock();
 gralleScenery.dataset.phase='open';
 setVillageScene(playerName(),'Klopf, klopf.');
 waitAtGralle(650,()=>{
   const phase=ledger.stories.gralleErrand;
   const ace=canAskElkeAboutAce()?['Elke nach dem Herz-Ass fragen',askElkeAboutAce]:null;
   const purchase=canPickUpGralleKeg()?'Elke, Werner will ein Fass kaufen.':'Elke, ich will was kaufen.';
   const greeting=phase==='fass'?'Du hast das Fass schon. Bestell dem Werner einen Gruß!':
     phase==='erledigt'?'Hat der Werner das Fass gut angeschlossen? Sag ihm, das Leergut kann er mir später bringen.':'Ja …?';
   setVillageScene('Elke',greeting,purchase,askElkeForKeg,ace);
   showVillageErrandActions([...gralleVillageErrandActions(),...openVillageErrandActions('Elke')]);
 });
}
function canPickUpGralleKeg(){
 return ledger.stories.gralleErrand==='aufgabe'&&ledger.stories.gralleBriefed;
}
function askElkeForKeg(){
 const fass=canPickUpGralleKeg();
 setVillageScene(playerName(),fass?'Elke, Werner will ein Fass kaufen.':'Elke, ich will was kaufen.');
 waitAtGralle(2450,()=>{
   gralleScenery.dataset.phase='house';
   setVillageScene('Elke','Unser Haus ist nicht zu verkaufen!',
     fass?'Nein, nein, ein Fass Bier.':'Schon gut.',fass?correctElke:endElkePurchase);
 });
}
function endElkePurchase(){
 gralleScenery.dataset.phase='closed';
 setVillageScene(playerName(),'Schon gut.','Noch mal klopfen',knockAtGralle);
}
function correctElke(){
 if(!canPickUpGralleKeg()){endElkePurchase();return;}
 gralleScenery.dataset.phase='open';
 setVillageScene(playerName(),'Nein, nein, ein Fass Bier.');
 waitAtGralle(2450,()=>{
   setVillageScene('Elke','Ja, ja, okay, einen Moment.');
   waitAtGralle(2500,fetchGralleKeg);
 });
}
function fetchGralleKeg(){
 if(!canPickUpGralleKeg())return;
 gralleScenery.dataset.phase='fetch';
 setVillageScene('','Drinnen rumpelt’s kurz.');
 waitAtGralle(1650,()=>{
   gralleScenery.dataset.phase='handover';
   setVillageScene('Elke','Hier, nimm das Fass. Ich stell’s dem Werner in Rechnung.','Bierfass übernehmen',collectGralleKeg);
 });
}
function collectGralleKeg(){
 if(!canPickUpGralleKeg())return;
 ledger.stories.gralleErrand='fass';
 storeLedger();
 gralleScenery.dataset.phase='handed';
 setVillageScene(playerName(),'Das Bierfass ist im Inventar. Ich bring’s dem Werner.');
 showVillageItem('elkes-bierfass.png','Elkes Bierfass');
}
const gralleRequest='Mir geht’s Bier aus. Die Bagage in de Gralle kann ich eigentlich net leiden. Aber ich brauch das Fass. Geh hoch zur Elke und hol mir eins.';
function canAskWernerForKeg(){
 const {gralleErrand,beerSupply}=ledger.stories;
 return pubEveningOpen()&&!state.late&&!personAsleep('Werner')&&
   (gralleErrand==='aufgabe'||(!gralleErrand&&evening.minutes>=20*60+45&&beerSupply.portions<=beerOrderThreshold));
}
function startGralleErrand(){
 if(!canAskWernerForKeg()||ledger.stories.gralleBriefed)return;
 ledger.stories.gralleErrand='aufgabe';
 ledger.stories.gralleBriefed=true;
 storeLedger();
 if(actionMenuSource===counterActions)setActionMenu(counterActions);
}
function advanceGralleErrand(t){
 if(!canAskWernerForKeg()||ledger.stories.gralleBriefed||document.querySelector('dialog[open]')||
   dialogueIsPending(t)||asbachSupplierCalling(t)||evening.order||cleanupJob||corner.delivery||currentTill(t)!==null||
   ringingQuest||petraRing!==null||phoneActor('Lissy')||wernerStory||tapGame||
   nightProgress.beerStart!==null||wernerCopyScene||sceneSpeechDistance({name:'Werner'})>100)return;
 showSceneSpeech('Werner',gralleRequest,7,{nearby:canAskWernerForKeg,onStart:startGralleErrand});
}
function gralleErrandActions(){
 if(ledger.stories.gralleErrand==='erledigt'&&!personAsleep('Werner'))return [[
   repeatConversationLabel('Elkes Bierfass'),()=>villagePubScene('Werner','Das Fass von der Elke hast du mir gebracht. Damit war der Abend gerettet.'),
 ]];
 if(ledger.stories.gralleErrand==='fass'&&!personAsleep('Werner'))return [['Werner Elkes Bierfass bringen',deliverGralleKeg]];
 if(canAskWernerForKeg())return [['Werner nach dem Biervorrat fragen',askGralleErrand]];
 return [];
}
function askGralleErrand(){
 if(!readyAt('stools')||!canAskWernerForKeg())return;
 speak('Werner',gralleRequest,counterActions,{onStart:startGralleErrand});
 actionsMenu.open=true;
}
function deliverGralleKeg(){
 if(state.room!=='ground'||personAsleep('Werner')||ledger.stories.gralleErrand!=='fass')return;
 const at=state.late?'chair':'stools';
 if(!readyAt(at)){travel(at,deliverGralleKeg);return;}
 const wasEmpty=keg?.phase==='empty';
 if(wasEmpty)resetKeg();
 ledger.stories.gralleErrand='erledigt';
 ledger.stories.beerSupply=checkedBeerSupply(null,ledger.day,'erledigt');
 ledger.stories.kegCheckDay=ledger.day;
 changeCash(gralleErrandCash,state.node);
 ledger.wernerMood=Math.min(10,ledger.wernerMood+2);
 storeLedger();
 speak('Werner',wasEmpty?'Ei, die Elke rettet uns de Abend! Ich schließ das Fass gleich an. Hier, zehn Mark für dich.':
   'Ei, danke! Stell’s hinter die Theke. Das nächste Fass bestell ich wieder beim Händler. Hier, zehn Mark für den Weg.',state.late?tvActions:counterActions);
 actionsMenu.open=true;
}

document.querySelector('#fire-board').onclick=()=>performVillageAction(inspectFireBoard);
