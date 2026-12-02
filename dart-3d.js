'use strict';

const dartNumbers=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
const dart3dPanel=document.querySelector('#dart-3d');
const dart3dCanvas=document.querySelector('#dart-3d-view');
const dart3dAim={x:0,y:0};
const wireRadii={board:1,bull:.037,bullOuter:.094,tripleIn:.58,tripleOut:.64,doubleIn:.94};
const dartFaces=[
 {base:'#335477',band:'#5386b9'},
 {base:'#823f49',band:'#ba5154'},
];
const dartBull={outer:'#477eaa',inner:'#bc5650'};
const dartHoles=[];
for(const [radius,count] of [[.14,20],[.23,40],[.32,40],[.41,40],[.50,60],[.60,60],[.70,60],[.79,80],[.88,80],[.97,80]]){
 for(let i=0;i<count;i++){
   const angle=(i+.5)*Math.PI*2/count;
   dartHoles.push([Math.sin(angle)*radius,Math.cos(angle)*radius]);
 }
}
function paintDartHoles(g,x,y,radius){
 g.fillStyle='#1519219c';
 for(const [dx,dy] of dartHoles)g.fillRect(x+dx*radius-.65,y-dy*radius-.65,1.3,1.3);
}
const dartDepth=6.25;
const dartFocal=680;
const dartCameraY=187;
const dartZoom=dartFocal/dartDepth;

function dartPoint(number,r){
 const angle=dartNumbers.indexOf(number)*Math.PI/10;
 return {x:Math.sin(angle)*r,y:Math.cos(angle)*r};
}
function dartTargetForAim(aim){
 if(typeof aim==='object')return aim;
 if(aim==='bull'||aim===50)return {x:0,y:0};
 if(aim===25)return {x:0,y:.067};
 if(aim==='single')return dartPoint(20,.79);
 if(aim==='triple')return dartPoint(20,.61);
 if(aim<=20)return dartPoint(aim,.78);
 if(aim<=40&&aim%2===0)return dartPoint(aim/2,.972);
 return dartPoint(aim/3,.61);
}
function dartBoardScore({x,y}){
 const distance=Math.hypot(x,y);
 if(distance>wireRadii.board)return {points:0,label:'Daneben'};
 if(distance<=wireRadii.bull)return {points:50,label:'Bullseye'};
 if(distance<=wireRadii.bullOuter)return {points:25,label:'Bull'};
 const index=(20+Math.round(Math.atan2(x,y)*10/Math.PI))%20;
 const number=dartNumbers[index];
 if(distance>=wireRadii.doubleIn)return {points:number*2,label:'Doppel '+number};
 if(distance>=wireRadii.tripleIn&&distance<=wireRadii.tripleOut)return {points:number*3,label:'Triple '+number};
 return {points:number,label:String(number)};
}
function dartSpread(alcohol,skill,direct){
 return (direct?.012:.046)+(1-skill)*(direct?.024:.14)+(alcohol/300)**1.5*.36;
}
function actualDartHit(aim,name,t,direct,spreadFactor=1){
 const target=dartTargetForAim(aim);
 const spread=dartSpread(personAlcohol(name,t),dartSkill(name),direct)*(name===playerName()?playerDartSpreadFactor():1)*spreadFactor;
 const offset=()=>((Math.random()+Math.random())-1)*spread;
 return {x:target.x+offset(),y:target.y+offset()};
}

function digitalDigits(target,text,x,y,size,color){
 const order=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
 const offsets={a:[1,0,3,1],b:[4,1,1,3],c:[4,5,1,3],d:[1,8,3,1],e:[0,5,1,3],f:[0,1,1,3],g:[1,4,3,1]};
 for(const [i,digit] of String(text).padStart(3,' ').split('').entries()){
   for(const [segment,[sx,sy,w,h]] of Object.entries(offsets)){
     target.fillStyle=order[digit]?.includes(segment)?color:'#3e2b2e';
     target.fillRect(x+(i*6+sx)*size,y+sy*size,w*size,h*size);
   }
 }
}

function openDart3d(){
 if(!dartFocus())return;
 dart3dPanel.hidden=false;
 dart3dAim.x=0;
 dart3dAim.y=0;
 dart3dCanvas.focus?.();
}
function closeDart3d(){dart3dPanel.hidden=true;}
function dartSway(t){
 const alcohol=ledger.alcohol/sleepLevel*playerDartSpreadFactor();
 return [Math.sin(t*3.6)*.13*alcohol+Math.sin(t*7.1)*.036*alcohol,
   Math.cos(t*4.1)*.11*alcohol];
}
function dart3dProjection({x,y,z},sway){
 return [280+(x-sway[0])*dartFocal/z,dartCameraY-(y-sway[1])*dartFocal/z];
}
function dart3dPath(g,points,sway,shade){
 g.beginPath();
 for(const [i,point] of points.entries()){
   const [x,y]=dart3dProjection(point,sway);
   if(i)g.lineTo(x,y);else g.moveTo(x,y);
 }
 g.closePath();
 g.fillStyle=shade;
 g.fill();
}
function dart3dDisk(g,sway,r,shade,z=dartDepth){
 const [x,y]=dart3dProjection({x:0,y:0,z},sway);
 g.beginPath();
 g.arc(x,y,r*dartFocal/z,0,2*Math.PI);
 g.fillStyle=shade;
 g.fill();
}
function dart3dSector(g,sway,index,inner,outer,shade){
 const step=Math.PI/10;
 const points=[];
 for(const [radius,reverse] of [[outer,false],[inner,true]]){
   for(let i=0;i<=6;i++){
     const angle=(index-.5+(reverse?6-i:i)/6)*step;
     points.push({x:Math.sin(angle)*radius,y:Math.cos(angle)*radius,z:dartDepth});
   }
 }
 dart3dPath(g,points,sway,shade);
}
function dart3dBox(g,sway,x,y,w,h,z,shade){
 dart3dPath(g,[{x,y,z},{x:x+w,y,z},{x:x+w,y:y+h,z},{x,y:y+h,z}],sway,shade);
}
function paintDartRoom(g,sway){
 g.fillStyle='#221b26';g.fillRect(0,0,560,365);
 dart3dBox(g,sway,-2.6,-1.72,5.2,3.45,6.1,'#493139');
 for(let n=-6;n<=6;n++){
   dart3dBox(g,sway,n*.37,-1.72,.03,3.45,6.08,'#35252c');
 }
 dart3dPath(g,[{x:-2.7,y:-1.24,z:6.1},{x:2.7,y:-1.24,z:6.1},{x:2.7,y:-1.24,z:1.8},{x:-2.7,y:-1.24,z:1.8}],sway,'#624538');
 for(let i=0;i<5;i++){
   const z=2.2+i*.77;
   dart3dPath(g,[{x:-2.7,y:-1.24,z},{x:2.7,y:-1.24,z},{x:2.7,y:-1.24,z:z+.045},{x:-2.7,y:-1.24,z:z+.045}],sway,'#402d2b');
 }
 for(const x of [-1.56,1.56]){
   dart3dPath(g,[{x,y:-1.24,z:6.05},{x:x+.025,y:-1.24,z:6.05},{x:x+.05,y:-1.24,z:2.4},{x,y:-1.24,z:2.4}],sway,'#936148');
 }
 // The cabinet and the overhanging score housing sit at different depths.
 dart3dBox(g,sway,-1.23,-1.64,2.46,3.05,6.19,'#161a1c');
 dart3dBox(g,sway,-1.15,-1.57,2.30,2.99,6.16,'#2b2f32');
 dart3dBox(g,sway,-1.37,1.06,2.74,.57,6.02,'#1d2224');
 dart3dPath(g,[{x:-1.37,y:1.06,z:6.02},{x:1.37,y:1.06,z:6.02},
   {x:1.16,y:.92,z:6.16},{x:-1.16,y:.92,z:6.16}],sway,'#3b4344');
 dart3dDisk(g,sway,1.095,'#151517',6.19);
 dart3dDisk(g,sway,1.054,'#28292c');
 for(let i=0;i<20;i++){
   const {base,band}=dartFaces[i%2];
   dart3dSector(g,sway,i,wireRadii.bullOuter,1,base);
   dart3dSector(g,sway,i,wireRadii.tripleIn,wireRadii.tripleOut,band);
   dart3dSector(g,sway,i,wireRadii.doubleIn,1,band);
   const p=dartPoint(dartNumbers[i],1.05);
   const [x,y]=dart3dProjection({...p,z:dartDepth},sway);
   g.fillStyle='#f0ddbd';g.font='bold 12px monospace';g.textAlign='center';g.textBaseline='middle';
   g.fillText(dartNumbers[i],x,y);
 }
 dart3dDisk(g,sway,wireRadii.bullOuter,dartBull.outer);
 dart3dDisk(g,sway,wireRadii.bull,dartBull.inner);
 const [holeX,holeY]=dart3dProjection({x:0,y:0,z:dartDepth},sway);
 paintDartHoles(g,holeX,holeY,dartZoom);
 for(const [i,color] of ['#db6863','#dfb361','#6fa78c','#b64f51'].entries()){
   const [x,y]=dart3dProjection({x:-.52+i*.35,y:-1.14,z:6.15},sway);
   g.beginPath();g.arc(x,y,4,0,2*Math.PI);g.fillStyle=color;g.fill();
 }
 const [brandX,brandY]=dart3dProjection({x:0,y:-1.43,z:6.15},sway);
 g.fillStyle='#c78383';g.font='bold 14px monospace';g.textAlign='center';
 g.fillText('ROYAL DARTES',brandX,brandY);
}
function drawFlyingDart(g,sway,flight,progress){
 const {x,y}=flight.boardHit;
 const z=mix(2.15,dartDepth,progress);
 const tip={x:mix(.22,x,progress),y:mix(-.43,y,progress)+.21*4*progress*(1-progress),z};
 const neck={x:tip.x-.055,y:tip.y-.018,z:z-.11};
 const barrel={x:tip.x-.15,y:tip.y-.05,z:z-.24};
 const back={x:tip.x-.24,y:tip.y-.07,z:z-.40};
 function strokeSegment(start,end,color,width){
   const [sx,sy]=dart3dProjection(start,sway),[ex,ey]=dart3dProjection(end,sway);
   g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';
   g.beginPath();g.moveTo(sx,sy);g.lineTo(ex,ey);g.stroke();
 }
 strokeSegment(tip,neck,'#d9d4c7',2);
 strokeSegment(neck,barrel,'#968779',3.3);
 strokeSegment(barrel,back,'#3b3d48',2);
 dart3dPath(g,[back,{...back,x:back.x-.065,y:back.y+.060},{...back,x:back.x-.072,y:back.y-.061}],sway,'#d07365');
 g.lineCap='butt';
}
function paintDart3d(t){
 const game=activities.dart;
 if(dart3dPanel.hidden||!game)return;
 const g=dart3dCanvas.getContext('2d');
 if(!g)return;
 const sway=dartSway(t);
 paintDartRoom(g,sway);
 for(const item of game.boardDarts??[])drawFlyingDart(g,sway,{boardHit:item},1);
 const flight=game.flight;
 if(flight?.boardHit)drawFlyingDart(g,sway,flight,limit((t-flight.begin)/.82));
 if(!flight&&game.turn===0&&!game.winner){
   const [x,y]=dart3dProjection({...dart3dAim,z:dartDepth},sway);
   g.strokeStyle='#fff2c2';g.lineWidth=1;
   g.beginPath();g.moveTo(x-8,y);g.lineTo(x+8,y);g.moveTo(x,y-8);g.lineTo(x,y+8);g.stroke();
 }
 const [panelX,panelY]=dart3dProjection({x:-1.14,y:1.52,z:6.02},sway);
 g.fillStyle='#33292b';g.fillRect(panelX,panelY,257,47);
 for(let i=0;i<2;i++){
   const x=panelX+55+i*146;
   g.font='bold 12px monospace';g.textAlign='center';g.fillStyle=i===game.turn?'#ffd4a5':'#b9a68d';
   g.fillText(game.players[i],x,panelY+11);
   digitalDigits(g,game.remaining[i],x-22,panelY+17,2.6,i===game.turn?'#ff655c':'#db514c');
 }
 g.fillStyle='#d3a879';g.font='bold 10px monospace';g.fillText('REST',panelX+127,panelY+29);
}
function updateDart3dStatus(game){
 const status=document.querySelector('#dart-3d-status');
 status.textContent=dartLine(game);
 document.querySelector('#dart-3d-throw').disabled=Boolean(game.flight||game.turn!==0||game.winner);
}
function aimDartAtPointer(event){
 const rect=dart3dCanvas.getBoundingClientRect();
 const sway=dartSway(performance.now()/1000);
 dart3dAim.x=((event.clientX-rect.left)*560/rect.width-280)/dartZoom+sway[0];
 dart3dAim.y=(dartCameraY-(event.clientY-rect.top)*365/rect.height)/dartZoom+sway[1];
}
function throwFromDart3d(){
 if(activities.dart?.turn===0)launchDart({...dart3dAim},performance.now()/1000);
}
dart3dCanvas.addEventListener('pointerdown',event=>{
 if(event.button!==0)return;
 aimDartAtPointer(event);
 dart3dCanvas.setPointerCapture?.(event.pointerId);
});
dart3dCanvas.addEventListener('pointermove',event=>{
 if(event.buttons&1||event.pointerType==='mouse')aimDartAtPointer(event);
});
dart3dCanvas.addEventListener('pointerup',event=>{
 if(event.button!==0)return;
 aimDartAtPointer(event);throwFromDart3d();
});
dart3dCanvas.addEventListener('keydown',event=>{
 const direction={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[event.key];
 if(direction){
   event.preventDefault();
   dart3dAim.x=Math.max(-1.2,Math.min(1.2,dart3dAim.x+direction[0]*.035));
   dart3dAim.y=Math.max(-1.2,Math.min(1.2,dart3dAim.y+direction[1]*.035));
 }else if(event.key==='Enter'||event.key===' '){event.preventDefault();throwFromDart3d();}
 else if(event.key==='Escape')closeDart3d();
});
document.querySelector('#dart-3d-throw').addEventListener('click',throwFromDart3d);
document.querySelector('#dart-3d-close').addEventListener('click',closeDart3d);
