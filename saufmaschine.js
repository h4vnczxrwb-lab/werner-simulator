'use strict';

const machineView=document.querySelector('#machine-view');
const machinePanel=document.querySelector('#machine-game');
const machineHeading=document.querySelector('#machine-game-heading');
const machineLevel=document.querySelector('#machine-level');
const machineStatus=document.querySelector('#machine-status');
const machinePullButton=document.querySelector('#machine-pull');
const machineCtx=machineView.getContext('2d');
const machinePortraits=Object.fromEntries(['Tim','Toady','Idde','Manu','Patrick','Holger'].map(name=>{
 const art=new Image();
 art.src='./'+name.toLowerCase()+'-portrait.png';
 return [name,art];
}));
const machineMouths={Tim:[26,35],Toady:[43,38],Idde:[33,38],Manu:[38,38],Patrick:[41,37],Holger:[40,44]};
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
function attemptMachinePull(t){
 const group=machineGame?.group;
 if(!group||evening.group!==group||group.final||t<group.next||
   (group.pulse&&t-group.pulse.begin<machineSipDuration)||!readyAt(group.at))return false;
 const phase=machineTiming(t,group);
 const hit=phase>=pullWindow[0]&&phase<=pullWindow[1];
 group.streak=hit?group.streak+1:0;
 if(hit)noteHighScore('maschine',group.streak);
 group.pulse={begin:t,guests:clubAt(group.at).map(member=>member.name),sipped:false,ml:hit?70:25};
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
 const names=[playerName(),...(busy?group.pulse.guests:clubAt(group.at).map(member=>member.name))];
 c.imageSmoothingEnabled=false;
 c.fillStyle='#2a2130';c.fillRect(0,0,560,300);
 for(let y=20;y<200;y+=34){
   c.fillStyle=y%3?'#3d2a32':'#452f36';c.fillRect(0,y,560,29);
 }
 c.fillStyle='#815640';c.fillRect(0,192,560,78);
 c.fillStyle='#af7751';c.fillRect(0,192,560,5);
 c.fillStyle='#402a2c';c.fillRect(0,259,560,10);
 const mouths=names.map((name,index)=>{
   const x=280+(index-(names.length-1)/2)*126-52;
   const y=21+(busy?Math.round(Math.sin(Math.PI*limit((t-group.pulse.begin)/machineSipDuration))*8):0);
   const art=machinePortraits[name];
   if(art?.complete&&art.naturalWidth)c.drawImage(art,x,y,104,110);
   const [mx,my]=machineMouths[name];
   c.font='bold 13px monospace';c.textAlign='center';c.fillStyle='#f0d3a8';c.fillText(name,x+52,18);
   return [x+mx*104/76,y+my*110/80];
 });
 c.fillStyle='#4a343b';c.fillRect(233,169,94,89);
 c.fillStyle='#a19c8e';c.fillRect(238,174,84,80);
 c.fillStyle='#493e43';c.fillRect(246,179,68,67);
 const fluid=Math.round(rest*.064);
 const beer=group.fill==='beer';
 c.fillStyle=beer?'#cc882e':'#76452d';c.fillRect(246,246-fluid,68,fluid);
 if(beer&&fluid){c.fillStyle='#f1d798';c.fillRect(246,246-fluid,68,Math.min(6,fluid));}
 c.strokeStyle='#b9afa0';c.lineWidth=6;c.strokeRect(322,187,16,43);
 c.fillStyle='#d9ccb3';c.fillRect(237,175,4,64);
 c.fillStyle='#cbc2af';c.fillRect(230,160,100,14);
 c.fillStyle='#eee0c2';c.fillRect(232,160,97,4);
 const colors=['#edd8ae','#9dc3ba','#e6a7a4','#e8c775','#bcc1e3'];
 for(let i=0;i<5;i++){
   const start=246+i*17;
   const [x,y]=mouths[i]??[start+(i-2)*14,119];
   const bendY=Math.min(139,y+25);
   c.strokeStyle='#392931';c.lineWidth=6;c.beginPath();c.moveTo(start,163);c.lineTo(start,bendY);c.lineTo(x,y);c.stroke();
   c.strokeStyle=colors[i];c.lineWidth=3;c.stroke();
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
