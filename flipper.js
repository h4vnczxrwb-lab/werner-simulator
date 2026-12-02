'use strict';

const pinballPanel=document.querySelector('#pinball');
const pinballBoard=document.querySelector('#pinball-board');
const pinballCtx=pinballBoard.getContext('2d');
const pinballScore=document.querySelector('#pinball-score');
const pinballStatus=document.querySelector('#pinball-status');
const pinballLaunch=document.querySelector('#pinball-launch');
const pinballButtons=[...pinballPanel.querySelectorAll('[data-flipper]')];
const pinballRadius=4.5;
const pinballBumpers=[
 {x:62,y:104,r:14,points:100,color:'#e6ab55'},
 {x:142,y:91,r:15,points:150,color:'#e5835f'},
 {x:108,y:154,r:16,points:200,color:'#7bceb0'},
 {x:43,y:201,r:9,points:75,color:'#cbb688'},
 {x:166,y:194,r:9,points:75,color:'#cbb688'}
];
const pinballRails=[
 [14,306,65,344],[196,306,145,344],
 [30,252,48,278],[180,252,162,278]
];
let pinball=null;

const pinballHighscoreList=document.querySelector('#pinball-highscores');
const pinballHighscoreEmpty=document.querySelector('#pinball-highscores-empty');
const pinballHighscoreKey='werner.pinball.highscores.v1';
const pinballHighscoreLimit=5;
const pinballFormat=new Intl.NumberFormat('de-DE');

function drawPinballCabinet(t){
 const x=nodes.pinball[0];
 oval(x,299,16,2,'#382d39');
 box(x-11,281,2,17,'#272830');box(x+8,281,2,17,'#272830');
 box(x-10,285,1,13,'#7c7275');box(x+9,285,1,13,'#7c7275');
 box(x-11,253,22,17,'#251f2b');box(x-10,254,20,13,'#ad754e');
 box(x-9,255,18,11,'#20343b');
 line([[x-8,262],[x-3,258],[x+1,261],[x+5,257],[x+8,261]],'#5d8a82');
 box(x-8,256,11,1,'#e3b36b');box(x-4,263,8,2,'#2d242e');box(x-3,263,6,1,'#e67c56');
 for(let row=0;row<12;row++){
   const half=9+Math.floor(row/3);
   box(x-half,267+row,half*2,1,'#c89a64');
   box(x-half+1,267+row,half*2-2,1,row%3===0?'#344e4c':'#28423f');
 }
 for(let i=0;i<5;i++){
   const color=i===Math.floor(t*4)%5?'#ffeb9c':'#b36653';
   box(x-7+i*3,271+i%3,2,2,color);
 }
 line([[x-8,274],[x-5,277],[x-2,277]],'#9cc9aa');
 line([[x+7,274],[x+4,277],[x+1,277]],'#9cc9aa');
 box(x-13,279,26,7,'#3b2b3d');box(x-13,279,26,1,'#e5af78');
 box(x-5,281,9,3,'#201e28');box(x-3,282,3,1,'#a49e95');
 box(x+8,281,2,2,'#e58764');
 label('FLIPPER',x,250,'#eac48b',6);
}

function readPinballHighscores(){
 const saved=saveJson(pinballHighscoreKey,[]);
 if(!Array.isArray(saved))return [];
 return saved.filter(entry=>entry&&roles.includes(entry.role)&&Number.isSafeInteger(entry.score)&&entry.score>0)
   .sort((a,b)=>b.score-a.score).slice(0,pinballHighscoreLimit);
}

function paintPinballHighscores(records=readPinballHighscores()){
 const guests=readHouseScores().filter(row=>row.category==='flipper').sort((a,b)=>b.score-a.score).slice(0,3);
 records=[...records,...guests].sort((a,b)=>b.score-a.score).slice(0,pinballHighscoreLimit);
 pinballHighscoreEmpty.hidden=records.length>0;
 pinballHighscoreList.replaceChildren(...records.map(({role,score,category})=>{
   const row=document.createElement('li');
   const points=document.createElement('strong');
   points.textContent=pinballFormat.format(score);
   row.append(displayGuestName(role)+(category?' · Kneipe':''),points);
   return row;
 }));
}

function finishPinballRound(game){
 noteHighScore('flipper',game.score);
 const records=readPinballHighscores();
 const record=game.score>0&&game.score>(records[0]?.score??0);
 if(game.score>0){
   progressAchievement('Flipperrunde · '+pinballFormat.format(game.score)+' Punkte',2);
   const ranked=[...records,{role:game.role,score:game.score}].sort((a,b)=>b.score-a.score).slice(0,pinballHighscoreLimit);
   saveWrite(pinballHighscoreKey,JSON.stringify(ranked));
   paintPinballHighscores(ranked);
 }
 const score=pinballFormat.format(game.score);
 const won=recordFlipperEcho(game.score);
 updatePinballHud(won?'Zweimal '+score+' Punkte! Die nächste Runde ist frei.':
   record?'Neuer Highscore! '+score+' Punkte.':'Endstand: '+score+' Punkte.');
}

function newPinballGame(role=playerName()){
 return {role,paid:false,score:0,balls:3,ball:null,moved:[0,0],pressed:[false,false],flash:[],clock:0,remainder:0};
}

function updatePinballHud(message){
 pinballScore.textContent=pinballFormat.format(pinball.score)+' Punkte · '+pinball.balls+' '+(pinball.balls===1?'Kugel':'Kugeln');
 if(message)pinballStatus.textContent=message;
 pinballLaunch.disabled=Boolean(pinball.ball);
 pinballLaunch.textContent=pinball.paid&&pinball.balls?'Kugel starten':ledger.stories.flipperEcho?.free?'Freirunde starten':'1 DM einwerfen';
}

function openPinball(){
 if(state.room!=='ground'||state.node!=='pinball'||mustUseWc()||playerAsleep()||pinballPanel.open)return;
 prepareRoomAudio();
 pinball=newPinballGame();
 paintPinballHighscores();
 updatePinballHud(pubScenes().cutlet?.credit?'Holger hat dir die nächste Runde überlassen.':ledger.stories.flipperEcho?.free?'Deine nächste Runde ist kostenlos.':'1 DM für drei Kugeln.');
 pinballPanel.showModal();
 paintPinball();
}

function closePinball(){
 pinball=null;
 pinballButtons.forEach(button=>button.setAttribute('aria-pressed','false'));
 if(pinballPanel.open)pinballPanel.close();
}

function launchPinball(){
 if(!pinball||pinball.ball)return;
 if(!pinball.paid||!pinball.balls){
   if(!takeFlipperCredit()){updatePinballHud('Du brauchst 1 DM Bargeld.');return;}
   if(!pinball.balls)pinball=newPinballGame();
   pinball.paid=true;
 }
 const variation=[-8,-42,-98][3-pinball.balls];
 pinball.ball={x:186,y:292,vx:variation,vy:-650};
 updatePinballHud('Halte die Kugel mit den beiden Flippern im Spiel.');
 pinballBoard.focus();
}

function setPinballFlipper(side,active){
 if(!pinball)return;
 pinball.pressed[side]=active;
 pinballButtons[side].setAttribute('aria-pressed',String(active));
}

function pinballBounce(ball,ax,ay,bx,by,radius,elasticity){
 const dx=bx-ax,dy=by-ay,length2=dx*dx+dy*dy;
 const projection=length2?Math.max(0,Math.min(1,((ball.x-ax)*dx+(ball.y-ay)*dy)/length2)):0;
 const x=ax+projection*dx,y=ay+projection*dy;
 const distance=Math.hypot(ball.x-x,ball.y-y);
 if(distance>=radius)return false;
 const nx=distance?(ball.x-x)/distance:0,ny=distance?(ball.y-y)/distance:-1;
 ball.x=x+nx*radius;ball.y=y+ny*radius;
 const approach=ball.vx*nx+ball.vy*ny;
 if(approach>=0)return false;
 ball.vx-=(1+elasticity)*approach*nx;
 ball.vy-=(1+elasticity)*approach*ny;
 return true;
}

function pinballFlipperLine(side,lift){
 const direction=side?-1:1;
 return [side?145:65,344,(side?145:65)+direction*31,357-35*lift];
}

function stepPinball(game,dt){
 game.clock+=dt;
 for(let side=0;side<2;side++){
   game.moved[side]=Math.max(0,Math.min(1,game.moved[side]+(game.pressed[side]?1:-1)*dt*22));
 }
 const ball=game.ball;
 if(!ball)return;
 ball.vy+=660*dt;
 ball.vx*=1-dt*.17;
 const speed=Math.hypot(ball.vx,ball.vy);
 if(speed>740){ball.vx*=740/speed;ball.vy*=740/speed;}
 ball.x+=ball.vx*dt;
 ball.y+=ball.vy*dt;
 if(ball.x<14||ball.x>196){ball.x=Math.max(14,Math.min(196,ball.x));ball.vx*= -.85;}
 if(ball.y<25){ball.y=25;ball.vy=Math.abs(ball.vy)*.8;}
 pinballRails.forEach(rail=>pinballBounce(ball,...rail,pinballRadius+2,.63));
 for(const [index,bumper] of pinballBumpers.entries()){
   if(!pinballBounce(ball,bumper.x,bumper.y,bumper.x,bumper.y,bumper.r+pinballRadius,1.08))continue;
   if(game.clock<(game.flash[index]??0))continue;
   game.score+=bumper.points;
   game.flash[index]=game.clock+.18;
   if(game===pinball)updatePinballHud();
 }
 for(let side=0;side<2;side++){
   const lift=game.moved[side];
   const landed=pinballBounce(ball,...pinballFlipperLine(side,lift),pinballRadius+3,.3);
   if(landed&&game.pressed[side]&&ball.y<350){
     ball.vy=-410-lift*135;
     ball.vx=(side?-1:1)*(105+Math.abs(ball.x-(side?145:65))*5);
   }
 }
 if(ball.y>389){
   game.ball=null;
   game.balls--;
   if(game===pinball){
     if(game.balls)updatePinballHud('Kugel weg. Nächste Kugel?');
     else finishPinballRound(game);
     if(document.activeElement===pinballBoard)pinballLaunch.focus();
   }
 }
}

function pinballPath(g,points,color,width){
 g.beginPath();
 points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
 if(width){g.strokeStyle=color;g.lineWidth=width;g.stroke();}
 else{g.closePath();g.fillStyle=color;g.fill();}
}

let pinballField=null;
function buildPinballField(){
 pinballField=document.createElement('canvas');
 pinballField.width=pinballBoard.width;
 pinballField.height=pinballBoard.height;
 const g=pinballField.getContext('2d');
 g.scale(2,2);
 const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
 rect(0,0,210,390,'#171720');
 rect(3,3,204,384,'#493139');
 rect(6,5,198,379,'#9b6946');
 rect(8,7,194,375,'#251f2a');
 const enamel=g.createLinearGradient(0,19,0,374);
 enamel.addColorStop(0,'#17313a');
 enamel.addColorStop(.46,'#30635e');
 enamel.addColorStop(.76,'#244849');
 enamel.addColorStop(1,'#182c37');
 rect(10,18,190,360,enamel);
 g.save();
 g.beginPath();g.rect(10,19,190,358);g.clip();
 const moon=g.createRadialGradient(165,53,8,165,53,47);
 moon.addColorStop(0,'#f5cb8439');moon.addColorStop(1,'#f5cb8400');
 rect(115,20,85,81,moon);
 rect(157,43,16,16,'#dbaf71');rect(155,47,20,8,'#dbaf71');
 pinballPath(g,[[10,91],[39,70],[54,79],[79,45],[100,69],[124,58],[145,79],[169,66],[199,79],[199,133],[10,133]],'#355c60');
 pinballPath(g,[[10,111],[47,83],[71,97],[98,73],[139,97],[162,85],[199,103],[199,155],[10,155]],'#294d54');
 pinballPath(g,[[10,183],[42,155],[67,164],[105,128],[142,169],[164,146],[200,168],[200,273],[10,273]],'#27494a');
 for(const [x,y,size] of [[22,143,12],[31,149,10],[185,146,14],[176,154,9],[28,231,15],[19,240,12],[184,233,12],[177,244,10]]){
   pinballPath(g,[[x,y-size],[x-size*.46,y],[x+size*.46,y]],'#193839');
   rect(x-1,y,2,4,'#193839');
 }
 pinballPath(g,[[18,279],[54,266],[92,263],[121,251],[148,243],[192,239]],'#172e36',12);
 pinballPath(g,[[18,276],[54,263],[92,260],[121,248],[148,240],[192,236]],'#6c7160',1.5);
 pinballPath(g,[[18,282],[54,269],[92,266],[121,254],[148,246],[192,242]],'#6c7160',1.5);
 g.save();g.translate(101,253);g.rotate(-.30);
 rect(-38,-12,71,10,'#182b36');rect(-37,-10,62,7,'#426962');
 for(let i=0;i<5;i++)rect(-34+i*7,-8,4,3,'#c29b6a');
 rect(3,-18,36,17,'#1b303a');rect(5,-16,16,12,'#ba6954');
 rect(8,-14,8,6,'#a8c0a3');rect(20,-12,16,8,'#d3a363');
 rect(26,-16,4,4,'#212f3a');rect(34,-9,4,3,'#ffe085');
 for(const x of [-32,-18,8,21,31]){rect(x,-3,6,6,'#161e2a');rect(x+1,-2,4,3,'#a77562');}
 g.restore();
 for(const x of [57,86,124,153]){
   pinballPath(g,[[x,292],[x+5,302],[x,312],[x-5,302]],'#826858');
   pinballPath(g,[[x,295],[x+3,302],[x,309],[x-3,302]],'#d5aa6b');
 }
 pinballPath(g,[[11,307],[64,344],[94,371],[10,383]],'#22323d');
 pinballPath(g,[[199,307],[146,344],[116,371],[200,383]],'#22323d');
 rect(94,362,22,18,'#151c2a');
 rect(97,365,16,1,'#a3715f');
 g.restore();
 rect(10,8,190,10,'#26202b');
 g.textAlign='center';g.fillStyle='#ffce86';g.font='bold 7px monospace';
 g.fillText('O D E N W A L D  •  E X P R E S S',105,15);
 g.strokeStyle='#c39764';g.lineWidth=1;g.strokeRect(9.5,18.5,191,360);
 for(const x of [5,205])for(const y of [10,72,211,377])rect(x-1,y,2,2,'#d3a779');
}

function pinballDisc(g,x,y,r,color){
 g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
}

function paintPinball(){
 const game=pinball,g=pinballCtx;
 if(!pinballField)buildPinballField();
 g.setTransform(1,0,0,1,0,0);
 g.drawImage(pinballField,0,0);
 g.setTransform(2,0,0,2,0,0);
 g.textAlign='center';
 for(const [index,{x,y,r,points,color}] of pinballBumpers.entries()){
   const lit=game.clock<(game.flash[index]??0);
   if(lit){
     g.save();g.globalAlpha=.31;pinballDisc(g,x,y,r+8,color);g.restore();
   }
   pinballDisc(g,x+1,y+2,r+2,'#17242d');
   pinballDisc(g,x,y,r,'#e1b273');
   pinballDisc(g,x,y,r-2,lit?'#fff5b7':color);
   pinballDisc(g,x,y+1,r-4,'#26343d');
   g.fillStyle=lit?'#fff3b4':'#f6dab2';g.font='bold 7px monospace';
   g.fillText(points,x,y+3);
 }
 g.lineCap='round';
 for(const [ax,ay,bx,by] of pinballRails){
   pinballPath(g,[[ax,ay+2],[bx,by+2]],'#1b202c',7);
   pinballPath(g,[[ax,ay],[bx,by]],'#aa7d5e',4.5);
   pinballPath(g,[[ax,ay-1],[bx,by-1]],'#f6d79d',1.2);
 }
 for(let side=0;side<2;side++){
   const [ax,ay,bx,by]=pinballFlipperLine(side,game.moved[side]);
   pinballPath(g,[[ax,ay+1],[bx,by+1]],'#181f29',8);
   pinballPath(g,[[ax,ay],[bx,by]],game.pressed[side]?'#ffcd76':'#bc655b',6);
   pinballPath(g,[[ax,ay-1],[bx,by-1]],'#f9cd9a',1.2);
   pinballDisc(g,ax,ay,1.9,'#74454a');
 }
 if(game.balls){
   const {x,y}=game.ball??{x:186,y:292};
   const chrome=g.createRadialGradient(x-1.6,y-2,0,x,y,5);
   chrome.addColorStop(0,'#fffdf2');chrome.addColorStop(.42,'#dbe6e6');chrome.addColorStop(1,'#526573');
   pinballDisc(g,x+1,y+1,pinballRadius,'#15233388');
   pinballDisc(g,x,y,pinballRadius,chrome);
 }
}

function advancePinball(dt){
 if(!pinballPanel.open||!pinball)return;
 const step=1/240;
 pinball.remainder+=Math.min(.045,dt);
 while(pinball.remainder>=step){
   pinball.remainder-=step;
   stepPinball(pinball,step);
 }
 paintPinball();
}

pinballLaunch.addEventListener('click',launchPinball);
document.querySelector('#pinball-close').addEventListener('click',closePinball);
pinballPanel.addEventListener('cancel',event=>{event.preventDefault();closePinball();});
pinballButtons.forEach((button,side)=>{
 button.addEventListener('pointerdown',event=>{
   button.setPointerCapture(event.pointerId);
   setPinballFlipper(side,true);
 });
 button.addEventListener('lostpointercapture',()=>setPinballFlipper(side,false));
 button.addEventListener('click',event=>{
   if(event.detail===0&&pinball){
     setPinballFlipper(side,true);
     window.setTimeout(()=>setPinballFlipper(side,false),150);
   }
 });
});
for(const eventType of ['keydown','keyup']){
 pinballPanel.addEventListener(eventType,event=>{
   if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
   event.preventDefault();
   setPinballFlipper(Number(event.key==='ArrowRight'),eventType==='keydown');
 });
}
window.addEventListener('blur',()=>{setPinballFlipper(0,false);setPinballFlipper(1,false);});
