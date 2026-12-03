'use strict';

const urinalPanel=document.querySelector('#urinal-game');
const urinalView=document.querySelector('#urinal-view');
const urinalCanvas=urinalView.getContext('2d');
const urinalScore=document.querySelector('#urinal-score');
const urinalTime=document.querySelector('#urinal-time');
const urinalRemark=document.querySelector('#urinal-remark');
const wcRecordSlip=document.querySelector('#wc-record-slip');
const urinalRecords=document.querySelector('#urinal-records');
const urinalRecordBody=urinalRecords.querySelector('tbody');
const minUrinalDuration=6;
const maxUrinalDuration=24;
let urinalGame=null;
const urinalRecordKey='werner-urinal-best-v1';
const startingUrinalRecords={Patrick:100,Toady:80,Tim:40};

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
function urinalRecordRows(stored=saveJson(urinalRecordKey,{})){
 return roles.map(name=>{
   const score=stored[name];
   const valid=Number.isInteger(score)&&score>=0&&score<=470;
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
 if(urinalGame?.start!=null&&urinalGame.pausedAt==null)urinalGame.pausedAt=performance.now()/1000;
 urinalRecords.showModal();
}
wcRecordSlip.addEventListener('click',showUrinalRecords);
document.querySelector('#urinal-record-slip').addEventListener('click',showUrinalRecords);
urinalRecords.addEventListener('close',()=>{
 const game=urinalGame;
 if(urinalRecords.open||game?.pausedAt==null)return;
 const now=performance.now()/1000;
 const paused=now-game.pausedAt;
 game.start+=paused;
 game.lastHit+=paused;
 game.bounceAt+=paused;
 game.lastFrame=now;
 game.pausedAt=null;
});
function saveUrinalRecord(score){
 noteHighScore('pissoir',score);
 const name=playerName();
 const stored=saveJson(urinalRecordKey,{});
 const previous=urinalRecordRows(stored);
 if(score<=(previous.find(([player])=>player===name)?.[1]??-1))return '';
 saveWrite(urinalRecordKey,JSON.stringify({...stored,[name]:score}));
 if(score>previous[0][1])return ' Neuer Kneipenrekord!';
 return ' Bestleistung auf dem Rekordzettel!';
}
function finishUrinalGame(){
 const points=urinalGame?.points??0;
 const summary=urinalGame?.start!=null?
   'So, fertig. '+points+' Punkte beim Pissoir-Elfmeter.'+saveUrinalRecord(points):'So, fertig.';
 closeUrinalGame();
 finishPlayerWcAction(summary);
}

function urinalDurationForBladder(percent){
 return minUrinalDuration+Math.round((maxUrinalDuration-minUrinalDuration)*percent/100);
}
function openUrinalGame(words){
 const duration=urinalDurationForBladder(bladderPercent());
 urinalGame={duration,start:null,aim:[200,171],jet:[200,171],points:0,bounceAt:-Infinity,direction:1,lastHit:-Infinity,lastFrame:null};
 urinalPanel.hidden=false;
 urinalScore.textContent='0 Punkte';
 urinalTime.max=duration;
 urinalTime.value=duration;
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
 game.points+=10;
 game.lastHit=t;
 game.bounceAt=t;
 game.direction=ball.x<200?1:-1;
 return true;
}
function paintUrinalGame(t){
 const game=urinalGame;
 if(!game||urinalRecords.open||game.pausedAt!=null)return;
 const elapsed=game.start===null?0:t-game.start;
 if(elapsed>=game.duration){
   finishUrinalGame();
   return;
 }
 urinalTime.value=Math.ceil(game.duration-elapsed);
 const dt=Math.min(.08,t-(game.lastFrame??t));
 game.lastFrame=t;
 const ball=urinalBall(game,t);
 if(game.start!==null){
   moveUrinalJet(game,t,dt,ledger.alcohol);
   if(scoreUrinalHit(game,t,ball))urinalScore.textContent=game.points+' Punkte';
 }
 drawUrinalTarget(ball,game,t);
}
function drawUrinalTarget(ball,game,t){
 const c=urinalCanvas;
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 const oval=(x,y,rx,ry,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();};
 rect(0,0,400,300,'#baa58a');
 for(let y=0;y<300;y+=26){
   rect(0,y,400,2,'#897861');
   for(let x=y%4?24:0;x<400;x+=48)rect(x,y,2,26,'#9a856b');
 }
 rect(0,51,400,5,'#8d5149');
 oval(200,154,162,118,'#bcb4a6');
 oval(200,146,157,111,'#efdfc1');
 oval(200,147,143,96,'#a9a49b');
 oval(200,144,134,89,'#c6beb0');
 oval(200,221,17,9,'#77797b');
 for(let x=189;x<214;x+=5)rect(x,216,2,9,'#aaa69a');
 c.strokeStyle='#696d67';c.lineWidth=1;
 c.beginPath();
 for(let x=105;x<=295;x+=13){c.moveTo(x,85);c.lineTo(x,184);}
 for(let y=85;y<=185;y+=12){c.moveTo(105,y);c.lineTo(295,y);}
 c.stroke();
 c.strokeStyle='#f6eee0';c.lineWidth=5;
 c.strokeRect(102,81,196,105);
 c.strokeStyle='#857568';c.lineWidth=1;
 c.beginPath();c.moveTo(200,83);c.lineTo(ball.x,ball.y);c.stroke();
 if(game.start!==null){
   c.lineWidth=3;c.strokeStyle='#ead04d';
   c.beginPath();c.moveTo(200,294);c.quadraticCurveTo(197,232,...game.jet);c.stroke();
   if(t-game.lastHit<.22)oval(ball.x,ball.y,ball.radius+5,ball.radius+4,'#f2da73');
 }
 oval(ball.x,ball.y,ball.radius,ball.radius,'#db6c41');
 oval(ball.x,ball.y,ball.radius-2,ball.radius-2,'#f5dec0');
 for(const [x,y] of [[0,0],[-.5,-.51],[.52,.39]]){
   oval(ball.x+x*ball.radius,ball.y+y*ball.radius,2,2,'#4b4641');
 }
}
function aimUrinalAt(event){
 if(!urinalGame||!event.isPrimary)return;
 const r=urinalView.getBoundingClientRect();
 urinalGame.aim=[(event.clientX-r.left)*400/r.width,(event.clientY-r.top)*300/r.height];
}
urinalView.addEventListener('pointerdown',event=>{
 if(!urinalGame||!event.isPrimary)return;
 urinalGame.start??=performance.now()/1000;
 urinalView.setPointerCapture(event.pointerId);
 aimUrinalAt(event);
});
urinalView.addEventListener('pointermove',event=>{
 if(urinalGame?.start!=null)aimUrinalAt(event);
});
urinalView.addEventListener('keydown',event=>{
 if(!urinalGame)return;
 const step={ArrowUp:[0,-8],ArrowDown:[0,8],ArrowLeft:[-8,0],ArrowRight:[8,0]}[event.key];
 if(!step&&event.key!==' ')return;
 event.preventDefault();
 urinalGame.start??=performance.now()/1000;
 if(step)urinalGame.aim=urinalGame.aim.map((value,i)=>Math.max(0,Math.min(i===0?400:300,value+step[i])));
});
document.querySelector('#urinal-close').addEventListener('click',finishUrinalGame);
