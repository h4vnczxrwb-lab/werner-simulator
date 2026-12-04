'use strict';

const pinballPanel=document.querySelector('#pinball');
const pinballBoard=document.querySelector('#pinball-board');
const pinballCtx=pinballBoard.getContext('2d');
const pinballScore=document.querySelector('#pinball-score');
const pinballStatus=document.querySelector('#pinball-status');
const pinballLaunch=document.querySelector('#pinball-launch');
const pinballButtons=[...pinballPanel.querySelectorAll('[data-flipper]')];
const pinballRadius=4.5;
const pinballShooterPath=[
 [209,345],[209,63],[208,48],[204,36],[197,27],[186,21],[172,21],[160,26],[153,32]
];
const pinballShooterSpeed=680;
const [pinballShooterX,pinballShooterY]=pinballShooterPath[0];
const pinballShooterLengths=pinballShooterPath.slice(1).map(([x,y],index)=>{
 const [fromX,fromY]=pinballShooterPath[index];
 return Math.hypot(x-fromX,y-fromY);
});
const pinballFlipperInputs=[new Set(),new Set()];
const pinballBumpers=[
 {x:62,y:104,r:14,points:100,color:'#e6ab55'},
 {x:142,y:91,r:15,points:150,color:'#e5835f'},
 {x:108,y:154,r:16,points:200,color:'#7bceb0'},
 {x:43,y:201,r:9,points:75,color:'#cbb688'},
 {x:166,y:194,r:9,points:75,color:'#cbb688'}
];
const pinballTunnels=[
 {x:38,y:158,points:250,label:'Tunnel',angles:[.63,.98,1.18]},
 {x:161,y:142,points:300,label:'Bahnhof',angles:[1.92,2.2,2.5]}
];
const pinballTargets=[
 {x:65,y:219},{x:91,y:214},{x:117,y:207},{x:143,y:202}
];
const pinballTargetPoints=50;
const pinballTargetBonus=750;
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
 return {role,paid:false,score:0,balls:3,ball:null,moved:[0,0],pressed:[false,false],flash:[],targets:0,targetReset:0,clock:0,remainder:0};
}

function updatePinballHud(message){
 pinballScore.textContent=pinballFormat.format(pinball.score)+' Punkte · '+pinball.balls+' '+(pinball.balls===1?'Kugel':'Kugeln');
 if(message)pinballStatus.textContent=message;
 pinballLaunch.disabled=Boolean(pinball.ball);
 pinballLaunch.textContent=pinball.ball?'Kugel im Spiel':pinball.paid&&pinball.balls?'Kugel abschießen · Leertaste':
   pubScenes().cutlet?.credit||ledger.stories.flipperEcho?.free?'Freirunde einlegen':'1 DM einwerfen';
}

function openPinball(){
 if(state.room!=='ground'||state.node!=='pinball'||mustUseWc()||playerAsleep()||pinballPanel.open)return;
 prepareRoomAudio();
 if(roomAudio){
   loadRoomSound('./flipper-bumper.wav');
   if(gameMusicWanted&&!externalGameMusic)loadRoomSound('./minigame-flipper.mp3');
 }
 pinball=newPinballGame();
 paintPinballHighscores();
 updatePinballHud(pubScenes().cutlet?.credit?'Holger hat dir die nächste Runde überlassen.':ledger.stories.flipperEcho?.free?'Deine nächste Runde ist kostenlos.':'1 DM für drei Kugeln.');
 pinballPanel.showModal();
 paintPinball();
}

function closePinball(){
 clearPinballFlippers();
 pinball=null;
 if(pinballPanel.open)pinballPanel.close();
}

function launchPinball(){
 if(!pinball||pinball.ball)return;
 if(!pinball.paid||!pinball.balls){
   if(!takeFlipperCredit()){updatePinballHud('Du brauchst 1 DM Bargeld.');return;}
   if(!pinball.balls)pinball=newPinballGame();
   pinball.paid=true;
   pinball.pressed=pinballFlipperInputs.map(inputs=>inputs.size>0);
   updatePinballHud('Kugel liegt in der Abschussbahn.');
   paintPinball();
   return;
 }
 pinball.ball={x:pinballShooterX,y:pinballShooterY,vx:0,vy:0,shooterDistance:0};
 updatePinballHud('Halte die Kugel mit den beiden Flippern im Spiel.');
 pinballBoard.focus();
}

function setPinballFlipper(side,input,active){
 if(!pinball)return;
 const inputs=pinballFlipperInputs[side];
 if(active)inputs.add(input);
 else inputs.delete(input);
 pinball.pressed[side]=inputs.size>0;
 pinballButtons[side].setAttribute('aria-pressed',String(pinball.pressed[side]));
}

function clearPinballFlippers(){
 pinballFlipperInputs.forEach((inputs,side)=>{
   inputs.clear();
   setPinballFlipper(side,'keyboard',false);
 });
}

function stepPinballShooter(game,ball,dt){
 ball.shooterDistance+=pinballShooterSpeed*dt;
 let distance=ball.shooterDistance;
 for(const [index,length] of pinballShooterLengths.entries()){
   if(distance<=length){
     const [fromX,fromY]=pinballShooterPath[index];
     const [toX,toY]=pinballShooterPath[index+1];
     ball.x=fromX+(toX-fromX)*distance/length;
     ball.y=fromY+(toY-fromY)*distance/length;
     return;
   }
   distance-=length;
 }
 [ball.x,ball.y]=pinballShooterPath.at(-1);
 ball.vx=[-180,-115,-235][3-game.balls];
 ball.vy=75;
 delete ball.shooterDistance;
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

function stepPinballTunnel(game,ball){
 if(ball.tunnel===undefined)return false;
 if(game.clock<ball.releaseAt)return true;
 const {angles}=pinballTunnels[ball.tunnel];
 const angle=angles[Math.floor(Math.random()*angles.length)];
 ball.vx=Math.cos(angle)*260;
 ball.vy=Math.sin(angle)*260;
 ball.nextCapture=game.clock+.7;
 delete ball.tunnel;
 if(game===pinball)updatePinballHud('Kugel wieder frei.');
 return false;
}

function checkPinballTargets(game,ball){
 if(game.targets===((1<<pinballTargets.length)-1))return;
 for(const [index,{x,y}] of pinballTargets.entries()){
   const flag=1<<index;
   if(game.targets&flag||!pinballBounce(ball,x-5,y,x+5,y,pinballRadius+2,.84))continue;
   game.targets|=flag;
   game.score+=pinballTargetPoints;
   if(game.targets===((1<<pinballTargets.length)-1)){
     game.score+=pinballTargetBonus;
     game.targetReset=game.clock+1;
     if(game===pinball)updatePinballHud('Zielserie komplett · +750 Bonuspunkte!');
   }else if(game===pinball){
     updatePinballHud('Klappziel getroffen · +50 Punkte');
   }
 }
}

function stepPinball(game,dt){
 game.clock+=dt;
 if(game.targetReset&&game.clock>=game.targetReset){
   game.targets=0;
   game.targetReset=0;
 }
 for(let side=0;side<2;side++){
   game.moved[side]=Math.max(0,Math.min(1,game.moved[side]+(game.pressed[side]?1:-1)*dt*22));
 }
 const ball=game.ball;
 if(!ball)return;
 if(ball.shooterDistance!==undefined){
   stepPinballShooter(game,ball,dt);
   return;
 }
 if(stepPinballTunnel(game,ball))return;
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
   if(game===pinball){
     updatePinballHud();
     playRoomSound('./flipper-bumper.wav',0,.32,1+(index%3)*.10);
   }
 }
 checkPinballTargets(game,ball);
 if(game.clock>=(ball.nextCapture??0)){
   for(const [index,{x,y,points,label}] of pinballTunnels.entries()){
     if(Math.hypot(ball.x-x,ball.y-y)>7||ball.y>y+4||ball.vy>510)continue;
     Object.assign(ball,{x,y,vx:0,vy:0,tunnel:index,releaseAt:game.clock+.65});
     game.score+=points;
     if(game===pinball)updatePinballHud(label+' · +'+points+' Punkte');
     return;
   }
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
     if(game.balls)updatePinballHud('Nächste Kugel liegt bereit.');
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
 rect(0,0,224,390,'#171720');
 rect(2,2,220,386,'#32222a');
 rect(4,4,216,382,'#6e3c2b');
 rect(6,5,212,379,'#9b5b39');
 rect(8,7,208,375,'#251f2a');
 for(const x of [4,217]){
   rect(x,23,2,342,'#966040');
   for(let y=31;y<368;y+=13)rect(x+1,y,1,7,'#c38b5d');
 }
 const enamel=g.createLinearGradient(0,19,0,374);
 enamel.addColorStop(0,'#17313a');
 enamel.addColorStop(.46,'#30635e');
 enamel.addColorStop(.76,'#244849');
 enamel.addColorStop(1,'#182c37');
 rect(10,18,204,360,enamel);
 g.save();
 g.beginPath();g.rect(10,19,204,358);g.clip();
 const moon=g.createRadialGradient(165,53,8,165,53,47);
 moon.addColorStop(0,'#f5cb8439');moon.addColorStop(1,'#f5cb8400');
 rect(115,20,85,81,moon);
 rect(157,44,16,15,'#edc586');rect(154,48,22,7,'#edc586');
 rect(158,55,14,2,'#d7a977');
 for(const [x,y,size] of [[37,42,1],[57,53,2],[92,35,1],[117,47,1],[139,36,2],[187,57,1]]){
   rect(x,y,size,size,'#c7af86');
 }
 pinballPath(g,[[10,91],[39,70],[54,79],[79,45],[100,69],[124,58],[145,79],[169,66],[199,79],[199,133],[10,133]],'#355c60');
 pinballPath(g,[[10,111],[47,83],[71,97],[98,73],[139,97],[162,85],[199,103],[199,155],[10,155]],'#294d54');
 pinballPath(g,[[10,183],[42,155],[67,164],[105,128],[142,169],[164,146],[200,168],[200,273],[10,273]],'#27494a');
 pinballPath(g,[[10,208],[41,189],[72,194],[104,175],[147,196],[172,177],[200,194],[200,282],[10,288]],'#234446');
 for(const [x,y,size] of [[15,124,9],[51,129,11],[81,137,13],[104,121,10],[130,131,12],[151,140,11],[22,143,12],[31,149,10],[185,146,14],[176,154,9],[28,231,15],[19,240,12],[184,233,12],[177,244,10]]){
   pinballPath(g,[[x,y-size],[x-size*.46,y],[x+size*.46,y]],'#193839');
   pinballPath(g,[[x,y-size],[x-size*.34,y-2],[x,y-4]],'#2b5654');
   rect(x-1,y,2,4,'#193839');
 }
 // Stone viaduct and the locomotive painted on the playfield.
 pinballPath(g,[[14,275],[71,261],[112,257],[150,239],[197,234],[197,264],[14,310]],'#263239');
 for(const [x,y] of [[28,280],[51,274],[75,268],[99,265],[123,258],[147,248],[171,243]]){
   rect(x,y,15,4,'#766858');rect(x-2,y+4,19,4,'#66574e');
   rect(x-2,y+8,4,13,'#66574e');rect(x+13,y+8,4,8,'#66574e');
 }
 pinballPath(g,[[15,276],[53,265],[93,259],[122,252],[150,241],[195,234]],'#9a7a5a',3);
 pinballPath(g,[[15,273],[53,262],[93,256],[122,249],[150,238],[195,231]],'#c5a17a',1);
 const lamp=g.createRadialGradient(149,234,1,149,234,30);
 lamp.addColorStop(0,'#ffb75a80');lamp.addColorStop(1,'#ffb75a00');
 rect(119,204,69,55,lamp);
 pinballPath(g,[[118,218],[125,214],[129,215],[135,211],[139,212],[150,209]],'#87a19b50',4);
 g.save();g.translate(101,253);g.rotate(-.30);
 rect(-42,-13,82,16,'#1b242c');
 rect(-41,-11,53,12,'#69473c');rect(-40,-10,49,2,'#b78257');
 for(let i=0;i<6;i++){
   rect(-37+i*7,-8,5,5,'#342b30');
   rect(-36+i*7,-7,3,3,i%3===0?'#ead38d':'#ce9e63');
 }
 rect(3,-21,14,19,'#9a493b');rect(2,-22,17,3,'#49302e');
 rect(6,-18,8,7,'#daa573');rect(7,-17,6,5,'#6f9190');
 rect(17,-13,21,12,'#b3633e');rect(18,-12,19,3,'#d19b59');
 rect(29,-19,5,7,'#353239');rect(28,-20,7,2,'#6b554d');
 rect(36,-10,3,4,'#ffe085');rect(20,-3,15,2,'#86524d');
 for(const x of [-35,-24,-10,2,15,27]){
   rect(x,-2,7,6,'#1b232a');rect(x+2,0,3,2,'#b27e61');
 }
 g.restore();
 for(const x of [57,86,124,153]){
   pinballPath(g,[[x,292],[x+5,302],[x,312],[x-5,302]],'#826858');
   pinballPath(g,[[x,295],[x+3,302],[x,309],[x-3,302]],'#d5aa6b');
 }
 pinballPath(g,[[11,307],[64,344],[94,371],[10,383]],'#22323d');
 pinballPath(g,[[199,307],[146,344],[116,371],[200,383]],'#22323d');
 rect(94,362,22,18,'#151c2a');
 rect(95,367,20,13,'#10151f');
 rect(97,365,16,2,'#b59270');
 rect(95,372,20,1,'#382b35');
 rect(98,378,14,1,'#3a343d');
 g.restore();
 g.lineCap='round';g.lineJoin='round';
 pinballPath(g,pinballShooterPath,'#191e29',19);
 pinballPath(g,pinballShooterPath,'#9f7a55',15);
 pinballPath(g,pinballShooterPath,'#594e4d',12);
 pinballPath(g,pinballShooterPath,'#293039',9.5);
 for(const y of [83,130,177,224,271,318]){
   rect(202,y,2,7,'#e6b684');rect(214,y+2,1,5,'#76614e');
 }
 rect(202,345,14,29,'#1d202a');rect(203,346,12,25,'#414048');
 g.save();g.translate(212,264);g.rotate(-Math.PI/2);
 g.textAlign='left';g.fillStyle='#edd2a0';g.font='bold 6px monospace';
 g.fillText('▲  ABSCHUSS  ▲',0,0);g.restore();
 rect(10,8,204,10,'#352630');
 for(const x of [15,209]){
   rect(x-3,11,6,3,'#c48349');rect(x-1,11,2,1,'#ffd692');
 }
 g.textAlign='center';g.fillStyle='#ffce86';g.font='bold 7px monospace';
 g.fillText('O D E N W A L D  •  E X P R E S S',112,15);
 g.strokeStyle='#c39764';g.lineWidth=1;g.strokeRect(9.5,18.5,205,360);
 for(const x of [5,219])for(const y of [10,72,211,377])rect(x-1,y,2,2,'#d3a779');
}

function pinballDisc(g,x,y,r,color){
 g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
}

function paintPinballFeatures(g,game){
 for(const [index,{x,y,points,label}] of pinballTunnels.entries()){
   const captured=game.ball?.tunnel===index;
   pinballDisc(g,x+1,y+2,12,'#19252c');
   pinballDisc(g,x,y,10,captured?'#ffcd79':'#9e7a5d');
   pinballDisc(g,x,y,8,captured?'#d9754d':'#4e3939');
   pinballDisc(g,x,y-1,6,'#151c25');
   g.fillStyle=captured?'#ffe9a4':'#eec690';g.font='bold 6px monospace';
   g.fillText(label,x,y-15);
   g.fillText(points,x,y+19);
 }
 const complete=game.targets===((1<<pinballTargets.length)-1);
 for(const [index,{x,y}] of pinballTargets.entries()){
   const down=game.targets&(1<<index);
   g.fillStyle='#192832';g.fillRect(x-8,y-6,16,15);
   g.fillStyle='#92664e';g.fillRect(x-7,y+3,14,4);
   g.fillStyle=down?(complete?'#ffd88c':'#62756a'):'#cf7a50';
   g.fillRect(x-6,down?y+3:y-6,12,down?3:12);
   if(!down){
     g.fillStyle='#ffd29a';g.fillRect(x-5,y-6,10,1);
     g.fillStyle='#fff0c7';g.font='bold 7px monospace';
     g.fillText(index+1,x,y+2);
   }
 }
 g.fillStyle=complete?'#ffe39e':'#f0d0a6';g.font='bold 6px monospace';
 g.fillText('4 ZIELE  ·  750 BONUS',104,232);
}

function paintPinballShooter(g,game){
 const travel=game.ball?.shooterDistance;
 const stroke=travel===undefined?0:Math.max(0,6-travel/9);
 const x=pinballShooterX,y=pinballShooterY;
 pinballPath(g,[[x,y+5-stroke],[x,y+32]],'#171b23',5);
 pinballPath(g,[[x,y+5-stroke],[x,y+26]],'#b59d83',2);
 for(let i=0;i<5;i++){
   const coilY=y+13+i*(2.5+stroke*.16);
   pinballPath(g,[[x-3,coilY+1],[x+3,coilY-1]],'#e5cbaa',1);
 }
 pinballPath(g,[[x-4,y+29],[x+4,y+29]],'#b65846',4);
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
   pinballDisc(g,x+1,y+2,r+2,'#18262d');
   pinballDisc(g,x,y,r,'#875746');
   pinballDisc(g,x,y-1,r-1,'#e1b273');
   pinballDisc(g,x,y-1,r-3,lit?'#fff5b7':color);
   pinballDisc(g,x,y+1,r-5,'#23353b');
   g.beginPath();g.arc(x,y-1,r-2,Math.PI*1.04,Math.PI*1.72);
   g.lineWidth=1.5;g.strokeStyle=lit?'#fffbe0':'#ffdfaa';g.stroke();
   g.fillStyle=lit?'#fff3b4':'#f6dab2';g.font='bold 7px monospace';
   g.fillText(points,x,y+3);
 }
 paintPinballFeatures(g,game);
 g.lineCap='round';
 for(const [ax,ay,bx,by] of pinballRails){
   pinballPath(g,[[ax,ay+2],[bx,by+2]],'#1b202c',7);
   pinballPath(g,[[ax,ay],[bx,by]],'#aa7d5e',4.5);
   pinballPath(g,[[ax,ay-1],[bx,by-1]],'#f6d79d',1.2);
 }
 for(let side=0;side<2;side++){
   const [ax,ay,bx,by]=pinballFlipperLine(side,game.moved[side]);
   const pressed=game.pressed[side];
   pinballPath(g,[[ax,ay+2],[bx,by+2]],'#141921',9);
   pinballPath(g,[[ax,ay],[bx,by]],'#753f3d',7.5);
   pinballPath(g,[[ax,ay-1],[bx,by-1]],pressed?'#ffcd76':'#dc8b67',5.5);
   pinballPath(g,[[ax,ay-2.5],[bx,by-2.5]],'#ffe0a6',1);
   pinballDisc(g,ax,ay,3.8,'#382833');
   pinballDisc(g,ax,ay-.6,2.4,'#c3a78a');
   pinballDisc(g,ax-.6,ay-1,1,'#f3d9b2');
 }
 paintPinballShooter(g,game);
 if(game.paid&&game.balls){
   const {x,y}=game.ball??{x:pinballShooterX,y:pinballShooterY};
   const chrome=g.createRadialGradient(x-1.6,y-2,0,x,y,5);
   chrome.addColorStop(0,'#fffdf2');chrome.addColorStop(.42,'#dbe6e6');chrome.addColorStop(1,'#526573');
   pinballDisc(g,x+1,y+1,pinballRadius,'#15233388');
   pinballDisc(g,x,y,game.ball?.tunnel===undefined?pinballRadius:pinballRadius*.72,chrome);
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
   if(event.button!==0)return;
   button.setPointerCapture(event.pointerId);
   setPinballFlipper(side,event.pointerId,true);
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture']){
   button.addEventListener(type,event=>setPinballFlipper(side,event.pointerId,false));
 }
 button.addEventListener('click',event=>{
   if(event.detail===0&&pinball){
     const game=pinball;
     setPinballFlipper(side,'activate',true);
     window.setTimeout(()=>{
       if(pinball===game)setPinballFlipper(side,'activate',false);
     },150);
   }
 });
});
for(const eventType of ['keydown','keyup']){
 pinballPanel.addEventListener(eventType,event=>{
   const side=['ShiftLeft','ShiftRight'].indexOf(event.code);
   if(side!==-1){
     event.preventDefault();
     setPinballFlipper(side,'keyboard',eventType==='keydown');
   }
   if(eventType==='keydown'&&event.code==='Space'&&(event.target===pinballBoard||event.target===pinballLaunch)){
     event.preventDefault();
     if(!event.repeat)launchPinball();
   }
 });
}
window.addEventListener('blur',clearPinballFlippers);
