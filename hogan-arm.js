'use strict';

const hoganArmScene=document.querySelector('#hogan-arm-table');
const hoganArmPaint=hoganArmScene.getContext('2d');
const hoganArmGripArt=new Image();
hoganArmGripArt.src='./hogan-arm-grip.png';
hoganArmGripArt.addEventListener('load',()=>{
 if(hoganDuel?.kind==='arm')drawHoganArmMatch(hoganDuel.armLean??0);
});
const hoganArmDesk=174;
const hoganArmStyles=[
 {elbow:[123,159],direction:1,shoulder:[-142,-79],bicep:25,forearm:15,wrist:6.5,
  skin:['#f5c69c','#d49b74','#925746'],sleeve:['#71828a','#3e525e']},
 {elbow:[317,143],direction:-1,shoulder:[-139,-86],bicep:59,forearm:33,wrist:13,haired:true,
  skin:['#ecaf83','#b97955','#714335'],sleeve:['#657353','#364136']},
];

function animateHoganArms(run,t){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const dt=Math.max(0,Math.min(.045,t-(run.armTime??t)));
 run.armTime=t;
 const previous=run.armLean??0;
 const pressure=.74*Math.max(-1,Math.min(1,(run.player-run.rival)/133));
 const strain=reduced?0:Math.sin(t*16)*.023;
 const target=run.phase==='done'?(run.won?1:-1):pressure+strain;
 const lean=reduced||Math.abs(target-previous)<.002?target:
   previous+(target-previous)*(1-Math.exp(-11*dt));
 if(lean===previous)return;
 run.armLean=lean;
 drawHoganArmMatch(lean);
}

function hoganGripPose(lean){
 const angle=lean*.72;
 const x=220+lean*53;
 const y=49+Math.abs(lean)**1.62*90;
 const cos=Math.cos(angle),sin=Math.sin(angle);
 const rotate=(dx,dy)=>[x+dx*cos-dy*sin,y+dx*sin+dy*cos];
 return {x,y,angle,wrists:[rotate(-12,10),rotate(14,11)]};
}

function drawHoganArmMatch(lean){
 const c=hoganArmPaint;
 const width=440,height=216;
 const grip=hoganGripPose(lean);
 c.save();
 c.scale(hoganArmScene.width/width,hoganArmScene.height/height);
 const wall=c.createRadialGradient(221,77,18,221,77,245);
 wall.addColorStop(0,'#614534');
 wall.addColorStop(.52,'#382b2b');
 wall.addColorStop(1,'#211b25');
 c.fillStyle=wall;
 c.fillRect(0,0,width,height);
 c.fillStyle='#b7844c2b';
 c.fillRect(0,65,width,4);
 c.fillRect(0,120,width,2);
 for(const x of [70,365]){
   const glow=c.createRadialGradient(x,43,3,x,43,40);
   glow.addColorStop(0,'#e4ad6458');
   glow.addColorStop(1,'#e4ad6400');
   c.fillStyle=glow;
   c.fillRect(x-40,3,80,80);
 }
 const wood=c.createLinearGradient(0,hoganArmDesk,0,height);
 wood.addColorStop(0,'#bc8b60');
 wood.addColorStop(.7,'#835739');
 wood.addColorStop(1,'#65432f');
 c.fillStyle=wood;
 c.fillRect(0,hoganArmDesk,width,height-hoganArmDesk);
 for(let i=0;i<8;i++){
   const y=hoganArmDesk+3+i*5;
   c.beginPath();
   c.moveTo(0,y);
   c.bezierCurveTo(102,y-5,161,y+3,252,y-1);
   c.bezierCurveTo(323,y-4,398,y+2,440,y);
   c.strokeStyle=i%2?'#55372766':'#eec18f66';
   c.lineWidth=i%3===0?1.1:.6;
   c.stroke();
 }
 c.fillStyle='#3a29255c';
 for(const {elbow:[x]} of hoganArmStyles){
   c.beginPath();
   c.ellipse(x,hoganArmDesk+3,39,5,0,0,Math.PI*2);
   c.fill();
 }
 const impact=Math.max(0,(Math.abs(lean)-.82)/.18);
 if(impact){
   const shadow=c.createRadialGradient(grip.x,175,3,grip.x,175,32);
   shadow.addColorStop(0,'rgba(61,38,33,'+(impact*.51)+')');
   shadow.addColorStop(1,'#3d262100');
   c.fillStyle=shadow;
   c.fillRect(grip.x-32,170,64,16);
 }
 for(const [index,style] of hoganArmStyles.entries())drawHoganDuelArm(c,style,grip.wrists[index]);
 c.translate(grip.x,grip.y);
 c.rotate(grip.angle);
 if(hoganArmGripArt.complete&&hoganArmGripArt.naturalWidth){
   c.imageSmoothingEnabled=false;
   c.drawImage(hoganArmGripArt,-29,-32,64,49);
 }else drawHoganGripFallback(c);
 c.restore();
}

function drawHoganDuelArm(c,{elbow,direction,shoulder,bicep,forearm,wrist,skin,sleeve,haired},target){
 c.save();
 c.translate(...elbow);
 c.scale(direction,1);
 const wx=(target[0]-elbow[0])*direction,wy=target[1]-elbow[1];
 const length=Math.hypot(wx,wy),nx=-wy/length,ny=wx/length;
 const point=(progress,offset)=>[wx*progress+nx*offset,wy*progress+ny*offset];
 const [sx,sy]=shoulder;
 const skinLight=c.createLinearGradient(-84,-80,18,26);
 skinLight.addColorStop(0,skin[0]);
 skinLight.addColorStop(.48,skin[1]);
 skinLight.addColorStop(1,skin[2]);
 c.fillStyle=skinLight;
 c.strokeStyle='#4b2d26';
 c.lineWidth=1.5;
 c.beginPath();
 c.moveTo(sx,sy-bicep*.48);
 c.bezierCurveTo(sx+49,sy-bicep*.86,-61,-bicep*1.12,-29,-bicep*.54);
 c.bezierCurveTo(-14,-bicep*.47,-14,-forearm*.32,...point(.16,-forearm*.79));
 c.bezierCurveTo(...point(.29,-forearm*1.04),...point(.72,-forearm*.74),...point(.94,-wrist));
 c.quadraticCurveTo(...point(1.05,-wrist*.75),...point(1.03,0));
 c.quadraticCurveTo(...point(1.07,wrist*.72),...point(.94,wrist));
 c.bezierCurveTo(...point(.75,wrist*1.11),...point(.42,forearm*.88),...point(.23,forearm*.89));
 c.bezierCurveTo(...point(.08,forearm*.85),forearm*.63,forearm*.93,0,forearm*.94);
 c.bezierCurveTo(-49,forearm*.96,sx+17,sy+bicep*.95,sx,sy+bicep*.6);
 c.closePath();
 c.fill();
 c.stroke();
 c.save();
 c.clip();
 const edgeLight=c.createRadialGradient(wx,wy,2,wx,wy,44);
 edgeLight.addColorStop(0,skin[0]);
 edgeLight.addColorStop(.38,skin[1]+'ed');
 edgeLight.addColorStop(1,skin[1]+'00');
 c.fillStyle=edgeLight;
 c.fillRect(wx-44,wy-44,88,88);
 if(haired)drawHoganArmHair(c,point,bicep,forearm);
 c.restore();

 c.strokeStyle=skin[0]+'81';
 c.lineCap='round';
 c.lineWidth=direction===1?2:3;
 c.beginPath();
 c.moveTo(sx+38,sy-bicep*.35);
 c.bezierCurveTo(-68,-bicep*.8,-48,-bicep*.63,-34,-bicep*.43);
 c.moveTo(...point(.29,-forearm*.59));
 c.bezierCurveTo(...point(.51,-forearm*.67),...point(.72,-wrist*.91),...point(.88,-wrist*.52));
 c.stroke();
 c.strokeStyle=skin[2]+'92';
 c.lineWidth=direction===1?1.25:2.1;
 c.beginPath();
 c.moveTo(-44,-bicep*.22);
 c.quadraticCurveTo(-28,-bicep*.05,-16,forearm*.32);
 c.moveTo(...point(.33,forearm*.49));
 c.quadraticCurveTo(...point(.57,forearm*.48),...point(.81,wrist*.48));
 c.stroke();

 const cloth=c.createLinearGradient(-118,sy-bicep,-65,sy+bicep);
 cloth.addColorStop(0,sleeve[0]);
 cloth.addColorStop(1,sleeve[1]);
 c.fillStyle=cloth;
 c.strokeStyle='#322b2d';
 c.lineWidth=1.6;
 c.beginPath();
 c.moveTo(sx-8,sy-bicep);
 c.quadraticCurveTo(sx+37,sy-bicep*.84,sx+48,sy-bicep*.28);
 c.quadraticCurveTo(sx+36,sy+bicep*.78,sx+4,sy+bicep*.9);
 c.lineTo(sx-24,sy+bicep*.42);
 c.closePath();
 c.fill();
 c.stroke();
 c.restore();
}

function drawHoganArmHair(c,point,bicep,forearm){
 c.strokeStyle='#4b2b26a6';
 c.lineWidth=.85;
 c.lineCap='round';
 c.beginPath();
 for(let i=0;i<42;i++){
   const across=((i*19)%43)/43;
   const along=((i*11)%41)/41;
   const x=-96+along*80;
   const y=-bicep*.84+along*bicep*.93+across*bicep*.56;
   const length=2+(i*7%5)*.49;
   c.moveTo(x,y);
   c.quadraticCurveTo(x+length*.18,y+length*.6,x+length,y+length*.84);
 }
 for(let i=0;i<73;i++){
   const along=.10+(i*23%73)/73*.77;
   const width=forearm*(1-along*.60);
   const across=((i*19)%71)/70*2-1;
   const offset=across*width*.91;
   const length=.022+(i*7%9)*.004;
   c.moveTo(...point(along,offset));
   c.quadraticCurveTo(...point(along+length*.47,offset+1.6),...point(along+length,offset+2.25));
 }
 c.stroke();
}

function drawHoganGripFallback(c){
 c.lineWidth=1.5;
 c.strokeStyle='#543426';
 c.fillStyle='#b97955';
 c.beginPath();
 c.moveTo(2,13);
 c.bezierCurveTo(-4,7,-14,-8,-7,-19);
 c.bezierCurveTo(8,-33,30,-21,31,-1);
 c.quadraticCurveTo(29,12,23,21);
 c.lineTo(5,20);
 c.closePath();
 c.fill();
 c.stroke();
 c.fillStyle='#dca67e';
 c.beginPath();
 c.moveTo(-20,19);
 c.quadraticCurveTo(-28,8,-23,-2);
 c.quadraticCurveTo(-17,-18,-9,-11);
 c.quadraticCurveTo(-7,-8,-12,-2);
 c.quadraticCurveTo(-1,-5,2,1);
 c.quadraticCurveTo(-1,7,-12,9);
 c.lineTo(-8,21);
 c.closePath();
 c.fill();
 c.stroke();
}
