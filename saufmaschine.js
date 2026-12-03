'use strict';

const machineView=document.querySelector('#machine-view');
const machinePanel=document.querySelector('#machine-game');
const machineHeading=document.querySelector('#machine-game-heading');
const machineLevel=document.querySelector('#machine-level');
const machineStatus=document.querySelector('#machine-status');
const machinePullButton=document.querySelector('#machine-pull');
const machineCtx=machineView.getContext('2d');
// Mouth positions in the portraits’ common 76 × 80 coordinate space.
const machineMouths={
 Tim:[25,36],Toady:[45,39],Idde:[38,47],Manu:[38,37],Patrick:[38,47],
 Holger:[40,45],Kai:[54,53],Raymundo:[48,47],Michael:[35,53],
};
const machinePortraits=Object.fromEntries(Object.keys(machineMouths).map(name=>{
 const art=new Image();
 art.src='./'+name.toLowerCase()+'-portrait.png';
 return [name,art];
}));
const pullCycle=1.7;
const pullWindow=[.46,.71];
let machineGame=null;
const idleMachines=new Map();
const machineIdleTime=32;
function resetMachineTables(){idleMachines.clear();}
function advanceIdleMachines(t){
 const tables=Object.keys(ledger.jars);
 for(const at of idleMachines.keys())if(!tables.includes(at))idleMachines.delete(at);
 for(const at of tables){
   if(evening.group?.at===at||guestServing?.at===at||state.seat===at&&readyAt(at)){
     idleMachines.delete(at);
     continue;
   }
   if(!idleMachines.has(at))idleMachines.set(at,t);
   if(t-idleMachines.get(at)<machineIdleTime)continue;
   idleMachines.delete(at);
   finishMachineServing(at);
 }
}

function openMachineGame(){
 const group=evening.group;
 machineGame={group,feedback:'Jeder nimmt seinen Strohhalm.'};
 machineHeading.textContent='Saufmaschine mit '+(group.fill==='beer'?'Bier':'Asbach-Cola');
 machinePanel.hidden=false;
 machinePullButton.setAttribute('aria-disabled','false');
 machinePullButton.focus?.();
}
function stopMachineGame(){
 if(machineGame&&evening.group===machineGame.group)evening.group=null;
 machineGame=null;
 machinePanel.hidden=true;
}
function machineTiming(t,group){
 return Math.max(0,t-group.next)%pullCycle/pullCycle;
}
function inspectMachine(fill){
 openQuestItemDetail(fill==='beer'?'saufmaschine-bier.png':'saufmaschine-asbach.png',
   'Saufmaschine mit '+drinks[fill].name,'Ein Maßkrug mit fünf Strohhalmen · '+mark(drinks.machine.cost));
}
function machineStrawAnchor(x,y,width,index){
 return [x+width*(1+2*index)/12,y];
}
function drawMachineMug(c,x,y,width,height,level,fill){
 c.save();
 c.translate(x,y);
 c.scale(width/100,height/100);

 // Draw the raised glass handle behind the bowl, with the background visible through it.
 c.beginPath();
 c.moveTo(71,23);
 c.bezierCurveTo(102,16,101,63,74,78);
 c.strokeStyle='#756f6b';c.lineWidth=13;c.stroke();
 c.strokeStyle='#c2bcb0';c.lineWidth=8;c.stroke();
 c.strokeStyle='#f0e2c8';c.lineWidth=2;c.stroke();

 c.beginPath();
 c.moveTo(4,4);c.quadraticCurveTo(0,42,5,85);c.quadraticCurveTo(6,98,19,99);
 c.lineTo(66,99);c.quadraticCurveTo(80,98,81,86);c.quadraticCurveTo(84,48,80,4);
 c.closePath();
 c.fillStyle='#b9b6aa80';c.fill();
 c.strokeStyle='#8c8a83';c.lineWidth=4;c.stroke();

 const beer=fill==='beer',surface=91-78*limit(level);
 if(level>0){
   c.fillStyle=beer?'#bf7827':'#61351f';
   c.fillRect(8,surface,67,91-surface);
   c.fillStyle=beer?'#e7aa43':'#8c532e';
   c.fillRect(10,surface,19,91-surface);
   c.fillStyle=beer?'#f0d7a2':'#bd8150';
   c.fillRect(8,surface,67,Math.min(beer?5:1.6,91-surface));
 }
 for(const [row,columns] of [[25,[17,41,65]],[48,[27,56]],[71,[17,41,65]]]){
   for(const column of columns){
     c.beginPath();c.ellipse(column,row,8,7,0,Math.PI*.1,Math.PI*.95);
     c.strokeStyle='#fff5db66';c.lineWidth=2.5;c.stroke();
     c.beginPath();c.ellipse(column,row,8,7,0,Math.PI*1.1,Math.PI*1.95);
     c.strokeStyle='#49413d66';c.stroke();
   }
 }
 c.fillStyle='#f4e4cbaf';c.fillRect(6,10,3,69);c.fillRect(74,13,3,64);
 c.fillStyle='#b7b1a2';c.fillRect(8,91,69,6);
 c.fillStyle='#e2d4bd';c.fillRect(12,91,61,2);
 c.beginPath();c.ellipse(42,4,43,5,0,0,2*Math.PI);c.fillStyle='#8f8b86';c.fill();
 c.beginPath();c.ellipse(42,2,43,4,0,0,2*Math.PI);c.fillStyle='#e3dbca';c.fill();
 c.restore();
}
function machineGuests(at){
 return clubAt(at).filter(member=>member.name!==playerName()).slice(0,3).map(member=>member.name);
}
function attemptMachinePull(t){
 const group=machineGame?.group;
 if(!group||evening.group!==group||group.final||t<group.next||
   (group.pulse&&t-group.pulse.begin<machineSipDuration)||!readyAt(group.at))return false;
 const phase=machineTiming(t,group);
 const hit=phase>=pullWindow[0]&&phase<=pullWindow[1];
 group.streak=hit?group.streak+1:0;
 if(hit)noteHighScore('maschine',group.streak);
 group.pulse={begin:t,guests:machineGuests(group.at),sipped:false,ml:hit?70:25};
 group.next=t+machineSipDuration;
 machineGame.feedback=hit?'Im Takt! Serie: '+group.streak:'Knapp daneben. Nur ein kleiner Schluck.';
 return hit;
}
function paintMachineGame(t){
 if(!machineGame)return;
 const {group}=machineGame;
 if(!readyAt(group.at)||(!group.final&&evening.group!==group)||group.final&&t-group.pulse.begin>=3.4){
   stopMachineGame();
   return;
 }
 const c=machineCtx;
 const rest=ledger.jars[group.at]??0;
 const busy=group.pulse&&t-group.pulse.begin<machineSipDuration;
 const names=[playerName(),...(busy||group.final?group.pulse.guests:machineGuests(group.at))];
 c.imageSmoothingEnabled=false;
 c.fillStyle='#2d222b';c.fillRect(0,0,560,300);
 for(let x=0;x<560;x+=80){
   c.fillStyle='#403039';c.fillRect(x+2,0,76,192);
   c.fillStyle='#4b363b';c.fillRect(x+2,0,2,192);
 }
 const mouths=names.map((name,index)=>{
   const width=144,height=152;
   const center=280+(index-(names.length-1)/2)*128;
   const x=center-width/2;
   const y=42+(busy?Math.round(Math.sin(Math.PI*limit((t-group.pulse.begin)/machineSipDuration))*7):0);
   const art=machinePortraits[name];
   if(art?.complete&&art.naturalWidth)c.drawImage(art,x,y,width,height);
   const [mx,my]=machineMouths[name]??[38,44];
   c.font='bold 13px monospace';c.textAlign='center';c.fillStyle='#f0d3a8';c.fillText(name,center,26);
   return [x+mx*width/76,y+my*height/80];
 });
 c.fillStyle='#815640';c.fillRect(0,186,560,84);
 c.fillStyle='#af7751';c.fillRect(0,186,560,4);
 c.fillStyle='#956548';c.fillRect(0,214,560,2);c.fillRect(0,242,560,2);
 c.fillStyle='#402a2c';c.fillRect(0,259,560,10);
 const mugX=224,mugY=159,mugWidth=128;
 c.fillStyle='#593d35';c.beginPath();c.ellipse(281,252,65,11,0,0,2*Math.PI);c.fill();
 drawMachineMug(c,mugX,mugY,mugWidth,93,rest/1000,group.fill);
 const occupiedHoles=strawHoles.slice(0,names.length).sort((left,right)=>left-right);
 c.lineCap='round';c.lineJoin='round';
 for(let i=0;i<5;i++){
   const [start,top]=machineStrawAnchor(mugX,mugY,mugWidth,i);
   const [x,y]=mouths[occupiedHoles.indexOf(i)]??[start+3*(i-2),132];
   const bendY=Math.min(top-6,y+25);
   c.strokeStyle='#392931';c.lineWidth=6;c.beginPath();c.moveTo(start,top);c.lineTo(start,bendY);c.lineTo(x,y);c.stroke();
   c.strokeStyle=strawColors[i];c.lineWidth=3;c.stroke();
 }
 c.fillStyle='#18141c';c.fillRect(80,273,400,16);
 c.fillStyle='#6e9259';c.fillRect(80+pullWindow[0]*400,276,(pullWindow[1]-pullWindow[0])*400,10);
 if(!group.final&&t>=group.next&&!busy){
   c.fillStyle='#f5d7a3';c.fillRect(80+machineTiming(t,group)*395,272,5,18);
 }
 machineLevel.value=rest;
 const words=group.final?'Die Saufmaschine ist leer.':rest+' ml übrig · '+machineGame.feedback;
 if(machineStatus.textContent!==words)machineStatus.textContent=words;
 const unavailable=String(Boolean(group.final||busy||t<group.next));
 if(machinePullButton.getAttribute('aria-disabled')!==unavailable)machinePullButton.setAttribute('aria-disabled',unavailable);
}
machinePullButton.addEventListener('click',()=>attemptMachinePull(performance.now()/1000));
document.querySelector('#machine-close').addEventListener('click',()=>{
 stopMachineGame();
 speak(playerName(),'Zurück am Tisch.',locationActions);
});
