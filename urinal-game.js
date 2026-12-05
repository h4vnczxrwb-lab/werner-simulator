'use strict';

const urinalPanel=document.querySelector('#urinal-game');
const urinalView=document.querySelector('#urinal-view');
const urinalCanvas=urinalView.getContext('2d');
const urinalScore=document.querySelector('#urinal-score');
const urinalTime=document.querySelector('#urinal-time');
const urinalSeconds=document.querySelector('#urinal-seconds');
const urinalRemark=document.querySelector('#urinal-remark');
const wcRecordSlip=document.querySelector('#wc-record-slip');
const urinalRecords=document.querySelector('#urinal-records');
const urinalRecordBody=urinalRecords.querySelector('tbody');
const urinalPhotoButton=document.querySelector('#urinal-photo');
const urinalCatButton=document.querySelector('#urinal-cat');
urinalCatButton.addEventListener('click',()=>inspectRestroomCat());
const minUrinalDuration=6;
const maxUrinalDuration=24;
let urinalGame=null;
const urinalRecordKey='werner-urinal-best-v2';
const urinalPointsPerHit=50;
const startingUrinalRecords={Patrick:500,Toady:400,Tim:200};

function positionWcRecordSlip(){
 const x=142*camera.scale-Math.round(camera.x*camera.scale);
 const y=91*camera.scale-Math.round(camera.y*camera.scale);
 wcRecordSlip.hidden=state.room!=='basement'||x<0||x>canvas.width||y<0||y>canvas.height;
 if(wcRecordSlip.hidden)return;
 wcRecordSlip.style.left=(x/canvas.width*100)+'%';
 wcRecordSlip.style.top=(y/canvas.height*100)+'%';
 const paperScale=Math.min(1,.62*camera.scale*canvas.clientWidth/canvas.width);
 wcRecordSlip.style.setProperty('--wc-paper-scale',paperScale);
}
function readUrinalRecords(){
 const old=saveJson('werner-urinal-best-v1',{});
 const migrated=Object.fromEntries(roles.filter(name=>Number.isInteger(old[name])&&old[name]>=0&&old[name]<=470)
   .map(name=>[name,old[name]*5]));
 return {...migrated,...saveJson(urinalRecordKey,{})};
}
function urinalRecordRows(stored=readUrinalRecords()){
 return roles.map(name=>{
   const score=stored[name];
   const valid=Number.isInteger(score)&&score>=0&&score<=2350;
   return [name,Math.max(startingUrinalRecords[name]??-1,valid?score:-1)];
 }).filter(([,score])=>score>=0).sort((a,b)=>b[1]-a[1]);
}
function showUrinalRecords(){
 if(urinalRecords.open)return;
 const rows=urinalRecordRows().map(([name,score],index)=>{
   const row=document.createElement('tr');
   for(const value of [index+1,displayGuestName(name),score]){
     row.insertCell().textContent=value;
   }
   return row;
 });
 urinalRecordBody.replaceChildren(...rows);
 urinalPhotoButton.hidden=Boolean(urinalGame)||!edwinPhotoReady();
 pauseUrinalGame();
 urinalRecords.showModal();
}
wcRecordSlip.addEventListener('click',showUrinalRecords);
urinalPhotoButton.addEventListener('click',takeEdwinScorePhoto);
document.querySelector('#urinal-record-slip').addEventListener('click',showUrinalRecords);
function pauseUrinalGame(){
 if(urinalGame?.start!=null&&urinalGame.pausedAt==null)urinalGame.pausedAt=performance.now()/1000;
}
function resumeUrinalGame(){
 const game=urinalGame;
 if(urinalRecords.open||game?.catOpen||game?.pausedAt==null)return;
 const now=performance.now()/1000;
 const paused=now-game.pausedAt;
 game.start+=paused;
 game.lastHit+=paused;
 game.bounceAt+=paused;
 game.lastFrame=now;
 game.pausedAt=null;
}
urinalRecords.addEventListener('close',resumeUrinalGame);
document.querySelector('#quest-item-detail').addEventListener('close',()=>{
 if(!urinalGame?.catOpen||questItemDetail.open)return;
 urinalGame.catOpen=false;
 resumeUrinalGame();
});
function saveUrinalRecord(score){
 // Online scores retain their original units so existing records stay comparable.
 noteHighScore('pissoir',score/5);
 const name=playerName();
 const stored=readUrinalRecords();
 const previous=urinalRecordRows(stored);
 if(score<=(previous.find(([player])=>player===name)?.[1]??-1))return '';
 saveWrite(urinalRecordKey,JSON.stringify({...stored,[name]:score}));
 if(score>previous[0][1])return ' Neuer Kneipenrekord!';
 return ' Bestleistung auf dem Rekordzettel!';
}
function finishUrinalGame(){
 const points=urinalGame?.points??0;
 const completed=urinalGame?.start!=null;
 const quest=ledger.stories.edwin;
 if(completed&&quest.stage==='camera'&&points>=edwinThreshold)quest.score=Math.max(quest.score,points);
 const summary=completed?
   'So, fertig. '+points+' Punkte beim Pissoir-Elfmeter.'+saveUrinalRecord(points):'So, fertig.';
 closeUrinalGame();
 finishPlayerWcAction(summary+(edwinPhotoReady()?' Fotografiere jetzt den Rekordzettel für Edwin.':''));
 if(edwinPhotoReady())showUrinalRecords();
}

function urinalDurationForBladder(percent){
 return minUrinalDuration+Math.round((maxUrinalDuration-minUrinalDuration)*percent/100);
}
function openUrinalGame(words){
 const duration=urinalDurationForBladder(bladderPercent());
 urinalGame={duration,start:null,aim:[200,171],jet:[200,171],points:0,bounceAt:-Infinity,direction:1,lastHit:-Infinity,lastFrame:null};
 urinalPanel.hidden=false;
 urinalCatButton.hidden=!restroomCatVisible();
 urinalScore.textContent='0 Punkte';
 urinalTime.max=duration;
 urinalTime.value=duration;
 urinalSeconds.textContent=duration+' s';
 if(roomAudio){
   loadRoomSound('./pissoir-strahl.wav');
   loadRoomSound('./pissoir-treffer.wav');
   if(gameMusicWanted&&!externalGameMusic)loadRoomSound('./minigame-pissoir.mp3');
 }
 setSpeechBubble(urinalRemark,playerName(),words);
 urinalView.focus?.({preventScroll:true});
}
function closeUrinalGame(){
 urinalGame=null;
 urinalPanel.hidden=true;
 if(urinalRecords.open)urinalRecords.close();
}
function urinalBall(game,t){
 const swing=(t-(game.start??t))*2.7;
 const bounce=t-game.bounceAt;
 const shift=bounce<.55?Math.sin(bounce/.55*Math.PI)*34:0;
 return {
   x:200+Math.sin(swing)*74+game.direction*shift,
   y:134+Math.cos(swing)*25-shift*.70,
   radius:9+Math.cos(swing)*2,
 };
}
function moveUrinalJet(game,t,dt,alcohol){
 const load=alcohol/300;
 const drift=31*load;
 const follow=1-Math.exp(-dt*(24-13*load));
 game.jet[0]=mix(game.jet[0],game.aim[0]+Math.sin(t*12)*drift,follow);
 game.jet[1]=mix(game.jet[1],game.aim[1]+Math.cos(t*8)*drift*.63,follow);
}
function scoreUrinalHit(game,t,ball){
 if(t-game.lastHit<.52||Math.hypot(game.jet[0]-ball.x,game.jet[1]-ball.y)>ball.radius)return false;
 game.points+=urinalPointsPerHit;
 game.lastHit=t;
 game.hit=[ball.x,ball.y];
 game.bounceAt=t;
 game.direction=ball.x<200?1:-1;
 return true;
}
function paintUrinalGame(t){
 const game=urinalGame;
 if(!game||urinalRecords.open||game.catOpen||game.pausedAt!=null)return;
 const elapsed=game.start===null?0:t-game.start;
 if(elapsed>=game.duration){
   finishUrinalGame();
   return;
 }
 const remaining=game.duration-elapsed;
 urinalTime.value=remaining;
 const seconds=Math.ceil(remaining)+' s';
 if(urinalSeconds.textContent!==seconds)urinalSeconds.textContent=seconds;
 const dt=Math.min(.08,t-(game.lastFrame??t));
 game.lastFrame=t;
 const ball=urinalBall(game,t);
 if(game.start!==null){
   moveUrinalJet(game,t,dt,ledger.alcohol);
   if(scoreUrinalHit(game,t,ball)){
     urinalScore.textContent=game.points+' Punkte';
     playRoomSound('./pissoir-treffer.wav',0,.35);
   }
 }
 drawUrinalTarget(ball,game,t);
}
function urinalPixelTools(c){
 return {
   rect(x,y,w,h,color){
     c.fillStyle=color;
     c.fillRect(Math.round(x),Math.round(y),w,h);
   },
   shape(points,color){
     c.fillStyle=color;
     c.beginPath();
     c.moveTo(...points[0]);
     for(const point of points.slice(1))c.lineTo(...point);
     c.closePath();
     c.fill();
   },
 };
}
function buildUrinalBackground(){
 const wall=document.createElement('canvas');
 wall.width=200;
 wall.height=150;
 const c=wall.getContext('2d');
 const {rect,shape}=urinalPixelTools(c);
 rect(0,0,200,150,'#514147');
 for(let row=0;row<8;row++){
   for(let col=-1;col<8;col++){
     const x=col*29+(row%2)*14,y=row*21;
     const tile=['#897666','#968170','#a38b73','#8f796d'][(row*7+col+8)%4];
     rect(x+1,y+1,28,20,row===1?'#754d47':tile);
     rect(x+2,y+2,26,1,row===1?'#a77159':'#b49a7e');
     rect(x+26,y+16,2,4,row===1?'#69413e':'#7a695f');
     rect(x+4+(col+2)*2%12,y+7+(row+col+8)%6,3,1,row===1?'#805046':'#9e8976');
   }
 }
 const shade=c.createRadialGradient(99,60,22,99,66,119);
 shade.addColorStop(0,'#2c202400');
 shade.addColorStop(1,'#2c2024a0');
 rect(0,0,200,150,shade);

 // Flush valve, cast shadow and layered porcelain rim.
 rect(95,0,14,24,'#51434a');
 rect(96,0,9,24,'#928985');
 rect(98,0,3,24,'#e1cbb0');
 rect(92,11,17,7,'#6d6467');
 rect(94,11,10,3,'#c7b49f');
 shape([[28,30],[153,28],[174,39],[179,67],[170,100],[157,125],[129,140],[75,142],[49,131],[33,112],[21,85],[18,57]],'#3b2b35');
 shape([[31,25],[150,25],[167,33],[175,48],[175,72],[162,108],[147,127],[125,136],[77,137],[53,129],[36,109],[24,80],[21,51]],'#776c6d');
 shape([[32,25],[151,25],[165,33],[172,45],[172,66],[159,100],[145,117],[127,127],[74,130],[53,123],[37,105],[26,77],[23,51]],'#cab79f');
 shape([[34,26],[151,26],[165,35],[169,49],[166,68],[155,95],[142,111],[123,119],[76,122],[55,114],[40,99],[30,75],[26,52]],'#eddebd');
 shape([[43,34],[151,34],[159,42],[161,51],[157,72],[148,96],[134,109],[119,116],[81,116],[63,110],[48,96],[38,73],[34,51]],'#8f8b86');
 shape([[45,39],[148,39],[155,45],[157,56],[150,81],[142,96],[130,106],[116,113],[83,113],[64,104],[51,91],[43,70],[39,51]],'#aca397');
 shape([[44,41],[147,41],[151,47],[150,60],[140,89],[130,99],[115,108],[84,108],[67,100],[54,87],[47,68],[42,50]],'#bcb09d');
 rect(40,28,105,2,'#f8eaca');
 rect(52,30,29,1,'#f8eaca');
 rect(80,124,39,2,'#f0d9b8');
 rect(125,121,11,2,'#e3cfb1');
 rect(94,105,12,7,'#7b7371');
 rect(96,104,8,1,'#d7c6ae');
 for(let x=95;x<105;x+=3)rect(x,106,1,4,'#423e45');

 // A miniature goal and its net sit inside the basin.
 rect(54,44,92,44,'#534a4c55');
 for(let x=55;x<=144;x+=7)rect(x,44,1,45,'#685e59');
 for(let y=45;y<=89;y+=6)rect(54,y,92,1,'#685e59');
 rect(52,42,96,3,'#50464b');
 rect(52,44,3,47,'#50464b');
 rect(145,44,3,47,'#50464b');
 rect(51,41,97,2,'#f4dfbb');
 rect(51,42,2,48,'#ecdbbc');
 rect(145,42,2,48,'#ecdbbc');
 rect(51,90,96,2,'#584847');
 return wall;
}
const urinalBackground=buildUrinalBackground();
function drawUrinalTarget(ball,game,t){
 const c=urinalCanvas;
 c.imageSmoothingEnabled=false;
 c.drawImage(urinalBackground,0,0,400,300);
 c.save();
 c.scale(2,2);
 urinalCatButton.hidden=!restroomCatVisible();
 if(!urinalCatButton.hidden)drawRestroomCat(c,12,116,t);
 const {rect,shape}=urinalPixelTools(c);
 const x=Math.round(ball.x/2),y=Math.round(ball.y/2);
 c.strokeStyle='#504548';c.lineWidth=.75;
 c.beginPath();c.moveTo(100,43);c.lineTo(x,y);c.stroke();
 if(game.start!==null){
   const [jetX,jetY]=game.jet.map(value=>Math.round(value/2));
   c.beginPath();c.moveTo(100,152);c.quadraticCurveTo(97,117,jetX,jetY);
   c.strokeStyle='#845732';c.lineWidth=2.5;c.stroke();
   c.strokeStyle='#efca62';c.lineWidth=1.5;c.stroke();
   rect(jetX-1,jetY-1,3,3,'#ffecaa');
   const [aimX,aimY]=game.aim.map(value=>Math.round(value/2));
   for(const [dx,dy,w,h] of [[-8,0,4,1],[5,0,4,1],[0,-8,1,4],[0,5,1,4]]){
     rect(aimX+dx,aimY+dy,w+1,h+1,'#3b2b35');
     rect(aimX+dx,aimY+dy,w,h,'#fff0c8');
   }
 }
 const radius=Math.round(ball.radius/2)+1;
 const ring=[[x-radius,y-2],[x-2,y-radius],[x+2,y-radius],[x+radius,y-2],[x+radius,y+2],[x+2,y+radius],[x-2,y+radius],[x-radius,y+2]];
 shape(ring,'#4e393b');
 rect(x-3,y-3,7,7,'#f3d9b4');
 rect(x-4,y-2,9,4,'#f3d9b4');
 rect(x-1,y-1,3,3,'#50434a');
 rect(x+2,y-3,2,2,'#50434a');
 rect(x-3,y+1,2,2,'#50434a');
 rect(x+2,y+2,2,2,'#b49579');

 const hitAge=t-game.lastHit;
 if(hitAge<.62){
   const [hitX,hitY]=game.hit.map(value=>value/2);
   if(hitAge<.28){
     for(const [dx,dy] of [[-1,-.4],[-.65,.8],[.8,-.72],[.9,.45],[-.3,-1]]){
       rect(hitX+dx*(8+40*hitAge),hitY+dy*(7+36*hitAge),2,2,'#f8d868');
     }
   }
   const labelY=Math.max(51,Math.round(hitY-10-hitAge*24));
   rect(hitX-13,labelY-9,26,12,'#42303a');
   c.fillStyle='#ffdf89';
   c.font='bold 9px monospace';
   c.textAlign='center';
   c.fillText('+'+urinalPointsPerHit,Math.round(hitX),labelY);
 }
 c.restore();
}
function aimUrinalAt(event){
 if(!urinalGame||!event.isPrimary||urinalRecords.open)return;
 const r=urinalView.getBoundingClientRect();
 setUrinalAim(urinalGame,(event.clientX-r.left)*400/r.width,(event.clientY-r.top)*300/r.height);
}
function setUrinalAim(game,x,y){
 game.aim=[Math.max(0,Math.min(400,x)),Math.max(0,Math.min(300,y))];
}
urinalView.addEventListener('pointerdown',event=>{
 if(!urinalGame||!event.isPrimary||event.button!==0||urinalRecords.open)return;
 if(roomAudio?.state!=='running')prepareRoomAudio();
 urinalGame.start??=performance.now()/1000;
 urinalView.setPointerCapture(event.pointerId);
 aimUrinalAt(event);
});
urinalView.addEventListener('pointermove',event=>{
 if(urinalGame?.start!=null&&(event.pointerType==='mouse'||urinalView.hasPointerCapture(event.pointerId)))aimUrinalAt(event);
});
urinalView.addEventListener('keydown',event=>{
 if(!urinalGame||urinalRecords.open)return;
 const step={ArrowUp:[0,-8],ArrowDown:[0,8],ArrowLeft:[-8,0],ArrowRight:[8,0]}[event.key];
 if(!step&&event.key!==' ')return;
 event.preventDefault();
 urinalGame.start??=performance.now()/1000;
 if(step)setUrinalAim(urinalGame,urinalGame.aim[0]+step[0],urinalGame.aim[1]+step[1]);
});
document.querySelector('#urinal-close').addEventListener('click',finishUrinalGame);
