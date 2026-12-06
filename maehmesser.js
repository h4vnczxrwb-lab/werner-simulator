'use strict';

const mowerBookHint='Mir war, als hätte eine Frau unser Telefonbuch mitgenommen. Ich war bloß kurz in der Küche. Die war schon wieder weg, da hat sie draußen ganz laut gerufen. Den Namen hab ich nicht verstanden.';
const mowerBookCover='maehmesser-telefonbuch.webp';
const mowerParcel='maehmesser-paket.webp';
const mowerBookOpen=new Image();
mowerBookOpen.src='./maehmesser-telefonbuch-offen.webp';

function checkedMowerQuest(saved,day){
 const stage=['auftrag','suche','buch','bestellt','paket','erledigt'].includes(saved?.stage)?saved.stage:null;
 const orderDay=Number.isSafeInteger(saved?.orderDay)&&saved.orderDay>0&&saved.orderDay<=day?saved.orderDay:0;
 return {stage:stage==='bestellt'&&!orderDay?'buch':stage,orderDay};
}

function mowerQuest(){return villageStories().mowerQuest;}
function mowerPackageReady(){return mowerQuest().stage==='bestellt'&&ledger.day>mowerQuest().orderDay;}

function mowerQuestHint(){
 const quest=mowerQuest();
 switch(quest.stage){
   case 'auftrag':return 'Gib bei Lissy im Namen von Stanges Klaus die Bestellung für die Mähmesser auf.';
   case 'suche':return 'Eine Frau hat das Telefonbuch mitgenommen. Lissy hat sie draußen laut nach jemandem rufen hören. Hör dich im Dorf um.';
   case 'buch':return 'Bring das Telefonbuch zu Lissy. Sie braucht die Nummer von ihrem Messerschleifer.';
   case 'bestellt':return mowerPackageReady()?'Hol das Paket mit den Mähmessern bei Lissy ab.':'Die Messer sind bestellt. Das Paket kommt am nächsten Spieltag.';
   case 'paket':return 'Bring das Paket mit den Mähmessern zu Stanges Klaus an den Sportplatz.';
   case 'erledigt':return 'Die neuen Mähmesser sind bei Stanges Klaus angekommen.';
   default:return 'Sprich Stanges Klaus am Sportplatz auf den Aufsitzmäher an.';
 }
}

function mowerPitchAction(){
 const stage=mowerQuest().stage;
 if(stage==='paket')return ['Stanges Klaus die Mähmesser bringen',deliverMowerPackage];
 if(stage==='erledigt')return [repeatConversationLabel('Stanges Klaus und die Mähmesser'),talkToKlausAboutMower];
 return [stage?'Stanges Klaus noch mal auf die Mähmesser ansprechen':'Stanges Klaus auf den Mäher ansprechen',talkToKlausAboutMower];
}

function talkToKlausAboutMower(){
 if(currentVillagePlace!==villagePlaces.pitch||pubClosedForNight())return;
 dismissSportShout();
 const quest=mowerQuest();
 if(!quest.stage){
   quest.stage='auftrag';
   storeLedger();
   setVillageScene('Stanges Klaus','Guck dir des Gras an. Der Mäher ruppt nur noch! Die Messer sinn stumpf. Kannst du die Lissy in meinem Namen nach neuen fragen? Ihr Messerschleifer besorgt auch Mähmesser.',
     'Zurück zum Sportplatz',()=>visitFootballPitch(false));
 }else if(quest.stage==='paket')deliverMowerPackage();
 else setVillageScene('Stanges Klaus',quest.stage==='erledigt'?'Jetzt schneidet er wieder. So muss des aussehe!':
   'Die Messer gehen auf mich. Sag der Lissy, sie soll sie für de Stanges Klaus bestelle.',
   'Zurück zum Sportplatz',()=>visitFootballPitch(false));
}

function mowerLissyActions(){
 if(!pubEveningOpen()||personAsleep('Lissy'))return [];
 switch(mowerQuest().stage){
   case 'auftrag':return [['Bei Lissy für Stanges Klaus Mähmesser bestellen',orderMowerBlades]];
   case 'suche':return [[repeatConversationLabel('Das verschwundene Telefonbuch'),orderMowerBlades]];
   case 'buch':return [['Lissy das Telefonbuch zurückgeben',orderMowerBlades]];
   case 'bestellt':return [mowerPackageReady()?['Das Paket mit den Mähmessern bei Lissy abholen',orderMowerBlades]:
     recurringConversation('lissy.maehmesser.warten','Nach dem Paket für Stanges Klaus fragen','Lieferung der Mähmesser',orderMowerBlades)];
   case 'paket':case 'erledigt':return [[repeatConversationLabel('Mähmesser für Stanges Klaus'),orderMowerBlades]];
   default:return [];
 }
}

function orderMowerBlades(){
 if(!pubEveningOpen()||personAsleep('Lissy'))return;
 const quest=mowerQuest();
 switch(quest.stage){
   case 'auftrag':
     quest.stage='suche';
     storeLedger();
     speak('Lissy','Der Messerschleifer von meinen Küchenmessern kann dem Klaus welche besorgen. Aber erst brauch ich unser Telefonbuch wieder. '+mowerBookHint,mowerLissyActions);
     break;
   case 'suche':
     speak('Lissy',mowerBookHint,mowerLissyActions);
     break;
   case 'buch':
     quest.stage='bestellt';
     quest.orderDay=ledger.day;
     storeLedger();
     speak('Lissy','Die Nummer hat sie stehen lassen. Warte, ich ruf an. … Ja, die Mähmesser für de Stanges Klaus. … Gut, dann morgen.',locationActions);
     break;
   case 'bestellt':
     if(!mowerPackageReady()){
       speak('Lissy','Die Messer sind bestellt. Das Paket kommt morgen.',locationActions);
       return;
     }
     quest.stage='paket';
     storeLedger();
     villagePubScene('Lissy','Da ist das Paket für de Stanges Klaus. Bring’s ihm runter an den Sportplatz.');
     inspectMowerPackage();
     break;
   case 'paket':case 'erledigt':
     speak('Lissy',mowerQuestHint(),locationActions);
     break;
 }
}

function askPetraForMowerBook(){
 if(currentVillagePlace!==villagePlaces.neighbors||mowerQuest().stage!=='suche'||pubClosedForNight())return;
 setVillageScene('Petra','Ja, ich hab’s mitgenomme. Ich streich die Mädchennummern aus der Gegend raus. De Markus braucht die gar net erst anzurufe. Wart, ich bin noch net fertig.',
   'Kurz warten',finishPetraMowerBook,['Zurück zur Straße',()=>returnFromNeighborDoor(iddeDoorPath)]);
 showVillageItem(mowerBookCover,'Werners Telefonbuch');
}

function finishPetraMowerBook(){
 if(currentVillagePlace!==villagePlaces.neighbors||mowerQuest().stage!=='suche')return;
 setVillageScene('Petra','Die noch. Und die da aa.');
 showVillageItem(()=>mowerBookPage(1),'Petras Seite im Telefonbuch');
 waitAtNeighborHouses(550,()=>{
   showVillageItem(()=>mowerBookPage(2),'Petras Seite im Telefonbuch');
   waitAtNeighborHouses(550,()=>{
     setVillageScene('Petra','So. Da, nimm’s wieder mit. Ich brauch’s nimmer.',
       'Telefonbuch mitnehmen',takeMowerBook,['Zurück zur Straße',()=>returnFromNeighborDoor(iddeDoorPath)]);
     showVillageItem(()=>mowerBookPage(3),'Petras Seite im Telefonbuch');
   });
 });
}

function takeMowerBook(){
 if(currentVillagePlace!==villagePlaces.neighbors||mowerQuest().stage!=='suche'||pubClosedForNight())return;
 mowerQuest().stage='buch';
 storeLedger();
 setVillageScene(playerName(),'Das Telefonbuch ist wieder da. Ich bring’s der Lissy.',
   'Zurück zur Straße',()=>returnFromNeighborDoor(iddeDoorPath));
 showVillageItem(mowerBookCover,'Werners Telefonbuch');
}

function deliverMowerPackage(){
 if(currentVillagePlace!==villagePlaces.pitch||mowerQuest().stage!=='paket'||pubClosedForNight())return;
 dismissSportShout();
 mowerQuest().stage='erledigt';
 storeLedger();
 setVillageScene('Stanges Klaus','Des sind se! Jetzt kann ich endlich wieder mähen, statt dem Gras die Haare rauszureiße. Danke dir! +50 XP',
   'Zurück zum Sportplatz',()=>visitFootballPitch(false));
}

function mowerBookPage(struck){
 const page=document.createElement('canvas');
 page.width=448;page.height=320;
 const paint=page.getContext('2d');
 if(mowerBookOpen.naturalWidth)paint.drawImage(mowerBookOpen,0,0,page.width,page.height);
 else{
   paint.fillStyle='#d9bf85';paint.fillRect(12,10,424,300);
   paint.fillStyle='#957342';paint.fillRect(228,10,4,300);
 }
 paint.strokeStyle='#902d30';paint.lineWidth=4;
 const lines=[[240,89,310],[326,124,396],[241,163,310]];
 for(let i=0;i<struck;i++){
   const [x,y,end]=lines[i];
   paint.beginPath();paint.moveTo(x,y+3);paint.lineTo((x+end)/2,y-2);paint.lineTo(end,y+1);paint.stroke();
 }
 return page.toDataURL();
}

function inspectMowerPackage(open=false){
 if(mowerQuest().stage!=='paket')return;
 openQuestItemDetail(open?'maehmesser-paket-offen.webp':mowerParcel,'Paket mit Mähmessern',
   open?'Zwei neue Mähmesser für den Aufsitzmäher.':'Für Stanges Klaus am Sportplatz.',
   open?['Verpackung ansehen',()=>inspectMowerPackage()]:['Paket öffnen',()=>inspectMowerPackage(true)]);
}
