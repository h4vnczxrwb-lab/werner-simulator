'use strict';

const villageDialog=document.querySelector('#village-place');
const villageTitle=document.querySelector('#village-place-title');
const villageArt=document.querySelector('#village-place-art');
const villageSpeaker=document.querySelector('#village-place-speaker');
const villageDialogue=document.querySelector('#village-place-line');
const villageAction=document.querySelector('#village-place-action');
const gralleDoor=document.querySelector('#gralle-door');
const gralleScenery=document.querySelector('#gralle-scenery');
const gralleDoorLeaf=document.querySelector('#gralle-door-leaf');
const gralleElke=document.querySelector('#gralle-elke');
let villageAct=null;
let gralleTimeout=null;
const villagePlaces={
 gralle:{title:'Café zur schönen Aussicht · Die Gralle',path:'gralle-rimhorn.webp',
   image:'Die Gralle mit cremefarbener Fassade, brauner Klinkerseite und Eingang an der Straße.',
   option:'Bergauf zur Gralle',sign:'↖ ZUR GRALLE',hit:[76,297,86,14],walk:[28,286],anchor:'frontStreet',arrive:visitGralle},
};
const gralleErrandCash=1000,gralleErrandXp=14;

function canVisitVillagePlaces(){
 return gameStarted&&state.room==='street'&&!playerAsleep()&&!mustUseWc()&&
   !frontEntry.disabled&&frontDoorAt===null&&!eveningScenes.homeward&&playerStreetSick===null;
}
function villagePlaceActions(){
 if(!canVisitVillagePlaces())return [];
 return Object.values(villagePlaces).map(place=>[place.option,()=>walkToVillagePlace(place)]);
}
function clickVillagePlace(x,y){
 if(!canVisitVillagePlaces())return false;
 const place=Object.values(villagePlaces).find(({hit})=>hitRegion(hit,x,y));
 if(!place)return false;
 walkToVillagePlace(place);
 return true;
}
function drawVillageSigns(){
 for(const {hit:[x,y,w,h],sign} of Object.values(villagePlaces)){
   box(x,y,w,h,'#30252d');
   label(sign,x+w/2,y+10,'#f3d9a8',7);
 }
}
function walkToVillagePlace(place){
 if(!canVisitVillagePlaces()||villageDialog.open)return;
 walkOnFloor(...place.walk,place.anchor,()=>{
   if(!canVisitVillagePlaces())return;
   villageTitle.textContent=place.title;
   villageArt.src='./'+place.path;
   villageArt.alt=place.image;
   resetGralleScene();
   place.arrive();
   villageDialog.showModal();
 });
}
function setVillageScene(speaker,words,action='',next=null){
 villageSpeaker.textContent=speaker;
 villageDialogue.textContent=words;
 villageAction.textContent=action;
 villageAction.hidden=!action;
 gralleDoor.hidden=next!==knockAtGralle;
 villageAct=next;
}
villageAction.addEventListener('click',()=>{
 if(villageDialog.open&&canVisitVillagePlaces())villageAct?.();
});
gralleDoor.addEventListener('click',()=>villageAction.click());
villageDialog.addEventListener('close',()=>{
 if(!villageDialog.open)resetGralleScene();
});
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
