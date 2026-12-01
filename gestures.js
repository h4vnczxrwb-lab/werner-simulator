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
 const bounds=view==='side'?[-36,-44,72,44]:view==='front'?[-32,-44,64,44]:[-19,-8/scale,38,19];
 ctx.drawImage(art,...bounds.map(value=>value*scale));
 return true;
}

const torsoFraction=.59;
function drawHolgerSideUpper(art,cell,bounds){
 const [sx,sy,sw,sh]=cell??[0,0,art.naturalWidth,art.naturalHeight];
 const [left,,width,height]=bounds;
 const scale=height/sh;
 const waist=cell?51:53;
 const x=left-height*.08;
 const y=-44*scale-waist*scale+.55;
 ctx.drawImage(art,sx,sy,sw,waist,x,y,width,waist*scale+.15);
 // Keep the hanging hands below the waist cut, outside the two thigh areas.
 const handRows=cell?15:16;
 const leftArm=cell?11:8;
 ctx.drawImage(art,sx,sy+waist,leftArm,handRows,x,y+waist*scale,leftArm*width/sw,handRows*scale);
 if(!cell){
   const rightArm=8,edge=sw-rightArm;
   ctx.drawImage(art,sx+edge,sy+waist,rightArm,handRows,x+edge*width/sw,y+waist*scale,rightArm*width/sw,handRows*scale);
 }
}

// Waist rows in the standing sprites, where the seated lap starts.
const bareSeatWaistRows={Tim:42,Manu:44,Idde:44,Toady:42,Patrick:44,Holger:53};
function bareSideTorso(name,art,[x,y,w,h]){
 const rows=bareSeatWaistRows[name];
 if(!rows)return null;
 const height=art.naturalHeight??art.height;
 const dx=-h*.080;
 const dy=h*(torsoFraction-rows/height)+.55;
 return {bounds:[x+dx,y+dy,w,h],rows,dx,dy};
}

const sipDuration=2.5;
const machineSipDuration=1.66;
const strawColors=['#d99373','#e6ca93','#9fb29d','#c592ae','#bdd8d1'];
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
 return name==='Holger'?briefSprite(art,66,77,poseTileHeight,columns):boxerSprite(art,61,78,94,poseTileHeight,columns);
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
 if(boxers)legs=name==='Holger'?briefSprite(seatedArt,0,10,seatedTileHeight,columns):
   boxerSprite(seatedArt,0,12,33,seatedTileHeight,columns);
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
   if(name==='Holger'&&boxers&&separateLegs)drawHolgerSideUpper(art,cell,bounds);
   else if(separateLegs&&bare&&!cell&&bareSideTorso(name,art,bounds)){
     const torso=bareSideTorso(name,art,bounds);
     const [x,y,w,h]=torso.bounds,rows=art.naturalHeight??art.height;
     ctx.drawImage(art,0,0,art.naturalWidth??art.width,torso.rows,x,y,w,h*torso.rows/rows);
   }else drawPoseFrame(art,cell,bounds,separateLegs);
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
 return {row:raised?1:0,shirtless,prop,seatGesture:{lift,prop}};
}
function sipPose(sip,t,x,y){
 const age=t-sip.begin;
 if(age<0||age>=sipDuration)return null;
 if(drinks[sip.key].drink){
   const [glassX,glassY]=servingGlassSpot(sip.at,sip.glassSeat);
   return glassSip(sip.key,age,[glassX-Math.round(x),glassY-Math.round(y)]);
 }
 if(age<.20||age>=2.30)return null;
 const atMouth=age>=.70&&age<1.48;
 const holding=age>=.39&&age<1.96;
 const prop=holding?(hx,hy)=>drawHeldFork(hx,hy,age<.90):null;
 const lift=smooth((age-.39)/.34)*(1-smooth((age-1.48)/.45));
 return {row:atMouth?1:0,shirtless:!state.shirtOn,prop,seatGesture:{lift,prop}};
}
function reachForServing(sip,t,name,x,y,face){
 if(!state.shirtOn)return [x,y];
 const age=t-sip.begin;
 const reach=smooth((age-.09)/.31)*(1-smooth((age-.45)/.25))+
   smooth((age-1.58)/.35)*(1-smooth((age-2.02)/.28));
 const [,,tableX,tableY]=seats[sip.at];
 const [handX,handY]=gestureHand(name,0);
 const drink=drinks[sip.key].drink;
 const goalX=tableX+(drink?1:4-3*face)-face*handX;
 const footOffset=Math.round(spriteHeight(name)*(1-torsoFraction)*seatedScale)-2;
 const goalY=tableY+(drink?1:3)-handY*seatedScale-footOffset;
 return [mix(x,x+Math.max(-3,Math.min(3,goalX-x)),reach),mix(y,y+Math.max(-3,Math.min(3,goalY-y)),reach)];
}
function drawFinishedServing(sip,t){
 const [,,x,y]=seats[sip.at];
 const age=t-sip.begin;
 if(drinks[sip.key].drink){
   if(age<glassGripAt)drinkSprite(sip.key,...servingGlassSpot(sip.at,sip.glassSeat));
 }else if(age<.54)drinkSprite(sip.key,x,y-3);
}
function machineSipProgress(t,pulse){
 const age=t-pulse.begin;
 return smooth(age/.54)*(1-smooth((age-1.15)/.5));
}
function drawMachineSip(x,y,name,t,at,pulse,index){
 const [,,jarX,jarY]=seats[at];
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
 const feed=[jarX+hole*2,jarY-5];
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
