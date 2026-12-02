'use strict';

const villageDialog=document.querySelector('#village-place');
const villageTitle=document.querySelector('#village-place-title');
const villageArt=document.querySelector('#village-place-art');
const villageSpeaker=document.querySelector('#village-place-speaker');
const villageDialogue=document.querySelector('#village-place-line');
const villageAction=document.querySelector('#village-place-action');
const villageClose=document.querySelector('#village-place-close');
const villageAlternative=document.querySelector('#village-place-alternative');
const gralleDoor=document.querySelector('#gralle-door');
const gralleScenery=document.querySelector('#gralle-scenery');
const gralleDoorLeaf=document.querySelector('#gralle-door-leaf');
const gralleElke=document.querySelector('#gralle-elke');
let villageAct=null,villageOtherAct=null;
let gralleTimeout=null;
const villageRouteDialog=document.querySelector('#village-route');
const villageRouteTitle=document.querySelector('#village-route-title');
const villageRouteChoices=document.querySelector('#village-route-choices');
const villagePlaces={
 gralle:{title:'Café zur schönen Aussicht · Die Gralle',path:'gralle-rimhorn.webp',
   image:'Die Gralle mit cremefarbener Fassade, brauner Klinkerseite und Eingang an der Straße.',
   option:'Zur Gralle',walk:[28,286],anchor:'frontStreet',arrive:visitGralle},
 fire:{title:'Feuerwehrhaus Rimhorn',path:'feuerwehrhaus-rimhorn.webp',
   image:'Weißes Feuerwehrhaus mit rotem Ziegeldach und gepflastertem Hof.',
   option:'Zum Feuerwehrhaus',walk:[18,286],anchor:'frontStreet',arrive:visitFireStation},
 michaelHome:{title:'Michaels Elternhaus',path:'michaels-elternhaus.webp',
   image:'Weißes Fachwerkhaus mit rotem Ziegeldach, gepflastertem Hof und Sandsteinmauer.',
   option:'Zu Michael',walk:[20,287],anchor:'frontStreet',arrive:visitMichaelsHome},
 raymundoHome:{title:'Bei Raymundo und Lupita',path:'raymundos-zuhause.webp',
   image:'Rotes Sandsteinhaus an einer Straßenecke mit gemusterten Stufen vor der Haustür.',
   option:'Zu Raymundo',walk:[20,287],anchor:'frontStreet',arrive:visitRaymundosHome},
 kaiHome:{title:'Kais Elternhaus',path:'kais-elternhaus.webp',
   image:'Weißer Bungalow mit flachem Walmdach, überdachtem Eingang, Vorgarten und grüner Böschung links.',
   option:'Zu Kai',walk:[16,285],anchor:'frontStreet',arrive:visitKaisHome},
 pitch:{title:'Sportplatz des 1. FC Rimhorn',path:'sportplatz-rimhorn.webp',
   image:'Fußballplatz vor dem Vereinsheim mit bewaldetem Hang dahinter.',
   option:'Zum Sportplatz',walk:[420,294],anchor:'frontSteps',arrive:visitFootballPitch},
 home:{title:'Holgers Elternhaus',path:'holgers-elternhaus.webp',
   image:'Helles Klinkerhaus mit rotem Ziegeldach und einem schmalen Weg am bewaldeten Hang.',
   option:'Zu Holgers Elternhaus',walk:[420,294],anchor:'frontSteps',arrive:visitHolgersHome},
 pubYard:{title:'Hof hinterm Werner',path:'werner-hof.webp',
   image:'Gepflasterter Hof hinter der Kneipe. Der WC-Eingang liegt am Ende der Einfahrt neben dem weißen Auto.',
   option:'Um die Kneipe in den Hof',anchor:'frontYard',arrive:visitPubYard},
 neighbors:{title:'Bei Idde und Toady',path:'idde-toady-haeuser.webp',
   image:'Zwei Nachbarhäuser im Abendlicht. Toady wohnt links, Idde rechts am Garten mit dem Blumenbalkon.',
   option:'Zu Idde und Toady',walk:[22,289],anchor:'frontStreet',arrive:visitNeighborHouses},
 timHome:{title:'Tims Elternhaus',path:'tims-elternhaus.webp',
   image:'Helles Wohnhaus mit dunklem Holzbalkon und Gartentor.',
   option:'Zu Tims Elternhaus',walk:[22,289],anchor:'frontStreet',arrive:visitTimsHome},
 patrickManuelHome:{title:'Patricks und Manuels Haus',path:'patrick-manuel-elternhaus.webp',
   image:'Weißes Haus mit dunklem Ziegeldach, gepflastertem Hof und Sprechanlage am Eingang.',
   option:'Zu Patrick und Manuel',walk:[22,289],anchor:'frontStreet',arrive:visitPatrickManuelHome},
};
const villageRoutes=[
 {title:'Bergauf',arrow:'↖',hit:[8,284,49,32],places:['gralle','fire','neighbors','timHome','patrickManuelHome','michaelHome','raymundoHome','kaiHome']},
 {title:'Bergab',arrow:'↘',hit:[384,284,49,32],places:['pitch','home','pubYard']},
];
const walletFindCash=500,walletFindXp=8;
const gralleErrandCash=1000,gralleErrandXp=14;

function canVisitVillagePlaces(){
 return gameStarted&&state.room==='street'&&!playerAsleep()&&!mustUseWc()&&
   !frontEntry.disabled&&frontDoorAt===null&&!eveningScenes.homeward&&playerStreetSick===null;
}
function villageRouteActions(){
 if(!canVisitVillagePlaces())return [];
 return villageRoutes.map(route=>[route.arrow+' '+route.title,()=>openVillageRoute(route)]);
}
function openVillageRoute(route){
 if(!canVisitVillagePlaces()||villageRouteDialog.open||villageDialog.open)return;
 villageRouteTitle.textContent=route.title;
 villageRouteChoices.replaceChildren();
 const add=(words,action)=>addButton(villageRouteChoices,words,()=>{
   villageRouteDialog.close();
   if(canVisitVillagePlaces())action();
 });
 if(route===villageRoutes[0])add('Nach Hause',walkHomeFromStreet);
 for(const key of route.places){
   const place=villagePlaces[key];
   add(place.option,()=>walkToVillagePlace(place));
 }
 villageRouteDialog.showModal();
}
function clickVillageRoute(x,y){
 if(!canVisitVillagePlaces())return false;
 const route=villageRoutes.find(({hit})=>hitRegion(hit,x,y));
 if(!route)return false;
 openVillageRoute(route);
 return true;
}
function drawVillageArrows(){
 for(const {hit:[x,y,w,h],arrow} of villageRoutes){
   box(x,y,w,h,'#30252d');
   outline(x,y,w,h,'#ce9e63');
   label(arrow,x+w/2,y+23,'#ffe0a2',19);
 }
}
function walkToVillagePlace(place,arrive=place.arrive){
 if(!canVisitVillagePlaces()||villageDialog.open)return;
 const show=()=>showVillagePlace(place,arrive);
 if(place.walk)walkOnFloor(...place.walk,place.anchor,show);
 else travel(place.anchor,show);
}
function showVillagePlace(place,arrive=place.arrive){
 if(!canVisitVillagePlaces()||villageDialog.open)return;
 villageTitle.textContent=place.title;
 villageArt.src='./'+place.path;
 villageArt.alt=place.image;
 villageClose.textContent=place===villagePlaces.pubYard?'Zurück vor die Kneipe':'Zurück zur Kneipe';
 resetGralleScene();
 resetFootballPitch();
 resetHolgersHome();
 resetPubYard();
 resetNeighborHouses();
 resetFamilyHomes();
 arrive();
 villageDialog.showModal();
}
function setVillageScene(speaker,words,action='',next=null,alternative=null){
 delete villageDialog.dataset.petraQuiet;
 villageSpeaker.textContent=speaker;
 villageDialogue.textContent=words;
 villageAction.textContent=action;
 villageAction.hidden=!action;
 gralleDoor.hidden=next!==knockAtGralle;
 villageAct=next;
 villageAlternative.textContent=alternative?.[0]??'';
 villageAlternative.hidden=!alternative;
 villageOtherAct=alternative?.[1]??null;
 holgerHomeDoor.hidden=next!==ringToFindHolger&&next!==ringWithHolger;
 timHomeBell.hidden=next!==ringAtTimsHome;
 patrickManuelHomeBell.hidden=next!==ringAtPatrickManuelHome;
 michaelHomeBell.hidden=next!==ringAtMichaelsHome;
 raymundoHomeBell.hidden=next!==ringAtRaymundosHome;
 kaiHomeBell.hidden=next!==ringAtKaisHome;
 pubYardWc.hidden=true;
}
villageAction.addEventListener('click',()=>{
 if(villageDialog.open&&canVisitVillagePlaces())villageAct?.();
});
villageAlternative.addEventListener('click',()=>{
 if(villageDialog.open&&canVisitVillagePlaces())villageOtherAct?.();
});
gralleDoor.addEventListener('click',()=>villageAction.click());
villageDialog.addEventListener('close',()=>{
 if(villageDialog.open)return;
 resetGralleScene();
 resetFootballPitch();
 resetHolgersHome();
 resetPubYard();
 resetNeighborHouses();
 resetFamilyHomes();
});
function visitFireStation(){
 if(ledger.stories.fireStationWallet){
   setVillageScene(playerName(),'Hier hab ich meinen Geldbeutel wiederbekommen.');
 }else{
   setVillageScene(playerName(),'Im Feuerwehrhaus brennt noch Licht. Vielleicht ist jemand da.',
     'Am Feuerwehrhaus klingeln',()=>{
       playDoorbell(.85);
       setVillageScene('Jugendwart','Ei, guck mal bei den Jugendhelmen im Flur. Da lag nach der Übung was.',
         'Am Helmregal nachsehen',collectFireStationWallet);
     });
 }
}
function collectFireStationWallet(){
 if(ledger.stories.fireStationWallet)return;
 ledger.stories.fireStationWallet=true;
 changeCash(walletFindCash,'frontStreet');
 unlockSecret('feuerwehrgeldbeutel',false);
 progressAchievement('Geldbeutel im Feuerwehrhaus wiedergefunden',walletFindXp,true);
 setVillageScene(playerName(),'Mein Geldbeutel vom Jugendfeuerwehrabend! Der Fünfer ist auch noch drin. +'+mark(walletFindCash)+' · +'+walletFindXp+' XP');
}
function youthFireStationHint(){
 if(ledger.stories.fireStationWallet)return [];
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
function visitGralle(){
 gralleDoorLeaf.style.backgroundImage='url("'+villageArt.src+'")';
 gralleElke.src='./elke-gralle.webp';
 gralleScenery.hidden=false;
 setVillageScene(playerName(),'Bei der Elke brennt noch Licht. Ich klopf mal an.','An der Tür klopfen',knockAtGralle);
}
function knockAtGralle(){
 playDoorKnock();
 gralleScenery.dataset.phase='open';
 setVillageScene(playerName(),'Klopf, klopf.');
 waitAtGralle(650,()=>{
   const phase=ledger.stories.gralleErrand;
   if(phase==='fass'){
     setVillageScene('Elke','Du hast das Fass schon. Bestell dem Werner einen Gruß!');
   }else if(phase==='erledigt'){
     setVillageScene('Elke','Hat der Werner das Fass gut angeschlossen? Sag ihm, das Leergut kann er mir später bringen.');
   }else{
     setVillageScene('Elke','Ja …?','Elke, Werner will ein Fass kaufen.',askElkeForKeg);
   }
 });
}
function askElkeForKeg(){
 setVillageScene(playerName(),'Elke, Werner will ein Fass kaufen.');
 waitAtGralle(2450,()=>{
   gralleScenery.dataset.phase='house';
   setVillageScene('Elke','Unser Haus ist nicht zu verkaufen!','Nein, nein, ein Fass Bier.',correctElke);
 });
}
function correctElke(){
 gralleScenery.dataset.phase='open';
 setVillageScene(playerName(),'Nein, nein, ein Fass Bier.');
 waitAtGralle(2450,()=>{
   setVillageScene('Elke','Ja, ja, okay, einen Moment.');
   waitAtGralle(2500,fetchGralleKeg);
 });
}
function fetchGralleKeg(){
 gralleScenery.dataset.phase='fetch';
 setVillageScene('','Drinnen rumpelt’s kurz.');
 waitAtGralle(1650,()=>{
   gralleScenery.dataset.phase='handover';
   setVillageScene('Elke','Hier, nimm das Fass. Ich stell’s dem Werner in Rechnung.','Bierfass übernehmen',collectGralleKeg);
 });
}
function collectGralleKeg(){
 if(['fass','erledigt'].includes(ledger.stories.gralleErrand))return;
 ledger.stories.gralleErrand='fass';
 storeLedger();
 gralleScenery.dataset.phase='handed';
 setVillageScene(playerName(),'Das Bierfass ist im Inventar. Ich bring’s dem Werner.');
}
function gralleErrandActions(){
 const phase=ledger.stories.gralleErrand;
 if(phase==='fass'&&!personAsleep('Werner'))return [['Werner Elkes Bierfass bringen',deliverGralleKeg]];
 if(state.late||phase==='erledigt'||phase==='fass'||personAsleep('Werner'))return [];
 if(phase==='aufgabe')return [['Werner nach dem Bierfass fragen',askGralleErrand]];
 if(keg?.phase==='empty'||evening.minutes>=22*60)
   return [['Werner nach Biernachschub fragen',askGralleErrand]];
 return [];
}
function askGralleErrand(){
 if(!readyAt('stools')||state.late||['fass','erledigt'].includes(ledger.stories.gralleErrand))return;
 if(ledger.stories.gralleErrand!=='aufgabe'){
   ledger.stories.gralleErrand='aufgabe';
   storeLedger();
 }
 speak('Werner','Das Bier geht mir aus. Geh mal bergauf zur Gralle und frag die Elke, ob sie mir mit einem Fass aushilft.',counterActions);
 actionsMenu.open=true;
}
function deliverGralleKeg(){
 if(state.room!=='ground'||personAsleep('Werner')||ledger.stories.gralleErrand!=='fass')return;
 const at=state.late?'chair':'stools';
 if(!readyAt(at)){travel(at,deliverGralleKeg);return;}
 const wasEmpty=keg?.phase==='empty';
 if(wasEmpty)resetKeg();
 ledger.stories.gralleErrand='erledigt';
 ledger.stories.kegCheckDay=ledger.day;
 changeCash(gralleErrandCash,state.node);
 ledger.wernerMood=Math.min(10,ledger.wernerMood+2);
 progressAchievement('Elkes Bierfass zu Werner gebracht',gralleErrandXp,true);
 speak('Werner',wasEmpty?'Ei, die Elke rettet uns de Abend! Ich schließ das Fass gleich an. Hier, zehn Mark für dich.':
   'Ei, danke! Stell’s hinter die Theke. Damit reicht das Bier für heut. Hier, zehn Mark für den Weg.',state.late?tvActions:counterActions);
 actionsMenu.open=true;
}
