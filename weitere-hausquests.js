'use strict';

const wimpelCode='271';
const houseKeepsakes={
 wimpel:{
   host:'Leo',night:'leo-wimpel',guest:'Elleg',item:'Leos Wimpel vom 1. FC Köln',icon:'🚩',
   request:'Ich hab mei Wimpel vom 1. FC Köln beim Werner verloren. Frag mal den Elleg. Der saß da am Tresen.',
   clue:'Ich hab den Wimpel beim Aufräumen mitgenommen. Der liegt im Sportheim in der Kiste unten rechts in der Garage. Das Schloss hat drei Stellen: '+wimpelCode.split('').join(', ')+'.',
   bring:'Den Wimpel an den Balkon bringen',
   thanks:'Ei, da is er ja! Jetzt kommt der wieder ans Fenster.',
 },
 taubenring:{
   host:'Gerd · Sprechanlage',night:'gerd-tauben',guest:'Toady',item:'Gerds blauer Taubenring',icon:'📎',
   request:'Mir fehlt einer von den blauen Taubenringen. Der Sascha hatte so einen in der Jackentasche. Frag ihn beim Werner.',
   clue:'Den losen Ring hab ich am Sportplatz auf die Bank gelegt, als ich meine Jacke ausgezogen hab. Schau mal in der Ritze von der Sitzbank.',
   bring:'Den blauen Taubenring zurückgeben',
   thanks:'Genau der! Den leg ich gleich zu den anderen, ehe ich wieder suchen muss.',
 },
 glasnudeln:{
   host:'Merle · Sprechanlage',night:'merle-nudeln',guest:'Lissy',item:'Merles Glasnudel-Rezept',icon:'📝',
   request:'Seit der Kerb fragen mich alle wieder nach meinen Glasnudeln. Ich hab der Lissy meinen Rezeptzettel geliehen. Bringst du ihn mir mit?',
   clue:'Den Zettel hab ich hinten an die Rezeptkartei geklemmt. Hier, nimm ihn mit. Sag der Merle, ihre Glasnudeln waren als Erstes weg.',
   bring:'Merle das Glasnudel-Rezept bringen',
   thanks:'Danke! Wenn du die nachkochst, die Nudeln erst ganz zum Schluss unterheben.',
 },
 brotdose:{
   host:'Petra',night:'petra-dose',guest:'Idde',item:'Petras gelbe Brotdose',icon:'🟨',
   request:'Mädchen kommen mir nicht ins Haus! Des kannst du dem Markus ausrichten. Und meine gelbe Brotdose soll er zurückbringen. Die hat er seit der letzten Übung.',
   clue:'Die Dose! Die steht im Feuerwehrhaus. Ich hab sie nach der Übung neben die Jugendhelme gestellt. Frag mal den Jugendwart.',
   bring:'Petra die gelbe Brotdose bringen',
   thanks:'Na endlich. Jetzt kann der Markus morgen sein Brot wieder mitnehmen.',
 },
 controller:{
   host:'Lotte · aus dem Haus',night:'michael-pad',guest:'Michael',item:'Pedis Super-Nintendo-Controller',icon:'🎮',
   request:'Der Pedi sucht seinen zweiten Super-Nintendo-Controller. Der mit dem roten Klebepunkt. Frag den Michael, der hatte den zuletzt.',
   clue:'Den mit dem roten Punkt hab ich dem Holger gezeigt. Er liegt noch beim Werner, hinterm Fernseher.',
   bring:'Den Controller mit dem roten Punkt bringen',
   thanks:'Der mit dem roten Punkt, genau! Jetzt kann ich endlich zu zweit spielen. Danke!',
 },
};

function readHouseKeepsakes(source){
 return Object.fromEntries(Object.keys(houseKeepsakes).map(id=>[id,
   ['suchen','hinweis','dabei','erledigt','kopie'].includes(source?.[id])?source[id]:null]));
}
function keepsakeStage(id){return houseQuests().keepsakes[id];}
function setKeepsakeStage(id,stage){
 houseQuests().keepsakes[id]=stage;
 storeLedger();
}
function keepsakeAtDoor(id){
 const stage=keepsakeStage(id);
 return stage==='dabei'||(!stage&&storyNight(houseKeepsakes[id].night));
}
function keepsakeDoorAction(id){
 return keepsakeAtDoor(id)?
   [keepsakeStage(id)==='dabei'?houseKeepsakes[id].bring:'Nachfragen, was los ist',()=>meetKeepsakeHost(id)]:null;
}
function meetKeepsakeHost(id){
 if(!keepsakeAtDoor(id))return;
 const quest=houseKeepsakes[id];
 if(keepsakeStage(id)==='dabei'){
   const finish=stage=>{
     setKeepsakeStage(id,stage);
     const line=stage==='kopie'?'Hier, nimm die Abschrift. '+quest.thanks:quest.thanks;
     finishKeepsakeVisit(id,line,id==='controller'?'Pedi · aus dem Haus':quest.host);
   };
   const options=[['Zurückgeben',()=>finish('erledigt')]];
   if(id==='glasnudeln')options.push(['Zurückgeben und um eine Abschrift bitten',()=>finish('kopie')]);
   houseDoorChoice(quest.host,quest.bring+'?',options);
   return;
 }
 houseDoorChoice(quest.host,quest.request,[
   ['Danach suchen',()=>{
     setKeepsakeStage(id,'suchen');
     finishKeepsakeVisit(id,'Ich frag beim Werner nach.',playerName());
   }],
   ['Später noch mal vorbeikommen',()=>finishKeepsakeVisit(id,'Ich komm später noch mal vorbei.',playerName())],
 ]);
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
 villagePubScene(guest,clue);
}
function collectKeepsake(id){
 if(keepsakeStage(id)!=='hinweis')return false;
 setKeepsakeStage(id,'dabei');
 return true;
}
function keepsakeSportBenchAction(){
 return keepsakeStage('taubenring')==='hinweis'?['In der Ritze der Sportplatzbank nachsehen',()=>{
   if(!collectKeepsake('taubenring'))return;
   dismissSportShout();
   setVillageScene(playerName(),'Da steckt der blaue Taubenring. Die Nummer ist noch zu lesen.');
 }]:null;
}
function keepsakeFireStationAction(){
 return keepsakeStage('brotdose')==='hinweis'?['Nach Petras gelber Brotdose fragen',()=>{
   if(!collectKeepsake('brotdose'))return;
   setVillageScene('Jugendwart','Die gelbe mit „P.“ aufm Deckel? Stand bei den Helmen. Nimm sie gleich mit.');
 }]:null;
}
function keepsakeTvActions(){
 return keepsakeStage('controller')==='hinweis'?[['Hinter dem Fernseher nach dem Controller suchen',()=>{
   if(!readyAt('chair')||!pubEveningOpen()||!collectKeepsake('controller'))return;
   villagePubScene(playerName(),'Der Controller mit dem roten Klebepunkt. Das Kabel ist sogar ordentlich aufgewickelt.',tvActions);
 }]]:[];
}
function inspectWimpelCrate(){
 if(pubClosedForNight())return;
 if(keepsakeStage('wimpel')==='suchen'){
   setVillageScene(playerName(),'Die Kiste unten im Regal hat ein Zahlenschloss. Elleg weiß bestimmt, wie sie aufgeht.',
     'Zurück zum Sportplatz',()=>visitFootballPitch(false));
 }else if(keepsakeStage('wimpel')==='hinweis')dialWimpelCrate();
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
   if(!collectKeepsake('wimpel'))return;
   sportWimpelCrate.hidden=true;
   setVillageScene(playerName(),'Das Schloss klickt. Oben auf den alten Trikots liegt Leos rot-weißer Köln-Wimpel.',
     'Zurück zum Sportplatz',()=>visitFootballPitch(false));
   return;
 }
 const keys=Array.from({length:10},(_,i)=>[String(i),()=>dialWimpelCrate(digits+i)]);
 houseDoorChoice('Zahlenschloss',digits.padEnd(3,'–').split('').join(' ')+' · Wähle die nächste Ziffer.',[...keys,cancel],true);
}
function houseKeepsakeItems(){
 const items=Object.entries(houseKeepsakes).flatMap(([id,quest])=>
   keepsakeStage(id)==='dabei'?[[quest.icon,quest.item]]:[]);
 if(keepsakeStage('glasnudeln')==='kopie')items.push(['📝','Abschrift von Merles Glasnudel-Rezept']);
 if(keepsakeStage('wimpel')==='hinweis')items.push(['🧾','Ellegs Notiz zum Zahlenschloss · '+wimpelCode]);
 return items;
}
