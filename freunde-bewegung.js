'use strict';

const mundiBriefArt=new Image();
mundiBriefArt.src='./raymundo-slip.png';
const friendShirtDuration=1.65;
const friendRig={
 Michael:{shoulder:[7,27],bareShoulder:[7,27],rest:[6,63],mouth:[18,15],width:5.7,upper:18,lower:19,sleeveEnd:37,
   cut:[[23,7],[30,9],[38,10],[48,9],[55,9],[63,10],[68,9]],skin:['#814833','#b77551','#db936b'],
   sleeveColors:['#26314d','#35466b','#6478a3']},

 Kai:{shoulder:[8,29],bareShoulder:[7,30],rest:[7,63],mouth:[22,17],width:6.7,upper:18,lower:20,sleeveEnd:39,
   cut:[[26,10],[31,11],[39,11],[44,10],[50,8],[66,10],[69,10]],skin:['#8e4d32','#c08055','#e1a071']},
 Raymundo:{shoulder:[9,30],bareShoulder:[8,30],rest:[9,64],mouth:[26,17],width:8.2,upper:20,lower:21,sleeveEnd:42,
   cut:[[26,12],[32,14],[42,13],[50,11],[55,11],[65,13],[70,13]],skin:['#8e472d','#c2754c','#e49a6d']},
};
const friendBodyCache=new WeakMap();
const farArmEdge=[[28,6],[37,7],[43,8],[56,7],[69,7]];
const bareArmEdge=[[29,8],[33,10],[41,11],[48,9],[54,8],[66,9],[70,9]];

function traceFriendArmEdge(g,edge,width,far){
 g.beginPath();
 g.moveTo(far?width:0,edge[0][0]);
 for(const [y,x] of edge)g.lineTo(far?width-x:x,y);
 g.lineTo(far?width:0,edge.at(-1)[0]);
 g.closePath();
}

function friendSleeve(art,edge,cuff,far){
 const sleeve=document.createElement('canvas');
 sleeve.width=art.naturalWidth;
 sleeve.height=cuff;
 const g=sleeve.getContext('2d');
 traceFriendArmEdge(g,edge,sleeve.width,far);
 g.clip();
 g.drawImage(art,0,0);
 return sleeve;
}

function friendBodyLayers(art,rig,bare,both){
 const key=Number(bare)+2*Number(both);
 let variants=friendBodyCache.get(art);
 if(!variants){variants=new Map();friendBodyCache.set(art,variants);}
 if(variants.has(key))return variants.get(key);
 const base=document.createElement('canvas');
 base.width=art.naturalWidth;base.height=art.naturalHeight;
 const g=base.getContext('2d');
 g.drawImage(art,0,0);
 const edge=bare?bareArmEdge:rig.cut;
 g.globalCompositeOperation='destination-out';
 traceFriendArmEdge(g,edge,base.width,false);
 g.fill();
 if(both){
   traceFriendArmEdge(g,farArmEdge,base.width,true);
   g.fill();
 }
 const layers={base,sleeve:bare?null:friendSleeve(art,edge,rig.sleeveEnd,false),
   farSleeve:both&&!bare?friendSleeve(art,farArmEdge,rig.sleeveEnd,true):null};
 variants.set(key,layers);
 return layers;
}

function paintFriendArmContour(shoulder,elbow,hand,width,colors,paint=ctx){
 const upperLength=pointDistance(shoulder,elbow);
 const lowerLength=pointDistance(elbow,hand);
 if(upperLength<.1||lowerLength<.1)return;
 const upper=elbow.map((value,i)=>(value-shoulder[i])/upperLength);
 const lower=hand.map((value,i)=>(value-elbow[i])/lowerLength);
 const trim=Math.min(width*.69,upperLength*.44,lowerLength*.44);
 const before=elbow.map((value,i)=>value-upper[i]*trim);
 const after=elbow.map((value,i)=>value+lower[i]*trim);
 const sidePoint=([x,y],[dx,dy],radius)=>[x-dy*radius,y+dx*radius];
 const shoulderLeft=sidePoint(shoulder,upper,width*.42);
 const shoulderRight=sidePoint(shoulder,upper,-width*.42);
 const wristLeft=sidePoint(hand,lower,width*.25);
 const wristRight=sidePoint(hand,lower,-width*.25);
 const bend=upper.map((value,i)=>(value+lower[i])*.5);
 const beforeLeft=sidePoint(before,upper,width*.35);
 const afterLeft=sidePoint(after,lower,width*.34);
 const afterRight=sidePoint(after,lower,-width*.34);
 const beforeRight=sidePoint(before,upper,-width*.35);
 const cap=shoulder.map((value,i)=>value-upper[i]*width*.32);
 const [shade,skin,light]=colors;
 const tone=paint.createLinearGradient(shoulder[0],shoulder[1],elbow[0]-upper[1]*width,elbow[1]+upper[0]*width);
 tone.addColorStop(0,skin);
 tone.addColorStop(.65,skin);
 tone.addColorStop(1,shade);
 paint.save();
 paint.beginPath();
 paint.moveTo(...shoulderLeft);
 paint.lineTo(...beforeLeft);
 paint.quadraticCurveTo(...sidePoint(elbow,bend,width*.57),...afterLeft);
 paint.lineTo(...wristLeft);
 paint.lineTo(...wristRight);
 paint.lineTo(...afterRight);
 paint.quadraticCurveTo(...sidePoint(elbow,bend,-width*.57),...beforeRight);
 paint.lineTo(...shoulderRight);
 paint.quadraticCurveTo(...cap,...shoulderLeft);
 paint.closePath();
 paint.fillStyle=tone;
 paint.fill();
 paint.clip();
 paint.beginPath();
 paint.moveTo(...sidePoint(shoulder,upper,-width*.12));
 paint.lineTo(...sidePoint(before,upper,-width*.12));
 paint.quadraticCurveTo(...sidePoint(elbow,bend,-width*.13),...sidePoint(after,lower,-width*.12));
 paint.lineTo(...sidePoint(hand,lower,-width*.11));
 paint.strokeStyle=light;
 paint.globalAlpha*=.46;
 paint.lineWidth=width*.21;
 paint.lineCap='round';
 paint.stroke();
 paint.restore();
}

function friendArmJoints(rig,shoulder,target,side){
 const hand=withinReach(shoulder,target,rig.upper+rig.lower-.05);
 const dx=hand[0]-shoulder[0],dy=hand[1]-shoulder[1];
 const distance=Math.hypot(dx,dy);
 if(distance<.01)return {hand,elbow:[shoulder[0]+side*rig.upper,shoulder[1]+4]};
 const bend=limit(distance/(rig.upper+rig.lower));
 const upper=Math.max(distance-rig.lower+.03,rig.upper*mix(.66,1,bend));
 const lower=Math.max(distance-upper+.03,rig.lower*mix(.66,1,bend));
 const along=(distance**2+upper**2-lower**2)/(2*distance);
 const knee=Math.sqrt(Math.max(0,upper**2-along**2));
 const elbow=[shoulder[0]+(dx*along+side*dy*knee)/distance,
   shoulder[1]+(dy*along-side*dx*knee)/distance];
 return {hand,elbow};
}

function paintFriendArm(rig,shoulder,target,side,sleeve){
 const {hand,elbow}=friendArmJoints(rig,shoulder,target,side);
 const [shade,skin,light]=rig.skin,w=rig.width;
 paintFriendArmContour(shoulder,elbow,hand,w,rig.sleeveColors??rig.skin);
 if(sleeve&&!rig.sleeveColors){
   const [x,y]=shoulder;
   ctx.save();
   ctx.translate(x,y);
   ctx.rotate(Math.atan2(x-elbow[0],elbow[1]-y));
   ctx.drawImage(sleeve,-x,-y);
   ctx.restore();
 }
 ctx.save();
 ctx.translate(...hand);
 ctx.rotate(Math.atan2(hand[1]-elbow[1],hand[0]-elbow[0]));
 oval(.65,0,w*.35,w*.29,shade);
 oval(1,-.4,w*.29,w*.23,skin);
 oval(1.5,-w*.16,w*.19,w*.11,light);
 ctx.restore();
 return hand;
}

function friendGlass(key){
 if(drinks[key]?.mass)return {origin:[-4,0],rim:[-3,-4],center:[0,-4],radius:3.4};
 if(drinks[key]?.weizen)return {origin:[-2.7,2],rim:[-2.25,-3],center:[.3,-3],radius:2.55};
 if(key==='himbi')return {origin:[-2.5,-2.4],rim:[-1.25,-1.4],center:[0,-1.4],radius:1.28};
 return {origin:[-2,-3],rim:[-1.68,-3],center:[0,-3],radius:1.82};
}

function friendPropGrip(mouth,contact,angle,sx,sy){
 const [x,y]=contact;
 const cosine=Math.cos(angle),sine=Math.sin(angle);
 return [mouth[0]-(x*cosine-y*sine)/sx,mouth[1]-(x*sine+y*cosine)/sy];
}

function friendSmokeDraw(x,y,angle,age){
 const length=4,filter=-1.55;
 ctx.save();
 ctx.translate(x,y);ctx.rotate(angle);
 line([[filter,0],[filter+1,0]],'#c4a582',.82);
 line([[filter+1,0],[filter+length,0]],'#eee1d0',.85);
 oval(filter+length,0,.49,.48,'#d98148');
 ctx.restore();
 const exhale=age>=3.65?age-3.65:age>=1.4?age-1.4:-1;
 if(exhale<0)return;
 const emberX=x+(filter+length)*Math.cos(angle);
 const emberY=y+(filter+length)*Math.sin(angle);
 for(let i=0;i<5;i++){
   const rise=exhale*9-i*2.7;
   if(rise<0||rise>15)continue;
   oval(emberX+Math.sin(rise*.42)*.7+rise*.13,emberY-rise,.75+rise*.06,.75,
     'rgba(217,209,196,'+(.34*(1-rise/15))+')');
 }
}

function friendBeerMotion(t,begin){
 const age=t-begin;
 if(age>=0&&age<sipDuration)return glassSip('beer',age,[0,0],.95,.2,true);
 return glassSip('beer',0,[0,0],age>=sipDuration?.2:.86,0,true);
}

function friendSmokeMotion(age){
 return age>=0&&age<5.8?{friendType:'smoke',age}:null;
}

function friendTalkMotion(age){
 return age>=0&&age<4.2?{friendType:'talk',age}:null;
}

function mundiShirtMotion(t,puttingOn=false,npc=false){
 raymundo[npc?'npcShirtMotion':'playerShirtMotion']={begin:t,puttingOn};
}

function drawFriendShirt([x,y],phase){
 ctx.save();
 ctx.translate(x,y);
 ctx.rotate(.3*smooth((phase-.64)/.36));
 const half=mix(11,7,smooth((phase-.48)/.52));
 ctx.fillStyle='#b9a3a3';
 ctx.beginPath();ctx.moveTo(-half,-7);ctx.lineTo(-half-3,-1);ctx.lineTo(-half,2);
 ctx.lineTo(-half+1,0);ctx.lineTo(-half+1,7);ctx.lineTo(half-1,7);ctx.lineTo(half-1,0);
 ctx.lineTo(half,2);ctx.lineTo(half+3,-2);ctx.lineTo(half,-7);ctx.closePath();ctx.fill();
 box(-half+2,-5,half*2-4,9,'#ded0c7');
 line([[-3,-6],[0,-3],[3,-6]],'#f7e9dd',1.5);
 line([[0,-2],[0,6]],'#b59ca0',1);
 box(-half+2,4,half-3,1,'#eee0d5');
 ctx.restore();
}

function friendMotionPose(name,t,walking,arm){
 if(name==='Raymundo'&&!walking){
   const shirt=raymundo?.[name===playerName()?'playerShirtMotion':'npcShirtMotion'];
   if(shirt&&t>=shirt.begin&&t-shirt.begin<friendShirtDuration){
     const phase=(t-shirt.begin)/friendShirtDuration;
     return {friendType:'shirt',phase:shirt.puttingOn?1-phase:phase};
   }
 }
 if(arm?.drink||arm?.friendType||arm?.row!=null&&!arm.art)return arm;
 return walking?{friendType:'walk',age:t}:null;
}

function paintFriendMotion(art,bounds,name,pose,bare,seat,facing){
 const [left,top,width,height]=bounds;
 const originalRig=friendRig[name];
 const rig=name==='Michael'&&bare?{...originalRig,sleeveColors:null}:originalRig;
 const {drink,friendType,age,phase}=pose;
 const shirt=friendType==='shirt';
 const w=art.naturalWidth;
 const sx=width/w,sy=height/108;
 const {base,sleeve,farSleeve}=friendBodyLayers(art,rig,bare,shirt);
 const shoulder=bare?rig.bareShoulder:rig.shoulder;
 let target=rig.rest,tilt=0,glass=null;
 if(drink){
   glass=friendGlass(drink.key);
   const raised=drink.transfer===undefined?smooth((drink.age-glassGripAt)/(glassAtMouth-glassGripAt))*
     (1-smooth((drink.age-glassLowerAt)/(glassOnTable-glassLowerAt))):0;
   const reach=drink.held?0:smooth(drink.age/glassGripAt)*(1-smooth((drink.age-glassOnTable)/.30));
   const [dx,dy]=drink.spot;
   const feet=seat?seatedFootOffset(height):0;
   const gripX=((dx+2)*facing-left)/sx;
   const gripY=((dy+3-feet)/(seat?seatedScale:1)-top)/sy;
   const carry=[rig.rest[0]+5,rig.rest[1]-8];
   const low=drink.transfer!==undefined?[mix(carry[0],gripX,drink.transfer),mix(carry[1],gripY,drink.transfer)]:
     drink.held?carry:[mix(rig.rest[0],gripX,reach),mix(rig.rest[1],gripY,reach)];
   // The open end of the glass tilts toward the actor. The near rim meets the lips.
   tilt=-.86*smooth((raised-.42)/.58);
   const sipGrip=friendPropGrip(rig.mouth,glass.rim,tilt,sx,sy);
   target=[mix(low[0],sipGrip[0],raised),mix(low[1],sipGrip[1],raised)];
 }else if(friendType==='smoke'){
   const first=smooth((age-.19)/.38)*(1-smooth((age-1.1)/.42));
   const second=smooth((age-2.65)/.42)*(1-smooth((age-3.51)/.37));
   const lift=Math.max(first,second);
   tilt=mix(-.43,.10,lift);
   // The filter connects to the lips. The lit end stays away from the face.
   const lipGrip=friendPropGrip(rig.mouth,[-1.55,0],tilt,sx,sy);
   target=[mix(rig.rest[0]+5,lipGrip[0],lift),mix(rig.rest[1]-9,lipGrip[1],lift)];
 }else if(friendType==='talk'){
   const reach=smooth(age/.42)*(1-smooth((age-3.5)/.7));
   const beat=Math.sin(age*7.6)*.5+.5;
   target=[mix(rig.rest[0],w-5+beat*6,reach),mix(rig.rest[1],42-beat*9,reach)];
 }else if(shirt){
   const up=smooth(phase/.57), down=smooth((phase-.59)/.41);
   target=[mix(10,12,up)-down*7,mix(54,15,up)+down*40];
 }else if(friendType==='walk'){
   const stride=Math.sin(age*12);
   target=[rig.rest[0]+stride*9,rig.rest[1]-Math.abs(stride)*2];
 }else if(pose.row!==0){
   target=[rig.mouth[0]-3,rig.mouth[1]+4];
 }
 ctx.save();
 ctx.translate(left,top);ctx.scale(sx,sy);
 if(friendType==='walk'&&!seat){
   ctx.drawImage(base,0,0,w,76,0,0,w,76);
   const step=Math.sin(age*12),half=Math.round(w*.52);
   ctx.drawImage(base,0,76,half,32,step*2,76,half,32-Math.max(0,step)*3);
   ctx.drawImage(base,half,76,w-half,32,half-step*2,76,w-half,32+Math.min(0,step)*3);
 }else ctx.drawImage(base,0,0);
 let farHand=null;
 if(shirt)farHand=paintFriendArm(rig,[w-7,31],[w-target[0]-2,target[1]+2],1,farSleeve);
 const hand=paintFriendArm(rig,shoulder,target,-1,sleeve);
 if(friendType==='talk'&&target[1]<53){
   const [x,y]=hand;
   const [shade,skin,light]=rig.skin;
   oval(x+2,y-.5,3.8,2.4,skin);
   line([[x+2,y-1],[x+5,y-3]],light,1.3);
   line([[x+4,y+1],[x+6,y+.5]],shade,.9);
 }
 if(farHand&&phase<.97)drawFriendShirt([mix(hand[0],farHand[0],.5),Math.min(hand[1],farHand[1])-1],phase);
 ctx.restore();
 const x=left+hand[0]*sx,y=top+hand[1]*sy;
 if(drink&&(drink.held||glassIsHeld(drink.age))){
   ctx.save();ctx.translate(x,y);ctx.rotate(tilt);
   drinkSprite(drink.key,...glass.origin,glassLevel(drink));
   if(tilt<-.25){
     oval(...glass.center,glass.radius,.55,'#ded4be');
     oval(...glass.center,glass.radius*.75,.32,'#514038');
   }
   oval(-.45,.15,.65,.38,rig.skin[1]);
   ctx.restore();
 }else if(friendType==='smoke')friendSmokeDraw(x,y,tilt,age);
 else if(!shirt)pose.prop?.(x,y);
}
