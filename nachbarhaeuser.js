'use strict';

const neighborHouses=document.querySelector('#neighbor-houses');
const neighborWalker=document.querySelector('#neighbor-walker');
const iddeHomeDoor=document.querySelector('#idde-home-door');
const toadyHomeDoor=document.querySelector('#toady-home-door');
const neighborReducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const neighborSidewalk=[50,83];
const iddeDoorPath=[[73,83],[72.4,78],[71.4,69.5],[70.7,66.1]];
const toadyDoorPath=[[33.8,83],[33.7,78],[33.2,68.4],[33.2,66.7]];
let neighborPosition=neighborSidewalk,neighborFrame=null,neighborTimer=null,neighborFacing=1;
let petraCallTimer=null;

function resetNeighborHouses(){
 clearTimeout(neighborTimer);
 clearTimeout(petraCallTimer);
 petraCallTimer=null;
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
   if(villageDialog.open&&!neighborHouses.hidden&&!iddeHomeDoor.hidden)next();
 },delay);
}
function petraCallsMarkus(){
 setVillageScene('Petra','Maaaaaaarguuuuuuss!!!!');
 schedulePetraCall(4400,()=>{
   villageDialog.dataset.petraQuiet='';
   schedulePetraCall(6500,petraCallsMarkus);
 });
}
function setNeighborDoors(enabled){
 iddeHomeDoor.hidden=toadyHomeDoor.hidden=!enabled;
 if(!enabled){
   clearTimeout(petraCallTimer);
   petraCallTimer=null;
 }
}
function visitNeighborHouses(){
 neighborHouses.hidden=false;
 neighborWalker.src=characterArt[playerName()].src;
 neighborFacing=1;
 placeNeighborWalker(neighborSidewalk);
 setNeighborDoors(true);
 petraCallsMarkus();
}
function walkToIddesDoor(){
 setNeighborDoors(false);
 walkAtNeighborHouses(iddeDoorPath,()=>{
   focusVillageDoor(70.8,58);
   if(keepsakeAtDoor('brotdose')){
     playDoorbell();
     stepAsideAtNeighborDoor(iddeDoorPath,-1);
     setVillageScene('','Ding Dong!');
     waitAtNeighborHouses(1500,()=>meetKeepsakeHost('brotdose'));
   }else if(playerName()==='Idde'){
     playDoorbell();
     stepAsideAtNeighborDoor(iddeDoorPath,-1);
     setVillageScene('','Ding Dong!');
     waitAtNeighborHouses(1500,()=>{
       showOwnHomeReply('Idde');
       waitAtNeighborHouses(3400,()=>returnFromNeighborDoor(iddeDoorPath));
     });
   }else{
     setVillageScene(playerName(),'Lieber nicht. Petra scheint sauer zu sein.');
     waitAtNeighborHouses(2500,()=>returnFromNeighborDoor(iddeDoorPath));
   }
 });
}
function returnFromNeighborDoor(path){
 clearVillageDoorFocus();
 walkAtNeighborHouses([...path.slice(0,-1).reverse(),neighborSidewalk],()=>{
   setNeighborDoors(true);
   petraCallsMarkus();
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
     const ring=keepsakeDoorAction('taubenring');
     if(showOwnHomeReply('Toady',...(ring??[]))){
       if(!ring)waitAtNeighborHouses(3400,()=>returnFromNeighborDoor(toadyDoorPath));
     }else setVillageScene('Gerd · Sprechanlage','Ja??','Nach Sascha fragen',askGerdForSascha,ring);
   });
 });
}
function askGerdForSascha(){
 setVillageScene(playerName(),'Ist der Sascha da?');
 waitAtNeighborHouses(1850,()=>setVillageScene('Gerd · Sprechanlage',
   'Der is nicht da. Der hat was von einer großen Tour und einem 3er BMW hergemacht.','Ok.',answerGerd));
}
function answerGerd(){
 setVillageScene(playerName(),'Ok.');
 waitAtNeighborHouses(1350,()=>{
   setVillageScene('Gerd · Sprechanlage',gerdFarewell());
   waitAtNeighborHouses(3500,()=>returnFromNeighborDoor(toadyDoorPath));
 });
}
iddeHomeDoor.addEventListener('click',walkToIddesDoor);
toadyHomeDoor.addEventListener('click',ringAtToadysDoor);
