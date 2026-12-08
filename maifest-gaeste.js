'use strict';

const mayVisitorCanvas=document.querySelector('#bushalle-fest-crowd');
const mayVisitorPaint=mayVisitorCanvas.getContext('2d');
const mayVisitorMotion=matchMedia('(prefers-reduced-motion: reduce)');
let mayVisitorFrame=0,mayVisitorSince=null,mayVisitors=null,mayVisibleGuests=[];

// Each guest walks to a stall, waits there and then walks back out into the crowd.
const mayVisitorGroups=[
 {wait:6,activity:'booth',paths:[
   [[176,469],[139,471],[105,478],[57,484]],
   [[146,454],[123,456],[97,463],[76,467]],
   [[142,491],[113,490],[95,491],[36,491]],
 ]},
 {wait:6,activity:'swing',paths:[
   [[292,341],[241,349],[216,352],[201,350]],
   [[223,362],[208,369],[183,367],[173,355]],
   [[276,367],[265,364],[241,357],[226,352]],
 ]},
 {wait:5,activity:'bar',paths:[
   [[451,384],[468,349],[487,311],[509,287]],
   [[540,418],[543,371],[532,321],[518,284]],
   [[640,362],[592,335],[553,309],[532,286]],
   [[409,349],[439,329],[471,306],[504,285]],
   [[526,452],[539,389],[541,318],[528,286]],
   [[610,406],[591,365],[555,323],[535,284]],
 ]},
];
const mayBoothGuestResults=[
 'blume','daneben','schraubenzieher','blume','sekt','schraubenzieher','daneben','blume',
 'schraubenzieher','blume','sekt','baer','schraubenzieher','daneben','blume','schraubenzieher',
];
const mayRideOperatorSpot={x:262,y:355};

function createMayVisitors(){
  return mayVisitorGroups.flatMap(({wait,activity,paths},group)=>paths.map((path,i)=>{
  const pace=activity==='bar'?22:18;
  const toward=walkPlan(path,pace);
  const away=walkPlan(path.slice().reverse(),pace);
  return {toward,away,wait,activity,look:activity==='booth'?-1:1,
    boothLane:activity==='booth'?i:null,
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
 {sprite:0,x:484,y:307,face:1,dancing:true},
 {sprite:1,x:530,y:310,face:-1,dancing:true},
];
const mayVisitorFriends=[
 ['Patrick',347,381],['Manu',377,384],['Idde',398,406],['Elleg',335,422],
 ['Hogan',590,329],['Raymundo',615,345],['Kai',321,366],['Michael',313,389],
 ['Holger',126,429],['Toady',150,455],
];

// Calibrate against the hall entrance and the foreground booth at street level.
function mayFestGuestHeight(footY){
 return Math.round(38+(footY-272)*.32);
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

function mayVisitorAt(guest,t){
 const {toward,away,wait,offset,activity,sprite,drink,look}=guest;
 const span=toward.duration+away.duration+wait+7;
 const age=(t+offset)%span;
 // Keep each guest through the whole visit and rotate the booth customers.
 const lap=Math.floor((t+offset)/span);
 const visitor=activity==='booth'?(sprite+3*lap)%8:sprite;
 const returning=age>=toward.duration+wait;
 const plan=returning?away:toward;
 const progress=mayVisitorMotion.matches?1:(age-(returning?toward.duration+wait:0))/plan.duration;
 const [x,y]=along(plan,progress);
 const [nextX]=along(plan,progress+.03);
 const walking=progress<1;
 const rest=age-toward.duration-wait-away.duration;
 const result=returning&&guest.boothLane!==null?
   mayBoothGuestResults[(lap*3+guest.boothLane)%mayBoothGuestResults.length]:null;
 const prize=result&&result!=='daneben'?result:null;
 const offer=prize&&mayBoothSave().guestPrizeDays[prize]!==ledger.day?prize:null;
 const biteAge=returning&&drink==='bratwurst'?age-toward.duration-wait-away.duration:null;
 return {x,y,sprite:visitor,walking,biteAge,prize,offer,result,rest,roundAge:age-toward.duration-wait,face:walking?Math.sign(nextX-x)||look:returning?1:look,
   hidden:activity==='bar'&&!returning&&!walking,
   drink:activity==='bar'&&returning&&(biteAge===null||biteAge<5.4)?drink:null,
   playing:activity==='booth'&&!walking&&!returning};
}

function paintMayVisitorBratwurst(p,x,y,raised,bitten){
 p.save();
 p.translate(Math.round(x),Math.round(y));
 p.rotate(raised?-.36:-.15);
 const left=bitten?-2:-5;
 mayVisitorPixels(p,'#64372c',[[left,-4,8-left,2],[left-1,-2,9-left,4],[left,2,7-left,2]]);
 mayVisitorPixels(p,'#bf7b48',[[left,-3,7-left,2],[left-1,-1,8-left,3],[left,2,6-left,1]]);
 mayVisitorPixels(p,'#e7b878',[[left,-3,6-left,1],[left,-2,2,3],[left+1,2,4-left,1]]);
 mayVisitorPixels(p,'#7e412e',[[left+1,-1,7-left,2],[6,-2,3,2]]);
 mayVisitorPixels(p,'#c27c50',[[left+2,-1,3,1],[7,-2,1,1]]);
 p.restore();
}
function paintMayVisitorDrink(p,type,x,y,scale,level=1){
 if(type!=='wine'&&type!=='whiteWine'&&type!=='sekt'){
   withPaintContext(p,()=>{
     p.translate(Math.round(x),Math.round(y));
     p.scale(scale,scale);
     drinkSprite(type,-2,-2,level);
   });
   return;
 }
 p.save();
 p.translate(Math.round(x),Math.round(y));
 p.scale(scale,scale);
 const white=type!=='wine';
 mayVisitorPixels(p,'#493847',[[-4,-6,9,1],[-4,-5,1,5],[4,-5,1,5],[-3,0,7,2],[-2,2,5,1]]);
 mayVisitorPixels(p,'#b3a5a1',[[0,3,1,4],[-3,7,7,1],[-4,-5,1,4],[4,-5,1,3],[-3,-6,7,1]]);
 if(level>0){
   const fill=Math.ceil(level*3);
   mayVisitorPixels(p,white?'#c79e5c':'#651d32',[[-3,-fill,7,fill],[-2,0,5,1],[-1,1,3,1]]);
   mayVisitorPixels(p,white?'#eed091':'#ab5160',[[-3,-fill,7,1]]);
 }
 mayVisitorPixels(p,'#eee0c7',[[-3,-5,1,2],[0,4,1,2],[-2,7,3,1]]);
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

function paintMayGuestPrize(p,prize,x,y,ratio,pour=0){
 p.save();
 p.translate(x,y);
 p.scale(ratio,ratio);
 if(prize==='schraubenzieher'){
   p.rotate(.35);
   mayVisitorPixels(p,'#c3bcab',[[-1,-19,3,17],[-2,-20,4,2]]);
   mayVisitorPixels(p,'#9b4e43',[[-3,-4,7,13]]);
   mayVisitorPixels(p,'#db8767',[[-2,-3,2,9]]);
 }else if(prize==='blume'){
   p.rotate(.21);
   p.scale(.9,.9);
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
function paintMayVisitor(p,guest,t){
 const {x,y,walking,face,sprite,name,drink,playing,biteAge,prize,rest}=guest;
 const height=guest.height??Math.round(36+(y-280)*.14);
 const bob=walking&&!mayVisitorMotion.matches?Math.round(Math.abs(Math.sin(t*9+x*.04))*2):0;
 const art=name?characterArt[name]:kerbGuestArt;
 if(!art?.naturalWidth)return;
 const [sx,sy,sw,sh]=name?[0,0,art.naturalWidth,art.naturalHeight]:kerbGuestCell(sprite);
 const width=Math.round(height*sw/sh);
 p.fillStyle='#26202e66';
 p.beginPath();
 p.ellipse(Math.round(x),Math.round(y),height*.16,3,0,0,Math.PI*2);
 p.fill();
 p.save();
 p.translate(Math.round(x),Math.round(y)-bob);
 p.scale(face,1);
 if(guest.boothShot&&ellegPoseArt.naturalWidth){
   paintMayElekShot(p,height,guest.boothShot);
 }else if((drink||prize||playing)&&kerbPoseArt.naturalWidth){
   const column=kerbGuestSpriteIndex(sprite);
   const shotAge=(t+sprite*.74)%3.1;
   const bratwurst=drink==='bratwurst';
   const bite=bratwurst&&(biteAge>=1.15&&biteAge<2.2||biteAge>=3.3&&biteAge<4.2);
   const winnerSips=prize==='sekt'&&rest>=3.3&&rest<5.4;
   const raised=winnerSips||guest.toast||playing&&shotAge<1.6||bite||drink&&!bratwurst&&!walking&&(t+sprite*2)%12>9.7;
   const row=raised?1:0;
   const ratio=height/108;
   p.drawImage(kerbPoseArt,column*48,row*108,48,108,Math.round(-24*ratio),-height,Math.round(48*ratio),height);
   const [hx,hy]=kerbHands[column][row];
   if(prize==='sekt'&&winnerSips){
     paintMayVisitorDrink(p,'sekt',hx*ratio+3,hy*ratio-2,ratio);
   }else if(prize){
     const pour=prize==='sekt'&&!mayVisitorMotion.matches?smooth((rest-.8)/.45)*(1-smooth((rest-2.25)/.45)):0;
     paintMayGuestPrize(p,prize,hx*ratio+2,hy*ratio,ratio,pour);
   }else if(bratwurst)paintMayVisitorBratwurst(p,hx*ratio+4,hy*ratio-3,raised,biteAge>=2);
   else if(drink){
     const wine=drink==='wine'||drink==='whiteWine';
     paintMayVisitorDrink(p,drink,hx*ratio+3,hy*ratio-2,wine?ratio:height/43);
   }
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
   if(guest.boothGift==='rose'){
     mayVisitorPixels(p,'#526e42',[[-8,-height*.55,2,18],[-10,-height*.45,4,2]]);
     mayVisitorPixels(p,'#b64457',[[-11,-height*.60,8,7]]);
     mayVisitorPixels(p,'#e69b94',[[-10,-height*.61,4,3]]);
   }else if(guest.boothGift==='tool'){
     mayVisitorPixels(p,'#b7b2a1',[[-8,-height*.56,2,13]]);
     mayVisitorPixels(p,'#9b4e43',[[-10,-height*.46,6,9]]);
   }
 }
 p.restore();
}

const maySwingSeats=[
 {pivot:[105,224],straps:[[102,222,107,303],[119,222,123,303]],
   hull:[[97,298],[137,298],[134,315],[129,328],[110,329],[101,321]],rider:1,period:1.55},
 {pivot:[174,225],straps:[[162,224,168,300],[186,223,181,300]],
   hull:[[161,295],[201,297],[197,311],[192,324],[169,323],[164,316]],rider:4,period:1.3},
];
function maySwingHull(p,points){
 p.beginPath();
 points.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));
 p.closePath();
}
function paintMaySwingVisitors(p,t){
 const art=mayCartBackdrop;
 if(!art.naturalWidth)return;
 for(const {pivot:[px,py],straps,hull,rider,period} of maySwingSeats){
   const swing=Math.sin(t*period);
   const shift=swing*14,rise=-Math.abs(swing)*10;
   // Restore the scenery where the painted hull normally sits.
   p.save();
   maySwingHull(p,hull);
   p.clip();
   p.drawImage(art,0,-29,660,495);
   p.restore();
   p.lineCap='round';
   for(const [x,y,endX,endY] of straps){
     p.save();
     maySwingHull(p,[[x-3,y],[x+3,y],[endX+3,endY],[endX-3,endY]]);
     p.clip();
     p.drawImage(art,7,0,660,495);
     p.restore();
   }
   for(const [x,y,endX,endY] of straps){
     p.beginPath();
     p.strokeStyle='#e2bc7d';
     p.lineWidth=2;
     p.moveTo(x,y);
     p.lineTo(endX+shift,endY+rise);
     p.stroke();
   }
   const [sx,sy,sw,sh]=kerbGuestCell(rider);
   if(kerbGuestArt.naturalWidth)p.drawImage(kerbGuestArt,sx,sy,sw,sh*.59,px+4+shift,py+51+rise,14,24);
   p.save();
   p.translate(Math.round(shift),Math.round(rise));
   maySwingHull(p,hull);
   p.clip();
   p.drawImage(art,0,0,660,495);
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
 const guests=maySwingCrowdPlans.map((plan,sprite)=>{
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
 guests.sort((a,b)=>a.y-b.y).forEach(guest=>paintMayVisitor(p,guest,time));
}
function paintMayFestPlayer(p,t){
 const name=playerName(),art=outdoorPlayerArt();
 if(!art?.naturalWidth)return;
 const [x,y]=villageWalkerPosition.map((position,index)=>position*(index?p.canvas.height:p.canvas.width)/100);
 const height=spriteHeight(name);
 const width=Math.round(height*art.naturalWidth/art.naturalHeight);
 const scale=mayFestGuestHeight(y)/height;
 const moving=villageWalkFrame!==null&&!mayVisitorMotion.matches;
 const drink=mayFestHeldDrink(t);
 withPaintContext(p,()=>{
   oval(x,y,7*scale,2.1*scale,'#2b252999');
   p.translate(x,y-(moving?Math.abs(Math.sin(t*21))*2.2:0));
   p.scale(villageWalkerFacing*scale,scale);
   if(drink){
     drawGlassSip(art,null,[-Math.round(width/2),-height,width,height],name,height,drink,
       sipView(null,height,villageWalkerFacing),art===shirtlessArt[name]);
   }else p.drawImage(art,-Math.round(width/2),-height,width,height);
 });
}
function mayFestHangoutAt(guest,time){
 if(!guest.dancing||mayVisitorMotion.matches)return guest;
 const count=time*1.65;
 const slide=Math.sin(count)*6*guest.face;
 return {...guest,x:guest.x+slide,y:guest.y+Math.cos(count)*2.8,walking:true};
}
function paintMayRideOperator(p,t){
 const {x,y}=mayRideOperatorSpot;
 const scale=mayFestGuestHeight(y)/56;
 p.save();
 p.translate(x,y);
 p.scale(scale,scale);
 mayVisitorPixels(p,'#292632',[[-12,-1,24,2],[-8,-22,16,5],[-8,-17,7,14],[2,-17,7,14],[-10,-4,10,4],[2,-4,11,4]]);
 mayVisitorPixels(p,'#4e4b50',[[-7,-18,4,13],[3,-17,4,12]]);
 mayVisitorPixels(p,'#542c25',[[-9,-39,18,18],[-11,-36,3,13]]);
 mayVisitorPixels(p,'#963e31',[[-8,-37,6,14],[2,-37,6,14]]);
 mayVisitorPixels(p,'#d9b786',[[-2,-37,4,13],[0,-36,1,7],[0,-27,1,2]]);
 mayVisitorPixels(p,'#9a654b',[[-6,-52,12,12],[-4,-40,8,2],[-12,-25,4,5]]);
 mayVisitorPixels(p,'#deb389',[[-4,-50,8,7],[-2,-44,7,3]]);
 mayVisitorPixels(p,'#383342',[[-7,-55,13,5],[-9,-51,17,2],[0,-47,2,1],[-1,-42,5,1]]);
 if(!mayVisitorMotion.matches&&(t+17)%19<4){
   mayVisitorPixels(p,'#6f3028',[[10,-32,7,4],[14,-41,4,11]]);
   mayVisitorPixels(p,'#deb389',[[14,-44,4,5]]);
 }else{
   mayVisitorPixels(p,'#542c25',[[9,-36,3,13]]);
   mayVisitorPixels(p,'#d29965',[[9,-25,4,4]]);
 }
 p.restore();
}
function paintMayHallBand(p,t){
 const active=mayVisitorMotion.matches?0:t;
 const beat=Math.floor(active*4)%2;
 p.save();
 p.translate(530,278);
 p.globalAlpha=.95;
 mayVisitorPixels(p,'#37292d',[[-44,-4,86,6],[-42,2,82,3]]);
 for(const [x,kind] of [[-32,'keyboard'],[-8,'guitar'],[18,'drums']]){
   const y=kind==='drums'?2:0;
   p.save();
   p.translate(x,y);
   mayVisitorPixels(p,'#3e2d32',[[-5,-20,10,16],[-4,-5,3,5],[2,-5,3,5]]);
   mayVisitorPixels(p,'#e0bd88',[[-3,-27,7,7],[-2,-20,4,5]]);
   mayVisitorPixels(p,'#795145',[[-4,-29,7,4],[-5,-26,2,4]]);
   mayVisitorPixels(p,'#a04e44',[[-5,-19,3,11],[3,-19,3,11]]);
   if(kind==='keyboard'){
     mayVisitorPixels(p,'#362d30',[[-10,-12,21,5],[-7,-7,2,7],[7,-7,2,7]]);
     mayVisitorPixels(p,'#d2ba92',[[-9,-12,19,2]]);
     mayVisitorPixels(p,'#e2af7e',[[-5+beat*2,-13,4,2],[3-beat*2,-13,4,2]]);
   }else if(kind==='guitar'){
     mayVisitorPixels(p,'#704332',[[-5,-12,8,8],[0,-14,5,6],[4,-17,10,2],[12,-18,3,4]]);
     mayVisitorPixels(p,'#c0844c',[[-4,-11,6,5],[2,-13,3,4],[4,-16,10,1]]);
     mayVisitorPixels(p,'#e2af7e',[[-2,-11+beat*2,3,2],[7,-16,3,2]]);
   }else{
     mayVisitorPixels(p,'#5e3b41',[[-8,-10,14,10],[-5,-1,8,2],[8,-13,2,13]]);
     mayVisitorPixels(p,'#c7a466',[[-7,-10,12,2],[5,-14,9,2],[-6+beat*3,-15,2,5]]);
   }
   p.restore();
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
 paintMaySwingVisitors(p,mayVisitorMotion.matches?0:t);
 paintMayHallBand(p,t);
 paintMayRideOperator(p,t);
 const friends=mayVisitorFriends.filter(([name])=>name!==playerName()).map(([name,x,y])=>({name,x,y,face:1}));
 const visitors=mayVisitors.map(guest=>mayVisitorAt(guest,t)).filter(guest=>!guest.hidden);
 const boothGuests=mayElekAtBooth?[
   {name:'Elleg',x:88,y:478,height:104,face:-1,boothShot:mayElekShot,boothGift:mayElekAtBooth==='tool'?'tool':null},
   {name:'Lissy',x:132,y:473,height:96,face:-1,boothGift:mayElekAtBooth!=='start'&&mayElekShot?.target!=='rose'?'rose':null},
   {name:'Werner',x:177,y:468,height:100,face:-1,boothGift:mayElekAtBooth==='accepted'?'tool':null},
 ]:[];
 const toast=mayGuestToast&&now-mayGuestToast.begin<4200?mayGuestToast:null;
 const pouring=visitors.find(guest=>guest.prize==='sekt'&&guest.rest>=1&&guest.rest<5.4);
 if(toast||pouring){
   const winner=pouring??visitors.find(guest=>guest.sprite===toast.sprite&&guest.x<190);
   const nearby=visitors.filter(guest=>guest.x<200&&guest!==winner&&!guest.playing&&!guest.prize).slice(0,2);
   if(winner&&!pouring)nearby.push(winner);
   for(const guest of nearby){
     guest.drink='sekt';
     guest.toast=true;
   }
 }
 const visibleVisitors=mayElekAtBooth?visitors.filter(guest=>!guest.playing&&(guest.x>205||guest.y<350)):visitors;
 mayVisibleGuests=[...friends.filter(guest=>!mayElekAtBooth||!['Elleg','Holger','Toady'].includes(guest.name)),
   ...boothGuests,...mayVisitorHangouts.map(guest=>mayFestHangoutAt(guest,t)),...visibleVisitors]
   .map(guest=>({...guest,height:guest.height??mayFestGuestHeight(guest.y)}))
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
   paintMayVisitor(p,guest,t);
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
