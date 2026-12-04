'use strict';

const wimpelCode='271';
const petraBeltPickup=document.querySelector('#petra-belt-pickup');
const houseKeepsakes={
 wimpel:{
   host:'Leo',guest:'Elleg',item:'Leos Wimpel vom 1. FC Köln',icon:'🚩',asset:'wimpel-koeln.png',
   request:'Mein Wimpel vom 1. FC Köln ist weg. Ich hab ihn beim Werner verloren. Frag mal den Elleg. Der saß da am Tresen.',
   clue:'Ich hab den Wimpel beim Aufräumen mitgenommen. Der liegt im Sportheim in der Kiste unten rechts in der Garage. Das Schloss hat drei Stellen: '+wimpelCode.split('').join(', ')+'.',
   bring:'Den Wimpel an den Balkon bringen',
   thanks:'Ei, da is er ja! Jetzt kommt der wieder ans Fenster.',
 },
 taubenring:{
   host:'Gerd · Sprechanlage',guest:'Toady',item:'Gerds blauer Taubenring',icon:'📎',asset:'gerds-taubenring.png',
   request:'Mir fehlt einer von den blauen Taubenringen. Der Sascha hatte so einen in der Jackentasche. Frag ihn beim Werner.',
   clue:'Den losen Ring hab ich am Sportplatz auf die Bank gelegt, als ich meine Jacke ausgezogen hab. Schau mal in der Ritze von der Sitzbank.',
   bring:'Den blauen Taubenring zurückgeben',
   thanks:'Genau der! Den leg ich gleich zu den anderen, ehe ich wieder suchen muss.',
 },
 glasnudeln:{
   host:'Merle · Sprechanlage',guest:'Lissy',item:'Merles Glasnudel-Rezept',icon:'📝',asset:'merles-glasnudeln.png',
   request:'Seit der Kerb fragen mich alle wieder nach meinen Glasnudeln. Ich hab der Lissy meinen Rezeptzettel geliehen. Bringst du ihn mir mit?',
   clue:'Den Zettel hab ich hinten an die Rezeptkartei geklemmt. Hier, nimm ihn mit. Sag der Merle, ihre Glasnudeln waren als Erstes weg.',
   bring:'Merle das Glasnudel-Rezept bringen',
   thanks:'Danke! Wenn du die nachkochst, die Nudeln erst ganz zum Schluss unterheben.',
 },
 // Keep the save ID of the quest whose story was replaced.
 brotdose:{
   host:'Petra',guest:'Idde',item:'Petras Keuschheitsgürtel',icon:'🔒',asset:'petras-keuschheitsguertel.png',
   request:'Mädchen kommen mir net ins Haus! Des kannst du dem Markus ausrichte. Un den Keuschheitsgürtel soll er mitbringe. Den hat er bei de Feuerwehr vergesse.',
   clue:'Ach der! Des alte Kerb-Ding aus Blech. Nach der Übung hab ich’s neben die Jugendhelme gelegt. Frag mal den Jugendwart.',
   bring:'Petra den Keuschheitsgürtel bringen',
   thanks:'Na endlich. Häng en an die Garderob. Dann weiß der Markus gleich, was Sache is.',
 },
 controller:{
   host:'Lotte · aus dem Haus',guest:'Michael',item:'Pedis Super-Nintendo-Controller',icon:'🎮',asset:'pedis-snes-controller.png',
   request:'Der Pedi sucht seinen zweiten Super-Nintendo-Controller. Der mit dem roten Klebepunkt. Frag den Michael, der hatte den zuletzt.',
   clue:'Den mit dem roten Punkt hab ich dem Holger gezeigt. Er liegt noch beim Werner, hinterm Fernseher.',
   bring:'Den Controller mit dem roten Punkt bringen',
   thanks:'Der mit dem roten Punkt, genau! Jetzt kann ich endlich zu zweit spielen. Danke!',
 },
};

function readHouseKeepsakes(source){
 return Object.fromEntries(Object.keys(houseKeepsakes).map(id=>{
   const stage=source?.[id];
   const allowed=['suchen','hinweis','dabei','erledigt','kopie'].includes(stage)||id==='wimpel'&&stage==='offen';
   return [id,allowed?stage:null];
 }));
}
function keepsakeStage(id){return houseQuests().keepsakes[id];}
function setKeepsakeStage(id,stage){
 houseQuests().keepsakes[id]=stage;
 storeLedger();
}
function keepsakeAtDoor(id){
 const stage=keepsakeStage(id);
 return stage==='dabei';
}
function keepsakeDoorAction(id){
 return keepsakeAtDoor(id)?[houseKeepsakes[id].bring,()=>meetKeepsakeHost(id)]:null;
}
function meetKeepsakeHost(id){
 if(!keepsakeAtDoor(id))return;
 const quest=houseKeepsakes[id];
 const finish=stage=>{
   setKeepsakeStage(id,stage);
   if(id==='wimpel')refreshTimHomePennant();
   const line=stage==='kopie'?'Hier, nimm die Abschrift. '+quest.thanks:
     id==='taubenring'?quest.thanks+' '+gerdFarewell():quest.thanks;
   finishKeepsakeVisit(id,line,id==='controller'?'Pedi · aus dem Haus':quest.host);
 };
 const options=[['Zurückgeben',()=>finish('erledigt')]];
 if(id==='glasnudeln')options.push(['Zurückgeben und um eine Abschrift bitten',()=>finish('kopie')]);
 houseDoorChoice(quest.host,quest.bring+'?',options);
}

function finishKeepsakeVisit(id,line,speaker){
 setVillageScene(speaker,line);
 const neighborPath=id==='taubenring'?toadyDoorPath:id==='brotdose'?iddeDoorPath:null;
 if(neighborPath)waitAtNeighborHouses(3800,()=>returnFromNeighborDoor(neighborPath));
 else finishVillageDoorVisit(3800);
}
function keepsakePubActions(name){
 if(!pubEveningOpen()||personAsleep(name))return [];
 const connections=Object.entries(houseKeepsakes).filter(([id,quest])=>quest.guest===name&&keepsakeStage(id)==='suchen');
 return connections.map(([id,quest])=>[
   name===playerName()?'Sich erinnern, wo '+quest.item+' geblieben ist':'Nachfragen: '+quest.item,
   ()=>{
     if(id==='wimpel'){atEllegForQuest(()=>hearKeepsakeClue(id));return;}
     hearKeepsakeClue(id);
   },
 ]);
}
function hearKeepsakeClue(id){
 if(!pubEveningOpen()||keepsakeStage(id)!=='suchen')return;
 const {guest,clue}=houseKeepsakes[id];
 if(personAsleep(guest))return;
 setKeepsakeStage(id,id==='glasnudeln'?'dabei':'hinweis');
 if(id==='glasnudeln'){
   villagePubScene(guest,clue,()=>[
     ['Das Glasnudel-Rezept ansehen',()=>openQuestItemDetail(houseKeepsakes.glasnudeln.asset,houseKeepsakes.glasnudeln.item)],
     ...locationActions(),
   ]);
   openQuestItemDetail(houseKeepsakes.glasnudeln.asset,houseKeepsakes.glasnudeln.item);
 }else villagePubScene(guest,clue);
}
function collectKeepsake(id){
 if(keepsakeStage(id)!==(id==='wimpel'?'offen':'hinweis'))return false;
 setKeepsakeStage(id,'dabei');
 return true;
}
function keepsakeSportBenchAction(){
 return keepsakeStage('taubenring')==='hinweis'?['In der Ritze der Sportplatzbank nachsehen',()=>{
   if(!collectKeepsake('taubenring'))return;
   dismissSportShout();
   setVillageScene(playerName(),'Da steckt der blaue Taubenring. Die Nummer ist noch zu lesen.');
   showVillageItem(houseKeepsakes.taubenring.asset,houseKeepsakes.taubenring.item);
 }]:null;
}
function keepsakeFireStationAction(){
 return keepsakeStage('brotdose')==='hinweis'?['Nach Petras Keuschheitsgürtel fragen',showPetraBelt]:null;
}
function showPetraBelt(){
 if(keepsakeStage('brotdose')!=='hinweis')return;
 setVillageScene('Jugendwart','Ach, der Gürtel? Den hab ich zu de Fundsache gelegt. Ich hab gedacht, des wär e Werkzeugtasch.',
   'Den Keuschheitsgürtel mitnehmen',pickUpPetraBelt,['Noch mal klingeln',ringAtFireStation]);
 petraBeltPickup.hidden=false;
}
function pickUpPetraBelt(){
 if(petraBeltPickup.hidden||pubClosedForNight()||!collectKeepsake('brotdose'))return;
 setVillageScene(playerName(),'Des Vorhängeschloss klappert ganz schön. Ich bring das Kerb-Ding der Petra.',
   'Noch mal klingeln',ringAtFireStation);
 showVillageItem(houseKeepsakes.brotdose.asset,houseKeepsakes.brotdose.item);
}
petraBeltPickup.addEventListener('click',()=>performVillageAction(pickUpPetraBelt));
function keepsakeTvActions(){
 return keepsakeStage('controller')==='hinweis'?[['Hinter dem Fernseher nach dem Controller suchen',()=>{
   if(!readyAt('chair')||!pubEveningOpen()||!collectKeepsake('controller'))return;
   villagePubScene(playerName(),'Der Controller mit dem roten Klebepunkt. Das Kabel ist sogar ordentlich aufgewickelt.',()=>[
     ['Controller ansehen',()=>openQuestItemDetail(houseKeepsakes.controller.asset,houseKeepsakes.controller.item)],...tvActions(),
   ]);
   openQuestItemDetail(houseKeepsakes.controller.asset,houseKeepsakes.controller.item);
 }]]:[];
}
function inspectWimpelCrate(){
 if(pubClosedForNight())return;
 if(keepsakeStage('wimpel')==='suchen'){
   setVillageScene(playerName(),'Die Kiste unten im Regal hat ein Zahlenschloss. Elleg weiß bestimmt, wie sie aufgeht.',
     'Zurück zum Sportplatz',()=>visitFootballPitch(false));
 }else if(keepsakeStage('wimpel')==='hinweis')dialWimpelCrate();
 else if(keepsakeStage('wimpel')==='offen')showOpenWimpelCrate();
}
function dialWimpelCrate(digits=''){
 if(pubClosedForNight()){openVillageRoute();return;}
 const cancel=['Zurück zur Garage',openSportGarage];
 if(digits.length===3){
   if(digits!==wimpelCode){
     houseDoorChoice('Zahlenschloss',digits+' passt nicht. Die Kiste bleibt zu.',[
       ['Erneut versuchen',()=>dialWimpelCrate()],cancel,
     ]);
     return;
   }
   if(keepsakeStage('wimpel')!=='hinweis')return;
   setKeepsakeStage('wimpel','offen');
   showOpenWimpelCrate();
   return;
 }
 const keys=Array.from({length:10},(_,i)=>[String(i),()=>dialWimpelCrate(digits+i)]);
 houseDoorChoice('Zahlenschloss',digits.padEnd(3,'–').split('').join(' ')+' · Wähle die nächste Ziffer.',[...keys,cancel],true);
}
function houseKeepsakeItems(){
 const items=Object.entries(houseKeepsakes).flatMap(([id,quest])=>
   keepsakeStage(id)==='dabei'?[[quest.icon,quest.item,quest.asset]]:[]);
 if(keepsakeStage('glasnudeln')==='kopie')items.push(['📝','Abschrift von Merles Glasnudel-Rezept',houseKeepsakes.glasnudeln.asset]);
 if(keepsakeStage('wimpel')==='hinweis')items.push(['🧾','Ellegs Notiz zum Zahlenschloss · '+wimpelCode,
   ()=>questNoteImage('Ellegs Notiz',['Kiste unten rechts im Regal','Zahlenschloss: '+wimpelCode])]);
 return items;
}
