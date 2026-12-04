'use strict';

const dartNumbers=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
const dart3dPanel=document.querySelector('#dart-3d');
const dart3dCanvas=document.querySelector('#dart-3d-view');
const dart3dAim={x:0,y:0};
const wireRadii={board:1,bull:.037,bullOuter:.094,tripleIn:.58,tripleOut:.64,doubleIn:.94};
const dartFaces=[
 {base:'#304658',band:'#5b92bc'},
 {base:'#76434a',band:'#bf6058'},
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
const dartCameraX=dart3dCanvas.width/2;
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
 return [dartCameraX+(x-sway[0])*dartFocal/z,dartCameraY-(y-sway[1])*dartFocal/z];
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
 const w=dart3dCanvas.width,h=dart3dCanvas.height;
 const [cx,cy]=dart3dProjection({x:0,y:0,z:dartDepth},sway);
 g.fillStyle='#241b25';g.fillRect(0,0,w,h);
 dart3dBox(g,sway,-2.7,-1.23,5.4,2.95,6.1,'#543730');
 for(let i=-6;i<=6;i++){
   const x=i*.39;
   dart3dBox(g,sway,x,-1.23,.38,2.95,6.08,i%2===0?'#52332e':'#614036');
   dart3dBox(g,sway,x,-1.23,.018,2.95,6.07,'#845640');
   for(let j=0;j<5;j++){
     const y=-1.05+j*.5+((i*13+j*3)%11)*.022;
     dart3dBox(g,sway,x+.09+(j%3)*.06,y,.012,.22+(j%2)*.14,6.06,'#3f2a2a');
   }
 }
 const light=g.createRadialGradient(cx,cy-118,12,cx,cy-118,200);
 light.addColorStop(0,'#e5a15966');light.addColorStop(1,'#e5a15900');
 g.fillStyle=light;g.fillRect(0,0,w,h);
 dart3dBox(g,sway,-2.75,-1.25,5.5,.1,6.05,'#b17b51');
 dart3dBox(g,sway,-2.75,-1.28,5.5,.045,6.04,'#3a2627');
 dart3dPath(g,[{x:-2.7,y:-1.28,z:6.1},{x:2.7,y:-1.28,z:6.1},{x:2.7,y:-1.28,z:1.8},{x:-2.7,y:-1.28,z:1.8}],sway,'#68483a');
 for(const z of [4.1,4.87,5.64]){
   dart3dPath(g,[{x:-2.7,y:-1.28,z},{x:2.7,y:-1.28,z},{x:2.7,y:-1.28,z:z+.038},{x:-2.7,y:-1.28,z:z+.038}],sway,'#402d2b');
 }
 // The wooden cabinet, its metal face and the overhanging score housing.
 dart3dBox(g,sway,-1.29,-1.59,2.67,3.05,6.2,'#241b23');
 dart3dBox(g,sway,-1.24,-1.55,2.48,3.04,6.16,'#754a36');
 dart3dBox(g,sway,-1.22,-1.53,2.44,3.01,6.15,'#af7650');
 dart3dBox(g,sway,-1.17,-1.51,2.34,2.97,6.14,'#282b30');
 dart3dBox(g,sway,-1.29,1.06,2.58,.57,6.02,'#302527');
 dart3dPath(g,[{x:-1.29,y:1.06,z:6.02},{x:1.29,y:1.06,z:6.02},
   {x:1.16,y:.92,z:6.16},{x:-1.16,y:.92,z:6.16}],sway,'#654638');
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
 g.strokeStyle='#c2a18480';g.lineWidth=.85;
 for(const ring of [wireRadii.bull,wireRadii.bullOuter,wireRadii.tripleIn,wireRadii.tripleOut,wireRadii.doubleIn,1]){
   g.beginPath();g.arc(holeX,holeY,ring*dartZoom,0,Math.PI*2);g.stroke();
 }
 for(let i=0;i<20;i++){
   const angle=(i-.5)*Math.PI/10;
   g.beginPath();
   g.moveTo(holeX+Math.sin(angle)*wireRadii.bullOuter*dartZoom,holeY-Math.cos(angle)*wireRadii.bullOuter*dartZoom);
   g.lineTo(holeX+Math.sin(angle)*dartZoom,holeY-Math.cos(angle)*dartZoom);
   g.stroke();
 }
 const [brandX,brandY]=dart3dProjection({x:0,y:-1.43,z:6.15},sway);
 g.fillStyle='#c78383';g.font='bold 14px monospace';g.textAlign='center';
 g.fillText('ROYAL DARTES',brandX,brandY);
 for(const x of [-1.12,1.12]){
   for(const y of [-1.37,1]){
     const [sx,sy]=dart3dProjection({x,y,z:6.13},sway);
     g.fillStyle='#151823';g.fillRect(sx-2,sy-2,5,5);
     g.fillStyle='#cfaa7b';g.fillRect(sx-1,sy-1,2,2);
   }
 }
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
 dart3dPath(g,[back,{...back,x:back.x-.065,y:back.y+.060},{...back,x:back.x-.072,y:back.y-.061}],sway,flight.player===1?'#70a6ac':'#df7a59');
 g.lineCap='butt';
}
function paintDart3d(t){
 const game=activities.dart;
 if(dart3dPanel.hidden||!game)return;
 const g=dart3dCanvas.getContext('2d');
 if(!g)return;
 const sway=dartSway(t);
 paintDartRoom(g,sway);
 for(const item of game.boardDarts??[])drawFlyingDart(g,sway,{boardHit:item,player:item.player},1);
 const flight=game.flight;
 if(flight?.boardHit)drawFlyingDart(g,sway,flight,limit((t-flight.begin)/.82));
 if(!flight&&game.turn===0&&!game.winner){
   const [x,y]=dart3dProjection({...dart3dAim,z:dartDepth},sway);
   g.strokeStyle='#fff2c2';g.lineWidth=1;
   g.beginPath();g.moveTo(x-8,y);g.lineTo(x+8,y);g.moveTo(x,y-8);g.lineTo(x,y+8);g.stroke();
 }
 const [panelX,panelY]=dart3dProjection({x:-1.14,y:1.52,z:6.02},sway);
 g.fillStyle='#11151b';g.fillRect(panelX,panelY,257,47);
 g.strokeStyle='#795440';g.strokeRect(panelX+.5,panelY+.5,256,46);
 for(let i=0;i<2;i++){
   const x=panelX+55+i*146;
   g.font='bold 12px monospace';g.textAlign='center';g.fillStyle=i===game.turn?'#ffe2a4':'#c6af96';
   g.fillText(game.players[i],x,panelY+10);
   digitalDigits(g,game.remaining[i],x-23,panelY+16,2.6,i===game.turn?'#ff785f':'#bd5047');
   if(i===game.turn&&!game.winner){
     const left=Math.max(0,3-game.throws.length-Number(Boolean(game.flight)));
     for(let j=0;j<3;j++){
       g.fillStyle=j<left?'#eabb76':'#583b33';
       g.fillRect(x-9+j*7,panelY+42,4,2);
     }
   }
 }
 g.fillStyle='#b59170';g.font='bold 10px monospace';g.fillText('REST',panelX+127,panelY+25);

}
function updateDart3dStatus(game){
 const status=document.querySelector('#dart-3d-status');
 status.textContent=dartLine(game);
 const hit=document.querySelector('#dart-3d-hit');
 hit.textContent=game.flight?'Pfeil fliegt …':game.lastHit?game.lastHit.label+' · '+game.lastHit.points+' Punkte':'Noch kein Wurf';
 document.querySelector('#dart-3d-bracket').hidden=!(game.cupRound&&game.winner);
 document.querySelector('#dart-3d-heading').textContent=game.cupRound?
   'Kerb-Dartturnier · '+(game.cupRound==='final'?'Finale':'Halbfinale')+' · 201':'Dart · 301';
 document.querySelector('#dart-3d-throw').disabled=Boolean(game.flight||game.turn!==0||game.winner);
}
function aimDartAtPointer(event){
 const rect=dart3dCanvas.getBoundingClientRect();
 const sway=dartSway(performance.now()/1000);
 dart3dAim.x=((event.clientX-rect.left)*dart3dCanvas.width/rect.width-dartCameraX)/dartZoom+sway[0];
 dart3dAim.y=(dartCameraY-(event.clientY-rect.top)*dart3dCanvas.height/rect.height)/dartZoom+sway[1];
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
document.querySelector('#dart-3d-bracket').addEventListener('click',()=>{
 closeDart3d();
 openKerbCup();
});
