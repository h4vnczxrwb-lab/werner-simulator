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

function drawPinballCabinet(t){
 ctx.save();ctx.translate(nodes.pinball[0]-184,0);
 oval(184,299,14,2,'#382d39');
 box(174,280,2,18,'#343238');box(191,280,2,18,'#343238');
 box(172,267,24,17,'#483247');box(173,269,22,10,'#665164');
 box(174,254,20,14,'#413148');box(176,256,16,10,'#315a54');
 box(178,257,12,2,'#dca465');box(180,261,8,2,'#a8c0ab');
 box(173,275,22,1,'#e5ad6d');
 for(let i=0;i<5;i++)box(175+i*4,271+i%2,2,2,i===Math.floor(t*4)%5?'#ffe89a':'#a76d58');
 box(180,280,6,2,'#282630');box(189,281,2,2,'#b68e64');
 label('FLIPPER',184,250,'#eac48b',6);
 ctx.restore();
}

function newPinballGame(){
 return {score:0,balls:3,ball:null,moved:[0,0],pressed:[false,false],flash:[],clock:0,remainder:0};
}

function updatePinballHud(message){
 pinballScore.textContent=pinball.score.toLocaleString('de-DE')+' Punkte · '+pinball.balls+' '+(pinball.balls===1?'Kugel':'Kugeln');
 if(message)pinballStatus.textContent=message;
 pinballLaunch.disabled=Boolean(pinball.ball);
 pinballLaunch.textContent=pinball.balls?'Kugel starten':'Neue Runde';
}

function openPinball(){
 if(state.room!=='ground'||state.node!=='pinball'||mustUseWc()||playerAsleep()||pinballPanel.open)return;
 prepareRoomAudio();
 pinball=newPinballGame();
 updatePinballHud('Starte die erste Kugel.');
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
 if(!pinball.balls)pinball=newPinballGame();
 const variation=[-40,-76,-113][3-pinball.balls];
 pinball.ball={x:186,y:320,vx:variation,vy:-650};
 updatePinballHud('Halte die Kugel mit den beiden Flippern im Spiel.');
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
   if(game===pinball)updatePinballHud(game.balls?'Kugel weg. Nächste Kugel?':'Endstand: '+game.score.toLocaleString('de-DE')+' Punkte.');
 }
}

function paintPinball(){
 const game=pinball;
 const g=pinballCtx;
 g.fillStyle='#192e35';g.fillRect(0,0,210,390);
 g.fillStyle='#294846';g.fillRect(11,19,188,353);
 g.strokeStyle='#bd9360';g.lineWidth=2;g.strokeRect(11,19,188,353);
 for(let i=0;i<6;i++){
   g.strokeStyle=i%2?'#478472':'#3e6e66';
   g.beginPath();g.moveTo(15,76+i*10);g.lineTo(72,33+i*9);g.lineTo(129,75+i*7);g.lineTo(195,41+i*9);g.stroke();
 }
 g.fillStyle='#f6d29a';g.font='bold 12px monospace';g.textAlign='center';
 g.fillText('ODENWALD',105,55);
 g.fillText('EXPRESS',105,69);
 for(const [i,bumper] of pinballBumpers.entries()){
   const lit=game.clock<(game.flash[i]??0);
   g.beginPath();g.arc(bumper.x,bumper.y,bumper.r+3,0,Math.PI*2);g.fillStyle='#23343e';g.fill();
   g.beginPath();g.arc(bumper.x,bumper.y,bumper.r,0,Math.PI*2);g.fillStyle=lit?'#fff5b7':bumper.color;g.fill();
   g.fillStyle='#273335';g.font='bold 8px monospace';g.fillText(bumper.points,bumper.x,bumper.y+3);
 }
 g.lineCap='round';
 for(const [ax,ay,bx,by] of pinballRails){
   g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.strokeStyle='#d3ab78';g.lineWidth=4;g.stroke();
 }
 for(let side=0;side<2;side++){
   const [ax,ay,bx,by]=pinballFlipperLine(side,game.moved[side]);
   g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);
   g.strokeStyle=game.pressed[side]?'#ffcf88':'#e78062';g.lineWidth=7;g.stroke();
 }
 const {x,y}=game.ball??{x:186,y:320};
 if(game.balls){
   g.beginPath();g.arc(x,y,pinballRadius,0,2*Math.PI);g.fillStyle='#dae5e7';g.fill();
   g.fillStyle='#fff';g.fillRect(x-2,y-2,2,2);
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
