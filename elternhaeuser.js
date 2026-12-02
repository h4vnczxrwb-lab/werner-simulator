'use strict';

const timHomeBell=document.querySelector('#tim-home-bell');
const patrickManuelHomeBell=document.querySelector('#patrick-manuel-home-bell');
const michaelHomeBell=document.querySelector('#michael-home-bell');
const raymundoHomeBell=document.querySelector('#raymundo-home-bell');
const kaiHomeBell=document.querySelector('#kai-home-bell');
const familyHomeVisitor=document.querySelector('#family-home-visitor');
const leoOnBalcony=document.querySelector('#leo-on-balcony');
const leoCanvas=leoOnBalcony.getContext('2d');
const leoSprites=new Image();
const familyHomeReducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const leoFrameWidth=36;
const leoFrameHeight=64;
const leoWalkPoses=[1,2,3,4,5,6];
const leoBalconyPath=[[286,235],[295,242],[310,247]];
const michaelHomeExit=[[52,66],[50,76],[45,87],[37,94]];
const raymundoHomeExit=[[53,84],[52,88],[45,91],[35,96]];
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
let familyHomeTimeout=null;
let leoAnimationFrame=null;
let familyHomeExitFrame=null;
let timHomeVisit=0;

function showOwnHomeReply(owner,action='',next=null){
 if(playerName()!==owner)return false;
 const previous=lastHomeReply.get(owner);
 const index=previous===undefined?(ledger.alcohol>=80?0:1):(previous+1)%homeReplies.length;
 lastHomeReply.set(owner,index);
 setVillageScene(homeParents[owner],homeReplies[index],action,next);
 return true;
}
function resetFamilyHomes(){
 clearTimeout(familyHomeTimeout);
 cancelAnimationFrame(leoAnimationFrame);
 cancelAnimationFrame(familyHomeExitFrame);
 familyHomeTimeout=null;
 leoAnimationFrame=null;
 familyHomeExitFrame=null;
 timHomeVisit++;
 timHomeBell.hidden=true;
 patrickManuelHomeBell.hidden=true;
 michaelHomeBell.hidden=true;
 raymundoHomeBell.hidden=true;
 kaiHomeBell.hidden=true;
 familyHomeVisitor.hidden=true;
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
 setVillageScene(playerName(),playerName()==='Tim'?'Daheim.':'Ob der Tim daheim ist?','Klingeln',ringAtTimsHome);
}
function ringAtTimsHome(){
 playDoorbell();
 setVillageScene('','Ding Dong!');
 waitAtFamilyHome(1500,()=>{
   if(showOwnHomeReply('Tim','Noch mal klingeln',ringAtTimsHome))return;
   walkLeoToBalcony();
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
 const greet=()=>setVillageScene('Leo','Was gidds???','Nach Tim fragen',askLeoForTim);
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
 waitAtFamilyHome(1750,()=>setVillageScene('Leo','Der meld sich nid bei mir ab. Gugg ma beim Werner oder in de Gralle.'));
}
function visitPatrickManuelHome(){
 const ownHome=playerName()==='Patrick'||playerName()==='Manu';
 setVillageScene(playerName(),ownHome?'Daheim.':'Ob Patrick und Manuel daheim sind?','Klingeln',ringAtPatrickManuelHome);
}
function ringAtPatrickManuelHome(){
 playDoorbell();
 setVillageScene('','Ding Dong!');
 waitAtFamilyHome(1500,()=>{
   const reply=['Noch mal klingeln',ringAtPatrickManuelHome];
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
 waitAtFamilyHome(1000,()=>setVillageScene(ronnyIntercom,'Ich muss los kadde spiele beim Werner.'));
}
function visitMichaelsHome(){
 showFamilyHomeVisitor(michaelHomeExit);
 setVillageScene(playerName(),'Ob der Michael da ist?','Klingeln',ringAtMichaelsHome);
}
function ringAtMichaelsHome(){
 playDoorbell();
 setVillageScene('','Ding Dong!');
 waitAtFamilyHome(1400,()=>{
   setVillageScene('Lotte','Pedi, es had geklingelt!');
   waitAtFamilyHome(2000,()=>{
     setVillageScene('Pedi','Ich kann grad nid ich Spiel Super Nintendo!');
     waitAtFamilyHome(3200,()=>leaveFamilyHome(michaelHomeExit));
   });
 });
}
function visitRaymundosHome(){
 showFamilyHomeVisitor(raymundoHomeExit);
 setVillageScene(playerName(),'Ob der Raymundo daheim ist?','Klingeln',ringAtRaymundosHome);
}
function ringAtRaymundosHome(){
 playDoorbell();
 setVillageScene('','Ding Dong!');
 waitAtFamilyHome(1400,()=>{
   setVillageScene('Lupita','Rayyyymuuundo!!!');
   waitAtFamilyHome(2250,()=>{
     setVillageScene('Lupita','¿Quién es? ¡Ay Dios mío, estoy en el baño!');
     waitAtFamilyHome(3650,()=>leaveFamilyHome(raymundoHomeExit));
   });
 });
}
function visitKaisHome(){
 setVillageScene(playerName(),'Ob der Kai da ist?','Klingeln',ringAtKaisHome);
}
function ringAtKaisHome(){
 playDoorbell();
 setVillageScene('','Ding Dong!');
 waitAtFamilyHome(1400,()=>setVillageScene('Anke',
   'Hallo! Der Kai, der ist gerade beim Fußball, glaube ich.',
   'Wie geht’s euch denn?',askHowKaiParentsAre));
}
function askHowKaiParentsAre(){
 setVillageScene(playerName(),'Wie geht’s euch denn?');
 waitAtFamilyHome(1200,()=>setVillageScene('Andreas',
   'Gut, danke. Und dir?','Auch gut, danke.',answerKaiParents));
}
function answerKaiParents(){
 setVillageScene(playerName(),'Auch gut, danke.');
 waitAtFamilyHome(1100,()=>setVillageScene('Andreas',
   'Ja, der Kai ist beim Fußball. Sollen wir ihm was ausrichten?',
   'Nein, nein, schon okay.',()=>setVillageScene(playerName(),'Nein, nein, schon okay.')));
}
function showFamilyHomeVisitor(path){
 familyHomeVisitor.src=characterArt[playerName()].src;
 placeFamilyHomeVisitor(...path[0]);
 familyHomeVisitor.hidden=false;
}
function leaveFamilyHome(path){
 if(familyHomeReducedMotion.matches){
   villageDialog.close();
   return;
 }
 const walk=walkPlan(path,24);
 const start=performance.now();
 function step(now){
   if(!villageDialog.open)return;
   const elapsed=Math.max(0,now-start)/1000;
   if(elapsed>=walk.duration){
     villageDialog.close();
     return;
   }
   const [x,y]=along(walk,elapsed/walk.duration);
   placeFamilyHomeVisitor(x,y,Math.sin(elapsed*24)*.3);
   familyHomeExitFrame=requestAnimationFrame(step);
 }
 familyHomeExitFrame=requestAnimationFrame(step);
}
function placeFamilyHomeVisitor(x,y,bob=0){
 familyHomeVisitor.style.left=x+'%';
 familyHomeVisitor.style.top=(y+bob)+'%';
 familyHomeVisitor.style.height=(9+(y-55)*.17)+'%';
}
timHomeBell.addEventListener('click',()=>villageAction.click());
patrickManuelHomeBell.addEventListener('click',()=>villageAction.click());
michaelHomeBell.addEventListener('click',()=>villageAction.click());
raymundoHomeBell.addEventListener('click',()=>villageAction.click());
kaiHomeBell.addEventListener('click',()=>villageAction.click());
