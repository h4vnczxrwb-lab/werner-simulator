'use strict';

const mayFestDialog=document.querySelector('#may-fest-game');
const mayFestTitle=document.querySelector('#may-fest-title');
const mayFestCanvas=document.querySelector('#may-fest-art');
const mayFestPaint=mayFestCanvas.getContext('2d');
const mayFestStatus=document.querySelector('#may-fest-status');
const mayFestRestart=document.querySelector('#may-fest-restart');
const mayFestPump=document.querySelector('#may-fest-pump');
const mayFestShoot=document.querySelector('#may-fest-shoot');
const mayFestStations=document.querySelector('#may-fest-stations');
const mayFestStationButtons=[...mayFestStations.querySelectorAll('button')];
const mayFestWidth=mayFestCanvas.width,mayFestHeight=mayFestCanvas.height;
const mayFestSwingArt=new Image(),mayFestBoothArt=new Image();
mayFestSwingArt.src='./maifest-schiffschaukel-ego.webp';
mayFestBoothArt.src='./maifest-schiessbude-innen.webp';
const maySwingGravity=2.7,maySwingLimit=1.04,maySwingGoal=6;
let mayFestRound=null,mayFestFrame=0;

function mayFestActions(){
 if(!mayFestUnlocked())return [];
 return [['Schiffschaukel fahren',()=>openMayFestGame('swing')],
   ['An der Schießbude spielen',()=>openMayFestGame('booth')]];
}
function openMayFestGame(kind){
 if(!mayFestUnlocked()||!villageDialog.open||currentVillagePlace!==villagePlaces.bushalle||mayFestDialog.open||
   !canVisitVillagePlaces(villagePlaces.bushalle))return;
 mayFestDialog.showModal();
 resetMayFestGame(kind);
}
function resetMayFestGame(kind,station='keiler'){
 cancelAnimationFrame(mayFestFrame);
 const swing=kind==='swing';
 mayFestRound=swing?{kind,start:null,last:0,done:false,angle:0,velocity:0,finishAt:null,initialPushes:0,boosts:0,boostedSide:0,lastPush:-Infinity}:
   createMayBoothRound(station);
 mayFestTitle.textContent=swing?'Schiffschaukel':'Schießbude';
 mayFestCanvas.dataset.game=kind;
 mayFestCanvas.setAttribute('aria-label',swing?'Blick aus dem Schaukelboot auf die Bushalle.':
   'Schießbude mit Fadenkreuz. Mit den Pfeiltasten zielen und mit der Leertaste schießen.');
 mayFestCanvas.tabIndex=swing?-1:0;
 mayFestRestart.hidden=false;
 mayFestRestart.disabled=false;
 mayFestRestart.textContent='Runde starten';
 mayFestPump.hidden=true;
 mayFestPump.removeAttribute('data-turn');
 mayFestShoot.hidden=true;
 mayBoothShop.hidden=swing;
 mayBoothHud.hidden=swing;
 if(!swing)refreshMayBoothShop();
 showMayFestStations(!swing,station);
 mayFestStatus.textContent=swing?
   'Drück dreimal für den Anschwung. Drück danach immer am höchsten Punkt, kurz bevor das Boot zurückschwingt.':
   mayBoothRules(station);
 drawMayFestRound(performance.now());
 mayFestRestart.focus();
}
function showMayFestStations(visible,station){
 mayFestStations.hidden=!visible;
 for(const button of mayFestStationButtons)button.setAttribute('aria-pressed',String(button.dataset.station===station));
}
function startMayFestRound(){
 if(!mayFestDialog.open||!mayFestRound)return;
 if(mayFestRound.done)resetMayFestGame(mayFestRound.kind,mayFestRound.station);
 const game=mayFestRound;
 if(game.start!==null||game.kind==='booth'&&mayBoothSave().shots===0)return;
 game.start=game.last=performance.now();
 const swing=game.kind==='swing';
 mayFestRestart.hidden=true;
 mayFestPump.hidden=!swing;
 mayFestShoot.hidden=swing;
 showMayFestStations(false,game.station);
 if(swing)mayFestPump.textContent='Anschwung holen';
 else updateMayBoothStatus(game,'');
 drawMayFestRound(game.start);
 mayFestFrame=requestAnimationFrame(runMayFestRound);
 (swing?mayFestPump:mayFestCanvas).focus();
}
function runMayFestRound(now){
 const game=mayFestRound;
 if(!mayFestDialog.open||!game||game.start===null||game.done)return;
 if((game.finishAt!==null&&now>=game.finishAt)||now-game.start>=35000){finishMayFestRound(now);return;}
 if(game.kind==='swing')advanceMaySwing(game,now);
 drawMayFestRound(now);
 mayFestFrame=requestAnimationFrame(runMayFestRound);
}
function finishMayFestRound(now){
 const game=mayFestRound;
 game.done=true;
 mayFestPump.hidden=true;
 mayFestShoot.hidden=true;
 mayFestRestart.hidden=false;
 mayFestRestart.textContent='Nochmal spielen';
 showMayFestStations(game.kind==='booth',game.station);
 if(game.kind==='swing')mayFestStatus.textContent=game.boosts>=maySwingGoal?
   'Bis ganz nach oben geschaukelt. '+game.boosts+' gute Anschwünge!':
   'Die Runde ist vorbei. '+game.boosts+' gute Anschwünge von '+maySwingGoal+'.';
 else finishMayBooth(game);
 drawMayFestRound(now);
 mayFestRestart.focus();
}
function advanceMaySwing(game,now){
 const dt=Math.max(0,Math.min(.045,(now-game.last)/1000));
 game.last=now;
 const previous=game.angle;
 game.velocity+=(-maySwingGravity*Math.sin(game.angle)-game.velocity*.22)*dt;
 game.angle+=game.velocity*dt;
 if(previous*game.angle<=0)game.boostedSide=0;
 mayFestPump.toggleAttribute('data-turn',maySwingAtTurn(game));
}
function maySwingAtTurn(game){
 return game.initialPushes===3&&Math.abs(game.angle)>.19&&Math.abs(game.velocity)<.43+Math.abs(game.angle)*.13&&
   game.boostedSide!==Math.sign(game.angle);
}
function pumpMayFestSwing(now=performance.now()){
 const game=mayFestRound;
 if(!mayFestDialog.open||game?.kind!=='swing'||game.start===null||game.done||now-game.lastPush<140)return;
 game.lastPush=now;
 if(game.initialPushes<3){
   game.initialPushes++;
   game.velocity+=Math.sign(game.velocity||1)*.52;
   mayFestStatus.textContent=game.initialPushes===3?
     'Jetzt am höchsten Punkt drücken, kurz bevor das Boot umkehrt.':
     'Anschwung '+game.initialPushes+' / 3';
   if(game.initialPushes===3)mayFestPump.textContent='Schwung geben';
 }else if(maySwingAtTurn(game)){
   const side=Math.sign(game.angle);
   game.boostedSide=side;
   const limit=Math.sqrt(Math.max(0,2*maySwingGravity*(Math.cos(game.angle)-Math.cos(maySwingLimit))));
   game.velocity=-side*Math.min(limit,Math.abs(game.velocity)+1.08);
   game.boosts++;
   mayFestStatus.textContent='Der Schwung sitzt! '+game.boosts+' / '+maySwingGoal;
   if(game.boosts===maySwingGoal){finishMayFestRound(now);return;}
 }else{
   mayFestStatus.textContent=game.boostedSide===Math.sign(game.angle)?
     'Warte auf den höchsten Punkt auf der anderen Seite.':
     'Noch nicht am Umkehrpunkt. Warte, bis das Boot kurz stillsteht.';
   return;
 }
 playActionSound('./tuerklopfen.wav',.27);
}
function mayFestRect(color,x,y,w,h){
 mayFestPaint.fillStyle=color;
 mayFestPaint.fillRect(x,y,w,h);
}
function mayFestShape(color,points){
 const p=mayFestPaint;
 p.beginPath();
 p.moveTo(...points[0]);
 for(const corner of points.slice(1))p.lineTo(...corner);
 p.closePath();
 p.fillStyle=color;
 p.fill();
}
function mayFestLine(color,width,points){
 const p=mayFestPaint;
 p.beginPath();
 p.moveTo(...points[0]);
 for(const point of points.slice(1))p.lineTo(...point);
 p.lineWidth=width;
 p.strokeStyle=color;
 p.stroke();
}
function paintMayFestSwing(game){
 const p=mayFestPaint,w=mayFestWidth,h=mayFestHeight;
 p.fillStyle='#322e43';
 p.fillRect(0,0,w,h);
 const art=mayFestSwingArt.naturalWidth?mayFestSwingArt:mayCartBackdrop;
 if(art.naturalWidth){
   const pitch=Math.sin(game.angle);
   const fullWidth=art.naturalWidth*(.94-pitch*.05);
   const fullHeight=fullWidth*h/w;
   const left=(art.naturalWidth-fullWidth)*.98;
   const top=(art.naturalHeight-fullHeight)*(.58-pitch*.33);
   p.drawImage(art,left,top,fullWidth,fullHeight,0,0,w,h);
 }
 // The braces and boat rim remain in the rider's frame while the hall rises and recedes.
 for(const side of [-1,1]){
   const x=w/2+side*(w*.42);
   mayFestLine('#402d2f',12,[[x-side*21,0],[x,315]]);
   mayFestLine('#a38c66',5,[[x-side*21,0],[x,315]]);
   mayFestLine('#efc58d',1.8,[[x-side*21,0],[x,315]]);
   mayFestRect('#6d5044',x-11,299,22,22);
   mayFestRect('#d5ac71',x-8,303,16,5);
 }
 mayFestShape('#3c2829',[[0,307],[89,322],[252,337],[468,337],[631,322],[720,307],[720,405],[0,405]]);
 mayFestShape('#aa5340',[[0,313],[89,329],[252,343],[468,343],[631,329],[720,313],[720,354],[631,365],[468,375],[252,375],[89,365],[0,354]]);
 mayFestLine('#e7a269',4,[[0,316],[89,332],[252,346],[468,346],[631,332],[720,316]]);
 mayFestLine('#663831',3,[[0,350],[89,364],[252,371],[468,371],[631,364],[720,350]]);
 mayFestShape('#917052',[[0,357],[124,374],[261,380],[459,380],[596,374],[720,357],[720,405],[0,405]]);
 for(const [x,y,length] of [[12,372,59],[94,385,75],[210,388,67],[317,393,84],[479,388,62],[592,381,74]])
   mayFestLine('#684b3e',2,[[x,y],[x+length/2,y+2],[x+length,y]]);
 if(maySwingAtTurn(game)&&!game.done){
   mayFestLine('#ffe3ad',3,[[291,348],[429,348]]);
 }
}
function drawMayFestRound(now){
 mayFestPaint.imageSmoothingEnabled=false;
 if(mayFestRound.kind==='swing')paintMayFestSwing(mayFestRound);
 else paintMayFestBooth(mayFestRound,now);
}
mayFestPump.addEventListener('click',()=>pumpMayFestSwing());
mayFestShoot.addEventListener('click',()=>shootMayFestBooth());
mayFestStationButtons.forEach(button=>button.addEventListener('click',()=>resetMayFestGame('booth',button.dataset.station)));
mayFestRestart.addEventListener('click',startMayFestRound);
for(const art of [mayFestSwingArt,mayFestBoothArt,mayBoothBearAsset,mayBoothSektAsset]){
 art.addEventListener('load',()=>{if(mayFestDialog.open&&mayFestRound)drawMayFestRound(performance.now());});
}
mayFestDialog.addEventListener('close',()=>{
 if(mayFestDialog.open)return;
 cancelAnimationFrame(mayFestFrame);
 mayFestFrame=0;
 mayFestRound=null;
});
