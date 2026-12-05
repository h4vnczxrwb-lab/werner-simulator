'use strict';

const thomasPokal='thomas-trinkolympiade.webp';
const thomasPokalStory=[
 ['Werner','Des W steht für Werners Trinkolympiade. Der Pokal war für den besten Trinker der Mannschaft. Gewonnen hat der Thomas.'],
 ['Werner','Der hat den Hogan, den Elleg und die ganze Mannschaft unter den Tisch gesoffen. Einer nach dem andern war weg, und der Thomas hat einfach weitergetrunken.'],
 ['Werner','„Atomleber“ haben sie immer gesagt. Am Schluss hat er die halbe Mannschaft sogar noch heimgefahren.'],
 ['Lissy','Ja, im Handwagen! Fürs Heimfahren hätte der Handwagen auch einen Pokal verdient.'],
];

const openVillageErrands={
 deckelbestellung:{
   direct:true,xp:70,caller:'Lissy',title:'Die Bestellung auf dem Deckel',
   line:'Frag Lissy beim Werner nach dem rätselhaften Bierdeckel.',
   hints:['Frag Elke in der Gralle, was mit „einer ohne“ gemeint war.','Sag Lissy, was auf dem Deckel bestellt wurde.'],
   steps:[
     {place:'Lissy',label:'Lissy nach dem rätselhaften Bierdeckel fragen',
      line:'Auf dem alten Deckel steht „einer ohne“. Mehr net. Die Elke hat den geschrieben. Frag sie mal, bevor ich dem Falschen was hinstell.'},
     {place:'Elke',label:'Elke den Spruch vom Bierdeckel vorlesen',
      line:'Ach, das war meine Bestellung. Wenn mir einer en Schwazze angeboten hat, hab ich gesagt: „Ja, aber nur ohne Cola. Ich bin im Dienst.“ Die Idee war vom Werner. Der hat gemeint, wenn ich die Cola weglass, trink ich insgesamt weniger und bin am nächsten Morgen fitter. Seitdem trink ich meinen Asbach pur.'},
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
     {place:'Werner',label:'Werner nach dem W unter dem Pokal fragen',story:thomasPokalStory},
     {place:'Stanges Klaus',label:'Stanges Klaus vom eingeritzten W erzählen',
      question:'Was schreib ich aufs neue Schild?',
      answer:'Werners Trinkolympiade · Sieger Thomas',other:'Werners Pokal · Sieger Werner',
      line:'Gut. „Werners Trinkolympiade – Sieger Thomas“. So kommt er wieder ins Regal.'},
   ],
 },
 uebungseimer:{
   direct:true,xp:80,caller:'Jugendwart',title:'Der Eimer mit dem weißen Strich',
   line:'Klingel am Feuerwehrhaus und frag den Jugendwart nach dem Übungseimer.',
   hints:['Frag Stanges Klaus am Sportplatz, wer den Eimer beim Abbau mitgenommen hat.','Frag Elke in der Gralle nach dem Eimer mit dem weißen Strich.','Sag dem Jugendwart, wo der Eimer steht.'],
   steps:[
     {place:'Jugendwart',label:'Den Jugendwart nach dem Übungseimer fragen',
      line:'Uns fehlt der Eimer mit dem weißen Strich. Der stand zuletzt beim Sportheim, als wir da geübt haben. Frag den Klaus, der hat hinterher zugesperrt.'},
     {place:'Stanges Klaus',label:'Stanges Klaus nach dem Übungseimer fragen',
      line:'Die Elke hat den mitgenommen. Sie hat gedacht, der gehört zu ihren Putzsachen vom Fest. Frag mal in der Gralle.'},
     {place:'Elke',label:'Elke nach dem Eimer mit dem weißen Strich fragen',
      line:'Der steht ausgespült im Hof neben den leeren Kästen. Sag dem Jugendwart, er kann ihn holen. Aber diesmal soll er seinen Namen draufschreiben. Einen weißen Strich krieg ich beim Putzen selber hin.'},
     {place:'Jugendwart',label:'Dem Jugendwart sagen, wo der Übungseimer steht',
      question:'Wo soll ich ihn einsammeln?',
      answer:'Im Hof der Gralle bei den leeren Kästen',other:'In der Garage am Sportheim',
      line:'Gut, den hol ich gleich. Und der Edwin darf seinen Namen draufschreiben. Der hat den weißen Strich ja schließlich für eindeutig gehalten.'},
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
     result:['privat','runde','filz','offen'].includes(result)?result:null}];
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
   if(visit?.place!==place)return [];
   const finish=()=>{
     const next=step===quest.steps.length-1?villageErrandFinished:step+1;
     if(!moveVillageErrand(id,step,next))return;
     if(inPub)villagePubScene(place,visit.line);
     else{
       setVillageScene(place,visit.line);
       showVillageErrandActions(openVillageErrandActions(place));
       if(visit.preview)showVillageItem(...visit.preview);
     }
   };
   const perform=()=>{
     if(villageErrandState(id).step!==step)return;
     if(!inPub&&place==='Stanges Klaus')dismissSportShout();
     if(visit.story){
       playThomasPokalStory(()=>moveVillageErrand(id,step,step+1));
       return;
     }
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

function playThomasPokalStory(complete,index=0){
 const [speaker,line]=thomasPokalStory[index];
 if(index<thomasPokalStory.length-1){
   villagePubScene(speaker,line,[['Weiter',()=>playThomasPokalStory(complete,index+1)]]);
   return;
 }
 if(!complete())return;
 villagePubScene(speaker,line);
 const delay=speechReadTime(line,0);
 playRoomSound('./werner-lachen.wav',delay);
 playTableLaughter(4,delay+.85);
}
