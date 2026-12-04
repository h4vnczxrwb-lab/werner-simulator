'use strict';

const tapView=document.querySelector('#bar-tap-view');
const tapScene=tapView.getContext('2d');
const tapTulipArt=new Image(),tapAsbachArt=new Image(),tapCognacArt=new Image();
const tapHimbiArt=new Image(),tapShotArt=new Image();
tapTulipArt.src='./pils-glas-leer.png';
tapAsbachArt.src='./asbach-wandspender.png';
tapCognacArt.src='./asbach-glas-leer.png';
tapHimbiArt.src='./himbi-flasche.png';
tapShotArt.src='./himbi-glas-leer.png';

function tapBlock(p,x,y,w,h,fill){
 p.fillStyle=fill;p.fillRect(x,y,w,h);
}
function tapPolygon(p,points,fill){
 p.beginPath();
 p.moveTo(...points[0]);
 for(const point of points.slice(1))p.lineTo(...point);
 p.closePath();
 p.fillStyle=fill;p.fill();
}
function tapMetal(p,x1,y1,x2,y2,colors){
 const gradient=p.createLinearGradient(x1,y1,x2,y2);
 for(const [index,color] of colors.entries())gradient.addColorStop(index/(colors.length-1),color);
 return gradient;
}
function tapOval(p,x,y,rx,ry,fill){
 p.beginPath();p.ellipse(x,y,rx,ry,0,0,Math.PI*2);p.fillStyle=fill;p.fill();
}
function drawTapMachine(p,pouring){
 const side=[[502,66],[576,37],[576,226],[502,260]];
 const face=[[341,68],[502,66],[502,260],[341,260]];
 const top=[[341,68],[405,39],[576,37],[502,66]];
 tapPolygon(p,side,tapMetal(p,501,60,576,237,['#3d3e40','#929392','#4d4e4c']));
 tapPolygon(p,top,tapMetal(p,401,36,480,71,['#b2b1a1','#646662','#d4cbb4']));
 tapPolygon(p,face,tapMetal(p,340,68,502,259,['#b6b9b3','#e5dfcb','#8b8d86','#5f635f','#a8a99d']));
 for(let y=78;y<244;y+=4)tapBlock(p,344,y,155,1,y%8===2?'#fbf5dd34':'#37393718');
 tapBlock(p,340,69,2,190,'#e5d6b3');
 tapBlock(p,500,67,2,192,'#3f403c');
 for(let i=0;i<5;i++)tapPolygon(p,[[544,206+i*4],[565,196+i*4],[565,198+i*4],[544,208+i*4]],'#303536');
 for(const x of [431,512]){
   tapPolygon(p,[[x,46],[x+5,28],[x+35,28],[x+39,43],[x+31,46],[x+29,34],[x+10,34],[x+7,49]],'#29292a');
   tapBlock(p,x+7,28,26,2,'#61615b');
 }
 tapPolygon(p,[[322,262],[451,260],[507,283],[365,287]],'#494744');
 tapPolygon(p,[[322,258],[448,256],[505,273],[365,280]],tapMetal(p,340,258,375,281,['#807e72','#c7c1ad','#908f84']));
 for(let row=0;row<3;row++){
   for(let col=0;col<10;col++){
     const x=339+col*11+row*7,y=262+row*4;
     tapPolygon(p,[[x,y],[x+6,y],[x+10,y+2],[x+4,y+2]],'#41423e');
   }
 }
 for(const x of [386,452]){
   const active=pouring&&x===452;
   tapOval(p,x-3,118,22,17,'#5b5e58');
   tapOval(p,x-3,116,19,15,'#bec0b4');
   tapOval(p,x-3,116,15,12,'#858983');
   tapBlock(p,x-7,108,24,17,tapMetal(p,x,109,x,124,['#e9e9d8','#828d87','#d1d1bc']));
   tapOval(p,x+15,116,7,9,'#767b74');
   p.save();p.translate(x+11,106);p.rotate(active?.37:-.13);
   tapBlock(p,-3,-35,7,43,'#797f77');
   tapBlock(p,-5,-42,11,29,tapMetal(p,-5,-37,6,-37,['#0f1213','#45494a','#101313']));
   tapOval(p,0,-41,5.5,5,'#262929');
   p.restore();
   p.beginPath();p.moveTo(x+12,120);p.quadraticCurveTo(x+22,123,x+19,137);p.lineTo(x+15,155);
   p.strokeStyle='#4b504c';p.lineWidth=8;p.stroke();
   p.strokeStyle='#d5d9c8';p.lineWidth=4;p.stroke();
 }
}
function drawTapGlass(p,station,level,pouring,cola,t,measure,lift){
 const beer=station==='beer';
 const x=beer?467:150,y=beer?161:218-Math.round(19*lift),w=beer?42:58,h=beer?103:78;
 const art=beer?tapTulipArt:tapCognacArt;
 tapOval(p,x,y+h+2,w*.46,5,'#29232180');
 if(art.complete&&art.naturalWidth)p.drawImage(art,x-w/2,y,w,h);
 p.save();p.translate(x-w/2,y);p.scale(w,h);
 p.beginPath();
 p.moveTo(.16,.095);p.bezierCurveTo(.12,.27,.03,.35,.08,.51);
 p.bezierCurveTo(.11,.63,.24,.68,.5,.69);p.bezierCurveTo(.77,.68,.91,.60,.92,.50);
 p.bezierCurveTo(.98,.38,.84,.19,.80,.095);p.closePath();p.clip();
 if(level>0){
   const surface=.69-Math.min(1,level)*.56;
   tapBlock(p,0,surface,1,.70-surface,tapMetal(p,0,0,1,0,beer?['#a26322','#f7b938','#b9761e']:['#422520','#815036','#351d1b']));
   tapBlock(p,.18,surface+.027,.045,.58,'#fff5cd50');
   tapBlock(p,.02,surface,1,beer?.055:.023,beer?'#f8eaca':'#c89157');
   for(let i=0;i<8;i++){
     const bubbleY=.64-((t*(pouring?.31:.11)+i*.091)%1)*.52;
     if(bubbleY>surface+.044)tapOval(p,.25+(i*17%44)/100,bubbleY,.011,.006,'#fff0c69a');
   }
 }
 p.restore();
 if(measure){
   p.strokeStyle='#e7c491';p.lineWidth=1.5;
   p.beginPath();p.moveTo(x+24,y+44);p.lineTo(x+36,y+44);p.stroke();
   p.font='bold 10px monospace';p.fillStyle='#ffddb8';p.textAlign='left';p.fillText('4 cl',x+39,y+48);
 }
 if(pouring){
   p.beginPath();p.moveTo(beer?467:cola?170:150,beer?155:cola?176:207);p.quadraticCurveTo(x+4,y+12,x,y+34);
   p.strokeStyle=beer?'#f6c453':cola?'#713c22':'#c77837';p.lineWidth=3;p.stroke();
 }
}
function drawTapCocaCola(p,pouring){
 p.save();
 if(pouring){p.translate(220,140);p.rotate(-2.2);}
 else p.translate(232,176);
 const dark=tapMetal(p,-23,0,23,0,['#22130e','#4c2518','#af5c26','#572816','#30170f']);
 tapPolygon(p,[[-6,-58],[6,-58],[8,-45],[11,-34],[22,-14],[23,-5],
   [20,11],[22,31],[20,59],[16,63],[-16,63],[-21,60],[-23,38],[-20,18],[-22,0],[-22,-14],[-11,-34],[-8,-45]],dark);
 tapPolygon(p,[[-6,-58],[6,-58],[8,-43],[-8,-43]],'#e4dbba96');
 tapBlock(p,-8,-65,16,9,'#a22128');
 tapBlock(p,-7,-65,13,2,'#de4a45');
 tapPolygon(p,[[-6,-41],[-3,-37],[-11,-15],[-14,-15]],'#fbc177b0');
 tapBlock(p,-22,-9,44,32,'#a9262d');
 tapBlock(p,-20,-9,41,2,'#df5247');
 p.font='italic bold 10px serif';p.fillStyle='#fff0d4';p.textAlign='center';
 p.fillText('Coca-Cola',0,7);
 p.font='bold 6px monospace';p.fillText('ORIGINAL',0,17);
 tapBlock(p,-13,28,3,23,'#d17e386c');
 p.restore();
}
function drawTapBottle(p,pouring,cola){
 if(tapAsbachArt.complete&&tapAsbachArt.naturalWidth)p.drawImage(tapAsbachArt,113,3,77,211);
 else{
   tapBlock(p,174,11,12,174,'#77736d');
   tapBlock(p,118,7,59,157,'#7c3d20');
   tapBlock(p,113,29,68,6,'#aaa59a');
   tapBlock(p,146,165,11,43,'#a69b83');
 }
 if(pouring)tapBlock(p,149,201,3,8,'#d0a878');
 drawTapCocaCola(p,cola);
}
function drawTapHimbi(p,level,lift){
 const shotX=668,shotY=219,shotW=36,shotH=59;
 const spareX=622,spareY=225;
 tapOval(p,shotX+18,shotY+60,17,4,'#29232180');
 tapOval(p,spareX+15,spareY+51,15,4,'#29232180');
 if(tapShotArt.complete&&tapShotArt.naturalWidth){
   p.drawImage(tapShotArt,spareX,spareY,31,51);
   p.drawImage(tapShotArt,shotX,shotY,shotW,shotH);
 }else{
   for(const [x,y,w,h] of [[spareX,spareY,31,51],[shotX,shotY,shotW,shotH]]){
     tapPolygon(p,[[x,y],[x+w,y],[x+w-6,y+14],[x+w-5,y+h],[x+5,y+h],[x+6,y+14]],'#bcc2c597');
   }
 }
 if(level>0){
   const surface=shotY+shotH*(.81-.35*level);
   p.save();
   p.beginPath();
   p.moveTo(shotX+4,shotY+9);p.lineTo(shotX+31,shotY+9);
   p.lineTo(shotX+27,shotY+48);p.lineTo(shotX+9,shotY+48);p.closePath();p.clip();
   tapBlock(p,shotX+4,surface,28,shotY+49-surface,'#e3edef68');
   tapOval(p,shotX+18,surface,12.5,2,'#eff7edab');
   p.restore();
 }
 const markY=shotY+shotH*.46;
 tapBlock(p,shotX+shotW+2,markY,8,1,'#efce9a');
 p.font='bold 11px monospace';p.fillStyle='#ffddb8';p.textAlign='left';
 p.fillText('2 cl',shotX+shotW+13,markY+4);
 const x=744-4*lift,y=188+4*lift,angle=-1.42*lift;
 const w=52,h=148,mouthY=lift>0?-56:-74;
 p.save();
 p.translate(x,y);
 p.rotate(angle);
 if(tapHimbiArt.complete&&tapHimbiArt.naturalWidth){
   const crop=lift>0?62:0;
   p.drawImage(tapHimbiArt,0,crop,181,512-crop,-w/2,mouthY,w,h-(mouthY+74));
 }else{
   tapPolygon(p,[[-8,mouthY],[8,mouthY],[8,-35],[26,-18],[26,68],[21,74],[-21,74],[-26,68],[-26,-18],[-8,-35]],'#a4aeb1');
   tapBlock(p,-20,-7,40,52,'#d7c296');
   p.font='bold 9px monospace';p.fillStyle='#5e3533';p.textAlign='center';p.fillText('HIMBI',0,17);
 }
 p.restore();
 if(lift>=1){
   const spoutX=x-mouthY*Math.sin(angle),spoutY=y+mouthY*Math.cos(angle);
   p.beginPath();p.moveTo(spoutX,spoutY);
   p.quadraticCurveTo(spoutX+15,spoutY+16,shotX+16,shotY+16);
   p.strokeStyle='#e2f0e2b8';p.lineWidth=2;p.stroke();
 }
}
function drawTapScene(game,t){
 const p=tapScene;
 const station=game.station??'beer';
 const asbach=station==='asbach';
 const himbi=station==='himbi';
 const pouring=game.pourStart!==null;
 const cola=game.phase==='cola'&&game.colaAt!==null;
 const width=p.canvas.width;
 tapBlock(p,0,0,width,322,tapMetal(p,0,0,0,310,['#28232b','#4d352e','#36262a']));
 for(let row=0;row<6;row++){
   const y=43+row*34;
   tapBlock(p,0,y,width,1,'#674940');
   for(let x=row%2?34:0;x<width;x+=85)tapBlock(p,x,y,1,34,'#352932');
 }
 tapBlock(p,0,239,width,63,tapMetal(p,0,239,0,305,['#b1784d','#815337','#56382f']));
 tapBlock(p,0,240,width,3,'#d19e64');
 for(let y=251;y<302;y+=9)tapBlock(p,0,y,width,1,'#c38f5b62');
 const lifting=asbach&&pouring?limit((t-game.pourStart)/asbachGlassTravel):0;
 const lowering=asbach&&game.phase==='settling'?game.glassDownFrom*(1-limit((t-game.glassDownAt)/asbachGlassTravel)):0;
 const lift=Math.max(lifting,lowering);
 const dosing=asbach&&pouring&&lifting>=1;
 drawTapBottle(p,dosing,cola);
 drawTapMachine(p,station==='beer'&&pouring);
 const dose=Math.min(1,game.level)*.22;
 let level=asbach?dose:game.level;
 if(cola)level=dose+(1-dose)*limit((t-game.colaAt)/.68);
 else if(asbach&&game.phase==='tab')level=1;
 drawTapGlass(p,'asbach',asbach?level:0,dosing||cola,cola,t,asbach&&game.phase==='pour',lift);
 drawTapGlass(p,'beer',station==='beer'?level:0,station==='beer'&&pouring,false,t,false,0);
 const himbiLift=himbi&&pouring?limit((t-game.pourStart)/himbiBottleLift):0;
 drawTapHimbi(p,himbi?level:0,himbiLift);
 tapBlock(p,0,302,width,20,'#211d27');
 for(const [key,label,x,span] of [['asbach','ASBACH-COLA',157,245],['beer','ZAPFANLAGE',451,255],['himbi','HIMBI',689,166]]){
   const selected=station===key;
   if(selected)tapBlock(p,x-span/2,302,span,2,'#efbd76');
   p.font='bold 12px monospace';p.fillStyle=selected?'#f9d496':'#bca18d';p.textAlign='center';
   p.fillText(label,x,317);
 }
}
