'use strict';

const lupitaWindowCassette=document.querySelector('#lupita-window-cassette');

function readHouseQuests(source,day){
 const {kai,cassette,cards}=source??{};
 return {
   kai:['gedeckt','erzählt','erledigt'].includes(kai)?kai:null,
   cassette:['verliehen','fenster','dabei','privat','erledigt'].includes(cassette?.stage)&&
     Number.isSafeInteger(cassette.day)&&cassette.day>=1&&cassette.day<=day?
     {stage:cassette.stage,day:cassette.day}:null,
   cards:['suchen','schlag','bube','gefunden','zurück'].includes(cards)?cards:null,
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
 setHouseQuest('cassette',{stage:'verliehen',day:ledger.day});
 setVillageScene('Lupita','Jetzt weiß ich’s wieder! Michael wollte die Durchsage überspielen. Schau mal bei ihm zu Hause ins Fenster links von der Haustür. Oder frag ihn beim Werner.');
 finishVillageDoorVisit(5500);
}
function canInspectTapeWindow(){
 const stage=houseQuests().cassette?.stage;
 return currentVillagePlace===villagePlaces.michaelHome&&questAccess('kassette')&&
   (!stage||stage==='verliehen'||stage==='fenster');
}
function inspectLupitaCassette(){
 if(!canInspectTapeWindow()||pubClosedForNight())return;
 clearTimeout(familyHomeTimeout);
 clearTimeout(villagePauseTimer);
 if(houseQuests().cassette?.stage!=='fenster')setHouseQuest('cassette',{stage:'fenster',day:ledger.day});
 openDorfDetail('fensterkassette','Hinter Michaels Gardine','Da ist sie. Durch die Scheibe erkennst du auf Seite B das kleine „K“.');
 detailAction('An die Scheibe klopfen',[23,36,57,51],()=>{
   if(!canInspectTapeWindow())return;
   detailView.close();
   lupitaWindowCassette.hidden=true;
   setHouseQuest('cassette',{stage:'dabei',day:ledger.day});
   setVillageScene('Lotte','Ach, da liegt die! Wart, ich mach dir auf. Hier, nimm sie für Lupita mit.');
   showVillageItem('lupitas-kassette.png','Lupitas Kassette');
   finishVillageDoorVisit(4500);
 });
}
lupitaWindowCassette.addEventListener('click',inspectLupitaCassette);
function searchClueActions(name){
 if(!pubEveningOpen()||(name!==playerName()&&personAsleep(name)))return [];
 const own=name===playerName();
 if(name==='Elleg'&&houseQuests().cards==='suchen')return [[own?'An die Taube beim Kartenspiel denken':'Elleg nach Ronnys fehlender Karte fragen',()=>{
   if(houseQuests().cards!=='suchen')return;
   setHouseQuest('cards','schlag');
   villagePubScene(name,'Die Weiße vom Gerd! Beim Karteln im Hof hat die schon meinen Bierdeckel gemopst. Gestern is sie mit so ’nem bunten Eck im Schnabel heimgeflattert. Guck mal unten am Draht.');
 }]];
 if(name==='Michael'&&houseQuests().cassette?.stage==='verliehen')return [[own?'Überlegen, wo das Band geblieben ist':'Michael nach Lupitas Kassette fragen',()=>{
   if(houseQuests().cassette?.stage!=='verliehen')return;
   setHouseQuest('cassette',{stage:'fenster',day:ledger.day});
   villagePubScene(name,'Der Recorder stand bei mir am Fenster. Beim Kabelaufwickeln ist das Band hinter die Gardine gerutscht! Guck von draußen rein und klopf bei der Lotte.');
 }]];
 return [];
}
function houseQuestGuestActions(name){
 if(name!=='Raymundo'||!pubEveningOpen()||!raymundoVisible()||personAsleep(name))return [];
 const tape=houseQuests().cassette;
 if(tape?.stage==='dabei')return [['Raymundo Lupitas Kassette zeigen',offerLupitaPlayback]];
 if(tape?.stage==='privat'&&tape.day<ledger.day)return [['Raymundo nach Seite B fragen',hearLupitaTapeInPrivate]];
 return [];
}
function houseQuestTableActions(){
 if(storyAtStammtisch()&&searchClueActions(playerName()).length)return searchClueActions(playerName());
 if(!storyAtStammtisch()||playerName()!=='Raymundo')return [];
 const tape=houseQuests().cassette;
 if(tape?.stage==='dabei')return [['Die Kassette von Lupita auflegen',playLupitaTape]];
 return tape?.stage==='privat'&&tape.day<ledger.day?[['An Lupitas Kassette erinnern',hearLupitaTapeInPrivate]]:[];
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
 const own=playerName()==='Raymundo';
 if(!pubEveningOpen()||!(own?storyAtStammtisch():raymundoVisible())||tape?.stage!=='privat'||tape.day>=ledger.day)return;
 setHouseQuest('cassette',{stage:'erledigt',day:ledger.day});
 villagePubScene('Raymundo',(own?'Jetzt fällt mir die Durchsage von Seite B wieder ein. ':
   'Ich hab Seite B gehört. Kannst du dich an die Durchsage erinnern? ')+lupitaTapeAnnouncement);
}

function ronnyCardsAtDoor(){
 const cards=houseQuests().cards;
 return ['suchen','schlag','bube','gefunden'].includes(cards)||ronnyAceAtDoor();
}
function continueRonnyCardQuest(){
 if(continueRonnyAceQuest())return true;
 const cards=houseQuests().cards;
 if(cards==='gefunden'){
   setVillageScene(ronnyIntercom,'Hast du mei Kadde gefunden?','Kartenspiel in den Briefkasten legen',returnRonnyCards);
   return true;
 }
 if(cards==='bube'){
   setVillageScene(ronnyIntercom,'Mei Kreuz-Bub! Den Knick am Hut kenn ich.','Kreuz-Buben in den Briefkasten legen',returnRonnyCards);
   return true;
 }
 if(cards==='suchen'||cards==='schlag'){
   setVillageScene(ronnyIntercom,'Der Kreuz-Bub fehlt seit dem Karteln im Hof. Der Elleg hat neben mir gesessen.');
   finishVillageDoorVisit(4500);return true;
 }
 return false;
}

function inspectLoftCard(){
 if(pigeonPlate.hidden||houseQuests().cards!=='schlag')return;
 openDorfDetail('taubenkarte','Unten am Käfig','Zwischen Draht und Holz steckt ein Kreuz-Bube. Am Hut hat die Karte einen Knick.');
 detailAction('Die Karte vorsichtig herausziehen',[24,37,55,59],()=>{
   if(pigeonPlate.hidden||houseQuests().cards!=='schlag')return;
   setHouseQuest('cards','bube');detailView.close();
   villageAlternative.hidden=true;
   villageDialogue.textContent='Der Kreuz-Bube ist draußen. Den bring ich Ronny zurück.';
 });
}
function returnRonnyCards(){
 if(!['gefunden','bube'].includes(houseQuests().cards))return;
 houseQuests().cardsReturnedDay=ledger.day;
 setHouseQuest('cards','zurück');
 setVillageScene(ronnyIntercom,'Ei guck, da sinn se ja! Danke. Morgen zähl ich se noch mal in Ruhe durch.');
 finishVillageDoorVisit(3600);
}
function houseQuestItems(){
 const {cassette,cards}=houseQuests();
 const items=[];
 if(cassette?.stage==='dabei')items.push(['📼','Lupitas Kassette','lupitas-kassette.png',baseQuestJournalHint('kassette')]);
 if(['gedeckt','erzählt'].includes(houseQuests().kai))items.push(['🧾','Kais gefalteter Spielbericht','kais-spielbericht.png',baseQuestJournalHint('kai')]);
 if(cards==='bube')items.push(['🃏','Ronnys Kreuz-Bube','blick-taubenkarte.webp',baseQuestJournalHint('karten')]);
 if(cards==='gefunden')items.push(['🂠','Ronnys Kartenspiel','ronnys-kartenspiel.png',baseQuestJournalHint('karten')]);
 return items.concat(villageQuestChainItems(),houseKeepsakeItems(),villageErrandItems());
}
