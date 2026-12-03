'use strict';

const createDrinkDuelScene=(()=>{
let g;
const ease=n=>{n=Math.max(0,Math.min(1,n));return n*n*(3-2*n);};
const mix=(a,b,t)=>a+(b-a)*t;
const poly=(p,pts,fill,stroke,width=1)=>{
 p.beginPath();p.moveTo(...pts[0]);for(const pt of pts.slice(1))p.lineTo(...pt);p.closePath();
 p.fillStyle=fill;p.fill();if(stroke){p.lineWidth=width;p.strokeStyle=stroke;p.stroke();}
};
const path=(p,shape,fill,stroke,width=1)=>{
 p.beginPath();p.moveTo(...shape[0]);for(const pt of shape.slice(1))p.bezierCurveTo(...pt);p.closePath();
 if(fill){p.fillStyle=fill;p.fill();}if(stroke){p.lineWidth=width;p.strokeStyle=stroke;p.stroke();}
};
function ellipse(p,x,y,rx,ry,fill,edge){
 p.beginPath();p.ellipse(x,y,rx,ry,0,0,Math.PI*2);p.fillStyle=fill;p.fill();if(edge){p.strokeStyle=edge;p.lineWidth=1;p.stroke();}
}
function box(x,y,w,h,fill,edge,r=0){
 g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill();if(edge){g.lineWidth=1;g.strokeStyle=edge;g.stroke();}
}
function colorRamp(x,y,x2,y2,stops){
 const grad=g.createLinearGradient(x,y,x2,y2);for(const [at,color] of stops)grad.addColorStop(at,color);return grad;
}
function drawPub(){
 g.fillStyle='#211722';g.fillRect(0,57,450,202);


 const ambience=g.createRadialGradient(225,126,25,225,129,220);
 ambience.addColorStop(0,'#614130');ambience.addColorStop(.63,'#3a2a29');ambience.addColorStop(1,'#211b25');
 box(25,57,400,202,ambience,'#795340');
 g.save();g.beginPath();g.rect(25,57,400,202);g.clip();
 for(let i=0;i<11;i++){const x=28+i*40;g.fillStyle=i%2?'#ffffff08':'#0804222d';g.fillRect(x,57,2,172);}
 g.fillStyle='#2b2023';g.fillRect(25,114,400,2);
 g.fillStyle='#a5705140';g.fillRect(25,116,400,1);
 for(const x of [105,345]){
  const lamp=g.createRadialGradient(x,74,2,x,81,39);
  lamp.addColorStop(0,'#ffb9608c');lamp.addColorStop(.25,'#e89e4a4b');lamp.addColorStop(1,'#e89e4a00');
  g.fillStyle=lamp;g.fillRect(x-39,58,78,61);
  g.fillStyle='#2b2027';g.fillRect(x-11,64,22,6);
  g.fillStyle='#ffcb84';g.fillRect(x-6,70,12,2);
 }
 g.restore();
}
function drawTable(){
 const wood=colorRamp(0,236,0,260,[[0,'#b17a50'],[.46,'#855139'],[1,'#4e302a']]);
 g.fillStyle=wood;g.fillRect(25,236,400,23);
 for(let i=0;i<6;i++){
  const y=238+i*4;g.beginPath();g.moveTo(25,y);g.bezierCurveTo(100,y+2,170,y-2,263,y+1);
  g.bezierCurveTo(339,y+4,394,y-2,425,y);
  g.strokeStyle=i%2?'#3f282b61':'#eab48055';g.lineWidth=.7;g.stroke();
 }
 g.fillStyle='#d3a47580';g.fillRect(26,236,398,1);
 for(const x of [149,301]){
  ellipse(g,x,242,28,5,'#40292590');
  ellipse(g,x,240,26,4,'#b59669','#6f513d');
  ellipse(g,x,239.7,22,2.7,'#c7aa7a','#484a39');
 }
}
const glasses={
 beer:{width:30,height:70,rim:11,outline:[[-9,6],[9,6],[13,33],[11,44],[5,49],[-5,49],[-11,44],[-13,33]]},
 asbach:{width:48,height:67,rim:12,outline:[[-12,3],[12,3],[19,19],[22,31],[17,39],[8,43],[-8,43],[-17,39],[-22,31],[-19,19]]},
 mass:{width:48,height:70,rim:21,handle:true,outline:[[-20,4],[20,4],[20,59],[17,63],[-17,63],[-20,59]]},
};
const beerArt=new Image(),asbachArt=new Image();
beerArt.src='./pils-glas-leer.png';
asbachArt.src='./asbach-glas-leer.png';
const profiles={
 Tim:{art:'duell-tim.png',head:[55,72,74,105],neck:[88,170],mouth:[124,138],width:.68},
 Hogan:{art:'duell-hogan.png',head:[310,72,104,116],neck:[365,179],mouth:[319,144],width:1.04},
 GastBraun:{art:'duell-sabine.png',head:[321,71,91,105],neck:[365,166],mouth:[337,134],width:.72,neckline:'jacket'},
 GastPflaume:{art:'duell-karin.png',head:[319,72,97,103],neck:[363,167],mouth:[333,134],width:.72,neckline:'jacket'},
 Raymundo:{art:'duell-raymundo.png',head:[53,72,77,102],neck:[87,165],mouth:[117,127],width:.84,neckline:'shirt'},
};
function cutBelow(points,y){
 const out=[];
 for(const [i,a] of points.entries()){
  const b=points[(i+1)%points.length],aIn=a[1]>=y,bIn=b[1]>=y;
  if(aIn)out.push(a);
  if(aIn!==bIn){const n=(y-a[1])/(b[1]-a[1]);out.push([mix(a[0],b[0],n),y]);}
 }
 return out;
}
function area(points){return Math.abs(points.reduce((sum,p,i)=>{const q=points[(i+1)%points.length];return sum+p[0]*q[1]-p[1]*q[0];},0))/2;}
function surface(pts,level){
 const expected=area(pts)*level;
 let top=Math.min(...pts.map(p=>p[1])),bottom=Math.max(...pts.map(p=>p[1]));
 for(let i=0;i<15;i++){const y=(top+bottom)/2;if(area(cutBelow(pts,y))>expected)top=y;else bottom=y;}
 return (top+bottom)/2;
}
function bentElbow(shoulder,grip,side,[upper,forearm]){
 const dx=grip[0]-shoulder[0],dy=grip[1]-shoulder[1];
 const length=Math.hypot(dx,dy);
 const reach=Math.min(upper+forearm,Math.max(Math.abs(upper-forearm),length));
 const along=(upper*upper-forearm*forearm+reach*reach)/(2*reach);
 const bend=Math.sqrt(Math.max(0,upper*upper-along*along))*side;
 return [shoulder[0]+(dx*along-dy*bend)/length,shoulder[1]+(dy*along+dx*bend)/length];
}
function pose(data,glass,t,start,drunk,released){
 const {side,glassX,mouth,shoulder,neck}=data;
 const lift=ease((t-start+.38)/.38)*(1-ease((t-released)/.49));
 const angle=-side*(.95+drunk*.61)*lift;
 const lean=-.10*side*lift;
 const dx=mouth[0]-neck[0],dy=mouth[1]-neck[1];
 const mx=neck[0]+dx*Math.cos(lean)-dy*Math.sin(lean);
 const my=neck[1]+dx*Math.sin(lean)+dy*Math.cos(lean);
 const lip=mix(glassX,mx+side*glass.rim*Math.cos(angle),lift);
 const height=mix(239-glass.height,my+side*glass.rim*Math.sin(angle),lift);
 const point=(x,y)=>[lip+x*Math.cos(angle)-y*Math.sin(angle),height+x*Math.sin(angle)+y*Math.cos(angle)];
 const grip=glass.handle?point(-side*41,33):point(-side*glass.width*.26,glass.height*.33);
 const elbow=bentElbow(shoulder,grip,side,data.arm);
 return {angle,lean,lip,height,point,grip,elbow,level:.71*(1-drunk)};
}
function limb(p,q,startWidth,endWidth,skin){
 const dx=q[0]-p[0],dy=q[1]-p[1],length=Math.hypot(dx,dy),nx=-dy/length,ny=dx/length;
 const at=(f,w)=>[p[0]+dx*f+nx*w,p[1]+dy*f+ny*w];
 const tone=colorRamp(p[0]-nx*startWidth,p[1]-ny*startWidth,p[0]+nx*startWidth,p[1]+ny*startWidth,
   [[0,skin[0]],[.44,skin[1]],[1,skin[2]]]);
 path(g,[at(0,-startWidth),[...at(.4,-startWidth),...at(.74,-endWidth*1.1),...at(1,-endWidth)],
 [...at(1.12,-endWidth*.9),...at(1.12,endWidth*.9),...at(1,endWidth)],
 [...at(.73,endWidth),...at(.4,startWidth*.91),...at(0,startWidth)],
 [...at(-.11,startWidth),...at(-.12,-startWidth),...at(0,-startWidth)]],tone,'#51312c',.85);
}
function drawHead(data,p){
 const {image,head,neck,mirror}=data;
 const [x,y]=neck;
 g.save();g.translate(x,y);g.rotate(p.lean);
 g.imageSmoothingEnabled=false;
 if(image.naturalWidth){
  if(mirror){g.scale(-1,1);g.drawImage(image,x-head[0]-head[2],head[1]-y,head[2],head[3]);}
  else g.drawImage(image,head[0]-x,head[1]-y,head[2],head[3]);
 }
 g.restore();
}
function drawFittedBody(data,p){
 const {side,neck,shoulder,cloth,skin,width,neckline,mugRig}=data;
 const [x,y]=neck;
 g.save();g.translate(x,y);g.scale(side*(mugRig?.torso??1),1);
 const fabric=colorRamp(-36,8,24,76,[[0,cloth[0]],[1,cloth[1]]]);
 const shirt=neckline==='shirt';
 const trimShoulder=shirt&&(mugRig?.torso??1)<=1;
 // Let the top of the garment follow the portrait, with fabric behind both collar edges.
 const lean=p.lean*side;
 const collarPoint=(across,down)=>[
  across*Math.cos(lean)-down*Math.sin(lean),
  across*Math.sin(lean)+down*Math.cos(lean),
 ];
 const back=trimShoulder?collarPoint(-20,-8):
   mugRig?collarPoint(-29,-18):shirt?collarPoint(-33,-17):collarPoint(-27,-5);
 const front=mugRig?collarPoint(mugRig.torso>1?21:13,-5):shirt?collarPoint(13,0):collarPoint(26,-4);
 const shoulderEdge=trimShoulder?[-31,0,-42,15,-44,30]:
   shirt?[-43,-7,-46,9,-46,30]:[-39,4,-47,13,-46,30];
 const chestEdge=trimShoulder?[18,42,15,18,...front]:
   shirt?[20,42,21,18,...front]:[22,40,33,12,...front];
 const outline=[shoulderEdge,[-46,48,-42,64,-39,78],[-23,82,-1,83,27,77],
  [29,68,31,57,25,48],chestEdge];
 const collarTop=trimShoulder?-13:mugRig?-23:-11;
 path(g,[back,...outline,[...collarPoint(4,collarTop),...collarPoint(-17,collarTop),...back]],fabric);
 g.beginPath();g.moveTo(...back);
 for(const segment of outline)g.bezierCurveTo(...segment);
 g.strokeStyle='#211821';g.lineWidth=.85;g.stroke();
 if(!trimShoulder){
   path(g,[[-41,28],[-39,47,-31,64,-22,78],[-25,60,-36,53,-41,28]],cloth[1]);
   path(g,[[6,24],[12,37,11,45,19,53],[13,50,9,47,6,24]],cloth[0]);
 }
 g.restore();

 // The sleeve sits over the torso and leads into the same arm all the way to the grip.
 const armToElbow=p.elbow.map((value,i)=>value-shoulder[i]);
 const armPoint=f=>shoulder.map((value,i)=>value+armToElbow[i]*f);
 const bend=p.grip.map((value,i)=>value-p.elbow[i]);
 const upperAngle=Math.atan2(armToElbow[1],armToElbow[0]);
 const lowerAngle=Math.atan2(bend[1],bend[0]);
 const edge=(point,angle,radius)=>[point[0]-Math.sin(angle)*radius,point[1]+Math.cos(angle)*radius];
 const start=armPoint(.29);
 const turn=[Math.cos(upperAngle)+Math.cos(lowerAngle),Math.sin(upperAngle)+Math.sin(lowerAngle)];
 const elbowAngle=Math.atan2(turn[1],turn[0]);
 const along=(a,b,f)=>[mix(a[0],b[0],f),mix(a[1],b[1],f)];
 const armWidth=mugRig?.thickness??width*14;
 const beforeElbow=along(p.elbow,shoulder,.35);
 const afterElbow=along(p.elbow,p.grip,.24);
 const elbowBend=Math.min(1.38,1/Math.max(.5,Math.abs(Math.cos(elbowAngle-upperAngle))));
 const outside=edge(p.elbow,elbowAngle,-armWidth*elbowBend);
 const inside=edge(p.elbow,elbowAngle,armWidth*elbowBend*.87);
 const wristTop=edge(p.grip,lowerAngle,-armWidth*.54);
 const wristBottom=edge(p.grip,lowerAngle,armWidth*.54);
 const startTop=edge(start,upperAngle,-armWidth*1.03);
 const startBottom=edge(start,upperAngle,armWidth*1.03);
 g.beginPath();
 g.moveTo(...startTop);
 g.lineTo(...edge(beforeElbow,upperAngle,-armWidth*.93));
 g.quadraticCurveTo(...outside,...edge(afterElbow,lowerAngle,-armWidth*.89));
 g.lineTo(...wristTop);g.lineTo(...wristBottom);
 g.lineTo(...edge(afterElbow,lowerAngle,armWidth*.78));
 g.quadraticCurveTo(...inside,...edge(beforeElbow,upperAngle,armWidth*.91));
 g.lineTo(...startBottom);g.closePath();
 const forearm=along(afterElbow,p.grip,.43);
 g.fillStyle=colorRamp(...edge(forearm,lowerAngle,-side*armWidth),...edge(forearm,lowerAngle,side*armWidth),
  [[0,skin[0]],[.52,skin[1]],[1,skin[2]]]);
 g.fill();g.strokeStyle='#51312c';g.lineWidth=.85;g.stroke();
 limb(armPoint(-.18),armPoint(.53),armWidth*1.36,armWidth*1.13,[cloth[0],cloth[0],cloth[1]]);
 drawHead(data,p);
}
function drawMassGlass(data,p,front){
 g.save();g.translate(p.lip,p.height);g.rotate(p.angle);g.scale(data.side,1);
 if(!front){
   g.beginPath();g.moveTo(-21,14);g.bezierCurveTo(-52,7,-52,55,-21,53);
   g.strokeStyle='#49372b';g.lineWidth=9;g.stroke();
   g.strokeStyle='#d3b991';g.lineWidth=5;g.stroke();
   g.strokeStyle='#fff0ca';g.lineWidth=1.5;g.stroke();
   box(-23,2,46,66,colorRamp(-23,0,23,0,[[0,'#908b79'],[.25,'#635750'],[.78,'#78654d'],[1,'#aa8d68']]),'#49372b',5);
 }else{
   box(-23,2,46,66,'#eed0a016','#f0d7b3',5);
   ellipse(g,0,3,23,3.8,'#be9e671e','#fae6bd');
   g.fillStyle='#ffedcd79';g.fillRect(-21,62,42,4);
   for(const x of [-13,0,13]){
     for(const y of [20,35,50]){
       ellipse(g,x,y,4.7,5.9,'#87633c27','#fff0cc51');
     }
   }
   g.fillStyle='#fff1d783';g.fillRect(-21,9,2,48);
 }
 g.restore();
}
function drawGlass(data,p,glass,beer){
 const {point,lip,height,angle,level,grip}=p;
 const art=beer?beerArt:asbachArt;
 const verts=glass.outline.map(([x,y])=>point(x,y));
 if(glass.handle)drawMassGlass(data,p,false);
 else if(art.naturalWidth){
   g.save();g.translate(lip,height);g.rotate(angle);g.imageSmoothingEnabled=false;
   g.drawImage(art,-glass.width/2,0,glass.width,glass.height);g.restore();
 }
 if(level>.003){
   const y=surface(verts,level);
   g.save();
   poly(g,verts,'#dfdfcd18');
   g.clip();
   const liquid=beer?['#deaa50','#bc7924','#89511b']:['#9b5325','#62311c','#301922'];
   g.fillStyle=colorRamp(0,y,0,y+46,[[0,liquid[0]],[.17,liquid[1]],[1,liquid[2]]]);
   g.fillRect(0,y,450,270-y);
   g.fillStyle=beer?'#f4dfae':'#eba660cc';
   g.fillRect(0,y,450,beer?2.5:.85);
   if(!beer){
     const visible=cutBelow(verts,y);
     const left=Math.min(...visible.map(p=>p[0])),right=Math.max(...visible.map(p=>p[0]));
     for(let i=0;i<2;i++)box(mix(left,right,.3+i*.4)-2,y+2,5,4,'#ead2a668','#fff0d488',1);
   }
   g.restore();
 }
 if(glass.handle)drawMassGlass(data,p,true);
 const [x,y]=grip;
 const size=data.width*1.18;
 g.save();g.translate(x,y);
 g.rotate(angle*.75);
 ellipse(g,0,0,8*size,6*size,data.skin[1],'#633c31');
 for(let i=0;i<3;i++)ellipse(g,data.side*(3+i*1.35),-3.1+i*2.35,4.1*size,1.55,data.skin[0],'#9c6249');
 g.restore();
}

const slimProfiles={
 Idde:{headWidth:77,width:.69,mouthOffset:[.907,.610],neckShift:10,cloth:['#526478','#293346']},
 Manu:{headWidth:75,width:.67,mouthOffset:[.883,.550],cloth:['#c0a376','#6c533d']},
 Toady:{headWidth:75,width:.69,mouthOffset:[.926,.605],cloth:['#9690a5','#514454']},
 Patrick:{headWidth:76,width:.68,mouthOffset:[.899,.622],cloth:['#45628a','#273752']},
 Holger:{headWidth:76,width:.81,mouthOffset:[.905,.624],cloth:['#d0bbbb','#877679']},
 Kai:{headWidth:75,width:.69,mouthOffset:[.95,.585],cloth:['#474656','#302735']},
 Michael:{headWidth:73,width:.62,cloth:['#49688c','#293448']},
};
function duelist(name,side,handledGlass){
 const image=new Image();
 const profile=profiles[name];
 const own=side===1;
 const slim=slimProfiles[name];
 const width=profile?.width??slim?.width??.69;
 image.src=profile?'./'+profile.art:slim?'./duell-'+name.toLowerCase()+'.png':'./'+name.toLowerCase()+'-portrait.png';
 const cloth=name==='GastBraun'?['#765342','#412b2a']:
   name==='GastPflaume'?['#674659','#35203a']:name==='Raymundo'?['#c5b4aa','#73616b']:
   name==='Hogan'?['#5c5960','#32282e']:slim?.cloth??['#354a6b','#252433'];
 const headWidth=slim?.headWidth??77;
 const [mouthX,mouthY]=slim?.mouthOffset??[.91,.6];
 const heavy=name==='Hogan';
 const mugRig=handledGlass?(heavy?
   {headScale:1.10,torso:1.47,thickness:18,arm:[48,53]}:
   {headScale:.86,torso:.88,thickness:9,arm:[38,44]}):null;
 const neckline=profile?.neckline??'shirt';
 const neck=profile?.neck??[(own?88:369)-side*(slim?.neckShift??0),170];
 const head=profile?[...profile.head]:(own?[53,72,headWidth,105]:[397-headWidth,72,headWidth,105]);
 const mouth=profile?[...profile.mouth]:(own?[53+headWidth*mouthX,72+105*mouthY]:[397-headWidth*mouthX,72+105*mouthY]);
 if(mugRig){
   head[0]=mix(neck[0],head[0],mugRig.headScale);
   head[1]=mix(neck[1],head[1],mugRig.headScale);
   head[2]*=mugRig.headScale;
   head[3]*=mugRig.headScale;
   mouth[0]=mix(neck[0],mouth[0],mugRig.headScale);
   mouth[1]=mix(neck[1],mouth[1],mugRig.headScale);
 }
 return {side,glassX:own?149:301,image,mirror:!profile&&!own,width,cloth,neckline,mugRig,arm:mugRig?.arm??[37,44],
   head,mouth,neck,
   shoulder:mugRig?[neck[0]-side*(heavy?1:4)+(own?(slim?.neckShift??0):0),neck[1]+(heavy?14:23)]:
     [neck[0]+side*3+(own?(slim?.neckShift??0):0),neck[1]+23],
   skin:name==='Hogan'?['#e8a077','#b87857','#784734']:['#efad85','#cb8b67','#895841']};
}

return (canvas,left,right,fill)=>{
 const paint=canvas.getContext('2d');
 const beer=fill==='beer'||fill==='mass',glass=glasses[fill]??glasses.asbach;
 const pair=[duelist(left,1,glass.handle),duelist(right,-1,glass.handle)];
 const levels=[0,0];
 let previous=null;
 return (t,start,amounts,ends)=>{
   const delay=previous===null?0:Math.max(0,t-previous);
   const factor=1-Math.exp(-delay*13);
   previous=t;
   for(let i=0;i<levels.length;i++)levels[i]=mix(levels[i],amounts[i],factor);
   g=paint;
   g.save();
   g.scale(canvas.width/450,canvas.height/202);
   g.translate(0,-57);
   drawPub();
   g.save();g.beginPath();g.rect(26,58,398,200);g.clip();
   const poses=pair.map((player,i)=>pose(player,glass,t,start,levels[i],ends[i]));
   for(const [i,player] of pair.entries())drawFittedBody(player,poses[i]);
   drawTable();
   for(const [i,player] of pair.entries())drawGlass(player,poses[i],glass,beer);
   g.restore();
   g.restore();
 };
};
})();
