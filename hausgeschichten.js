'use strict';

const lupitaWindowCassette=document.querySelector('#lupita-window-cassette');

function readHouseQuests(source,day){
 const {kai,cassette,cards}=source??{};
 return {
   kai:['gedeckt','erzählt','erledigt'].includes(kai)?kai:null,
   cassette:['dabei','privat','erledigt'].includes(cassette?.stage)&&
     Number.isSafeInteger(cassette.day)&&cassette.day>=1&&cassette.day<=day?
     {stage:cassette.stage,day:cassette.day}:null,
   cards:['suchen','gefunden','zurück'].includes(cards)?cards:null,
   keepsakes:readHouseKeepsakes(source?.keepsakes),
   errands:checkedVillageErrands(source?.errands),
   ...readVillageQuestChains(source,day),
 };
}
function houseQuests(){return villageStories().houseQuests;}
function setHouseQuest(quest,value){
 houseQuests()[quest]=value;
 storeLedger();
}
function houseDoorChoice(speaker,line,options,keypad=false){
 if(pubClosedForNight()){openVillageRoute();return;}
 const choose=()=>{
   if(openStoryChoice(speaker,line,options,villageDialog)){
     storyChoiceDialog.toggleAttribute('data-keypad',keypad);
     setVillageScene(speaker,line);
   }
   else setVillageScene(speaker,line,'Antworten',choose);
 };
 choose();
}
function finishKaiHome(line){
 setVillageScene(playerName(),line);
 finishVillageDoorVisit(3000);
}
function offerKaiHomeChoice(){
 if(!questAccess('kai')||houseQuests().kai)return;
 const take=choice=>{
   setHouseQuest('kai',choice);
   setVillageScene('Andreas',own?'Hier, der gefaltete Spielbericht. Heb ihn gut auf.':'Hier, der gefaltete Spielbericht. Gib ihn Kai, wenn du ihn siehst.');
   showVillageItem('kais-spielbericht.png','Kais gefalteter Spielbericht');
   finishVillageDoorVisit(3500);
 };
 const own=playerName()==='Kai';
 houseDoorChoice('Andreas',own?'Hier ist dein Spielbericht, Kai. Der lag noch am Sportplatz.':
   'Danke fürs Vorbeikommen. Ich hab hier Kais Spielbericht. Ist der noch beim Fußball?',own?
   [['Den Spielbericht mitnehmen',()=>take('gedeckt')]]:[
     ['Den Bericht mitnehmen und Kai decken',()=>take('gedeckt')],
     ['Den Bericht mitnehmen und sagen, dass Kai beim Werner sitzt',()=>take('erzählt')],
   ]);
}
function kaiReportTableActions(){
 return storyAtStammtisch()&&playerName()==='Kai'&&['gedeckt','erzählt'].includes(houseQuests().kai)?
   [['Den gefalteten Spielbericht lesen',()=>{
     setHouseQuest('kai','erledigt');
     villagePubScene('Kai','Da steht’s: 2:1 für Rimhorn. Und mein Name ist sogar richtig geschrieben!');
   }]]:[];
}
function hearKaiHomeReaction(){
 const choice=houseQuests().kai;
 if(!pubEveningOpen()||!kaiVisible()||personAsleep('Kai')||!['gedeckt','erzählt'].includes(choice))return false;
 setHouseQuest('kai','erledigt');
 villagePubScene('Kai',choice==='gedeckt'?'Danke für den Spielbericht und fürs Decken! Meine Oma ruft mich sogar, wenn sie denkt, ich wär gar net da.':
   'Danke für den Spielbericht. Was hast’n du meiner Oma erzählt? Die ruft jetzt bestimmt beim Werner an!');
 return true;
}

function canOfferLupitaCassette(){
 return questAccess('kassette')&&!houseQuests().cassette;
}
function offerLupitaCassette(){
 if(!canOfferLupitaCassette()||pubClosedForNight())return;
 const own=playerName()==='Raymundo';
 lupitaWindowCassette.hidden=false;
 setVillageScene('Lupita',own?'Raymundo, deine Kassette liegt draußen auf der Fensterbank.':
   'Warte! Auf der Fensterbank liegt eine Kassette für Raymundo. Wenn du ihn siehst, nimm sie ihm mit.',
   'Kassette auf der Fensterbank ansehen',inspectLupitaCassette,['Kassette liegen lassen',leaveLupitaCassette]);
}
function takeLupitaCassette(){
 if(lupitaWindowCassette.hidden||pubClosedForNight()||!canOfferLupitaCassette())return;
 lupitaWindowCassette.hidden=true;
 setHouseQuest('cassette',{stage:'dabei',day:ledger.day});
 setVillageScene(playerName(),'Seite B ist mit einem kleinen „K“ markiert.');
 showVillageItem('lupitas-kassette.png','Lupitas Kassette');
 finishVillageDoorVisit(3000);
}
function leaveLupitaCassette(){
 lupitaWindowCassette.hidden=true;
 setVillageScene('Lupita','Sí, dann holt er sie nachher selbst.');
 finishVillageDoorVisit(3000);
}
function inspectLupitaCassette(){
 if(lupitaWindowCassette.hidden||pubClosedForNight()||!canOfferLupitaCassette())return;
 openDorfDetail('fensterkassette','Lupitas Kassette','Auf Seite B hat jemand mit Kuli ein kleines „K“ geschrieben.');
 detailAction('Kassette mitnehmen',[23,36,57,51],()=>{detailView.close();takeLupitaCassette();});
}
lupitaWindowCassette.addEventListener('click',inspectLupitaCassette);
function houseQuestGuestActions(name){
 if(name!=='Raymundo'||!pubEveningOpen()||!raymundoVisible()||personAsleep(name))return [];
 const tape=houseQuests().cassette;
 if(tape?.stage==='dabei')return [['Raymundo Lupitas Kassette zeigen',offerLupitaPlayback]];
 if(tape?.stage==='privat'&&tape.day<ledger.day)return [['Raymundo nach Seite B fragen',hearLupitaTapeInPrivate]];
 return [];
}
function houseQuestTableActions(){
 return storyAtStammtisch()&&playerName()==='Raymundo'&&houseQuests().cassette?.stage==='dabei'?
   [['Die Kassette von Lupita auflegen',playLupitaTape]]:[];
}
function offerLupitaPlayback(){
 if(!pubEveningOpen()||!raymundoVisible()||houseQuests().cassette?.stage!=='dabei')return;
 villagePubScene('Raymundo','Ach, die Kassette von meiner Mutter! Zeig mal. Wollen wir die nachher für alle auflegen?',[
   ['Raymundo die Kassette zustecken',()=>{
     setHouseQuest('cassette',{stage:'privat',day:ledger.day});
     villagePubScene('Raymundo','Gracias. Ich hör daheim mal auf Seite B rein. Morgen erzähl ich dir, was drauf ist.');
   }],
   ['Die Kassette am Stammtisch abspielen',()=>{
     if(storyAtStammtisch())playLupitaTape();
     else travel('regulars',()=>{
       tableVisit('regulars');
       playLupitaTape();
     });
   }],
 ]);
}
const lupitaTapeAnnouncement='„Achtung, Durchsage zur Kerb! Der Frühschoppen is beim Werner, um elf. Wer noch beim Fußball is, soll die Stollenschuhe vor der Tür lassen!“';
function playLupitaTape(){
 if(!storyAtStammtisch()||houseQuests().cassette?.stage!=='dabei')return;
 prepareRoomAudio();
 playRoomSound('./titelmusik.mp3',0,.26,1,2.4);
 villagePubScene('Kassette','Aus dem Kassettenfach kommt Musik. Auf Seite B ist das kleine „K“.',[
   ['Kassette auf Seite B drehen',()=>{
     setHouseQuest('cassette',{stage:'erledigt',day:ledger.day});
     villagePubScene('Kassette','Hinter der Musik knackt es. '+lupitaTapeAnnouncement,[
       ['Kassette aus dem Fach nehmen',()=>{
         villagePubScene(playerName()==='Raymundo'?'Raymundo':'Werner','Des mit de Stollenschuh hab ich jedes Jahr sagen müssen.');
       }],
     ]);
   }],
 ]);
}
function hearLupitaTapeInPrivate(){
 const tape=houseQuests().cassette;
 if(!pubEveningOpen()||!raymundoVisible()||tape?.stage!=='privat'||tape.day>=ledger.day)return;
 setHouseQuest('cassette',{stage:'erledigt',day:ledger.day});
 villagePubScene('Raymundo','Ich hab Seite B gehört. Kannst du dich an die Durchsage erinnern? '+lupitaTapeAnnouncement);
}

function ronnyCardsAtDoor(){
 const cards=houseQuests().cards;
 return cards==='suchen'||cards==='gefunden'||ronnyAceAtDoor();
}
function continueRonnyCardQuest(){
 if(continueRonnyAceQuest())return true;
 const cards=houseQuests().cards;
 if(cards==='gefunden'){
   setVillageScene(ronnyIntercom,'Hast du mei Kadde gefunden?','Kartenspiel in den Briefkasten legen',returnRonnyCards);
   return true;
 }
 if(cards==='suchen'){
   setVillageScene(ronnyIntercom,'Guck mal vor der Tür. Gester hatt ich die Kadde beim Telefon in der Hand.',
     'Nach den Karten suchen',searchRonnyCards);
   return true;
 }
 return false;
}

function searchRonnyCards(){
 if(houseQuests().cards!=='suchen')return;
 houseDoorChoice(playerName(),'Neben der Tür steht ein Schuhregal. Auf dem Fensterbrett liegt ein altes Telefonbuch.',[
   ['Im Schuhregal nachsehen',()=>{
     setVillageScene(playerName(),'Gummistiefel und ein einzelner Fußballschuh. Die Karten sind woanders.',
       'Weitersuchen',searchRonnyCards);
   }],
   ['Unter dem Telefonbuch nachsehen',()=>{
     const inspect=()=>{
       openDorfDetail('telefonbuch','Ronnys Fensterbrett','Unter dem gelben Telefonbuch schaut eine Spielkarte hervor.');
       detailAction('Kartenspiel herausziehen',[61,65,32,31],()=>{
         detailView.close();
         if(houseQuests().cards!=='suchen')return;
         setHouseQuest('cards','gefunden');
         setVillageScene(playerName(),'Das ist Ronnys abgegriffenes Kartenspiel.','Kartenspiel in den Briefkasten legen',returnRonnyCards);
         showVillageItem('ronnys-kartenspiel.png','Ronnys Kartenspiel');
       });
     };
     setVillageScene(playerName(),'Da schaut eine Karte hervor.','Das Telefonbuch ansehen',inspect);
     inspect();
   }],
 ]);
}
function returnRonnyCards(){
 if(houseQuests().cards!=='gefunden')return;
 houseQuests().cardsReturnedDay=ledger.day;
 setHouseQuest('cards','zurück');
 setVillageScene(ronnyIntercom,'Ei guck, da sinn se ja! Danke. Morgen zähl ich se noch mal in Ruhe durch.');
 finishVillageDoorVisit(3600);
}
function houseQuestItems(){
 const {cassette,cards}=houseQuests();
 const items=[];
 if(cassette?.stage==='dabei')items.push(['📼','Lupitas Kassette','lupitas-kassette.png']);
 if(['gedeckt','erzählt'].includes(houseQuests().kai))items.push(['🧾','Kais gefalteter Spielbericht','kais-spielbericht.png']);
 if(cards==='gefunden')items.push(['🂠','Ronnys Kartenspiel','ronnys-kartenspiel.png']);
 return items.concat(villageQuestChainItems(),houseKeepsakeItems(),villageErrandItems());
}
