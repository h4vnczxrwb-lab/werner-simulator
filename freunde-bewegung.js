'use strict';

const mundiBriefArt=new Image();
mundiBriefArt.src='./raymundo-slip.png';
const friendShirtDuration=1.65;
const friendRig={
 Kai:{shoulder:[6,37],bareShoulder:[6,33],rest:[7,63],mouth:[21,17],width:8.2,
   cut:[[34,10],[44,10],[50,8],[66,10],[69,10]],skin:['#8e4d32','#c08055','#e1a071']},
 Raymundo:{shoulder:[7,39],bareShoulder:[6,33],rest:[9,64],mouth:[26,17],width:11,
   cut:[[36,12],[44,12],[55,11],[65,13],[70,13]],skin:['#8e472d','#c2754c','#e49a6d']},
};
const friendBodyCache=new WeakMap();

function friendUpperBody(art,rig,bare,both){
 const key=Number(bare)+2*Number(both);
 let variants=friendBodyCache.get(art);
 if(!variants){variants=new Map();friendBodyCache.set(art,variants);}
 if(variants.has(key))return variants.get(key);
 const layer=document.createElement('canvas');
 layer.width=art.naturalWidth;layer.height=art.naturalHeight;
 const g=layer.getContext('2d');
 g.drawImage(art,0,0);
 const edge=bare?[[30,9],[41,11],[48,9],[54,8],[66,9],[70,9]]:rig.cut;
 g.globalCompositeOperation='destination-out';
 g.beginPath();
 g.moveTo(0,edge[0][0]);
 for(const [y,x] of edge)g.lineTo(x,y);
 g.lineTo(0,edge.at(-1)[0]);g.closePath();g.fill();
 if(both){
   const w=layer.width;
   g.beginPath();g.moveTo(w,36);g.lineTo(w-7,37);g.lineTo(w-8,43);
   g.lineTo(w-7,56);g.lineTo(w-7,69);g.lineTo(w,69);g.closePath();g.fill();
 }
 variants.set(key,layer);
 return layer;
}

function friendArmBand(from,to,start,end,main,light){
 const dx=to[0]-from[0],dy=to[1]-from[1];
 const length=Math.hypot(dx,dy);
 if(length<.1)return;
 const nx=-dy/length,ny=dx/length;
 const shape=(inside,outside,color)=>{
   ctx.fillStyle=color;
   ctx.beginPath();
   ctx.moveTo(from[0]+nx*start*inside,from[1]+ny*start*inside);
   ctx.lineTo(to[0]+nx*end*inside,to[1]+ny*end*inside);
   ctx.lineTo(to[0]+nx*end*outside,to[1]+ny*end*outside);
   ctx.lineTo(from[0]+nx*start*outside,from[1]+ny*start*outside);
   ctx.closePath();ctx.fill();
 };
 shape(-.5,.5,main);
 shape(-.36,.1,light);
}

function paintFriendArm(rig,shoulder,target,side){
 const hand=withinReach(shoulder,target,35);
 const elbow=boundedElbow(shoulder,hand,108,side);
 const [shade,skin,light]=rig.skin, w=rig.width;
 oval(...shoulder,w*.47,w*.43,skin);
 friendArmBand(shoulder,elbow,w,w*.77,skin,light);
 oval(...elbow,w*.39,w*.37,skin);
 friendArmBand(elbow,hand,w*.82,w*.62,shade,skin);
 oval(...hand,w*.33,w*.30,shade);
 oval(hand[0]-.4,hand[1]-.65,w*.25,w*.22,skin);
 oval(hand[0]-.7,hand[1]-1,w*.15,w*.12,light);
 return hand;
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
 const rig=friendRig[name], {drink,friendType,age,phase}=pose;
 const shirt=friendType==='shirt';
 const w=art.naturalWidth;
 const sx=width/w,sy=height/108;
 const base=friendUpperBody(art,rig,bare,shirt);
 const shoulder=bare?rig.bareShoulder:rig.shoulder;
 let target=rig.rest, tilt=0;
 if(drink){
   const raised=smooth((drink.age-glassGripAt)/(glassAtMouth-glassGripAt))*
     (1-smooth((drink.age-glassLowerAt)/(glassOnTable-glassLowerAt)));
   const reach=drink.held?0:smooth(drink.age/glassGripAt)*(1-smooth((drink.age-glassOnTable)/.30));
   const [dx,dy]=drink.spot;
   const feet=seat?seatedFootOffset(height):0;
   const gripX=((dx+2)*facing-left)/sx;
   const gripY=((dy+3-feet)/(seat?seatedScale:1)-top)/sy;
   const low=drink.held?[rig.rest[0]+5,rig.rest[1]-8]:[mix(rig.rest[0],gripX,reach),mix(rig.rest[1],gripY,reach)];
   tilt=.62*smooth((raised-.55)/.45);
   const lipX=-2*Math.cos(.62)+3*Math.sin(.62),lipY=-2*Math.sin(.62)-3*Math.cos(.62);
   target=[mix(low[0],rig.mouth[0]-lipX/sx,raised),mix(low[1],rig.mouth[1]-lipY/sy,raised)];
 }else if(friendType==='smoke'){
   const first=smooth((age-.18)/.40)*(1-smooth((age-1.10)/.42));
   const second=smooth((age-2.65)/.42)*(1-smooth((age-3.52)/.36));
   const lift=Math.max(first,second);
   target=[mix(rig.rest[0]+5,rig.mouth[0]-6,lift),mix(rig.rest[1]-9,rig.mouth[1]+1,lift)];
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
 if(shirt)farHand=paintFriendArm(rig,[w-7,39],[w-target[0]-2,target[1]+2],1);
 const hand=paintFriendArm(rig,shoulder,target,-1);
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
   drinkSprite(drink.key,-2,-3,glassLevel(drink));
   box(-.8,0,1.7,1.2,rig.skin[2]);
   ctx.restore();
 }else if(friendType==='smoke')drawHeldCigarette(x,y,age);
 else if(!shirt)pose.prop?.(x,y);
}
