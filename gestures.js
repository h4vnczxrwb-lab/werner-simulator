'use strict';

const poseArt=new Image();
poseArt.src='./bewegungsposen.png';
const poseRoles=['Tim','Manu','Idde','Toady','Patrick','Holger'];
const poseTileWidth=48;
const poseTileHeight=108;
const sideIdleArt=new Image();
sideIdleArt.src='./sitzposen-seitlich.png';
const seatedArt=new Image();
seatedArt.src='./sitzposen-aktion.png';
const seatedRoles=['Tim','Manu','Idde','Toady','Patrick','Holger','GastBraun','GastPflaume','Elleg'];
const wernerSeatArt=new Image();
wernerSeatArt.src='./werner-im-sessel.png';
wernerSeatArt.wernerPose='im-sessel';
const wernerSleepSeatArt=new Image();
wernerSleepSeatArt.src='./werner-schlaeft-im-sessel.png';

const verticalSeatArt=new Image();
verticalSeatArt.src='./sitzposen-vorn-hinten.png';
const verticalBareSeatArt=new Image();
verticalBareSeatArt.src='./sitzposen-vorn-hinten-ohne-shirt.png';
const verticalSeatTileWidth=64;
const seatedTileWidth=72;
const seatedTileHeight=46;
const holgerSeatLower=Object.fromEntries(['side','front','rear'].map(view=>{
 const art=new Image();
 art.src='./holger-sitzbeine-'+view+'.png';
 return [view,art];
}));
function drawHolgerSeatLower(view,height){
 const art=holgerSeatLower[view];
 if(!art.complete||!art.naturalWidth)return false;
 const scale=height/108;
 const bounds=view==='side'?[-36,-45.5,72,45.5]:view==='front'?[-32,-45.5,64,45.5]:[-19,-8/scale,38,19];
 ctx.drawImage(art,...bounds.map(value=>value*scale));
 return true;
}

const torsoFraction=.59;
// Waist joins in the source sprites, matched to the hip in the seated legs.
const bareSeatWaists={
 Tim:[42,14,30],Manu:[44,14,30],Idde:[44,15,32],
 Toady:[42,12,29],Patrick:[44,15,31],Holger:[53,20,33],
};
function bareSideTorso(name,art,[x,y,w,h]){
 const waist=bareSeatWaists[name];
 if(!waist)return null;
 const [rows,sourceHip,seatHip]=waist;
 const scale=h/(art.naturalHeight??art.height);
 const dx=(seatHip-36)*h/108-sourceHip*w/(art.naturalWidth??art.width)-x;
 const dy=-h*(1-torsoFraction)+1.2-rows*scale-y;
 return {bounds:[x+dx,y+dy,w,h],rows,dx,dy};
}
function drawBareSeatTorso(art,torso){
 const {bounds:[x,y,w,h],rows}=torso;
 const sw=art.naturalWidth??art.width,sh=art.naturalHeight??art.height;
 const scale=h/sh;
 ctx.drawImage(art,0,0,sw,rows,x,y,w,rows*scale);
 const handRows=Math.min(14,sh-rows);
 const edge=Math.round(sw*.20);
 for(const left of [0,sw-edge]){
   ctx.drawImage(art,left,rows,edge,handRows,x+left*w/sw,y+rows*scale,edge*w/sw,handRows*scale);
 }
}

const sipDuration=2.5;
const machineSipDuration=1.66;
const strawColors=['#ea5550','#f4c855','#86c270','#67b6e4','#bf8bd1'];
const strawHoles=[3,0,1,4];
const machineStraws=[];
const spriteMouths={Tim:[15,11],Manu:[16,13],Idde:[17,12],Toady:[13,12],Patrick:[18,13],Holger:[20,18]};
const limit=(n)=>Math.max(0,Math.min(1,n));
const smooth=(n)=>{const p=limit(n);return p*p*(3-2*p);};
const mix=(a,b,p)=>a+(b-a)*p;

// Positions in the sprite cells, measured from the middle of the foot line.
const gestureHands=[
 [[5,-66],[11,-85],[14,-80]],
 [[6,-66],[8,-86],[13,-82]],
 [[5,-65],[7,-89],[13,-81]],
 [[0,-62],[3,-88],[14,-76]],
 [[-1,-60],[6,-88],[13,-76]],
 [[2,-62],[4,-89],[13,-77]],
];
function gestureHand(name,row){
 const [x,y]=(gestureHands[poseRoles.indexOf(name)]??gestureHands[0])[row];
 const scale=spriteHeight(name)/poseTileHeight;
 return [x*scale,y*scale];
}
function verticalBoxerArt(art,name){
 const start=seatedRoles.indexOf(name)*verticalSeatTileWidth;
 const columns=[start,start+verticalSeatTileWidth];
 return briefSprite(art,name==='Holger'?66:62,77,poseTileHeight,columns,name);
}
function slumpUpperBody(height,pivot,slump,draw){
 ctx.save();
 ctx.translate(0,pivot+height*.035*slump);
 ctx.rotate(.27*slump);
 ctx.scale(1,1-.17*slump);
 ctx.translate(0,-pivot);
 draw();
 ctx.restore();
}

function drawVerticalSeat(name,height,seat,gesture,bare,boxers=false,sleeping=0){
 const index=seatedRoles.indexOf(name);
 const base=bare?verticalBareSeatArt:verticalSeatArt;
 if(index<0||!base.complete||index*verticalSeatTileWidth>=base.naturalWidth)return false;
 const holgerInSlip=boxers&&name==='Holger';
 const art=boxers&&!holgerInSlip?verticalBoxerArt(base,name):base;
 const front=seat.direction==='south';
 const width=height*verticalSeatTileWidth/poseTileHeight;
 const lifted=gesture?.row===1;
 const handY=-height*(lifted?.80:.44);
 const column=index*verticalSeatTileWidth;
 if(!front){
   // Knees point under the table. Only the shoes and a little ankle show below the seat.
   if(!lifted)gesture?.prop?.(-width*.35,handY+3);
   const ankleRows=18;
   if(!holgerInSlip||!drawHolgerSeatLower('rear',height))
     ctx.drawImage(art,column,2*poseTileHeight-ankleRows,verticalSeatTileWidth,ankleRows,
       -width*.38,-11,width*.76,7);
   const torsoRows=holgerInSlip?64:72;
   const drawTorso=()=>ctx.drawImage(art,column,poseTileHeight,verticalSeatTileWidth,torsoRows,
     -width/2,-height+2,width,height*torsoRows/poseTileHeight);
   if(sleeping)slumpUpperBody(height,-height*.36,sleeping,drawTorso);
   else drawTorso();
   return true;
 }
 const rows=holgerInSlip&&drawHolgerSeatLower('front',height)?64:84;
 if(sleeping){
   const waist=Math.min(rows,64),scale=height/poseTileHeight;
   if(rows>waist)ctx.drawImage(art,column,waist,verticalSeatTileWidth,rows-waist,-width/2,-height+waist*scale,width,(rows-waist)*scale);
   slumpUpperBody(height,-height+waist*scale,sleeping,
     ()=>ctx.drawImage(art,column,0,verticalSeatTileWidth,waist,-width/2,-height,width,waist*scale));
 }else ctx.drawImage(art,column,0,verticalSeatTileWidth,rows,-width/2,-height,width,height*rows/poseTileHeight);
 if(gesture?.prop){
   const handX=lifted?3:5;
   if(lifted){
     line([[6,-height*.67],[7,-height*.57]],'#945942',2);
     line([[7,-height*.57],[handX,handY]],'#c38b68',2);
     box(handX-1,handY-1,2,2,'#dfa17c');
   }
   gesture.prop(handX,handY);
 }
 return true;
}
function drawSideSeatIdle(name,height){
 const index=seatedRoles.indexOf(name);
 if(index<0||!sideIdleArt.complete||!sideIdleArt.naturalWidth)return false;
 const width=height*seatedTileWidth/poseTileHeight;
 ctx.drawImage(sideIdleArt,index*seatedTileWidth,0,seatedTileWidth,poseTileHeight,
   -width/2,-height,width,height);
 return true;
}
function drawSeatedLegs(name,height,boxers=false){
 if(name==='Holger'&&boxers&&drawHolgerSeatLower('side',height))return true;
 const index=seatedRoles.indexOf(name);
 if(index<0||!seatedArt.complete||!seatedArt.naturalWidth)return false;
 const hip=height*(1-torsoFraction);
 const width=height*seatedTileWidth/poseTileHeight;
 const column=index*seatedTileWidth;
 const columns=[column,column+seatedTileWidth];
 let legs=seatedArt;
 if(boxers)legs=briefSprite(seatedArt,0,11,seatedTileHeight,columns,name);
 ctx.drawImage(legs,column,0,seatedTileWidth,seatedTileHeight,
   -width/2,-hip,width,hip);
 return true;
}
function drawSlumpedSeat(art,cell,bounds,name,height,seat,bare,boxers,slump){
 if(['north','south'].includes(seat.direction)&&drawVerticalSeat(name,height,seat,null,bare,boxers,slump))return;
 const index=seatedRoles.indexOf(name);
 if(!bare&&!boxers&&index>=0&&sideIdleArt.naturalWidth){
   const waist=64,scale=height/poseTileHeight,w=scale*seatedTileWidth;
   const sourceX=index*seatedTileWidth;
   ctx.drawImage(sideIdleArt,sourceX,waist,seatedTileWidth,poseTileHeight-waist,
     -w/2,-height+waist*scale,w,(poseTileHeight-waist)*scale);
   slumpUpperBody(height,-height+waist*scale,slump,()=>ctx.drawImage(sideIdleArt,sourceX,0,seatedTileWidth,waist,
     -w/2,-height,w,waist*scale));
   return;
 }
 const separateLegs=drawSeatedLegs(name,height,boxers);
 slumpUpperBody(height,-height*(1-torsoFraction),slump,()=>{
   const torso=separateLegs&&bare&&!cell?bareSideTorso(name,art,bounds):null;
   if(torso)drawBareSeatTorso(art,torso);
   else drawPoseFrame(art,cell,bounds,separateLegs);
 });
}
function drawPoseFrame(art,cell,[x,y,w,h],upperBody){
 if(!upperBody){
   if(cell)ctx.drawImage(art,...cell,x,y,w,h);
   else ctx.drawImage(art,x,y,w,h);
   return;
 }
 const [sx,sy,sw,sh]=cell??[0,0,art.naturalWidth,art.naturalHeight];
 const rows=Math.round(sh*torsoFraction);
 ctx.drawImage(art,sx,sy,sw,rows,x,y,w,h*torsoFraction);
}
function drawGesturingSprite(art,[left,top,width,height],name,gesture,upperBody,bareWerner=false,bareHolger=false){
 if(gesture.service){
   drawStaffServicePose(art,[left,top,width,height],name,gesture);
   return;
 }
 if(gesture.art?.complete&&gesture.art.naturalWidth){
   const [,,sw,sh]=gesture.cell;
   const scale=height/sh;
   drawPoseFrame(bareWerner?wernerInBriefs(gesture.art,gesture.cell):gesture.art,gesture.cell,[-sw*scale/2,top,sw*scale,height],upperBody);
   if(gesture.prop)gesture.prop(gesture.hand[0]*scale,gesture.hand[1]*scale);
   return;
 }
 const column=poseRoles.indexOf(name);
 if(column<0||gesture.shirtless||bareHolger||!poseArt.complete||!poseArt.naturalWidth){
   const torso=upperBody&&gesture.shirtless?bareSideTorso(name,art,[left,top,width,height]):null;
   if(torso){
     const [x,y,w,h]=torso.bounds;
     const sourceHeight=art.naturalHeight??art.height;
     ctx.drawImage(art,0,0,art.naturalWidth??art.width,torso.rows,x,y,w,h*torso.rows/sourceHeight);
   }else drawPoseFrame(art,null,[left,top,width,height],upperBody);
   if(bareHolger||name==='Kai'||name==='Raymundo')gesture.prop?.(...gestureHand(name,gesture.row));
   return;
 }
 const row=gesture.row;
 const poseWidth=height*poseTileWidth/poseTileHeight;
 drawPoseFrame(poseArt,[column*poseTileWidth,row*poseTileHeight,poseTileWidth,poseTileHeight],
   [-poseWidth/2,top,poseWidth,height],upperBody);
 if(gesture.prop)gesture.prop(...gestureHand(name,gesture.row));
}
function attachedPose(art,column,row,width,height,hand,prop){
 return {art,cell:[column*width,row*height,width,height],hand,prop};
}
function drawHeldFork(x,y,food){
 line([[x-1,y+1],[x+3,y-2]],'#c3c7bb',1);
 box(x+2,y-3,2,1,'#d8d4ca');
 if(food)box(x+3,y-4,2,2,'#d59a52');
}
function drawHeldCigarette(x,y,age){
 line([[x,y],[x+4,y-1]],'#eee0c8',1);
 box(x+4,y-1,1,1,'#e5935f');
 const exhale=age>=3.62?age-3.62:age>=1.2?age-1.2:-1;
 for(let i=0;i<6;i++){
   const rise=exhale*10-i*2.4;
   if(rise<0||rise>18)continue;
   oval(x+4+rise*.27,y-rise,1+rise*.08,1.1,'rgba(216,208,200,'+(.43*(1-rise/18))+')');
 }
}
function smokingPose(t,begin,shirtless){
 const age=t-begin;
 if(age<0||age>5.8)return null;
 const raised=age>=.35&&age<1.2||age>=2.85&&age<3.62;
 const lift=Math.max(smooth((age-.16)/.27)*(1-smooth((age-1.10)/.32)),
   smooth((age-2.60)/.34)*(1-smooth((age-3.52)/.36)));
 const prop=(x,y)=>drawHeldCigarette(x,y,age);
 return {row:raised?1:0,shirtless,prop,seatGesture:{target:'smoke',lift,prop}};
}
const foodBiteInterval=1.36;
const foodPickupAt=.27;
const foodSwallowAt=.67;
const pepperPieces=[[0,1,1],[4,1,-1],[1,3,1],[5,3,1],[-1,4,0],[3,5,-1]];
const chipPieces=[[1,2],[5,2],[9,2],[1,5],[5,5],[9,5]];
const foodBites={
 pepper:6,chips:6,chicken:6,schnitzel:6,jagerschnitzel:6,zigeunerschnitzel:6,rahmschnitzel:6,kochkaesschnitzel:6,
 fries:6,eggs:6,odenwaldpizza:4,sausage:4,bratwurst:4,hering:4,
};
const drinkSips={beer:4,radler:4,pepperbeer:4,asbach:3,mariacron:3,colaweizen:5,bananenweizen:5};
function servingDuration(key){
 return drinks[key].drink?(drinkSips[key]??1)*sipDuration:(foodBites[key]??4)*foodBiteInterval;
}
function servingDrinkFrame(key,age){
 const count=drinkSips[key]??1;
 const index=Math.min(count-1,Math.floor(Math.max(0,age)/sipDuration));
 return {age:age-index*sipDuration,level:(count-index)/count,left:(count-index-1)/count};
}
function foodRemaining(key,age){
 const count=foodBites[key]??4;
 return limit(1-Math.floor((age+foodBiteInterval-foodSwallowAt)/foodBiteInterval)/count);
}
function drawPepper(x,y,bend){
 line([[x,y],[x+1,y+bend],[x+3,y+bend]],'#344622',2);
 line([[x,y-.35],[x+2,y+bend-.2],[x+4,y+bend]],'#7d9d3e',1);
 box(x+3,y+bend,1,1,'#5e7d34');
 box(x-1,y-1,1,1,'#476731');
}
function drawChip(x,y){
 line([[x,y],[x+1,y-1],[x+3,y]],'#d79a4d',1.8);
 box(x+1,y-1,2,1,'#f3d37e');
}
function drawBrezel(x,y,level){
 if(level<=0)return;
 const outline=[[x+2,y+5],[x+.5,y+4],[x,y+2],[x+2,y+.5],[x+6,y+.5],[x+8,y+2],[x+7.5,y+4],
   [x+6,y+5],[x+4,y+4],[x+2,y+2]];
 ctx.save();
 ctx.beginPath();
 ctx.rect(x-1,y-1,10*level,8);
 ctx.clip();
 line(outline,'#9b4e24',1.75);
 line([[x+2,y+5],[x+4,y+4],[x+6,y+2]],'#a45627',1.65);
 line([[x+.5,y+2],[x+2,y+.6],[x+6,y+.6],[x+7.5,y+2]],'#d49352',.8);
 for(const [dx,dy] of [[1,1],[3,0],[5,0],[7,1],[2,4],[6,4]])box(x+dx,y+dy,.5,.5,'#f4e3ba');
 ctx.restore();
}
function foodPickupSpot(key,x,y,bite){
 if(key==='brezel')return [x+7-2*bite,y+2];
 const pieces=key==='pepper'?pepperPieces:key==='chips'?chipPieces:null;
 if(!pieces)return [x+4,y+2];
 const [dx,dy]=pieces[pieces.length-1-bite];
 return [x+dx+1,y+dy];
}
function foodBitePose(key,age,at,x,y,seatIndex){
 if(age<0||age>=servingDuration(key))return null;
 const bite=Math.floor(age/foodBiteInterval);
 const phase=age-bite*foodBiteInterval;
 const grabbed=phase>=foodPickupAt&&phase<foodSwallowAt;
 const fingerFood=['pepper','chips','sausage','brezel'].includes(key);
 const prop=fingerFood?(grabbed?(hx,hy)=>{
   if(key==='pepper')drawPepper(hx,hy-2,-1);
   else if(key==='chips')drawChip(hx,hy-2);
   else if(key==='brezel'){
     line([[hx,hy-1],[hx+1,hy-2],[hx+3,hy-1]],'#b87139',1.6);
     box(hx+1,hy-2,.6,.6,'#f4e3ba');
   }else line([[hx,hy-1],[hx+3,hy-2]],'#a16743',2);
 }:null):(hx,hy)=>drawHeldFork(hx,hy,grabbed);
 const [plateX,plateY]=foodServingSpot(at,key,seatIndex);
 const [fx,fy]=foodPickupSpot(key,plateX,plateY,bite);
 return {row:phase>=.54&&phase<.82?1:0,shirtless:!state.shirtOn,prop,seatGesture:{
   pickup:[fx-x,fy-y],reach:smooth(phase/foodPickupAt)*(1-smooth((phase-.81)/.33)),
   lift:smooth((phase-foodPickupAt)/.31)*(1-smooth((phase-.72)/.25)),prop,
 }};
}
function sipPose(sip,t,x,y){
 const age=t-sip.begin;
 if(!drinks[sip.key].drink)return foodBitePose(sip.key,age,sip.at,x,y,sip.glassSeat);
 if(age<0||age>=servingDuration(sip.key))return null;
 const frame=servingDrinkFrame(sip.key,age);
 const [glassX,glassY]=servingGlassSpot(sip.at,sip.glassSeat);
 return glassSip(sip.key,frame.age,[glassX-Math.round(x),glassY-Math.round(y)],frame.level,frame.left);
}
function drawFinishedServing(sip,t){
 const age=t-sip.begin;
 if(drinks[sip.key].drink){
   const [x,y]=servingGlassSpot(sip.at,sip.glassSeat);
   const frame=servingDrinkFrame(sip.key,age);
   if(!glassIsHeld(frame.age))atTableDepth(sip.at,y,()=>drinkSprite(sip.key,x,y,glassLevel(frame)));
 }else{
   const [x,y]=foodServingSpot(sip.at,sip.key,sip.glassSeat);
   atTableDepth(sip.at,y,()=>drinkSprite(sip.key,x,y,foodRemaining(sip.key,age)));
 }
}
function machineSipProgress(t,pulse){
 const age=t-pulse.begin;
 return smooth(age/.54)*(1-smooth((age-1.15)/.5));
}
function drawMachineSip(x,y,name,t,at,pulse,index){
 const [jarX,jarY]=serviceItemSpot(at,'machine');
 const amount=machineSipProgress(t,pulse);
 const playerSide=Math.sign(jarX+4-(playerSeatAt(at,t)?.pos[0]??seats[at][0]))||-1;
 const face=index===0||index===3?playerSide:-playerSide;
 const approachX=jarX+4-face*(index===1||index===3?21:12);
 const approachY=jarY+(index===1||index===3?5:21);
 x=mix(x,approachX,amount);
 y=mix(y,approachY,amount);
 sprite(x,y,name,t,amount<1,null,face);
 if(amount<1)return;
 const art=(name===playerName()&&!state.shirtOn?shirtlessArt[name]:null)??characterArt[name];
 if(!art?.complete||!art.naturalHeight)return;
 const [mx,my]=spriteMouths[name]??spriteMouths.Tim;
 const height=spriteHeight(name);
 const scale=height/art.naturalHeight;
 const width=Math.round(art.naturalWidth*scale);
 const mouth=[x+face*(-Math.round(width/2)+mx*width/art.naturalWidth),y-height+my*scale];
 const hole=strawHoles[index];
 const feed=machineStrawAnchor(jarX-1,jarY-2,12,hole);
 const pull=Math.sin((t-pulse.begin)*20)*.7;
 const elbow=[mix(feed[0],mouth[0],.62)-face*(4+pull),mouth[1]+4];
 machineStraws.push({points:[feed,elbow,mouth],color:strawColors[hole]});
}
function drawMachineStraws(){
 for(const {points,color} of machineStraws){
   line(points,'#443039',2);
   line(points,color,1);
 }
}
