'use strict';

function readVillageQuestChains(source,day){
 const validDay=value=>Number.isSafeInteger(value)&&value>=1&&value<=day;
 const breakfast=source?.breakfast;
 const ace=source?.ace;
 return {
   cardsReturnedDay:validDay(source?.cardsReturnedDay)?source.cardsReturnedDay:0,
   breakfast:{
     poster:breakfast?.poster===true,
     omaDay:validDay(breakfast?.omaDay)?breakfast.omaDay:0,
     told:validDay(breakfast?.told?.day)&&['beide','name'].includes(breakfast.told.how)?
       {day:breakfast.told.day,how:breakfast.told.how}:null,
     heard:breakfast?.heard===true,
   },
   ace:ace?.started===true?{
     started:true,patrick:ace.patrick===true,manu:ace.manu===true,elleg:ace.elleg===true,card:ace.card===true,
     outcome:['zu-ronny','elleg','revanche','erledigt'].includes(ace.outcome)?ace.outcome:null,
     replyDay:validDay(ace.replyDay)?ace.replyDay:0,
   }:null,
 };
}

function canReadBreakfastPoster(){
 return houseQuests().cassette?.stage==='erledigt'&&!houseQuests().breakfast.poster;
}
function readBreakfastPoster(){
 if(!canReadBreakfastPoster())return;
 houseQuests().breakfast.poster=true;
 storeLedger();
 dismissSportShout();
 setVillageScene(playerName(),'Im Schaukasten steckt ein alter Zettel. „Kerb-Frühschoppen, 10 Uhr, beim Werner.“ Auf der Kassette hieß es doch elf. Kais Oma könnte sich dran erinnern.');
 showVillageItem('kerb-fruehschoppen-aushang.png','Kerb-Frühschoppen · 10 Uhr · Beim Werner');
}
function canAskOmaAboutBreakfast(){
 const quest=houseQuests().breakfast;
 return quest.poster&&!quest.omaDay;
}
function askOmaAboutBreakfast(){
 if(!canAskOmaAboutBreakfast())return;
 houseQuests().breakfast.omaDay=ledger.day;
 storeLedger();
 houseDoorChoice('Kais Oma · aus dem Haus',
   'Auf dem Zettel stand zehn. Werner hat beim Sportheim angerufen und gefragt, wann das Spiel aus war. Dann hat er auf elf verschoben, damit die ganze Mannschaft kommen konnte. Den alten Zettel hat bloß keiner mehr abgehängt.',[
     ['Morgen beim Werner davon erzählen',()=>{
       setVillageScene(playerName(),'Zehn stand auf dem Zettel. Elf war die Durchsage. Morgen frag ich drinnen nach.');
       finishVillageDoorVisit(3500);
     }],
   ]);
}
function canTellBreakfastStory(){
 const {omaDay,told}=houseQuests().breakfast;
 return storyAtStammtisch()&&omaDay>0&&omaDay<ledger.day&&!told;
}
function tellBreakfastStory(){
 if(!canTellBreakfastStory())return;
 villagePubScene(playerName(),'Am Sportplatz stand zehn, auf der Kassette elf. Kais Oma weiß noch, wer den Frühschoppen verschoben hat. Was erzähl ich?',[
   ['Beide Uhrzeiten erklären',()=>finishBreakfastStory('beide')],
   ['Vor allen sagen, dass Werner verschoben hat',()=>finishBreakfastStory('name')],
 ]);
}
function finishBreakfastStory(how){
 if(!canTellBreakfastStory())return;
 houseQuests().breakfast.told={how,day:ledger.day};
 storeLedger();
 villagePubScene(playerName(),how==='beide'?'Zehn stand auf dem Zettel und elf kam als Durchsage. So konnten die vom Fußball auch noch rüber.':
   'Der Werner selber hat auf elf verschoben. Kais Oma hat’s mir erzählt!');
}
function breakfastFollowupSpeaker(){
 const {told,heard}=houseQuests().breakfast;
 if(!told||heard||told.day>=ledger.day)return null;
 return told.how==='name'?'Werner':playerName()==='Kai'?'Lissy':'Kai';
}
function breakfastFollowupActions(name){
 if(!pubEveningOpen()||breakfastFollowupSpeaker()!==name||personAsleep(name))return [];
 return [['Nach der anderen Version vom Frühschoppen fragen',()=>{
   if(!pubEveningOpen()||breakfastFollowupSpeaker()!==name||personAsleep(name))return;
   houseQuests().breakfast.heard=true;
   storeLedger();
   const lines={
     Kai:'Der Werner hat für uns sogar ’nen Tisch freigehalten. Wir hocken noch in den Trikots da, da stellt uns die Lissy erst mal alle Schuhe vor die Tür.',
     Lissy:'Für euch hab ich ’nen Tisch freigehalten, Kai. Eure Stollenschuhe hab ich trotzdem alle vor die Tür gestellt.',
     Werner:'Auf elf hab ich’s verschoben, ja. Um halb elf stand der Schiedsrichter schon da und wollt wissen, ob er das Spiel hier auch abpfeifen muss!',
   };
   villagePubScene(name,lines[name]);
 }]];
}

function ronnyAceAtDoor(){
 const {cards,cardsReturnedDay,ace}=houseQuests();
 return cards==='zurück'&&((!ace&&cardsReturnedDay<ledger.day)||ace?.outcome==='zu-ronny');
}
function continueRonnyAceQuest(){
 if(!ronnyAceAtDoor())return false;
 const quest=houseQuests();
 if(quest.ace?.outcome==='zu-ronny'){
   houseDoorChoice(ronnyIntercom,'Is des mei Herz-Ass? Guck mal hinten, da muss en blauer Punkt drauf sein.',[
     ['Das Herz-Ass in den Briefkasten legen',()=>{
       Object.assign(quest.ace,{outcome:'revanche',replyDay:ledger.day});
       storeLedger();
       setVillageScene(ronnyIntercom,'Meins! Des Blatt is wieder komplett. Sag dem Elleg, morgen kann er seine Revanche spielen.');
       finishVillageDoorVisit(4000);
     }],
   ]);
   return true;
 }
 houseDoorChoice(ronnyIntercom,'Ich hab nachgezählt. Es fehlt genau des Herz-Ass. Frag mal de Paddrigg und de Manuel, die hatten die Karten zuletzt in der Hand.',[
   ['Patrick und Manuel beim Werner fragen',()=>{
     quest.ace=readVillageQuestChains({ace:{started:true}},ledger.day).ace;
     storeLedger();
     setVillageScene(ronnyIntercom,'Wenn du eins findest, dreh’s rum. Auf meim is hinten en blauer Punkt.');
     finishVillageDoorVisit(4000);
   }],
   ['Später noch mal klingeln',()=>{
     setVillageScene(playerName(),'Ich komm noch mal vorbei.');
     finishVillageDoorVisit(2500);
   }],
 ]);
 return true;
}
const aceClues={
 Patrick:{key:'patrick',action:'Patrick nach Ronnys Herz-Ass fragen',line:'Beim letzten Karteln in de Gralle ist was unterm Kartentisch liegen geblieben. Frag die Elke, die räumt da immer drunter auf.'},
 Manu:{key:'manu',action:'Manuel nach Ronnys Herz-Ass fragen',line:'Der Elleg hatte auch mal en Herz-Ass verloren. Frag den mal, woran er seins erkennt, sonst bringste dem Ronny das falsche.'},
};
function aceClueActions(name){
 const clue=aceClues[name],ace=houseQuests().ace;
 if(!pubEveningOpen()||!ace||!clue||ace[clue.key])return [];
 const own=name===playerName();
 if(!own&&personAsleep(name))return [];
 return [[own?'Sich an Ronnys letztes Kartenspiel erinnern':clue.action,()=>{
   if(!pubEveningOpen()||ace[clue.key]||(!own&&personAsleep(name)))return;
   ace[clue.key]=true;
   storeLedger();
   villagePubScene(name,clue.line);
 }]];
}
function canAskElkeAboutAce(){
 const ace=houseQuests().ace;
 return ace?.patrick&&!ace.card;
}
function askElkeAboutAce(){
 if(!canAskElkeAboutAce())return;
 houseQuests().ace.card=true;
 storeLedger();
 setVillageScene('Elke','Unterm Kartentisch lag en Herz-Ass. Hinten ist so en blauer Punkt. Nimm’s mit, bevor’s wieder unters Sofa rutscht.');
 showVillageItem('herz-ass.png','Herz-Ass aus der Gralle');
}
function ellegAvailableForQuest(){
 return pubEveningOpen()&&evening.arrived.includes('Elleg')&&evening.ellegLeaving===null&&
   !personAsleep('Elleg')&&!hasGuestWcTrip('Elleg')&&playerName()!=='Elleg';
}
function ellegAceActions(){
 const ace=houseQuests().ace;
 if(!ace||!ellegAvailableForQuest())return [];
 const options=[];
 if(ace.manu&&!ace.elleg)options.push(['Elleg fragen, woran er sein Herz-Ass erkennt',()=>atEllegForQuest(askEllegAboutAce)]);
 if(ace.card&&ace.elleg&&!ace.outcome)options.push(['Mit Elleg klären, wem das Herz-Ass gehört',()=>atEllegForQuest(chooseAceOwner)]);
 if(ace.outcome==='revanche'&&ace.replyDay<ledger.day){
   const playing=activities.cards?.onFinish===finishAceRematch;
   options.push([playing?'Ellegs Revanche weiterspielen':'Ellegs Kartenrevanche spielen',
     ()=>atEllegForQuest(playing?()=>cardsMenu(activities.cards):offerAceRematch)]);
 }
 return options;
}
function atEllegForQuest(action){
 if(!ellegAvailableForQuest())return;
 if(readyAt('stools'))action();
 else travel('stools',()=>{if(ellegAvailableForQuest())action();});
}
function askEllegAboutAce(){
 const ace=houseQuests().ace;
 if(!ellegAvailableForQuest()||!ace?.manu||ace.elleg)return;
 ace.elleg=true;
 storeLedger();
 villagePubScene('Elleg','Mein Herz-Ass hatte ’ne Ecke umgeknickt. Der Ronny hat seine Karten mit blauen Punkten markiert. Des kannst du hinten sehen.');
}
function chooseAceOwner(){
 const ace=houseQuests().ace;
 if(!ellegAvailableForQuest()||!ace?.card||!ace.elleg||ace.outcome)return;
 villagePubScene('Elleg','Keine geknickte Ecke. Hinten ein blauer Punkt. Wem gibst du’s?',[
   ['Das Herz-Ass für Ronny mitnehmen',()=>{
     ace.outcome='zu-ronny';
     storeLedger();
     villagePubScene('Elleg','Gib’s dem Ronny daheim. Wenn sei Blatt wieder komplett is, mach mer die Revanche.');
   }],
   ['Elleg das Herz-Ass als Ersatz geben',()=>{
     ace.outcome='elleg';
     storeLedger();
     villagePubScene('Elleg','Dann leg ich’s zu meinem Blatt. Aber mit einem fehlenden Ass braucht der Ronny keine Revanche anzusetzen.');
   }],
 ]);
}
function offerAceRematch(){
 const ace=houseQuests().ace;
 if(!ellegAvailableForQuest()||ace?.outcome!=='revanche'||ace.replyDay>=ledger.day)return;
 villagePubScene('Elleg','Der Ronny hat sein Ass wieder. Jetzt wird abgehoben. Spielst du die Revanche gegen mich?',[
   ['„Heb ab“ spielen · 10 Pfennig',()=>{
     if(!ellegAvailableForQuest()||!readyAt('stools'))return;
     state.seat='stools';
     startCards('Heb ab','stools',{opponents:['Elleg'],onFinish:finishAceRematch});
   }],
   ['Heute lieber später',()=>setActionMenu(locationActions)],
 ]);
}
function finishAceRematch(delta){
 const ace=houseQuests().ace;
 if(ace?.outcome!=='revanche')return;
 ace.outcome='erledigt';
 storeLedger();
 showSceneSpeech('Elleg',delta>0?'Gut. Den Sieg haste dir verdient.':delta<0?'Da hat sich die Revanche doch gelohnt.':'Unentschieden. Dann kann keiner behaupten, er hätt gewonnen.',5,{defer:true});
}

function villageQuestChainItems(){
 const {breakfast,ace}=houseQuests();
 const items=[];
 if(breakfast.poster&&!breakfast.omaDay&&!breakfast.told)items.push(['🧾','Alter Kerb-Aushang · Frühschoppen um zehn','kerb-fruehschoppen-aushang.png',baseQuestJournalHint('kassette')]);
 if(ace?.card&&(!ace.outcome||ace.outcome==='zu-ronny'))items.push(['🂱','Herz-Ass aus der Gralle · blauer Punkt','herz-ass.png',baseQuestJournalHint('karten')]);
 return items;
}
