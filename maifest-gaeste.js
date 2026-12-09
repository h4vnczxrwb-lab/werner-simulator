'use strict';

const mayVisitorCanvas=document.querySelector('#bushalle-fest-crowd');
const mayVisitorPaint=mayVisitorCanvas.getContext('2d');
const mayVisitorMotion=matchMedia('(prefers-reduced-motion: reduce)');
let mayVisitorFrame=0,mayVisitorSince=null,mayVisitors=null,mayVisibleGuests=[];

// Booth paths start off-screen, then pass the spot where customers pause with their prize.
const mayVisitorGroups=[
 {wait:6,activity:'booth',paths:[
   [[204,630],[163,494],[104,478],[57,484]],
   [[263,630],[182,493],[120,456],[76,467]],
   [[159,630],[119,513],[86,491],[36,491]],
 ]},
 {wait:6,activity:'swing',paths:[
   [[292,341],[241,349],[216,352],[201,350]],
   [[223,362],[208,369],[183,367],[173,355]],
   [[276,367],[265,364],[241,357],[226,352]],
 ]},
 {wait:5,activity:'bar',paths:[
   [[406,349],[445,324],[473,310],[482,291]],
   [[419,386],[448,338],[473,309],[488,292]],
   [[430,414],[447,354],[470,315],[480,289]],
 ]},
];
const mayBoothGuestAim=[[18,396],[40,396],[11,402]];
const mayBoothGuestResults=[
 'blume','daneben','schraubenzieher','blume','sekt','schraubenzieher','daneben','blume',
 'schraubenzieher','blume','sekt','baer','schraubenzieher','daneben','blume','schraubenzieher',
];
const mayRideOperatorSpot={x:262,y:355};

function createMayVisitors(){
  return mayVisitorGroups.flatMap(({wait,activity,paths},group)=>paths.map((path,i)=>{
  const pace=activity==='bar'?22:18;
  if(activity==='booth')return festivalBoothVisit(path,pace,i,[5,9,15][i],-1,mayBoothGuestAim[i]);
  const toward=walkPlan(path,pace);
  const away=walkPlan(path.slice().reverse(),pace);
  return {toward,away,wait,activity,look:1,
    offset:activity==='bar'?[2,8,7,9,10,4][i]:1+i*3.1,
    sprite:(i+group*3)%8,drink:['beer','asbach','wine','whiteWine','bratwurst','wine'][i]};
 }));
}
const mayVisitorHangouts=[
 {sprite:6,x:600,y:440,face:-1,drink:'wine'},
 {sprite:4,x:569,y:435,face:1,drink:'whiteWine'},
 {sprite:2,x:498,y:414,face:-1,drink:'asbach'},
 {sprite:7,x:467,y:429,face:1,drink:'beer'},
 {sprite:5,x:423,y:482,face:-1,drink:'beer'},
 {sprite:3,x:395,y:477,face:1,drink:'wine'},
];
const mayVisitorFriends=[
 ['Patrick',347,381],['Manu',377,384],['Idde',398,406],['Elleg',335,422],
 ['Hogan',615,343],['Raymundo',642,360],['Kai',321,366],['Michael',313,389],
 ['Holger',126,429],['Toady',150,455],
];

// Calibrate against the hall entrance and the foreground booth at street level.
function festivalProjectedHeight(referenceHeight,{name,sprite}={}){
 const nativeHeight=name?spriteHeight(name):kerbGuests[sprite]?.height??43;
 return Math.round(referenceHeight*nativeHeight/43);
}
function mayFestGuestHeight(footY,guest){
 return festivalProjectedHeight(38+(Math.min(footY,495)-272)*.32,guest);
}

function showMayFestVisitors(visible){
 mayVisitorCanvas.hidden=!visible;
 if(!visible){
   cancelAnimationFrame(mayVisitorFrame);
   mayVisitorFrame=0;
   mayVisitorSince=null;
   mayVisibleGuests=[];
   return;
 }
 mayVisitors??=createMayVisitors();
 if(!mayVisitorFrame)mayVisitorFrame=requestAnimationFrame(paintMayFestVisitors);
}

const festivalDrinkWalks=new WeakMap();
const festivalDrinkInterval=sipDuration+.7;
const emptyFestivalGlass={age:0,level:0,left:0};
const fullFestivalGlass={age:0,level:1,left:1};
function festivalGlassKey(type){return {wine:'rotwein',whiteWine:'weisswein'}[type]??type;}
function festivalGlassDuration(type){
 return (drinkSips[festivalGlassKey(type)]??1)*festivalDrinkInterval;
}
function festivalGlassFrame(type,time){
 const count=drinkSips[festivalGlassKey(type)]??1;
 if(time<0)return fullFestivalGlass;
 if(time>=count*festivalDrinkInterval)return emptyFestivalGlass;
 const index=Math.floor(time/festivalDrinkInterval);
 const age=time-index*festivalDrinkInterval;
 return {age,level:(count-index)/count,left:(count-index-1)/count};
}
function festivalWalkFace(plan,progress,fallback){
 const distance=Math.min(1,Math.max(0,progress))*plan.length;
 for(let i=1;i<plan.points.length;i++){
   const dx=plan.points[i].pos[0]-plan.points[i-1].pos[0];
   if(dx)fallback=Math.sign(dx);
   if(plan.points[i].length>distance)break;
 }
 return fallback;
}
function festivalDrinkGuest(guest,time,path,speed,index){
 let plan=festivalDrinkWalks.get(guest);
 if(!plan){
   plan={to:walkPlan(path,speed),back:walkPlan(path.slice().reverse(),speed)};
   festivalDrinkWalks.set(guest,plan);
 }
 const meal=guest.drink==='bratwurst';
 const dwell=meal?9:festivalGlassDuration(guest.drink)+2;
 const service=2.2;
 const cycle=dwell+plan.to.duration+service+plan.back.duration;
 const elapsed=time+index*3.1;
 const age=elapsed%cycle;
 if(age<dwell)return {...guest,drink:meal&&age>=5.4?null:guest.drink,biteAge:meal?age:null,
   drinkFrame:meal?null:festivalGlassFrame(guest.drink,age-1)};
 const journey=age-dwell;
 const returning=journey>=plan.to.duration+service;
 const atBar=!returning&&journey>=plan.to.duration;
 const route=returning?plan.back:plan.to;
 const progress=(returning?journey-plan.to.duration-service:journey)/route.duration;
 const [x,y]=along(route,progress);
 return {...guest,x,y,walking:!atBar,face:festivalWalkFace(route,progress,guest.face),
   drink:atBar||meal&&!returning?null:guest.drink,biteAge:meal?0:null,
   serviceOrder:guest.drink,serviceAge:journey-plan.to.duration,serviceLap:Math.floor(elapsed/cycle),
   drinkFrame:returning?fullFestivalGlass:emptyFestivalGlass};
}
const festivalBoothSprites=[[0,3,6],[1,4,7],[2,5]];
function festivalBoothVisit(path,pace,lane,offset,look,aim){
 const approach=walkPlan(path,pace);
 const exitPath=path.slice().reverse();
 const stepBack=walkPlan(exitPath.slice(0,2),pace);
 const exit=walkPlan(exitPath.slice(1),pace);
 return {activity:'booth',approach,stepBack,exit,lane,offset,look,aim};
}
function festivalBoothVisitorAt(visit,t){
 const {approach,stepBack,exit,lane,offset,look,aim}=visit;
 const elapsed=t-offset;
 if(elapsed<0)return {hidden:true};
 const shootTime=5.6,lingerTime=10;
 const roundEnd=approach.duration+shootTime;
 const lingerStart=roundEnd+stepBack.duration;
 const exitStart=lingerStart+lingerTime;
 const visitEnd=exitStart+exit.duration;
 const cycle=visitEnd+2.8+lane*.8;
 const lap=Math.floor(elapsed/cycle);
 const age=elapsed%cycle;
 if(age>=visitEnd)return {hidden:true};
 const pool=festivalBoothSprites[lane];
 const sprite=pool[lap%pool.length];
 const roundAge=age-roundEnd;
 const rest=age-lingerStart;
 const playing=age>=approach.duration&&roundAge<0;
 const plan=roundAge<0?approach:rest<0?stepBack:rest<lingerTime?null:exit;
 const progress=plan?(age-(plan===approach?0:plan===stepBack?roundEnd:exitStart))/plan.duration:0;
 const [x,y]=plan?along(plan,progress):exit.points[0].pos;
 const walking=Boolean(plan)&&progress<1;
 const result=roundAge>=0?mayBoothGuestResults[(lap*3+lane)%mayBoothGuestResults.length]:null;
 const prize=result&&result!=='daneben'?result:null;
 const offer=prize&&!walking&&mayBoothSave().guestPrizeDays[prize]!==ledger.day?prize:null;
 const drink=result==='daneben'&&rest>=0&&rest<8?'beer':null;
 const face=walking?festivalWalkFace(plan,progress,roundAge<0?look:-look):look;
 return {x,y,sprite,aim,walking,playing,prize,offer,result,rest,drink,face,roundAge,
   boothVisitor:true,roundId:lane+':'+lap,drinkFrame:drink?festivalGlassFrame(drink,rest-1):null};
}
function mayVisitorAt(guest,t){
 if(guest.activity==='booth')return festivalBoothVisitorAt(guest,t);
 const {toward,away,wait,offset,activity,sprite,drink,look}=guest;
 const barDrink=activity==='bar'&&drink!=='bratwurst';
 const resting=barDrink?festivalGlassDuration(drink)+2:7;
 const span=toward.duration+away.duration+wait+resting;
 const age=(t+offset)%span;
 const returning=age>=toward.duration+wait;
 const plan=returning?away:toward;
 const progress=(age-(returning?toward.duration+wait:0))/plan.duration;
 const [x,y]=along(plan,progress);
 const walking=progress<1;
 const rest=age-toward.duration-wait-away.duration;
 const biteAge=returning&&drink==='bratwurst'?rest:null;
 return {x,y,sprite,walking,biteAge,rest,face:festivalWalkFace(plan,progress,returning?-look:look),
   hidden:activity==='bar'&&!returning&&!walking,
   drink:barDrink?returning||walking?drink:null:activity==='bar'&&returning&&biteAge<5.4?drink:null,
   drinkFrame:barDrink?returning?festivalGlassFrame(drink,rest-1):emptyFestivalGlass:null};
}

function paintMayVisitorBratwurst(p,x,y,ratio,raised,bitten){
 p.save();
 p.translate(x,y);
 p.scale(ratio,ratio);
 p.rotate(raised?-.36:-.15);
 const left=bitten?-2:-8;
 mayPrizeShape(p,'#603629',[[left-2,1],[left-2,-2],[left,-5],[2,-6],[8,-5],[11,-2],[10,2],[7,4],[left+2,4]]);
 mayPrizeShape(p,'#c38653',[[left,-2],[left+2,-5],[3,-5],[8,-4],[9,-1],[7,0],[left,1]]);
 mayPrizeShape(p,'#edc180',[[left+1,-2],[left+3,-4],[4,-4],[7,-3],[5,-2],[left+2,-1]]);
 mayPrizeShape(p,'#8e4a32',[[left-1,0],[left+1,-1],[8,-1],[11,-2],[12,0],[10,2],[left+1,3]]);
 mayPrizeShape(p,'#e1a868',[[left,2],[6,1],[9,2],[7,4],[left+2,4]]);
 p.restore();
}
const mayWineGlass={rim:-6,width:4.5,bowl:3,foot:7,base:2.8};
const maySektFlute={rim:-8,width:1.55,bowl:2.7,foot:7.6,base:1.75};
function mayStemGlass(type){return type==='sekt'?maySektFlute:mayWineGlass;}
function paintMayVisitorDrink(p,type,x,y,scale,level=1){
 if(type==='radler'){
   p.save();
   p.translate(x,y);
   p.scale(scale,scale);
   mayVisitorPixels(p,'#c7c9b9',[[-2,-6,4,8],[-1,2,2,1]]);
   mayVisitorPixels(p,'#a8b7b2',[[-1.45,-5.5,2.9,6.6]]);
   if(level>0){
     const top=1-level*6;
     mayVisitorPixels(p,'#e6c459',[[-1.4,top,2.8,1-top]]);
     mayVisitorPixels(p,'#f9eabc',[[-1.4,top,2.8,.7]]);
   }
   mayVisitorPixels(p,'#e8e4c8',[[-1.8,-5.2,.5,6.4]]);
   p.restore();
   return;
 }
 if(type!=='wine'&&type!=='whiteWine'&&type!=='sekt'){
   withPaintContext(p,()=>{
     p.translate(Math.round(x),Math.round(y));
     p.scale(scale,scale);
     drinkSprite(type,-2,-2,level);
   });
   return;
 }
 p.save();
 p.translate(x,y);
 p.scale(scale,scale);
 const white=type!=='wine';
 const {rim,width,bowl,foot,base}=mayStemGlass(type);
 p.beginPath();
 p.moveTo(-width,rim);
 p.lineTo(width,rim);
 p.bezierCurveTo(width*1.04,rim+(bowl-rim)*.47,width*.73,bowl-.45,0,bowl);
 p.bezierCurveTo(-width*.73,bowl-.45,-width*1.04,rim+(bowl-rim)*.47,-width,rim);
 p.closePath();
 p.fillStyle='#bad0cd40';
 p.fill();
 p.save();
 p.clip();
 if(level>0){
   const fillTop=bowl-(bowl-rim)*.72*Math.min(1,level);
   mayVisitorPixels(p,white?'#ca9d57':'#672339',[[-width,fillTop,width*2,bowl-fillTop]]);
   mayVisitorPixels(p,white?'#eed091':'#b46371',[[-width,fillTop,width*2,.65]]);
 }
 p.restore();
 p.strokeStyle='#c9c4ad';
 p.lineWidth=.72;
 p.stroke();
 mayVisitorPixels(p,'#c9c4ad',[[-.34,bowl,.68,foot-bowl],[-base,foot,base*2,.65],[-width+.55,rim+1.6,.38,3]]);
 p.restore();
}
function mayVisitorPixels(p,color,rects){
 p.fillStyle=color;
 for(const rect of rects)p.fillRect(...rect);
}

function paintMayElekShot(p,height,shot){
 const elapsed=performance.now()-shot.start;
 const sinceShot=elapsed-mayElekAimTime;
 const recoil=mayVisitorMotion.matches?0:Math.max(0,1-Math.abs(sinceShot-50)/130);
 const scale=height/108;
 p.save();
 // The existing raised hand faces the stall. Keep the prop fixed to that hand.
 p.scale(scale,scale);
 p.transform(1,0,-recoil*.036,1,0,0);
 p.drawImage(ellegPoseArt,0,108,48,108,-24,-108,48,108);
 p.translate(10,-86);
 p.rotate(.12);
 paintMayBoothRifle(p,sinceShot>=0&&sinceShot<145);
 p.restore();
}
function paintMayBoothRifle(p,flash){
 // The stock extends behind the grip to Elleg's shoulder, and the barrel
 // projects well beyond the wooden fore-end so the silhouette reads at phone size.
 mayVisitorPixels(p,'#2d2222',[[-19,-1,6,9],[-14,-3,20,9],[5,-4,23,7],[25,-5,24,4]]);
 mayVisitorPixels(p,'#75452f',[[-18,1,6,6],[-13,-1,14,7],[0,-2,26,4],[12,2,13,2]]);
 mayVisitorPixels(p,'#ba814d',[[-17,1,6,2],[-11,0,13,2],[9,-1,15,2]]);
 mayVisitorPixels(p,'#4e4b47',[[22,-5,27,3],[47,-6,3,4],[4,-5,10,3]]);
 mayVisitorPixels(p,'#c9ba9d',[[24,-5,23,1]]);
 mayVisitorPixels(p,'#d7ad91',[[-1,0,4,4]]);
 if(flash&&!mayVisitorMotion.matches){
   mayVisitorPixels(p,'#e6b66e',[[50,-6,6,5],[54,-5,5,2]]);
   mayVisitorPixels(p,'#ffe7aa',[[50,-5,4,3]]);
 }
}
function paintMayElekTarget(p,shot){
 const elapsed=performance.now()-shot.start-mayElekAimTime;
 if(elapsed<0||elapsed>620)return;
 const x=shot.target==='rose'?35:55;
 const y=390;
 const drop=mayVisitorMotion.matches?0:Math.round(Math.min(1,elapsed/620)*16);
 const color=shot.target==='rose'?'#d45656':'#b8b2a1';
 p.save();
 p.globalAlpha=1-Math.max(0,elapsed-290)/330;
 mayVisitorPixels(p,color,[[x-3,y-2+drop,5,4],[x-1,y+2+drop,2,5]]);
 p.restore();
}

function paintMayGuestPrize(p,prize,x,y,ratio,pour=0,skin){
 p.save();
 p.translate(x,y);
 p.scale(ratio,ratio);
 if(prize==='schraubenzieher'){
   p.rotate(.29);
   paintMayPrizeScrewdriver(p);
   if(skin)withPaintContext(p,()=>drawGlassFingerGrip(108,1,skin));
 }else if(prize==='blume'){
   p.rotate(.37);
   paintMayPrizeRose(p);
 }else{
   const bottle=prize==='sekt';
   const image=bottle?mayBoothSektAsset:mayBoothBearAsset;
   const height=bottle?33:27;
   if(image.naturalWidth){
     const width=height*image.naturalWidth/image.naturalHeight;
     if(bottle)p.rotate(pour*1.36);
     p.drawImage(image,-width/2,bottle?-25:-20,width,height);
   }
 }
 p.restore();
}
function kerbBoothRiflePose(shoulder,aim,height){
 const [dx,dy]=aim.map((value,index)=>value-shoulder[index]);
 const barrelLength=Math.hypot(69,-5);
 const scale=Math.min(height/120,(Math.hypot(dx,dy)-1.4)/barrelLength);
 const angle=Math.atan2(dy,dx)-Math.atan2(-5,69);
 const point=(x,y)=>rotateSipPoint([(x+19)*scale,(y-1)*scale],angle)
   .map((value,index)=>value+shoulder[index]);
 return {angle,scale,point};
}
// Inner arm edges by row in the original 24 × 48 atlas. The wrists
// curve in toward the trousers, so a single column leaves fingers on the body.
const festivalArmEdges=[
 [[19,8,17],[24,8,17],[30,8,17]],
 [[18,8,17],[23,8,16],[30,9,16]],
 [[18,8,17],[24,8,16],[30,8,17]],
 [[19,8,17],[25,8,17],[30,9,17]],
 [[21,8,17],[25,8,17],[30,9,17]],
 [[19,8,17],[25,8,17],[30,9,18]],
 [[19,8,17],[24,9,16],[30,9,16]],
 [[22,8,17],[25,8,16],[30,8,16]],
];
function festivalGuestModel(sprite){
 const edges=festivalArmEdges[kerbGuestSpriteIndex(sprite)];
 const end=edges.at(-1)[0];
 return seatedStandingSprite(kerbGuestArt,kerbGuestCell(sprite),kerbGuests[sprite].name,
   [.27,.49,(end-2)/48,8/24,17/24,edges]);
}
function festivalGuestBody(p,model,height){
 const scale=height/model.height;
 const width=model.width*scale,left=-model.center*scale,top=-height;
 const shoulders=model.arms.map(({points:[joint]})=>[joint[0]*scale+left,joint[1]*scale+top]);
 for(const leg of model.legs)p.drawImage(leg.layer,left,top,width,height);
 return {scale,width,left,top,shoulders};
}
const festivalGripSkins=new WeakMap();
function festivalGripSkin(model){
 if(!model)return;
 if(festivalGripSkins.has(model))return festivalGripSkins.get(model);
 const arm=model.arms[0];
 const [x,y]=arm.points.at(-1);
 const left=Math.max(0,Math.floor(x)-3),top=Math.max(0,Math.floor(y)-2);
 const pixels=arm.layer.getContext('2d').getImageData(left,top,
   Math.min(7,model.width-left),Math.min(5,model.height-top)).data;
 const colors=[];
 for(let i=0;i<pixels.length;i+=4){
   const [r,g,b,a]=pixels.subarray(i,i+4);
   if(a>180&&r>g+15&&g>b+7&&r>=100)colors.push([r,g,b]);
 }
 colors.sort((a,b)=>a[0]-b[0]);
 const skin=colors.length?[.2,.5,.8].map(q=>'rgb('+colors[Math.floor((colors.length-1)*q)].join(',')+')'):undefined;
 festivalGripSkins.set(model,skin);
 return skin;
}
function paintFestivalGuestGlass(p,name,model,height,drink,sprite){
 if(!model)return;
 withPaintContext(p,()=>{
   const {scale,width,left,top,shoulders}=festivalGuestBody(p,model,height);
   const shoulder=shoulders[0];
   const rest=[shoulder[0]+height*.13,shoulder[1]+height*.24];
   const view={...sipView(null,height,1),shoulder,armSide:1,rest,fixedJoints:true};
   const mouth=[left+model.width*.625*scale,top+model.height/6*scale];
   const pose=sipArmPose(drink,height,view,mouth);
   const detailedFace=sprite!==undefined&&kerbPoseArt.naturalWidth;
   p.save();
   if(detailedFace)clipFestivalBody(p,height);
   p.transform(...pose.lean);
   p.drawImage(model.arms[1].layer,left,top,width,height);
   paintSeatedUpperBody(model,[left,top,width,model.torsoEnd*scale],name,false,false);
   p.restore();
   if(detailedFace)paintFestivalFace(p,sprite,height);
   drawSippingArm(null,height,{...drink,fingerGrip:false},pose);
   paintSeatedArm(model.arms[0],model,pose.shoulder,pose.elbow,pose.hand,scale);
 });
}
function paintKerbBoothShooter(p,guest,height,face){
 const {sprite,aim,roundAge,x,y}=guest;
 const name=kerbGuests[sprite].name;
 // The drinking atlas already has a bent arm across the waist. The neutral
 // standing atlas provides two complete arms and a torso free of hands.
 const model=festivalGuestModel(sprite);
 if(!model)return;
 withPaintContext(p,()=>{
   const {scale,width,left,top,shoulders}=festivalGuestBody(p,model,height);
   const stock=[shoulders[0][0]+1,shoulders[0][1]-.7];
   const {angle,scale:rifleScale,point}=kerbBoothRiflePose(stock,[(aim[0]-x)*face,aim[1]-y],height);
   const hands=[point(0,1.5),point(18,1.5)];
   const elbows=shoulders.map((shoulder,index)=>fixedArmJoints(shoulder,hands[index],height,1).elbow);
   p.save();
   if(kerbPoseArt.naturalWidth)clipFestivalBody(p,height);
   paintSeatedUpperBody(model,[left,top,width,model.torsoEnd*scale],name,false,false);
   p.restore();
   if(kerbPoseArt.naturalWidth)paintFestivalFace(p,sprite,height);
   const [px,py]=point(0,0);
   p.save();
   p.translate(px,py);
   p.rotate(angle);
   p.scale(rifleScale,rifleScale);
   paintMayBoothRifle(p,roundAge>=-.24&&roundAge<-.10);
   p.restore();
   for(const index of [1,0]){
     paintSeatedArm(model.arms[index],model,shoulders[index],elbows[index],hands[index],scale);
   }
 });
}
function paintFestivalWalk(p,model,height,time,drink,prize=null,food=null,walking=true,pour=0){
 if(!model)return;
 const stride=!walking||mayVisitorMotion.matches?0:Math.sin(time*7.7);
 withPaintContext(p,()=>{
   const carry=drink?hand=>drawSippingArm(null,height,{...drink,fingerGrip:false},{side:1,hand,tilt:0,gripped:true}):
     prize?hand=>paintMayGuestPrize(p,prize,...hand,height/108,pour):
     food==='bratwurst'?hand=>paintMayVisitorBratwurst(p,...hand,height/90,false,false):null;
   paintEveningWalkModel(model,height,stride,p,carry);
 });
}
const festivalFaceRows=26;
function clipFestivalBody(p,height){
 const neckY=-height+festivalFaceRows*height/108;
 p.beginPath();
 p.rect(-2*height,neckY,4*height,2*height);
 p.clip();
}
function paintFestivalFace(p,sprite,height){
 const scale=height/108;
 const column=kerbGuestSpriteIndex(sprite);
 p.drawImage(kerbPoseArt,column*48,0,48,festivalFaceRows,
   -24*scale,-height,48*scale,festivalFaceRows*scale);
}
function paintMayVisitor(p,guest,t){
 const {x,y,walking=false,sprite,name,drink,playing,biteAge,prize,rest,aim,face}=guest;
 const height=guest.height??Math.round(36+(y-280)*.14);
 const art=name?characterArt[name]:kerbGuestArt;
 if(!art?.naturalWidth)return;
 const [sx,sy,sw,sh]=name?[0,0,art.naturalWidth,art.naturalHeight]:kerbGuestCell(sprite);
 const width=Math.round(height*sw/sh);
 p.fillStyle='#26202e66';
 p.beginPath();
 p.ellipse(Math.round(x),Math.round(y),height*.16,3,0,0,Math.PI*2);
 p.fill();
 p.save();
 p.translate(x,y);
 const shootingFace=playing&&aim?Math.sign(aim[0]-x)||face:face;
 p.scale(shootingFace,1);
 const detailedFace=!name&&kerbPoseArt.naturalWidth;
 const aimedPose=playing&&aim&&guest.roundAge>=-2.8;
 const winnerSips=prize==='sekt'&&rest>=3.3&&rest<5.4;
 const glassType=winnerSips?'sekt':!prize&&drink!=='bratwurst'?drink:null;
 const drinking=glassType&&!playing&&!walking;
 const posed=!walking&&!(playing&&aim)&&Boolean(drink||prize||playing)&&!drinking&&kerbPoseArt.naturalWidth;
 const jointed=guest.boothVisitor||guest.yardGuest;
 const separateFace=aimedPose||drinking||posed&&!jointed;
 p.save();
 if(detailedFace&&!separateFace)clipFestivalBody(p,height);
 if(guest.boothShot&&ellegPoseArt.naturalWidth){
   paintMayElekShot(p,height,guest.boothShot);
 }else if(walking||jointed&&!drinking&&!aimedPose){
   const model=name?seatedStandingSprite(art,null,name):festivalGuestModel(sprite);
   const level=guest.drinkFrame?.level??1;
   const carry=glassType?mayFestGlassDrink(festivalGlassKey(glassType),0,level,level):null;
   const nativeHeight=name?spriteHeight(name):kerbGuests[sprite].height;
   p.scale(height/nativeHeight,height/nativeHeight);
   const pour=prize==='sekt'&&!walking&&!mayVisitorMotion.matches?
     guest.pour??smooth((rest-.8)/.45)*(1-smooth((rest-2.25)/.45)):0;
   paintFestivalWalk(p,model,nativeHeight,t+(sprite??name.length)*.13,carry,prize,drink,walking,pour);
 }else if(playing&&aim&&kerbGuestArt.naturalWidth){
   if(guest.roundAge>=-2.8)paintKerbBoothShooter(p,guest,height,shootingFace);
   else p.drawImage(art,sx,sy,sw,sh,-Math.round(width/2),-height,width,height);
 }else if(glassType&&!playing){
   const originalName=name??kerbGuests[sprite].name;
   const standardHeight=name?spriteHeight(name):kerbGuests[sprite].height;
   const standardWidth=Math.round(standardHeight*sw/sh);
   const key=festivalGlassKey(glassType);
   const frame=winnerSips?festivalGlassFrame('sekt',rest-3.3):
     guest.toast!==undefined?festivalGlassFrame('sekt',guest.toast-2.6):guest.drinkFrame??fullFestivalGlass;
   const held=mayFestGlassDrink(key,mayVisitorMotion.matches||walking?0:frame.age,
     mayVisitorMotion.matches?frame.left:frame.level,frame.left);
   if(name&&armArtwork(art,null,name,false)){
     withPaintContext(p,()=>{
       p.scale(height/standardHeight,height/standardHeight);
       if(held.fingerGrip)held.gripSkin=festivalGripSkin(seatedStandingSprite(art,null,name));
       drawGlassSip(art,null,[-standardWidth/2,-standardHeight,standardWidth,standardHeight],
         originalName,standardHeight,held,sipView(null,standardHeight,face));
     });
   }else{
     withPaintContext(p,()=>{
       p.scale(height/standardHeight,height/standardHeight);
       paintFestivalGuestGlass(p,originalName,name?seatedStandingSprite(art,null,name):festivalGuestModel(sprite),standardHeight,held,sprite);
     });
   }
 }else if((drink||prize||playing)&&kerbPoseArt.naturalWidth){
   const column=kerbGuestSpriteIndex(sprite);
   const shotAge=(t+sprite*.74)%3.1;
   const bratwurst=drink==='bratwurst';
   const bite=bratwurst&&(biteAge>=1.15&&biteAge<2.2||biteAge>=3.3&&biteAge<4.2);
   const raised=playing&&(aim||shotAge<1.6)||bite;
   const row=raised?1:0;
   const ratio=height/108;
   p.save();
   if(detailedFace)clipFestivalBody(p,height);
   p.drawImage(kerbPoseArt,column*48,row*108,48,108,Math.round(-24*ratio),-height,Math.round(48*ratio),height);
   p.restore();
   if(detailedFace)paintFestivalFace(p,sprite,height);
   const [hx,hy]=kerbHands[column][row];
   if(prize){
     const pour=guest.pour??(prize==='sekt'&&!mayVisitorMotion.matches?smooth((rest-.8)/.45)*(1-smooth((rest-2.25)/.45)):0);
     const tool=prize==='schraubenzieher';
     paintMayGuestPrize(p,prize,hx*ratio+(tool?0:2),hy*ratio,ratio,pour,
       tool?festivalGripSkin(festivalGuestModel(sprite)):undefined);
   }else if(bratwurst)paintMayVisitorBratwurst(p,hx*ratio+3,hy*ratio-1,height/90,raised,biteAge>=2);
   if(playing){
     p.save();
     p.scale(ratio,ratio);
     p.translate(hx,hy);
     p.rotate(raised?.12:.49);
     paintMayBoothRifle(p,shotAge>=.78&&shotAge<.925);
     p.restore();
   }
 }else{
   p.drawImage(art,sx,sy,sw,sh,-Math.round(width/2),-height,width,height);
   if(guest.boothGift){
     paintMayGuestPrize(p,guest.boothGift==='rose'?'blume':'schraubenzieher',-8,-height*.49,height/108);
   }
 }
 p.restore();
 if(detailedFace&&!separateFace)paintFestivalFace(p,sprite,height);
 p.restore();
}

const maySwingSeats=[
 {straps:[[102,222,107,303],[119,222,123,303]],
   hull:[[97,298],[137,298],[134,315],[129,328],[110,329],[101,321]],footY:321,rider:1,period:1.55},
 {straps:[[162,224,168,300],[186,223,181,300]],
   hull:[[161,295],[201,297],[197,311],[192,324],[169,323],[164,316]],footY:317,rider:4,period:1.3},
];
function festivalSwingGrip([topX,topY,endX,endY],y){
 return [mix(topX,endX,(y-topY)/(endY-topY)),y];
}
function festivalSwingRiderX(rods,y,height){
 const gripY=y-height*.5;
 return (festivalSwingGrip(rods[0],gripY)[0]+festivalSwingGrip(rods[1],gripY)[0])/2;
}
function paintFestivalSwingRider(p,sprite,y,height,lean,rods){
 const model=festivalGuestModel(sprite);
 if(!model)return;
 const x=festivalSwingRiderX(rods,y,height);
 withPaintContext(p,()=>{
   p.translate(x,y);
   const {scale,width,left,top,shoulders}=festivalGuestBody(p,model,height);
   const hip=(model.hip-model.height)*scale;
   p.save();
   p.translate(-hip*lean,0);
   p.transform(1,0,lean,1,0,0);
   paintSeatedUpperBody(model,[left,top,width,model.torsoEnd*scale],kerbGuests[sprite].name,false,false);
   p.restore();
   for(const [index,[sx,sy]] of shoulders.entries()){
     const shoulder=[sx+(sy-hip)*lean,sy];
     // Each arm stays on its own side. At this grip height the elbow bends outward.
     const [gripX,gripY]=festivalSwingGrip(rods[index],y+sy+height*.275);
     const hand=[gripX-x,gripY-y];
     const {elbow,hand:wrist}=fixedArmJoints(shoulder,hand,height,index===0?1:-1);
     paintSeatedArm(model.arms[index],model,shoulder,elbow,wrist,scale);
   }
 });
}
function paintFestivalSwingBoats(p,t,art,seats,width,height,amplitude,guestHeight){
 if(!art.naturalWidth)return;
 const stroke=width/320;
 const patch=(points,draw)=>{
   p.save();
   p.beginPath();
   p.moveTo(...points[0]);
   for(const point of points.slice(1))p.lineTo(...point);
   p.closePath();
   p.clip();
   draw();
   p.restore();
 };
 for(const {straps,hull,footY,rider,period} of seats){
   const swing=Math.sin(t*period);
   const shift=Math.round(swing*amplitude);
   const rise=Math.round(-Math.abs(swing)*amplitude*.68);
   patch(hull,()=>p.drawImage(art,0,-14*stroke,width,height));
   const rods=straps.map(([x,y,endX,endY])=>[x,y,endX+shift,endY+rise]);
   for(const [index,[x,y,endX,endY]] of straps.entries()){
     patch([[x-stroke,y],[x+stroke,y],[endX+stroke,endY],[endX-stroke,endY]],
       ()=>p.drawImage(art,2.4*stroke,0,width,height));
     p.beginPath();
     p.strokeStyle='#e2bc7d';
     p.lineWidth=stroke;
     p.moveTo(x,y);
     p.lineTo(rods[index][2],rods[index][3]);
     p.stroke();
   }
   const projected=guestHeight(footY,{sprite:rider});
   paintFestivalSwingRider(p,rider,footY+rise,projected,-swing*.08,rods);
   p.save();
   p.translate(shift,rise);
   patch(hull,()=>p.drawImage(art,0,0,width,height));
   p.restore();
 }
}
// Foot positions in the swing photograph, before the rider's camera transform.
const maySwingCrowdPaths=[
 [[46,400],[101,378],[151,367],[191,354]],
 [[235,361],[221,369],[164,376],[98,404]],
 [[378,379],[310,375],[259,369],[215,352]],
 [[456,367],[498,373],[543,384],[593,393]],
 [[174,358],[190,370],[239,377],[288,391]],
 [[589,403],[541,388],[460,383],[413,372]],
 [[337,361],[378,372],[438,382],[481,395]],
 [[292,374],[320,385],[359,388],[403,395]],
];
let maySwingCrowdPlans=null;
function paintMaySwingCrowd(p,time){
 maySwingCrowdPlans??=maySwingCrowdPaths.map(path=>walkPlan(path,17));
 paintFestivalRideCrowd(p,time,maySwingCrowdPlans,mayFestGuestHeight);
}
function paintFestivalRideCrowd(p,time,plans,guestHeight){
 const guests=plans.map((plan,sprite)=>{
   const period=plan.duration+2.6;
   const age=(time+sprite*2.39)%(2*period);
   const coming=age<period;
   const elapsed=coming?age:age-period;
   const fraction=Math.min(1,elapsed/plan.duration);
   const progress=coming?fraction:1-fraction;
   const [x,y]=along(plan,progress);
   const [nextX]=along(plan,progress+(coming?.018:-.018));
   return {x,y,sprite,walking:fraction<1,face:nextX<x?-1:1,drink:!coming&&sprite%3===0?'beer':null};
 });
 guests.sort((a,b)=>a.y-b.y).forEach(guest=>paintMayVisitor(p,{...guest,height:guestHeight(guest.y,guest)},time));
}
function paintMayFestPlayer(p,t,placement=null){
 const name=playerName(),outfit=outdoorPlayerOutfit();
 const {art}=outfit;
 if(!art?.naturalWidth)return;
 const [x,y]=placement?[placement.x,placement.y]:
   villageWalkerPosition.map((position,index)=>position*(index?p.canvas.height:p.canvas.width)/100);
 const face=placement?.face??villageWalkerFacing;
 const height=spriteHeight(name);
 const width=Math.round(height*art.naturalWidth/art.naturalHeight);
 const scale=(placement?.height??mayFestGuestHeight(y,{name}))/height;
 const moving=placement?.walking??(!placement&&villageWalkFrame!==null);
 const drink=mayFestHeldDrink(t);
 withPaintContext(p,()=>{
   oval(x,y,7*scale,2.1*scale,'#2b252999');
   p.translate(x,y);
   p.scale(face*scale,scale);
   if(moving){
     const carry=drink?{...drink,age:0,level:glassLevel(drink)}:null;
     paintFestivalWalk(p,seatedStandingSprite(art,null,name),height,t,carry);
   }else if(drink){
     if(drink.fingerGrip)drink.gripSkin=festivalGripSkin(seatedStandingSprite(art,null,name));
     drawGlassSip(art,null,[-Math.round(width/2),-height,width,height],name,height,drink,
       sipView(null,height,face),art===shirtlessArt[name]);
   }else p.drawImage(art,-Math.round(width/2),-height,width,height);
   paintOutdoorKerbDetails(p,outfit,height,width,face);
 });
}
const mayRideOperatorArt=new Image();
mayRideOperatorArt.src='./kerb-rudi.webp';
function paintMayRideOperator(p,t,spot=mayRideOperatorSpot,height=mayFestGuestHeight(spot.y)){
 if(!mayRideOperatorArt.naturalWidth)return;
 const {x,y}=spot;
 const width=height*mayRideOperatorArt.naturalWidth/mayRideOperatorArt.naturalHeight;
 const sway=mayVisitorMotion.matches?0:Math.sin(t*1.6)*.6;
 p.save();
 p.fillStyle='#26202e66';
 p.beginPath();
 p.ellipse(x,y,width*.44,2,0,0,Math.PI*2);
 p.fill();
 p.drawImage(mayRideOperatorArt,x-width/2+sway,y-height,width,height);
 p.restore();
}
const mayBandMembers=[
 {x:507,y:280,sprite:3,instrument:'keyboard'},
 {x:532,y:284,sprite:4,instrument:'guitar'},
 {x:557,y:280,sprite:6,instrument:'drums'},
];
function paintMayHallBand(p,t){
 const beat=mayBandBeatTime(t);
 for(const {x,y,sprite,instrument} of mayBandMembers){
   const model=festivalGuestModel(sprite);
   if(!model)continue;
   const phase=beat+(instrument==='drums'?.22:instrument==='keyboard'?.08:0);
   const swing=mayVisitorMotion.matches?0:Math.sin(phase*Math.PI);
   const pulse=mayVisitorMotion.matches?0:Math.sin(phase*Math.PI*2);
   p.save();
   p.translate(x,y);
   const ratio=mayFestGuestHeight(y)/108;
   p.scale(ratio,ratio);
   p.fillStyle='#32232780';
   p.beginPath();
   p.ellipse(0,-1,22,4,0,0,Math.PI*2);
   p.fill();
   const {scale,width,left,top,shoulders}=festivalGuestBody(p,model,108);
   const nod=pulse*1.35;
   p.drawImage(model.torso,left,top+nod,width,108);
   let hands;
   if(instrument==='keyboard'){
     mayPrizeShape(p,'#51414a',[[-18,-57],[-14,-57],[17,-3],[12,-3]]);
     mayPrizeShape(p,'#51414a',[[18,-57],[22,-57],[-11,-3],[-16,-3]]);
     mayPrizeShape(p,'#2c252b',[[-24,-61],[-20,-71],[27,-71],[29,-62],[26,-57],[-24,-57]]);
     mayVisitorPixels(p,'#c5ad8b',[[-21,-68,46,5]]);
     for(let key=-18;key<24;key+=6)mayVisitorPixels(p,'#52434a',[[key,-68,2,4]]);
     hands=[[-11+2*swing,-68+2*pulse],[13+2*swing,-68-2*pulse]];
   }else if(instrument==='guitar'){
     const angle=-.39+swing*.045;
     const anchor=[-4,-59+nod];
     p.save();
     p.translate(...anchor);
     p.rotate(angle);
     mayPrizeShape(p,'#482b2d',[[-20,-8],[-14,-13],[-7,-11],[-3,-7],[5,-4],[34,-4],[40,-7],
       [42,-5],[41,1],[34,2],[6,2],[-1,7],[-8,10],[-17,8],[-21,3]]);
     mayPrizeShape(p,'#aa6a43',[[-17,-7],[-12,-11],[-6,-9],[-4,-3],[-4,1],[-3,5],[-9,8],[-16,6],[-19,2]]);
     mayVisitorPixels(p,'#dcb480',[[-14,-7,4,2],[-8,-3,4,5],[5,-3,30,1],[-14,1,7,2]]);
     p.restore();
     hands=[[-9,pulse*7],[22+3*swing,-3]].map(point=>
       rotateSipPoint(point,angle).map((value,index)=>value+anchor[index]));
   }else{
     p.fillStyle='#342633';
     p.beginPath();p.ellipse(1,-22,19,17,0,0,Math.PI*2);p.fill();
     p.fillStyle='#ad774d';
     p.beginPath();p.ellipse(1,-22,16,14,0,0,Math.PI*2);p.fill();
     p.fillStyle='#d5bd98';
     p.beginPath();p.ellipse(1,-22,12,10,0,0,Math.PI*2);p.fill();
     mayVisitorPixels(p,'#71565a',[[18,-65,2,61],[-19,-48,19,7]]);
     p.fillStyle='#cfa165';
     p.beginPath();p.ellipse(19,-65,12,2,-.12+pulse*.11,0,Math.PI*2);p.fill();
     hands=[[-10,-57-7*swing],[13,-60+7*swing]];
   }
   for(const [index,[sx,sy]] of shoulders.entries()){
     const shoulder=[sx,sy+nod];
     const hand=hands[index];
     const side=index===0?-1:1;
     const elbow=fitElbow(shoulder,hand,[sx+side*4,sy+nod+14],18,19);
     if(instrument==='drums'){
       const angle=index===0?.73+swing*.65:-.46+swing*.58;
       const length=index===0?15:13;
       const [dx,dy]=rotateSipPoint([length,0],angle);
       p.strokeStyle='#e3c592';
       p.lineWidth=1.6;
       p.beginPath();
       p.moveTo(...hand);
       p.lineTo(hand[0]+dx,hand[1]+dy);
       p.stroke();
     }
     withPaintContext(p,()=>paintSeatedArm(model.arms[index],model,shoulder,elbow,hand,scale));
   }
   p.restore();
 }
}
const mayBandDancers=[
 {name:'GastPflaume',x:495,y:329,face:1,danceOffset:.04},
 {name:'Edwin',x:523,y:341,face:-1,danceOffset:.66},
 {name:'GastBraun',x:551,y:331,face:1,danceOffset:1.04},
 {name:'Erwin',x:579,y:344,face:-1,danceOffset:1.63},
];
// Right step, left touch, left step, right touch. Only one foot moves per beat.
const mayDanceSteps=[[-7,-6],[-7,7],[6,7],[-7,7]];
function mayBandDancerAt(guest,beat){
 const phase=((beat+guest.danceOffset)%4+4)%4;
 return {...guest,danceStep:mayVisitorMotion.matches?null:phase};
}
const mayDanceDividers={
 GastPflaume:[[0,17],[60,17],[76,15],[96,12]],
 GastBraun:[[0,22],[64,22],[80,20],[96,19]],
 Edwin:[[0,19],[78,19],[108,18]],
 Erwin:[[0,22],[77,21],[108,21]],
};
const mayDanceLegArt=new WeakMap();
function danceLegArt(art,name,model){
 if(mayDanceLegArt.has(art))return mayDanceLegArt.get(art);
 const {width,height}=model;
 const divider=mayDanceDividers[name];
 const legs=model.legs.map((_,side)=>{
   const layer=document.createElement('canvas');
   layer.width=width;
   layer.height=height;
   const p=layer.getContext('2d');
   p.beginPath();
   p.moveTo(side?width:0,0);
   for(const [y,x] of divider)p.lineTo(x,y);
   p.lineTo(side?width:0,height);
   p.closePath();
   p.clip();
   p.drawImage(art,0,0);
   return layer;
 });
 mayDanceLegArt.set(art,legs);
 return legs;
}
// Paint contiguous rows between the joint offsets so cloth stays joined at each bend.
function paintDanceLimb(p,layer,first,last,joints){
 let index=0;
 const offset=(row,axis)=>{
   while(index<joints.length-2&&row>joints[index+1][0])index++;
   const a=joints[index],b=joints[index+1];
   return mix(a[axis],b[axis],limit((row-a[0])/(b[0]-a[0])));
 };
 for(let row=first;row<last;row++){
   const dx=offset(row,1),dy=offset(row,2);
   const next=offset(row+1,2);
   p.drawImage(layer,0,row,layer.width,1,dx,row+dy,layer.width,1+next-dy+.09);
 }
}
function paintMayBandDancer(p,{name,x,y,height,face,danceStep}){
 const art=characterArt[name];
 if(!art?.naturalWidth)return;
 const width=height*art.naturalWidth/art.naturalHeight;
 p.save();
 p.fillStyle='#26202e66';
 p.beginPath();
 p.ellipse(x,y,width*.43,2,0,0,Math.PI*2);
 p.fill();
 p.translate(Math.round(x),Math.round(y));
 p.scale(face,1);
 if(danceStep===null){
   p.drawImage(art,-width/2,-height,width,height);
   p.restore();
   return;
 }
 const model=seatedStandingSprite(art,null,name);
 const legArt=danceLegArt(art,name,model);
 const scale=height/model.height;
 const beat=Math.floor(danceStep),progress=danceStep-beat;
 const action=smooth(progress),lift=Math.sin(progress*Math.PI);
 const from=mayDanceSteps[beat],to=mayDanceSteps[(beat+1)%4];
 const steps=from.map((foot,index)=>mix(foot,to[index],action));
 const moving=from[0]===to[0]?1:0;
 const hipX=mix(steps[0],steps[1],moving===0?.62:.38)*.86;
 const hipY=1.6*lift;
 const beatSwing=Math.sin(danceStep*Math.PI);
 p.scale(scale,scale);
 p.translate(-model.center,-model.height);
 for(const [index,leg] of model.legs.entries()){
   const [[,root],[,knee],[,ankle]]=leg.points;
   const rise=index===moving?-5.5*lift:0;
   const side=index===0?-1:1;
   paintDanceLimb(p,legArt[index],root,model.height,[
     [root,hipX,hipY],[knee,mix(hipX,steps[index],.45)+side*.95*lift,rise*.55+hipY*.5],
     [ankle,steps[index],rise],[model.height,steps[index],rise],
   ]);
 }
 // These two authored poses already have a folded or lifted arm across the torso.
 // Move their shoulders together so the original hands remain connected.
 if(name==='GastBraun'||name==='GastPflaume'){
   paintDanceLimb(p,art,0,model.torsoEnd,[
     [0,hipX+beatSwing*.5,hipY],[model.shoulder,hipX+beatSwing,hipY-1.6*Math.abs(beatSwing)],
     [model.hip,hipX,hipY],[model.torsoEnd,hipX,hipY],
   ]);
   p.restore();
   return;
 }
 p.drawImage(model.torso,hipX,hipY);
 for(const [index,arm] of model.arms.entries()){
   const [[,shoulder],[,elbow],[,wrist]]=arm.points;
   const side=index===0?-1:1;
   const accent=(1+side*beatSwing)*.5;
   paintDanceLimb(p,arm.layer,model.armTop,model.armBottom,[
     [shoulder,hipX,hipY],[elbow,hipX+side*(1+3*accent),hipY-1.6*accent],
     [wrist,hipX+side*(2.5*accent),hipY-5.2*accent],[model.armBottom,hipX+side*(2.5*accent),hipY-5.2*accent],
   ]);
 }
 p.restore();
}
function paintMayFestVisitors(now){
 mayVisitorFrame=0;
 if(mayVisitorCanvas.hidden||!villageDialog.open)return;
 mayVisitorSince??=now;
 if(mayFestDialog.open||mayCartDialog.open){
   mayVisitorFrame=requestAnimationFrame(paintMayFestVisitors);
   return;
 }
 const t=(now-mayVisitorSince)/1000;
 const p=mayVisitorPaint;
 p.clearRect(0,0,mayVisitorCanvas.width,mayVisitorCanvas.height);
 p.imageSmoothingEnabled=false;
 paintFestivalSwingBoats(p,mayVisitorMotion.matches?0:t,mayCartBackdrop,maySwingSeats,660,495,14,
   (y,guest)=>mayFestGuestHeight(y+17,guest));
 paintMayHallBand(p,t);
 paintMayRideOperator(p,t);
 const friends=mayVisitorFriends.filter(([name])=>name!==playerName()).map(([name,x,y])=>({name,x,y,face:1}));
 const visitors=mayVisitors.map(guest=>mayVisitorAt(guest,t)).filter(guest=>!guest.hidden);
 const boothGuests=mayElekAtBooth?[
   {name:'Elleg',x:88,y:478,face:-1,boothShot:mayElekShot,boothGift:mayElekAtBooth==='tool'?'tool':null},
   {name:'Lissy',x:132,y:473,face:-1,boothGift:mayElekAtBooth!=='start'&&mayElekShot?.target!=='rose'?'rose':null},
   {name:'Werner',x:177,y:468,face:-1,boothGift:mayElekAtBooth==='accepted'?'tool':null},
 ]:[];
 updateFestivalToast('may',visitors,visitors,now);
 const visibleVisitors=mayElekAtBooth?visitors.filter(guest=>!guest.playing&&(guest.x>205||guest.y<350)):visitors;
 mayVisibleGuests=[...friends.filter(guest=>!mayElekAtBooth||!['Elleg','Holger','Toady'].includes(guest.name)),
   ...boothGuests,...mayVisitorHangouts.map((guest,i)=>
     festivalDrinkGuest(guest,t,[[guest.x,guest.y],[458,382],[467,337],[477,310],[476+i*3,290]],24,i)),
   ...mayBandDancers.map(guest=>mayBandDancerAt(guest,mayBandBeatTime(t))),...visibleVisitors]
   .map(guest=>({...guest,height:guest.height??mayFestGuestHeight(guest.y,guest)}))
   .sort((a,b)=>a.y-b.y);
 refreshMayGuestOffers();
 refreshMayGuestChatter(t);
 refreshMayFairCalls(t,visitors);
 if(mayElekShot)paintMayElekTarget(p,mayElekShot);
 const playerY=villageWalkerPosition&&!villageWalker.hidden?villageWalkerPosition[1]*p.canvas.height/100:null;
 let drawn=false;
 for(const guest of mayVisibleGuests){
   if(!drawn&&playerY!==null&&guest.y>=playerY){
     paintMayFestPlayer(p,now/1000);
     drawn=true;
   }
   if(guest.danceOffset!==undefined)paintMayBandDancer(p,guest);
   else paintMayVisitor(p,guest,t);
 }
 if(!drawn&&playerY!==null)paintMayFestPlayer(p,now/1000);
 mayVisitorFrame=requestAnimationFrame(paintMayFestVisitors);
}

document.querySelector('#village-place-picture').addEventListener('click',event=>{
 if(event.target.closest('button')||!atMayFest()||mayElekAtBooth)return;
 const rect=mayVisitorCanvas.getBoundingClientRect();
 if(!rect.width||!rect.height)return;
 const x=(event.clientX-rect.left)*660/rect.width,y=(event.clientY-rect.top)*495/rect.height;
 const guest=mayVisibleGuests.findLast(({x:gx,y:gy,height})=>Math.abs(gx-x)<=height*.21&&y<=gy&&y>=gy-height);
 if(!guest){
   if(Math.abs(x-mayRideOperatorSpot.x)<17&&y<=mayRideOperatorSpot.y&&
     y>=mayRideOperatorSpot.y-mayFestGuestHeight(mayRideOperatorSpot.y)){
     talkToMayRideOperator();
     return;
   }
   walkOnMayFestGround(x,y);
   return;
 }
 if(guest.offer){openMayGuestOffer(guest);return;}
 const name=guest.name??kerbGuests[guest.sprite]?.name;
 const person=festivalPeople('may').find(contact=>contact.name===name);
 if(person)openFestivalPerson('may',person);
});
