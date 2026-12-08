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
function createMayVisitors(){
  return mayVisitorGroups.flatMap(({wait,activity,paths},group)=>paths.map((path,i)=>{
  const pace=activity==='bar'?22:18;
  const toward=walkPlan(path,pace);
  const away=walkPlan(path.slice().reverse(),pace);
  return {toward,away,wait,activity,look:activity==='booth'?-1:1,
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
 {sprite:0,x:512,y:272,face:1},
 {sprite:1,x:540,y:273,face:-1},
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
 const returning=age>=toward.duration+wait;
 const plan=returning?away:toward;
 const progress=(age-(returning?toward.duration+wait:0))/plan.duration;
 const [x,y]=along(plan,progress);
 const [nextX]=along(plan,progress+.03);
 const walking=progress<1;
 const biteAge=returning&&drink==='bratwurst'?age-toward.duration-wait-away.duration:null;
 return {x,y,sprite,walking,biteAge,face:walking?Math.sign(nextX-x)||look:returning?1:look,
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
function paintMayVisitorDrink(p,type,x,y,scale){
 p.save();
 p.translate(Math.round(x),Math.round(y));
 p.scale(scale,scale);
 if(type==='wine'||type==='whiteWine'){
   // Rounded bowl, low fill line, glass stem and a thin foot.
   const white=type==='whiteWine';
   mayVisitorPixels(p,'#493847',[[-4,-6,9,1],[-4,-5,1,5],[4,-5,1,5],[-3,0,7,2],[-2,2,5,1]]);
   mayVisitorPixels(p,'#b3a5a1',[[0,3,1,4],[-3,7,7,1],[-4,-5,1,4],[4,-5,1,3],[-3,-6,7,1]]);
   mayVisitorPixels(p,white?'#c79e5c':'#651d32',[[-3,-3,7,3],[-2,0,5,1],[-1,1,3,1]]);
   mayVisitorPixels(p,white?'#eed091':'#ab5160',[[-3,-3,7,1],[-2,-2,1,2]]);
   mayVisitorPixels(p,'#eee0c7',[[-3,-5,1,2],[0,4,1,2],[-2,7,3,1]]);
 }else if(type==='beer'){
   mayVisitorPixels(p,'#5e473d',[[-3,-6,7,11],[4,-3,3,6]]);
   mayVisitorPixels(p,'#e1ccac',[[5,-2,1,4],[-2,-5,5,2],[-2,-3,1,7],[-2,4,5,1]]);
   mayVisitorPixels(p,'#b67525',[[-1,-3,4,7]]);
   mayVisitorPixels(p,'#edb34e',[[0,-2,1,5]]);
 }else{
   mayVisitorPixels(p,'#7a6556',[[-4,-5,9,10]]);
   mayVisitorPixels(p,'#673c32',[[-3,-3,7,7]]);
   mayVisitorPixels(p,'#dfbd8e',[[-3,-5,7,1],[-3,-3,1,5],[-3,4,7,1]]);
   mayVisitorPixels(p,'#9f6545',[[-2,-2,5,1],[2,0,1,2]]);
 }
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
 // The stock extends behind the grip to Elleg's shoulder, and the barrel
 // projects well beyond the wooden fore-end so the silhouette reads at phone size.
 mayVisitorPixels(p,'#2d2222',[[-19,-1,6,9],[-14,-3,20,9],[5,-4,23,7],[25,-5,24,4]]);
 mayVisitorPixels(p,'#75452f',[[-18,1,6,6],[-13,-1,14,7],[0,-2,26,4],[12,2,13,2]]);
 mayVisitorPixels(p,'#ba814d',[[-17,1,6,2],[-11,0,13,2],[9,-1,15,2]]);
 mayVisitorPixels(p,'#4e4b47',[[22,-5,27,3],[47,-6,3,4],[4,-5,10,3]]);
 mayVisitorPixels(p,'#c9ba9d',[[24,-5,23,1]]);
 mayVisitorPixels(p,'#d7ad91',[[-1,0,4,4]]);
 if(sinceShot>=0&&sinceShot<145&&!mayVisitorMotion.matches){
   mayVisitorPixels(p,'#e6b66e',[[50,-6,6,5],[54,-5,5,2]]);
   mayVisitorPixels(p,'#ffe7aa',[[50,-5,4,3]]);
 }
 p.restore();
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

function paintMayVisitor(p,guest,t){
 const {x,y,walking,face,sprite,name,drink,playing,biteAge}=guest;
 const height=guest.height??Math.round(36+(y-280)*.14);
 const bob=walking?Math.round(Math.abs(Math.sin(t*9+x*.04))*2):0;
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
 }else if((drink||playing)&&kerbPoseArt.naturalWidth){
   const column=kerbGuestSpriteIndex(sprite);
   const shooting=playing&&(t+sprite*.74)%3.1<.45;
   const bratwurst=drink==='bratwurst';
   const bite=bratwurst&&(biteAge>=1.15&&biteAge<2.2||biteAge>=3.3&&biteAge<4.2);
   const raised=shooting||bite||drink&&!bratwurst&&!walking&&(t+sprite*2)%12>9.7;
   const row=raised?1:0;
   const ratio=height/108;
   p.drawImage(kerbPoseArt,column*48,row*108,48,108,Math.round(-24*ratio),-height,Math.round(48*ratio),height);
   const [hx,hy]=kerbHands[column][row];
   if(bratwurst)paintMayVisitorBratwurst(p,hx*ratio+4,hy*ratio-3,raised,biteAge>=2);
   else if(drink)paintMayVisitorDrink(p,drink,hx*ratio+3,hy*ratio-2,.94);
   if(playing){
     const gripX=Math.round(hx*ratio),gripY=Math.round(hy*ratio);
     mayVisitorPixels(p,'#523c30',[[gripX-2,gripY,13,3],[gripX,gripY+2,3,2]]);
     mayVisitorPixels(p,'#ada79c',[[gripX+7,gripY-1,8,2]]);
     if(shooting&&(t+sprite*.74)%3.1<.1)mayVisitorPixels(p,'#f0c984',[[gripX+15,gripY-1,4,2]]);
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
function paintMayFestVisitors(now){
 mayVisitorFrame=0;
 if(mayVisitorCanvas.hidden||!villageDialog.open)return;
 mayVisitorSince??=now;
 if(mayFestDialog.open||mayCartDialog.open){
   mayVisitorFrame=requestAnimationFrame(paintMayFestVisitors);
   return;
 }
 const t=mayVisitorMotion.matches?0:(now-mayVisitorSince)/1000;
 const p=mayVisitorPaint;
 p.clearRect(0,0,mayVisitorCanvas.width,mayVisitorCanvas.height);
 p.imageSmoothingEnabled=false;
 paintMaySwingVisitors(p,t);
 const friends=mayVisitorFriends.filter(([name])=>name!==playerName()).map(([name,x,y])=>({name,x,y,face:1}));
 const visitors=mayVisitors.map(guest=>mayVisitorAt(guest,t)).filter(guest=>!guest.hidden);
 const boothGuests=mayElekAtBooth?[
   {name:'Elleg',x:88,y:478,height:104,face:-1,boothShot:mayElekShot,boothGift:mayElekAtBooth==='tool'?'tool':null},
   {name:'Lissy',x:132,y:473,height:96,face:-1,boothGift:mayElekAtBooth!=='start'&&mayElekShot?.target!=='rose'?'rose':null},
   {name:'Werner',x:177,y:468,height:100,face:-1,boothGift:mayElekAtBooth==='accepted'?'tool':null},
 ]:[];
 const visibleVisitors=mayElekAtBooth?visitors.filter(guest=>!guest.playing&&(guest.x>205||guest.y<350)):visitors;
 mayVisibleGuests=[...friends.filter(guest=>!mayElekAtBooth||!['Elleg','Holger','Toady'].includes(guest.name)),
   ...boothGuests,...mayVisitorHangouts,...visibleVisitors]
   .map(guest=>({...guest,height:guest.height??mayFestGuestHeight(guest.y)}))
   .sort((a,b)=>a.y-b.y);
 if(mayElekShot)paintMayElekTarget(p,mayElekShot);
 mayVisibleGuests.forEach(guest=>paintMayVisitor(p,guest,t));
 mayVisitorFrame=requestAnimationFrame(paintMayFestVisitors);
}

document.querySelector('#village-place-picture').addEventListener('click',event=>{
 if(event.target.closest('button')||!atMayFest())return;
 const rect=mayVisitorCanvas.getBoundingClientRect();
 if(!rect.width||!rect.height)return;
 const x=(event.clientX-rect.left)*660/rect.width,y=(event.clientY-rect.top)*495/rect.height;
 const guest=mayVisibleGuests.findLast(({x:gx,y:gy,height})=>Math.abs(gx-x)<=height*.21&&y<=gy&&y>=gy-height);
 if(!guest)return;
 const name=guest.name??kerbGuests[guest.sprite]?.name;
 const person=festivalPeople('may').find(contact=>contact.name===name);
 if(person)openFestivalPerson('may',person);
});
