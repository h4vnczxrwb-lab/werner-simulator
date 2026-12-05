'use strict';

const villageErrands={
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
