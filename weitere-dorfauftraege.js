'use strict';

const thomasPokal='thomas-trinkolympiade.webp';
const openVillageErrands={
 messwein:{
   direct:true,xp:60,caller:'Schott’s Inge',title:'Der ausgeliehene Messwein',
   item:'Ungeöffneter Rotwein vom 1. Mai',icon:'🍷',asset:()=>messweinBottleArt(),
   line:'Klingel oben an der Rimhorner Kirche bei Schott’s Inge.',
   hints:['Frag Werner in der Kneipe nach dem ausgeliehenen Messwein.',
     'Schau an der Bushalle beim Ausschanktisch hinter dem alten Reifenstapel nach den Resten vom 1. Mai.',
     'Geh mit dem ungeöffneten Rotwein in die Kirche und stell die Flasche am Eingang auf den Boden.'],
   steps:[
     {place:'Schott’s Inge',label:'Den Auftrag annehmen',
      line:'Danke. Frag erst den Werner persönlich. Wenn er sagt, er hätte ihn zurückgebracht, frag, ob mit oder ohne Flasche.'},
     {place:'Werner',label:'Werner nach dem Messwein fragen',
      line:'Mir is de Rotwein ausgegange. Den vom Pfarrer hab ich längst ausgeschenkt. Die am Stammtisch wollten noch ’ne zweite Messe! Gugg ma an de Bushalle unnern Ausschanktisch. Vom Ersten Mai steht da vielleicht noch was.'},
     {place:'Bushalle',label:'Hinter dem alten Reifenstapel nachsehen',perform:()=>inspectBushalleWineTires()},
     {place:'Kirche',label:'Den Wein auf den Boden stellen',perform:()=>leaveChurchWine()},
   ],
 },
 deckelbestellung:{
   direct:true,xp:70,caller:'Lissy',title:'Die Bestellung auf dem Deckel',
   line:'Frag Lissy beim Werner nach dem rätselhaften Bierdeckel.',
   hints:['Frag Elke in der Gralle, was mit „einer ohne“ gemeint war.','Sag Lissy, was auf dem Deckel bestellt wurde.'],
   steps:[
     {place:'Lissy',label:'Lissy nach dem rätselhaften Bierdeckel fragen',
      line:'Auf dem alten Deckel steht „einer ohne“. Mehr net. Die Elke hat den geschrieben. Frag sie mal, bevor ich dem Falschen was hinstell.'},
     {place:'Elke',label:'Elke den Spruch vom Bierdeckel vorlesen',
      line:'Ach, das war meine Bestellung. Wenn mir jemand einen Schwarzen angeboten hat, habe ich gesagt: „Ja, aber nur ohne Cola. Ich bin im Dienst.“ Frag Werner nach „Einer ohne“, wenn du wieder bei ihm bist.'},
     {place:'Lissy',label:'Lissy die Bestellung vom Bierdeckel erklären',
      question:'Na, was hat die Elke denn bestellt?',
      answer:'En Schwazze ohne Cola · Asbach pur',other:'En Schwazze ohne Eis',
      line:'Also Asbach pur. Weniger im Glas, hat der Werner gerechnet. Na, wenn er so rechnet, sind zwei kleine auch bloß ein großer.'},
   ],
 },
 pokalschild:{
   direct:true,xp:70,caller:'Stanges Klaus',title:'Der Pokal mit dem W',
   line:'Frag Stanges Klaus am Sportplatz nach dem alten Pokal.',
   hints:['Frag Werner nach dem alten Pokal und dem eingeritzten W.','Sag Stanges Klaus am Sportplatz, wofür das W steht und wer den Pokal gewonnen hat.'],
   steps:[
     {place:'Stanges Klaus',label:'Stanges Klaus nach dem alten Pokal fragen',
      line:'Ich hab beim Aufräumen den alten Pokal gefunden. Das Schild fehlt und unten ist ein W eingeritzt. Meinst du, der gehört dem Werner?',
      preview:[thomasPokal,'Alter Pokal mit eingeritztem W']},
     {place:'Werner',label:'Werner nach dem W unter dem Pokal fragen',film:'trinkolympiade'},
     {place:'Stanges Klaus',label:'Stanges Klaus vom eingeritzten W erzählen',
      question:'Was schreib ich aufs neue Schild?',
      answer:'Werners Trinkolympiade · Sieger Thomas',other:'Werners Pokal · Sieger Werner',
      line:'Gut. „Werners Trinkolympiade – Sieger Thomas“. So kommt er wieder ins Regal.'},
   ],
 },
 dachball:{
   direct:true,xp:80,caller:'Werner',title:'Der Ball auf dem Dach',
   item:'Fußball vom Sportheim',icon:'⚽',asset:'sportplatz-fussball.png',
   line:'Frag Werner nach den leeren Bierkisten vom Heimspiel.',
   hints:['Geh runter zum Sportplatz und frag Stanges Klaus nach dem Ball.',
     'Hol den Ball mit Klaus’ Leiter vom Dach der linken Garage.',
     'Gib Stanges Klaus seinen Fußball zurück.'],
   steps:[
     {place:'Werner',label:'Werner auf die leeren Bierkisten ansprechen',
      line:'De Klaus hatt zwei Kiste Bier fürs Heimspiel bestellt. Frag ihn halt nach seinem Ball, wenn du unten bist.',
      sceneFilm:'wernerelfmeter'},
     {place:'Stanges Klaus',label:'Stanges Klaus nach dem Ball fragen',
      line:'„Mit de Schlappe“, hat er gesagt. Jetzt liegt der Ball links aufm Garagendach. Die Leiter steht schon neben der Tür.'},
     {place:'Stanges Klaus',label:'Den Ball vom Garagendach holen',line:'Da is er ja. Bring en mir kurz rüber.'},
     {place:'Stanges Klaus',label:'Stanges Klaus den Fußball zurückgeben',
      line:'Wenn de Werner fragt: Der Ball liegt noch genau da, wo er ihn hingeschosse hat.',sceneFilm:'klauselfmeter'},
   ],
 },
 haschertkanister:{
   direct:true,xp:60,caller:'Haschert',title:'Hascherts 500 Kubik',
   item:'Hascherts roter Kanister',icon:'⛽',asset:'haschert-kanister.png',
   line:'Schau nach „Der Ball auf dem Dach“ bei Haschert am Mofa vorbei.',
   hints:['Frag Werner, was er unten am Sportheim gesehen hat. Schläft er schon, klopf ans Fenster.',
     'Frag Stanges Klaus am Sportplatz nach den Kanistern und prüfe ihre Griffe.',
     'Bring Haschert den Kanister zum Mofa an der Kastanie.'],
   steps:[
     null,
     {place:'Werner',label:'Werner nach Hascherts Kanister fragen',
      line:'Ich wollt grad los, da hat de Haschert am Mofa nachgefüllt. Nachher war er fort, und sei Kanister stand noch auf de Bank. Seiner hat schwarzes Isolierband am Griff.',
      sceneFilm:'haschertkanister'},
     {place:'Stanges Klaus',label:'Stanges Klaus nach den roten Kanistern fragen',perform:()=>openSportFuelShelf()},
     null,
   ],
 },
};

const villageErrands={
 ...openVillageErrands,
 fotoetui:{
   story:true,caller:'Elke',title:'Das Kerb-Negativ',item:'Fotonegativ in der Hülle mit rotem Gummiband',icon:'🎞️',asset:'kerb-fotonegativ.png',
   line:'Ich hab beim Aufräumen ein Filmetui mit rotem Gummiband gefunden. Klopf bei mir an. Der Michael kennt sich doch mit sowas aus.',
   hints:['Klopf bei Elke an der Gralle.','Zeig Michael beim Werner das Filmetui.','Bring das beschriftete Filmetui zu Elke zurück.'],
 },
 handglocke:{
   caller:'Jugendwart',title:'Die Messingglocke',item:'Messingglocke der Jugendfeuerwehr',icon:'🔔',asset:'messingglocke.png',
   line:'Für die Tombola haben wir unsere Messingglocke ans Sportheim ausgeliehen. Die fehlt uns bei der nächsten Übung. Frag mal am Sportplatz nach.',
   hints:['Frag am Sportplatz beim Stanges Klaus nach der Messingglocke.','Such am Sportplatz nach der Glocke. Klaus hat zwei mögliche Stellen genannt.','Bring die Glocke zum Jugendwart ins Feuerwehrhaus.'],
 },
 zollstock:{
   caller:'Seppel',title:'Der Zollstock unterm Wackeltisch',item:'Seppels Zollstock mit schwarzem Strich',icon:'📏',asset:'seppels-zollstock.png',
   line:'Der Holger hat meinen Zollstock mitgenommen. Hinten ist ein schwarzer Strich drauf. Frag ihn beim Werner, wo er den gelassen hat.',
   hints:['Frag Holger beim Werner nach dem Zollstock. Spielst du selbst Holger, kannst du dich am Stammtisch erinnern.',
     'Frag Elke in der Gralle nach dem Wackeltisch.','Bring den Zollstock zu Seppel an Holgers Elternhaus.'],
 },
};
const villageErrandFinished=4;

function checkedVillageErrands(source){
 return Object.fromEntries(Object.keys(villageErrands).map(id=>{
   const step=source?.[id]?.step;
   const result=source?.[id]?.result;
   return [id,{step:Number.isInteger(step)&&step>=0&&step<=villageErrandFinished?step:0,
     result:['privat','runde','filz','offen'].includes(result)?result:null,
     ...(id==='haschertkanister'?{offered:source?.[id]?.offered===true||step>0,
       departureDay:Number.isSafeInteger(source?.[id]?.departureDay)?source[id].departureDay:0}:{})}];
 }));
}
function villageErrandState(id){return houseQuests().errands[id];}
function villageErrandProgress(id){
 const step=villageErrandState(id).step;
 return step===villageErrandFinished?'done':step?'active':'new';
}
function moveVillageErrand(id,from,to,result=null){
 const errand=villageErrandState(id);
 if(errand.step!==from)return false;
 errand.step=to;
 if(result)errand.result=result;
 storeLedger();
 return true;
}
function villageErrandItems(){
 return Object.entries(villageErrands).flatMap(([id,quest])=>{
   if(!quest.asset)return [];
   const {step}=villageErrandState(id);
   const item=id==='fotoetui'?step===2||step===3:step===3;
   return item?[[quest.icon,quest.item+(id==='fotoetui'&&step===3?' · beschriftet':''),quest.asset,baseQuestJournalHint(id)]]:[];
 });
}

function gralleVillageErrandActions(){
 const actions=[];
 const photo=villageErrandState('fotoetui').step;
 if(photo===1)actions.push(['Elke nach dem Filmetui fragen',()=>{
   if(!moveVillageErrand('fotoetui',1,2))return;
   setVillageScene('Elke','Hier, das Etui mit dem roten Band. Halt das Negativ an den Rändern. Michael kann dir sagen, was drauf ist.');
   showVillageItem(villageErrands.fotoetui.asset,villageErrands.fotoetui.item);
 }]);
 if(photo===3)actions.push(['Elke das beschriftete Filmetui zurückgeben',()=>{
   const result=villageErrandState('fotoetui').result;
   if(!moveVillageErrand('fotoetui',3,villageErrandFinished))return;
   setVillageScene('Elke',result==='runde'?
     'Ihr habt den Bollerwagen alle wiedererkannt? Dann lass ich noch einen Abzug für den Stammtisch machen.':
     'Danke. Dann bekommt der Besitzer den nächsten Abzug persönlich. Auf der Rückseite schreib ich „Kerb, Sonntag“ hin.');
 }]);
 if(villageErrandState('zollstock').step===2)actions.push(['Elke nach dem Wackeltisch fragen',()=>{
   houseDoorChoice('Elke','Der Zollstock steckt unter dem kurzen Tischbein. Ziehst du ihn raus, wackelt der Tisch wieder. Da liegt aber noch ein Stück Filz.',[
     ['Den Filz unterlegen und den Zollstock mitnehmen',()=>collectSeppelRule('filz')],
     ['Den Zollstock mitnehmen und Elke Bescheid sagen',()=>collectSeppelRule('offen')],
   ]);
 }]);
 return actions;
}
function collectSeppelRule(result){
 if(!moveVillageErrand('zollstock',2,3,result))return;
 setVillageScene('Elke',result==='filz'?'Stell mal das Glas zurück. Siehste, jetzt steht es gerade. Nimm Seppel seinen Zollstock mit.':
   'Danke fürs Bescheidsagen. Ich räum den Tisch erst mal ab. Seppel kriegt seinen Zollstock wieder.');
 showVillageItem(villageErrands.zollstock.asset,villageErrands.zollstock.item);
}
function sportBellActions(){
 const step=villageErrandState('handglocke').step;
 if(step===1)return [['Stanges Klaus nach der Messingglocke fragen',()=>{
   if(!moveVillageErrand('handglocke',1,2))return;
   dismissSportShout();
   setVillageScene('Stanges Klaus','Die Glocke stand beim Abbau neben der Bank. Später hab ich die Tombola-Sachen in die grüne Gerätekiste gelegt.',
     ...sportBellActions()[0]);
 }]];
 if(step!==2)return [];
 return [['Nach der Glocke suchen',()=>{
   dismissSportShout();
   houseDoorChoice(playerName(),'Die Bank ist direkt neben der grünen Gerätekiste. Wo schaust du nach?',[
     ['Unter die Bank schauen',()=>{
       setVillageScene(playerName(),'Da liegt nur ein leerer Losblock.',...sportBellActions()[0]);
     }],
     ['In die grüne Gerätekiste schauen',()=>{
       if(!moveVillageErrand('handglocke',2,3))return;
       setVillageScene(playerName(),'Da ist die Messingglocke, in ein altes Trikot gewickelt. Ich bring sie zum Feuerwehrhaus.');
       showVillageItem(villageErrands.handglocke.asset,villageErrands.handglocke.item);
     }],
   ]);
 }]];
}
function fireBellActions(){
 return villageErrandState('handglocke').step===3?[['Die Messingglocke zurückgeben',()=>{
   if(!moveVillageErrand('handglocke',3,villageErrandFinished))return;
   setVillageScene('Jugendwart','Da is se ja! Bei der nächsten Übung klingel ich damit, wenn die Gruppe raus soll.');
 }]]:[];
}
function seppelRuleActions(){
 return villageErrandState('zollstock').step===3?[['Seppel den Zollstock geben',()=>{
   const {result}=villageErrandState('zollstock');
   if(!moveVillageErrand('zollstock',3,villageErrandFinished))return;
   setVillageScene('Seppel · Sprechanlage',result==='filz'?
     'Mei Zollstock wieder da und der Tisch steht gerade? Des muss ich mir bei der Elke angucken. Danke!':
     'Der mit dem schwarzen Strich, genau. Ich geh morgen zur Elke und guck mir des kurze Bein an. Danke!');
   finishVillageDoorVisit();
 }]]:[];
}

function villageErrandTalkActions(name){
 if(!pubEveningOpen()||personAsleep(name))return [];
 if(name==='Michael'&&villageErrandState('fotoetui').step===2){
   const own=name===playerName();
   return [[own?'Das Negativ gegen die Lampe halten':'Michael das Filmetui zeigen',()=>{
     const speaker=own?playerName():'Michael';
     villagePubScene(speaker,'Auf dem Negativ: der rote Bollerwagen vorm Hof. Die Aufnahme war sonntags nach der Kerb. Was machen wir damit?',[
       ['Den Fund unter uns behalten',()=>identifyNegative('privat')],
       ['Den anderen in der Kneipe davon erzählen',()=>identifyNegative('runde')],
     ]);
   }]];
 }
 if(name==='Holger'&&villageErrandState('zollstock').step===1){
   return [[name===playerName()?'Sich an den Zollstock erinnern':'Holger nach Seppels Zollstock fragen',()=>{
     if(!moveVillageErrand('zollstock',1,2))return;
     villagePubScene('Holger','Ach, den hab ich unter’n Tisch in de Gralle geklemmt. Der hat gewackelt. Frag die Elke, ob der Tisch noch so steht.');
   }]];
 }
 return [];
}
function identifyNegative(result){
 if(!moveVillageErrand('fotoetui',2,3,result))return;
 if(result==='runde'){
   villagePubScene(playerName(),'Wisster noch den roten Bollerwagen? Die Elke hat das Negativ wiedergefunden.');
   queuePubReaction('Lissy','Der Wagen war rot? Unter den Jacken hab ich den gar nicht mehr gesehen!',performance.now()/1000,3);
 }else villagePubScene(playerName(),'Ich schreib’s aufs Etui und bring’s der Elke zurück.');
}

function openVillageErrandActions(place){
 const inPub=place==='Werner'||place==='Lissy';
 if(inPub&&(!pubEveningOpen()||personAsleep(place)))return [];
 return Object.entries(openVillageErrands).flatMap(([id,quest])=>{
   const {step}=villageErrandState(id);
   const visit=quest.steps[step];
   if(visit?.place!==place||visit.film){
     if(!inPub)return [];
     const previous=quest.steps.slice(0,step).findLast(entry=>entry?.place===place&&entry.line&&!entry.sceneFilm);
     return previous?[[repeatConversationLabel(quest.title),()=>villagePubScene(place,previous.line)]]:[];
   }
   if(id==='haschertkanister'&&inPub&&haschertFuelAfterHours())return [];
   const finish=()=>{
     const next=step===quest.steps.length-1?villageErrandFinished:step+1;
     if(!moveVillageErrand(id,step,next))return;
     if(inPub)villagePubScene(place,visit.line);
     else{
       setVillageScene(place,visit.line);
       if(place==='Stanges Klaus')refreshSportErrandActions();
       else showVillageErrandActions(openVillageErrandActions(place));
       if(visit.preview)showVillageItem(...visit.preview);
     }
     if(visit.sceneFilm)openStoryFilm(visit.sceneFilm);
   };
   const perform=()=>{
     if(villageErrandState(id).step!==step)return;
     if(!inPub&&place==='Stanges Klaus')dismissSportShout();
     if(visit.perform){visit.perform();return;}
     if(!visit.question){finish();return;}
     const retry=()=>{
       const words='Das passt noch nicht. Geh die Hinweise im Questbuch noch mal durch.';
       if(inPub)villagePubScene(place,words,[[visit.label,perform]]);
       else setVillageScene(place,words,visit.label,perform);
     };
     const choices=[[visit.other,retry],[visit.answer,finish]];
     if(inPub)villagePubScene(place,visit.question,choices);
     else houseDoorChoice(place,visit.question,choices);
   };
   return [[visit.label,perform]];
 });
}
