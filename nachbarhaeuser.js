'use strict';

const neighborHouses=document.querySelector('#neighbor-houses');
const neighborWalker=document.querySelector('#neighbor-walker');
const iddeHomeDoor=document.querySelector('#idde-home-door');
const toadyHomeDoor=document.querySelector('#toady-home-door');
const petraShout=document.querySelector('#petra-shout');
const neighborReducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const neighborSidewalk=[50,83];
const iddeDoorPath=[[73,83],[72.4,78],[71.4,69.5],[70.7,66.1]];
const toadyDoorPath=[[33.8,83],[33.7,78],[33.2,68.4],[33.2,66.7]];
let neighborPosition=neighborSidewalk,neighborFrame=null,neighborTimer=null,neighborFacing=1;
let petraCallTimer=null;
const gardenGate=document.querySelector('#gerd-garden');
const gardenPigeon=document.querySelector('#gerd-pigeon');
const pigeonPlate=document.querySelector('#gerd-nameplate');
const pigeonHeads=new Image();
// Each row holds six poses of one bird, aligned to its perch in the photograph.
const perchPositions=[[501,603],[571,602],[978,444],[1035,453],[1119,423],[1116,482],[959,508],[1032,515],[1114,544],[954,577],[1035,579],[1115,610],[968,649],[1047,650],[1057,653],[1104,668],[978,716],[1061,741],[1038,741],[1001,748],[970,748],[951,756],[798,773],[778,776],[743,767],[707,742],[672,754],[631,750],[614,754],[485,751],[385,758],[604,823],[1214,763]];
let pigeonTimer=null,pigeonFrame=null;
function animatePigeons(now){
 if(gardenPigeon.hidden)return;
 const c=gardenPigeon.getContext('2d');
 c.clearRect(0,0,1536,1024);
 if(pigeonHeads.naturalWidth)perchPositions.forEach(([x,y],i)=>{
   const cycle=3100+(i*419)%6200;
   const beat=((now+i*997)%cycle)/700;
   if(beat>=1)return;
   const frame=Math.round(5*Math.sin(Math.PI*beat)**2);
   if(frame)c.drawImage(pigeonHeads,frame*40,i*48,40,48,x,y,40,48);
 });
 pigeonFrame=setTimeout(()=>animatePigeons(performance.now()),90);
}
function loftCoo(){
 if(pigeonPlate.hidden)return;
 playRoomSound('./taube-gurren.wav',0,.23+Math.random()*.12,.91+Math.random()*.16);
 if(Math.random()<.30)playRoomSound('./taube-gurren.wav',.5,.14,1.08);
 pigeonTimer=setTimeout(loftCoo,4700+Math.random()*4900);
}
pigeonPlate.addEventListener('click',()=>{
 if(pigeonPlate.hidden)return;
 notePhotoClue('taubenlissy');
 openQuestItemDetail('gerds-taubenschlag.webp','Lissy','Unter dem Sitzfach hängt ein kleines Schild. Gerd hat seine weiße Taube tatsächlich „Lissy“ genannt.');
});

function enterGerdsGarden(){
 prepareRoomAudio();
 setNeighborDoors(false);
 walkAtNeighborHouses([[46,80],[47,73],[47,68]],()=>{
   resetNeighborHouses();
   villageTitle.textContent='Gerds Taubenschlag';
   villageArt.src='./gerds-taubenschlag.webp';
   villageArt.alt='Gerds Taubenschlag vor den Obstgärten am Hang.';
   pigeonHeads.src='./gerds-taubenschar.webp';
   pigeonPlate.hidden=false;
   gardenPigeon.hidden=neighborReducedMotion.matches;
   setVillageScene('','Unten rechts pickt eine Taube nach Körnern.','Zurück vor Toadys Haus',()=>{
     resetNeighborHouses();
     villageArt.src='./'+villagePlaces.neighbors.path;
     villageArt.alt=villagePlaces.neighbors.image;
     villageTitle.textContent=villagePlaces.neighbors.title;
     visitNeighborHouses();
   },houseQuests().cards==='schlag'?['Die Ritze unten am Käfig ansehen',inspectLoftCard]:null);
   animatePigeons(performance.now());
   loftCoo();
 });
}
gardenGate.addEventListener('click',enterGerdsGarden);

function resetNeighborHouses(){
 clearTimeout(pigeonTimer);
 clearTimeout(pigeonFrame);
 pigeonPlate.hidden=true;
 gardenPigeon.hidden=true;
 clearTimeout(neighborTimer);
 clearTimeout(petraCallTimer);
 petraCallTimer=null;
 petraShout.hidden=true;
 cancelAnimationFrame(neighborFrame);
 neighborTimer=null;
 neighborFrame=null;
 neighborHouses.hidden=true;
}
function placeNeighborWalker([x,y],bob=0){
 neighborPosition=[x,y];
 neighborWalker.style.left=x+'%';
 neighborWalker.style.top=(y+bob)+'%';
 neighborWalker.style.height=(9+(y-55)*.17)+'%';
 neighborWalker.style.transform='translate(-50%,-100%) scaleX('+neighborFacing+')';
}
function walkAtNeighborHouses(points,onArrival){
 const plan=walkPlan([neighborPosition,...points],26);
 const start=performance.now();
 function step(now){
   if(!villageDialog.open||neighborHouses.hidden)return;
   const elapsed=(now-start)/1000;
   const [x,y]=along(plan,neighborReducedMotion.matches?1:elapsed/plan.duration);
   if(Math.abs(x-neighborPosition[0])>.01)neighborFacing=Math.sign(x-neighborPosition[0]);
   const moving=!neighborReducedMotion.matches&&elapsed<plan.duration;
   placeNeighborWalker([x,y],moving?Math.sin(elapsed*24)*.33:0);
   if(moving)neighborFrame=requestAnimationFrame(step);
   else{
     neighborFrame=null;
     onArrival();
   }
 }
 neighborFrame=requestAnimationFrame(step);
}
function stepAsideAtNeighborDoor(path,side){
 const [x,y]=path.at(-1);
 walkAtNeighborHouses([[x+side*6,y+2]],()=>{
   neighborFacing=-side;
   placeNeighborWalker(neighborPosition);
 });
}
function waitAtNeighborHouses(delay,next){
 clearTimeout(neighborTimer);
 neighborTimer=setTimeout(()=>{
   neighborTimer=null;
   if(villageDialog.open&&!neighborHouses.hidden)next();
 },delay);
}
function schedulePetraCall(delay,next){
 clearTimeout(petraCallTimer);
 petraCallTimer=setTimeout(()=>{
   petraCallTimer=null;
   if(villageDialog.open&&!neighborHouses.hidden)next();
 },delay);
}
function petraCallsMarkus(){
 petraShout.hidden=false;
 schedulePetraCall(4400,()=>{
   petraShout.hidden=true;
   schedulePetraCall(6500,petraCallsMarkus);
 });
}
function setNeighborDoors(enabled){
 gardenGate.hidden=iddeHomeDoor.hidden=toadyHomeDoor.hidden=!enabled;
}
function visitNeighborHouses(){
 neighborHouses.hidden=false;
 neighborWalker.src=outdoorPlayerSource();
 neighborFacing=1;
 placeNeighborWalker(neighborSidewalk);
 setNeighborDoors(true);
 setVillageScene('','');
 petraCallsMarkus();
}
function walkToIddesDoor(){
 setNeighborDoors(false);
 walkAtNeighborHouses(iddeDoorPath,()=>{
   focusVillageDoor(70.8,58);
   if(mowerQuest().stage==='suche'){
     playDoorbell();
     stepAsideAtNeighborDoor(iddeDoorPath,-1);
     setVillageScene('','Ding Dong!');
     waitAtNeighborHouses(1500,()=>setVillageScene('Petra',playerName()==='Idde'?'Markus, bist du das? Ich hab grad zu tun.':'Was gibts? Ich hab grad zu tun.',
       'Petra nach dem Telefonbuch fragen',askPetraForMowerBook,
       keepsakeAtDoor('brotdose')?['Petra den Keuschheitsgürtel zeigen',()=>meetKeepsakeHost('brotdose')]:null,
       ['Zurück zur Straße',()=>returnFromNeighborDoor(iddeDoorPath)]));
   }else if(keepsakeAtDoor('brotdose')){
     playDoorbell();
     stepAsideAtNeighborDoor(iddeDoorPath,-1);
     setVillageScene('','Ding Dong!');
     waitAtNeighborHouses(1500,()=>meetKeepsakeHost('brotdose'));
   }else if(playerName()==='Idde'){
     playDoorbell();
     stepAsideAtNeighborDoor(iddeDoorPath,-1);
     setVillageScene('','Ding Dong!');
     waitAtNeighborHouses(1500,()=>{
       showOwnHomeReply('Idde','Zurück zur Straße',()=>returnFromNeighborDoor(iddeDoorPath));
     });
   }else{
     setVillageScene(playerName(),'Lieber nicht. Petra scheint sauer zu sein.');
     waitAtNeighborHouses(2500,()=>returnFromNeighborDoor(iddeDoorPath));
   }
 });
}
function returnFromNeighborDoor(path,callOnWalk=false){
 clearVillageDoorFocus();
 setVillageScene('','');
 if(callOnWalk)petraCallsMarkus();
 walkAtNeighborHouses([...path.slice(0,-1).reverse(),neighborSidewalk],()=>{
   setNeighborDoors(true);
   if(!callOnWalk)petraCallsMarkus();
 });
}
function ringAtToadysDoor(){
 setNeighborDoors(false);
 walkAtNeighborHouses(toadyDoorPath,()=>{
   focusVillageDoor(33.2,58);
   playDoorbell(.78);
   stepAsideAtNeighborDoor(toadyDoorPath,1);
   setVillageScene('','Ding Dong!');
   waitAtNeighborHouses(1500,()=>{
     const ring=keepsakeDoorAction('taubenring')??(keepsakeStage('taubenring')==='erledigt'?['Gerd noch mal nach dem Ring fragen',showRingFarewell]:null);
     if(showOwnHomeReply('Toady',...(ring??[]))){
       if(!ring)waitAtNeighborHouses(3400,()=>returnFromNeighborDoor(toadyDoorPath));
     }else setVillageScene('Gerd · Sprechanlage','Ja??','Nach Sascha fragen',askGerdForSascha,ring);
   });
 });
}
function showRingFarewell(){
 houseDoorChoice(houseKeepsakes.taubenring.host,houseKeepsakes.taubenring.thanks,[['Weiter',showGerdFarewell]]);
}
function showGerdFarewell(){
 houseDoorChoice(houseKeepsakes.taubenring.host,gerdFarewell(),[
   ['Zurück zur Straße',()=>returnFromNeighborDoor(toadyDoorPath,true)],
 ]);
}
function askGerdForSascha(){
 setVillageScene(playerName(),'Ist der Sascha da?');
 waitAtNeighborHouses(1850,()=>setVillageScene('Gerd · Sprechanlage',
   'Der is nicht da. Der hat was von einer großen Tour und einem 3er BMW hergemacht.','Ok.',answerGerd));
}
function answerGerd(){
 setVillageScene(playerName(),'Ok.');
 waitAtNeighborHouses(1350,showGerdFarewell);
}
iddeHomeDoor.addEventListener('click',walkToIddesDoor);
toadyHomeDoor.addEventListener('click',ringAtToadysDoor);
