'use strict';

const timHomeBell=document.querySelector('#tim-home-bell');
const patrickManuelHomeBell=document.querySelector('#patrick-manuel-home-bell');
const michaelHomeBell=document.querySelector('#michael-home-bell');
const raymundoHomeBell=document.querySelector('#raymundo-home-bell');
const raymundoFlag=document.querySelector('#raymundo-home-flag');
const kaiHomeBell=document.querySelector('#kai-home-bell');
const kaiGrandmotherCall=document.querySelector('#kai-grandmother-call');
const leoOnBalcony=document.querySelector('#leo-on-balcony');
const leoWindowPennant=document.querySelector('#leo-window-pennant');
const timGardenFlag=document.querySelector('#tim-garden-flag');
const timFlagPaint=timGardenFlag.getContext('2d');
const thaiFlagStripes=['#a72f3c','#f0eadc','#333556','#333556','#f0eadc','#a72f3c'];
const timFlagQuestion=['Leo nach der Flagge fragen',askLeoAboutOn];
const leoCanvas=leoOnBalcony.getContext('2d');
const leoSprites=new Image();
const familyHomeReducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const leoFrameWidth=36;
const leoFrameHeight=64;
const leoWalkPoses=[1,2,3,4,5,6];
const leoBalconyPath=[[286,235],[295,242],[310,247]];
// The clear areas above and between the balusters in tims-elternhaus.webp.
const leoBalconyOpenings=new Path2D();
leoBalconyOpenings.rect(0,0,640,211);
for(const [x,width] of [[275,2],[283,2],[291,2],[300,2],[310,2],[319,3],[329,2]]){
 leoBalconyOpenings.rect(x,215,width,31);
}
const ronnyIntercom='Ronny · Sprechanlage';
const homeParents={Tim:'Leo',Idde:'Petra',Toady:'Gerd',Holger:'Seppel',Patrick:ronnyIntercom,Manu:ronnyIntercom};
const homeReplies=[
 'Hast du so viel getrunken, dass du deinen Schlüssel nicht benutzen kannst?',
 'Wie oft hab ich dir gesagt, du sollst deinen Schlüssel mitnehmen?',
 'Ei, guck erst mal in die andere Hosentasche!',
 'Jetzt klingel net das ganze Haus wach. Probier deinen Schlüssel noch mal.',
];
const lastHomeReply=new Map();
let familyHomeTimeout=null,kaiCallTimeout=null;
let leoAnimationFrame=null,timFlagFrame=null;
let timHomeVisit=0;

function showOwnHomeReply(owner,action='',next=null){
 if(playerName()!==owner)return false;
 const previous=lastHomeReply.get(owner);
 const index=previous===undefined?(ledger.alcohol>=80?0:1):(previous+1)%homeReplies.length;
 lastHomeReply.set(owner,index);
 const reply=owner==='Toady'&&!action?homeReplies[index]+' '+gerdFarewell():homeReplies[index];
 setVillageScene(homeParents[owner],reply,action,next);
 return true;
}
function resetFamilyHomes(){
 clearTimeout(familyHomeTimeout);
 clearTimeout(kaiCallTimeout);
 kaiCallTimeout=null;
 kaiGrandmotherCall.hidden=true;
 cancelAnimationFrame(leoAnimationFrame);
 cancelAnimationFrame(timFlagFrame);
 timFlagFrame=null;
 timGardenFlag.hidden=true;
 leoWindowPennant.hidden=true;
 familyHomeTimeout=null;
 leoAnimationFrame=null;
 timHomeVisit++;
 timHomeBell.hidden=true;
 patrickManuelHomeBell.hidden=true;
 michaelHomeBell.hidden=true;
 raymundoHomeBell.hidden=true;
 raymundoFlag.hidden=true;
 lupitaWindowCassette.hidden=true;
 kaiHomeBell.hidden=true;
 leoOnBalcony.hidden=true;
}
function waitAtFamilyHome(delay,next){
 clearTimeout(familyHomeTimeout);
 familyHomeTimeout=setTimeout(()=>{
   familyHomeTimeout=null;
   if(villageDialog.open)next();
 },delay);
}
function visitTimsHome(){
 if(!leoSprites.src)leoSprites.src='./leo-balkon-sprites.png';
 refreshTimHomePennant();
 timGardenFlag.hidden=false;
 paintTimGardenFlag(performance.now());
 setVillageScene(playerName(),playerName()==='Tim'?'Daheim.':'Ob der Tim daheim ist?','Klingeln',ringAtTimsHome);
}
function refreshTimHomePennant(){
 leoWindowPennant.hidden=currentVillagePlace!==villagePlaces.timHome||keepsakeStage('wimpel')!=='erledigt';
}
function paintTimGardenFlag(now){
 if(timGardenFlag.hidden)return;
 timFlagPaint.clearRect(0,0,timGardenFlag.width,timGardenFlag.height);
 timFlagPaint.fillStyle='#594337';
 timFlagPaint.fillRect(2,2,2,33);
 timFlagPaint.fillStyle='#b89963';
 timFlagPaint.fillRect(2,1,2,2);
 const still=familyHomeReducedMotion.matches;
 for(let x=0;x<26;x++){
   const fold=still?0:Math.round(Math.sin(x*.26-now*.006)*x/14);
   thaiFlagStripes.forEach((color,row)=>{
     timFlagPaint.fillStyle=color;
     timFlagPaint.fillRect(x+4,4+fold+row*2,1,2);
   });
 }
 timFlagFrame=still?null:requestAnimationFrame(paintTimGardenFlag);
}
function askLeoAboutOn(){
 const wimpel=keepsakeDoorAction('wimpel');
 const primary=playerName()==='Tim'?['Leo sagen, dass du zum Werner gehst',answerLeoAsTim]:['Nach Tim fragen',askLeoForTim];
 setVillageScene('Leo','Die kleine Flagge ist für mei Frau On. Sie kommt aus Thailand und hat sie sich für den Garten gewünscht.',
   ...primary,wimpel);
}
function ringAtTimsHome(){
 playDoorbell();
 setVillageScene('','Ding Dong!');
 waitAtFamilyHome(1500,()=>{
   const wimpel=keepsakeDoorAction('wimpel');
   if(showOwnHomeReply('Tim',...(wimpel??['Leo sagen, dass du zum Werner gehst',answerLeoAsTim]))){
     showVillageErrandActions([timFlagQuestion]);
     return;
   }
   walkLeoToBalcony();
 });
}
function answerLeoAsTim(){
 setVillageScene('Tim','Ich bin’s, Papa. Ich geh noch mal kurz zum Werner.');
 waitAtFamilyHome(1250,()=>{
   setVillageScene('Leo','Kurze Runde, gell? Und wenn’s regnet, lauf den Buckel langsam runter.');
   finishVillageDoorVisit(4000);
 });
}
function drawLeoOnBalcony(pose,[x,y],progress){
 const height=54+Math.round(10*Math.min(progress*2,1));
 const width=Math.round(leoFrameWidth*height/leoFrameHeight);
 leoCanvas.clearRect(0,0,leoOnBalcony.width,leoOnBalcony.height);
 leoCanvas.save();
 leoCanvas.clip(leoBalconyOpenings);
 if(progress<.48){
   // Reveal Leo gradually as he passes in front of the open door leaf.
   const reveal=progress/.48;
   leoCanvas.beginPath();
   leoCanvas.rect(Math.round(293-31*reveal),175,Math.round(10+55*reveal),80);
   leoCanvas.clip();
 }
 leoCanvas.imageSmoothingEnabled=false;
 leoCanvas.drawImage(leoSprites,pose*leoFrameWidth,0,leoFrameWidth,leoFrameHeight,
   Math.round(x-width/2),Math.round(y-height),width,height);
 leoCanvas.restore();
}
async function walkLeoToBalcony(){
 const visit=timHomeVisit;
 const greet=()=>setVillageScene('Leo','Was gidds???','Nach Tim fragen',askLeoForTim,keepsakeDoorAction('wimpel'),timFlagQuestion);
 try{
   await leoSprites.decode();
 }catch{
   if(visit===timHomeVisit&&villageDialog.open)greet();
   return;
 }
 if(visit!==timHomeVisit||!villageDialog.open)return;
 const walk=walkPlan(leoBalconyPath,16);
 const start=performance.now();
 function step(now){
   if(visit!==timHomeVisit||!villageDialog.open){leoAnimationFrame=null;return;}
   const elapsed=Math.max(0,now-start)/1000;
   const progress=familyHomeReducedMotion.matches?1:Math.min(elapsed/walk.duration,1);
   const pose=progress===1?0:leoWalkPoses[Math.floor(elapsed*10)%leoWalkPoses.length];
   drawLeoOnBalcony(pose,along(walk,progress),progress);
   leoOnBalcony.hidden=false;
   if(progress<1){
     leoAnimationFrame=requestAnimationFrame(step);
     return;
   }
   leoAnimationFrame=null;
   greet();
 }
 leoAnimationFrame=requestAnimationFrame(step);
}
function askLeoForTim(){
 setVillageScene(playerName(),'Ist der Tim da?');
 waitAtFamilyHome(1750,()=>{
   setVillageScene('Leo','Der meld sich nid bei mir ab. Gugg ma beim Werner oder in de Gralle.');
   finishVillageDoorVisit(4750);
 });
}
function visitPatrickManuelHome(){
 const ownHome=playerName()==='Patrick'||playerName()==='Manu';
 setVillageScene(playerName(),ownHome?'Daheim.':'Ob Patrick und Manuel daheim sind?','Klingeln',ringAtPatrickManuelHome);
}
function ringAtPatrickManuelHome(){
 playDoorbell();
 setVillageScene('','Ding Dong!');
 waitAtFamilyHome(1500,()=>{
   const reply=ronnyCardsAtDoor()?['Ronny fragen, was los ist',continueRonnyCardQuest]:
     ['Noch mal klingeln',ringAtPatrickManuelHome];
   if(showOwnHomeReply('Patrick',...reply)||showOwnHomeReply('Manu',...reply))return;
   setVillageScene(ronnyIntercom,'Ja?','Nach Patrick und Manuel fragen',askRonnyForPatrickAndManuel);
 });
}
function askRonnyForPatrickAndManuel(){
 setVillageScene(playerName(),'Sind Patrick und Manuel da?');
 waitAtFamilyHome(1600,()=>setVillageScene(ronnyIntercom,
   'De Paddrigg un de Manuel sinn bei Freunde','Danke',thankRonny));
}
function thankRonny(){
 setVillageScene(playerName(),'Danke.');
 waitAtFamilyHome(1000,()=>{
   if(continueRonnyCardQuest())return;
   setVillageScene(ronnyIntercom,'Ich muss los kadde spiele beim Werner.');
   finishVillageDoorVisit();
 });
}
function visitMichaelsHome(){
 const tape=canInspectTapeWindow();
 setVillageScene(playerName(),tape?'Lupitas Kassette … Ich schau mal ins Fenster links von Michaels Haustür.':'Ob der Michael da ist?',
   'Klingeln',ringAtMichaelsHome,tape?['Ins Fenster links von der Haustür schauen',inspectLupitaCassette]:null);
 lupitaWindowCassette.hidden=!canInspectTapeWindow();
}
function ringAtMichaelsHome(){
 playDoorbell();
 setVillageScene('','Ding Dong!');
 waitAtFamilyHome(1400,()=>{
   setVillageScene('Lotte','Pedi, es had geklingelt!');
   waitAtFamilyHome(2000,()=>{
     const controller=keepsakeDoorAction('controller');
     if(canInspectTapeWindow()){
       setVillageScene('Pedi','Ich kann grad nid, ich spiel Super Nintendo! Wenn’s um die Kassette geht: Guck links von der Haustür hinter die Gardine!',
         'Das Fenster genauer ansehen',inspectLupitaCassette,controller);
     }else{
       setVillageScene('Pedi','Ich kann grad nid ich Spiel Super Nintendo!',controller?.[0],controller?.[1]);
       if(!controller)finishVillageDoorVisit(4400);
     }
   });
 });
}
function visitRaymundosHome(){
 drawRaymundoFlag();
 raymundoFlag.hidden=false;
 setVillageScene(playerName(),'Ob der Raymundo daheim ist?','Klingeln',ringAtRaymundosHome);
}
function drawRaymundoFlag(){
 const paint=raymundoFlag.getContext('2d');
 paint.clearRect(0,0,26,20);
 paint.fillStyle='#4b342e';
 paint.fillRect(1,2,24,2);
 ['#287455','#eee2cc','#bb3d3a'].forEach((color,index)=>{
   paint.fillStyle=color;
   paint.fillRect(2+index*7,4,7,14);
 });
 paint.fillStyle='#694735';
 paint.fillRect(11,8,2,4);
 paint.fillRect(13,10,3,2);
 paint.fillRect(14,7,1,3);
 paint.fillStyle='#b18651';
 paint.fillRect(15,8,2,1);
 paint.fillStyle='#436849';
 paint.fillRect(10,12,2,2);
 paint.fillRect(12,14,4,1);
 paint.fillRect(16,12,1,2);
 paint.fillStyle='#211a2140';
 paint.fillRect(2,16,21,2);
}
function ringAtRaymundosHome(){
 playDoorbell();
 setVillageScene('','Ding Dong!');
 waitAtFamilyHome(1400,()=>{
   if(playerName()==='Raymundo'){
     setVillageScene('Lupita','Rayyyymuuundo!!!','Lupita antworten',answerLupitaAsRaymundo);
     return;
   }
   setVillageScene('Lupita','Rayyyymuuundo!!!');
   waitAtFamilyHome(2250,()=>{
     setVillageScene('Lupita','¿Quién es? ¡Ay Dios mío, estoy en el baño!');
     if(canOfferLupitaCassette())waitAtFamilyHome(3300,offerLupitaCassette);
     else finishVillageDoorVisit(4650);
   });
 });
}
function answerLupitaAsRaymundo(){
 setVillageScene('Raymundo','¡Sí, mamá, soy yo! Voy un rato donde Werner.');
 waitAtFamilyHome(1400,()=>{
   setVillageScene('Lupita','¡Bueno! Y llévate la llave.');
   if(canOfferLupitaCassette())waitAtFamilyHome(2200,offerLupitaCassette);
   else finishVillageDoorVisit(3600);
 });
}
function visitKaisHome(){
 setVillageScene(playerName(),'Ob der Kai da ist?','Klingeln',ringAtKaisHome);
}
function ringAtKaisHome(){
 playDoorbell();
 setVillageScene('','Ding Dong!');
 waitAtFamilyHome(1400,()=>{
   setVillageScene('Anke','Hallo! Der Kai, der ist gerade beim Fußball, glaube ich.',
     'Wie geht’s euch denn?',askHowKaiParentsAre,
     canAskOmaAboutBreakfast()?['Kais Oma nach dem alten Kerb-Zettel fragen',askOmaAboutBreakfast]:null,
     questAccess('kai')&&!houseQuests().kai?['Nach dem Spielbericht fragen',offerKaiHomeChoice]:null);
   kaiCallTimeout=setTimeout(()=>{
     if(!villageDialog.open)return;
     kaiGrandmotherCall.hidden=false;
     kaiCallTimeout=setTimeout(()=>{
       kaiGrandmotherCall.hidden=true;
       kaiCallTimeout=null;
     },2900);
   },900);
 });
}
function askHowKaiParentsAre(){
 setVillageScene(playerName(),'Wie geht’s euch denn?');
 waitAtFamilyHome(1200,()=>setVillageScene('Andreas',
   'Gut, danke. Und dir?','Auch gut, danke.',answerKaiParents));
}
function answerKaiParents(){
 setVillageScene(playerName(),'Auch gut, danke.');
 waitAtFamilyHome(1100,()=>{
   if(questAccess('kai')&&!houseQuests().kai){
     offerKaiHomeChoice();
     return;
   }
   setVillageScene('Andreas','Ja, der Kai ist beim Fußball. Sollen wir ihm was ausrichten?',
     'Nein, nein, schon okay.',()=>finishKaiHome('Nein, nein, schon okay.'));
 });
}
timHomeBell.addEventListener('click',()=>villageAction.click());
patrickManuelHomeBell.addEventListener('click',()=>villageAction.click());
michaelHomeBell.addEventListener('click',()=>villageAction.click());
raymundoHomeBell.addEventListener('click',()=>villageAction.click());
kaiHomeBell.addEventListener('click',()=>villageAction.click());
