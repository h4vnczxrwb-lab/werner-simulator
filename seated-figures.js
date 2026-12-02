'use strict';

const seatedWardrobe={
 Tim:['#30334f','#22263c','#252b46','#2a211e',15,18],
 Manu:['#c9a270','#514438','#252629','#352620',15,23],
 Idde:['#35486a','#324568','#232334','#45342a',16,18,'checks'],
 Toady:['#ac8caa','#30345b','#27243a','#412d24',14,17,'print'],
 Patrick:['#445587','#5375aa','#ada7a0','#59402e',17,21,'pocket',true],
 Holger:['#d4bec0','#38303d','#362a2a','#2a2425',19,25,'collar'],
 GastBraun:['#88583d','#3e5164','#47342a','#6a402b',15,27,'stripes'],
 GastPflaume:['#514047','#352c37','#372725','#4a3330',15,27],
 Elleg:['#413844','#453737','#3b2b28','#a69b90',19,25,'checks'],
 Kai:['#303e5a','#28354d','#24212a','#533627',15,26],
 Raymundo:['#d0c0b9','#314065','#26212a','#422c25',20,27,'collar'],
 Michael:['#364b70','#30394f','#22232b','#695342',15,15,'collar'],
 Werner:['#b66f60','#444351','#272730','#303046',21,19,'print'],
 Lissy:['#41364d','#484451','#2d272e','#b28b60',15,20,'stripes'],
 Hogan:['#44393c','#405169','#34292a','#86624c',25,27],
};
const seatedHeadCrops={
 Kai:[10,24,16],Raymundo:[13,31,21],Michael:[12,29,19],
 Werner:[13,28,15],Lissy:[6,20,13],Hogan:[18,39,22],
};
const kerbHeadCrops=[
 [8,17,10],[8,16,10],[6,17,11],[7,17,10],
 [6,18,10],[6,17,11],[7,18,10],[6,18,11],
];
const seatedProfileHeadRows=[25,26,25,24,25,25,28,24,24];
const seatedVerticalHeadRows=[26,26,27,25,26,27,29,27,26];
const seatedProfileLips=[
 [34,16],[33,17],[36,17],[33,18],[36,18],[39,19],[38,16],[37,16],[38,18],
];
const seatOutfits=new Map();

function seatedOutfit(name,wanted,t,canChange){
 let outfit=seatOutfits.get(name);
 if(!outfit){
   outfit={bare:name==='Michael'?false:wanted,start:null};
   seatOutfits.set(name,outfit);
 }
 if(outfit.start!==null&&t-outfit.start>=friendShirtDuration)outfit.start=null;
 if(outfit.start===null&&canChange&&outfit.bare!==wanted){
   outfit.bare=wanted;
   outfit.start=t;
   if(name==='Michael')michaelJacketAt=t;
 }
 const progress=outfit.start===null?1:limit((t-outfit.start)/friendShirtDuration);
 return {bare:progress<.51?!outfit.bare:outfit.bare,progress};
}

function figureColor(color,factor){
 const rgb=parseInt(color.slice(1),16);
 return '#'+[16,8,0].map(shift=>Math.min(255,Math.round((rgb>>shift&255)*factor)).toString(16).padStart(2,'0')).join('');
}

function figurePath(points,color){
 ctx.beginPath();
 ctx.moveTo(...points[0]);
 for(const point of points.slice(1)){
   if(point.length===2)ctx.lineTo(...point);
   else ctx.quadraticCurveTo(...point);
 }
 ctx.closePath();
 ctx.fillStyle=color;
 ctx.fill();
}

function figureLeg(hip,knee,ankle,width,trouser,skin,shoe,front,bareLeg,boxers,far){
 const tone=figureColor(trouser,far?.76:1);
 const outline=figureColor(trouser,.58);
 const legColor=bareLeg?skin[1]:tone;
 ctx.save();
 ctx.lineJoin='round';
 ctx.lineCap='round';
 line([hip,knee,ankle],bareLeg?skin[0]:outline,width+2);
 line([hip,knee,ankle],legColor,width);
 if(bareLeg){
   const cutoff=boxers?.40:.76;
   line([hip,[mix(hip[0],knee[0],cutoff),mix(hip[1],knee[1],cutoff)]],tone,width+.6);
 }
 line([[mix(hip[0],knee[0],.58)-width*.21,mix(hip[1],knee[1],.58)], [knee[0]-width*.21,knee[1]+1],
   [ankle[0]-width*.21,ankle[1]-1]],figureColor(legColor,1.22),1.25);
 ctx.restore();
 const [x,y]=ankle;
 const toe=front?0:3;
 figurePath([[x-width*.55,y+3],[x-width*.49,y-1,x-width*.34,y-2],[x+width*.27,y-2],
   [x+width*.58+toe,y+1,x+width*.6+toe,y+3],[x+width*.58+toe,y+5],[x-width*.54,y+5]],
   boxers?skin[0]:shoe);
 line([[x-width*.46,y+4],[x+width*.46+toe,y+4]],figureColor(boxers?skin[1]:shoe,1.5),1);
}

function seatedHead(art,cell,name,index,face,neck,hair,headRows){
 const column=seatedRoles.indexOf(name);
 const atlas=face==='profile'?sideIdleArt:verticalSeatArt;
 const sheetWidth=face==='profile'?seatedTileWidth:verticalSeatTileWidth;
 if(column>=0&&atlas.complete&&atlas.naturalWidth){
   const rows=(face==='profile'?seatedProfileHeadRows:seatedVerticalHeadRows)[column];
   const offset=face==='profile'?34:32;
   const sourceY=face==='rear'?108:0;
   ctx.drawImage(atlas,column*sheetWidth+offset-17,sourceY,34,rows,neck-17,-82-rows,34,rows);
   return -81-rows;
 }
 if(face==='rear'){
   const longHair=name==='Lissy'||[2,3,5,7].includes(index);
   figurePath([[neck-8,-88],[neck-11,-94,neck-9,-101],[neck-6,-107,neck+1,-107],
     [neck+8,-107,neck+10,-99],[neck+12,-93,neck+8,longHair?-83:-87],[neck-4,longHair?-82:-86]],hair);
   line([[neck-6,-101],[neck-3,-104],[neck+4,-104],[neck+7,-100]],figureColor(hair,1.35),1.5);
   return -107;
 }
 const actor=characterArt[name]??art;
 const [sx,sy,sw,sh]=cell??[0,0,actor.naturalWidth,actor.naturalHeight];
 const [left,right,rows]=kerbHeadCrops[index]??seatedHeadCrops[name]??[0,sw,headRows];
 const scale=108/sh;
 const width=(right-left)*scale;
 const top=-84-rows*scale;
 ctx.drawImage(actor,sx+left,sy,right-left,rows,neck-width/2,top,width,rows*scale);
 return top+1;
}

function paintSeatedTorso(neck,hip,build,profile,front,skin,shirt,detail,bare){
 const chest=build*(profile?.73:.79);
 const waist=chest*(build>=20?.87:.81);
 const belly=build>=20?chest*1.04:chest*.89;
 const center=profile?-1:0;
 const shade=bare?skin[0]:figureColor(shirt,.61);
 const middle=bare?skin[1]:shirt;
 const light=bare?(skin[2]??figureColor(middle,1.2)):figureColor(shirt,1.24);
 figurePath([[neck-4,-92],[neck+5,-92],[neck+4,-85,neck+5,-81],
   [neck+8,-78],[neck-9,-78],[neck-5,-82,neck-4,-86]],skin[0]);
 figurePath([[neck-2,-91],[neck+4,-91],[neck+2,-85,neck+3,-81],
   [neck+6,-78],[neck-6,-79],[neck-3,-84]],skin[1]);
 figurePath([[neck-6,-82],[center-chest*.89,-81,center-chest,-74],[center-belly,-65,center-belly,-57],
   [center-waist,-51,center-waist-1,hip+2],[center+waist+1,hip+2],
   [center+belly,-51,center+belly,-57],[center+chest,-68,center+chest,-75],
   [neck+chest*.6,-81,neck+6,-82],[neck,-78]],shade);
 figurePath([[neck-5,-80],[center-chest*.84,-78,center-chest+2,-72],[center-belly+2,-63,center-belly+2,-58],
   [center-waist+1,-51,center-waist+1,hip],[center+waist-1,hip],
   [center+belly-1,-50,center+belly-1,-58],[center+chest-2,-70,center+chest-2,-75],
   [neck+chest*.55,-79,neck+5,-80],[neck,-76]],middle);
 if(bare){
   if(front||profile){
     line([[neck-chest*.52,-74],[neck-2,-76],[neck,-74],[neck+chest*.46,-76]],light,1.35);
     line([[center-chest*.48,-65],[center-3,-63],[center+1,-64],[center+chest*.48,-64]],shade,1.05);
     oval(center+2,-51,1.1,.65,shade);
   }else line([[neck,-75],[center-1,-64],[center,-52]],shade,1.2);
 }else{
   line([[center-chest*.65,-72],[center-belly*.74,-63],[center-waist*.72,-49]],light,1.15);
   line([[center-chest*.53,hip-3],[center+chest*.40,hip-4]],shade,1.1);
   if(detail==='collar'&&(front||profile)){
     line([[neck-5,-80],[neck-3,-75],[neck,-77],[neck+4,-75],[neck+6,-80]],light,1.35);
     line([[neck,-76],[center+2,-63],[center+2,hip-2]],shade,1.15);
     for(const y of [-71,-64,-57,-50])box(center+2,y,1,1,light);
   }else if(detail==='stripes'||detail==='checks'){
     for(const y of [-72,-65,-58,-51])line([[center-chest*.65,y],[center+chest*.66,y+.5]],light,1.1);
     if(detail==='checks')for(const x of [-4,0,4])line([[x,-74],[x,-50]],shade,1);
   }else if(detail==='print'&&(front||profile)){
     oval(center+3,-68,3,3,shade);
     line([[center+1,-67],[center+4,-70]],light,1.25);
   }else if(detail==='pocket'&&(front||profile)){
     line([[center+3,-68],[center+7,-68],[center+7,-63],[center+3,-63]],shade,1.1);
   }
 }
}

function seatedFigureView(name,seat,height,facing,forwardReach=false){
 const view=sipView(seat,height,facing);
 const profile=view.face==='profile';
 const rear=view.face==='rear';
 const build=seatedWardrobe[name]?.[4]??16;
 const unit=height/108;
 const shoulderX=build*(profile?.56:.69);
 const shoulders=[[-shoulderX,-74],[shoulderX,-74]];
 const wrists=profile?[[9,-44],[16,-45]]:rear?[[-build*.42,-41],[build*.42,-41]]:[[-build*.54,-40],[build*.54,-40]];
 const active=rear||profile&&!forwardReach?0:1;
 const bend=profile||rear?1:-1;
 return {...view,shoulders,wrists,active,armSide:bend,fixedJoints:true,
   shoulder:shoulders[active].map(value=>value*unit),rest:wrists[active].map(value=>value*unit)};
}

function seatedActionView(name,seat,height,facing,drink,gesture=null){
 const view=seatedFigureView(name,seat,height,facing);
 if(view.face!=='profile'||(!drink||drink.held)&&!gesture?.pickup)return view;
 // Choose the arm at pickup and keep it through the entire movement.
 const pickup={...drink,age:glassGripAt,spot:drink?.spot??[0,0]};
 const reach=gesture?.pickup?{...gesture,lift:0,reach:1}:null;
 const near=sipArmPose(pickup,height,view,null,reach);
 return near.inReach?view:seatedFigureView(name,seat,height,facing,true);
}

function paintSeatedFigure(art,cell,name,height,seat,arm,t,facing,slump,wantedBare,boxers,masked,motion){
 const index=cell?kerbGuests.findIndex(guest=>guest.name===name):-1;
 const fallback=kerbSeatColors[index]??['#565260','#3d4050','#2d272a','#4d372c'];
 const [shirt,trousers,shoe,hair,build=16,headRows=16,detail,shorts]=seatedWardrobe[name]??fallback;
 const skin=friendRig[name]?.skin??['#8d503a','#be835d','#e4ab82'];
 const outfit=index>=0?kerbOutfitLevel(name,t):0;
 const wantsBare=index<0&&(wantedBare||name==='Michael'&&personAlcohol(name,t)>=shirtLevel);
 const drink=arm?.drink;
 const seatedGesture=arm?.seatGesture??(arm?.prop?{target:'out',lift:arm.row===1?.92:.39,prop:arm.prop}:null);
 const changing=seatedOutfit(name,wantsBare,t,!drink&&!seatedGesture&&!slump&&index<0&&name!=='Werner');
 const manual=motion?.friendType==='shirt';
 const progress=manual?motion.phase:changing.progress;
 const hasShirt=!(manual?progress>=.51:name==='Werner'?wantedBare:changing.bare);
 const undressing=progress<1&&!slump&&!drink&&(manual||changing.progress<1);
 const lift=smooth(progress/.48)*(1-smooth((progress-.58)/.42));
 const gesture=undressing?{target:'head',lift}:seatedGesture;
 const action=drink||gesture;
 const view=seatedActionView(name,seat,height,facing,drink,gesture);
 const profile=view.face==='profile',front=view.face==='front',rear=view.face==='rear';
 const unit=height/108;
 const hip=-108*(1-torsoFraction);
 const neck=profile?1:0;
 const {shoulders,wrists,active}=view;
 const activeSide=active===0?-1:1;
 const scaled=point=>point.map(value=>value*unit);
 const column=seatedRoles.indexOf(name);
 const lips=profile?seatedProfileLips[column]:front?frontLipPixels[column]:null;
 const headRowsForView=profile?seatedProfileHeadRows:seatedVerticalHeadRows;
 const maskVisible=masked&&!rear;
 const headMouth=scaled(maskVisible?[neck+6,-90]:lips?
   [neck+lips[0]-(profile?34:32),-82-headRowsForView[column]+lips[1]]:
   [rear?-7:neck+(name==='Michael'?-1:1),-89]);
 const posing=action?sipArmPose(drink??{age:0,spot:[0,0],held:false},height,view,headMouth,gesture):null;
 const kerbOutfit=kerbClothing(name);
 const outfitShirt=outfit?'#ac9b86':kerbOutfit?kerbShirtColor:shirt;
 const armArt=seatedArmArtwork(name,!hasShirt,outfitShirt);
 if(kerbOutfit&&!outfit)armArt.sleeveLength=.57;
 const shadedShirt=figureColor(outfitShirt,.70);
 if(hasShirt)armArt.sleeve=[shadedShirt,outfitShirt];
 armArt.skin=skin;
 armArt.armScale=build*.0052;
 const drawArm=(i,far,wardrobeLift=0)=>{
   const attachment=scaled(shoulders[i]);
   const shoulder=front&&posing?transformReachPoint(attachment,posing.lean):attachment;
   const side=i===0?-1:1;
   const rest=wrists[i];
   const hand=scaled([mix(rest[0],side*8,wardrobeLift),mix(rest[1],-102,wardrobeLift)]);
   const bend=profile?1:-side;
   const joints=front?frontArmJoints(shoulder,hand,height,side):fixedArmJoints(shoulder,hand,height,bend);
   const sleeve=armArt.sleeve;
   const colors=far?{...armArt,sleeve:sleeve?.map(color=>figureColor(color,.81))}:armArt;
   drawSippingArm(colors,height,null,{shoulder,...joints});
 };
 const brief=boxers||outfit===2;
 const pants=brief?'#cebfb1':name==='Holger'&&!hasShirt?'#2a3146':trousers;
 ctx.save();
 ctx.scale(unit,unit);
 for(const side of [-1,1]){
   const x=side*build*.44;
   const knee=profile?[20+side*5,-29+side*2]:[x*1.18,rear?-36:-28];
   const ankle=profile?[knee[0]-1,-7+side*2]:[x*1.18,rear?-11:-5];
   figureLeg([profile?side*4:x*.74,hip-1],knee,ankle,build*.55,pants,skin,shoe,
     !profile,brief||shorts||index===1,brief,side===-1);
 }
 oval(0,hip,build*.67,4.2,figureColor(pants,.85));
 ctx.restore();

 const head=()=>{
   const top=seatedHead(art,cell,name,index,view.face,neck,hair,headRows);
   if(kerbOutfit==='leader')drawKerbHat(neck,top,25);
   if(maskVisible){
     oval(neck,-96,11,11,'#d58d83');
     oval(neck+4,-92,8,5,'#b76d67');
     box(neck+3,-93,1.3,1.3,'#693b40');
   }
 };
 if(rear&&posing)drawSippingArm(armArt,height,drink,posing,gesture);
 const passive=1-active;
 const upper=()=>{
   ctx.save();
   if(posing)ctx.transform(...posing.lean);
   if(!front&&(!profile||passive===1))drawArm(passive,true,undressing?lift:0);
   if(!posing&&(rear||profile&&active===1))drawArm(active,true);
   ctx.save();
   ctx.scale(unit,unit);
   paintSeatedTorso(neck,hip,build,profile,!rear,skin,outfitShirt,kerbOutfit?null:detail,!hasShirt);
   if(kerbOutfit&&hasShirt&&!outfit&&!undressing)
     drawKerbShirtPrint(profile?1:0,-68,Math.min(25,build*1.05),profile?facing:1);
   if(!front||!posing)head();
   ctx.restore();
   if(profile&&passive===0)drawArm(passive,false,undressing?lift:0);
   if(!posing&&profile&&active===0)drawArm(active,false);
   ctx.restore();
   if(front){
     if(posing){
       // The head follows the neck through the lean and keeps its proportions.
       const [x,y]=transformReachPoint(scaled([neck,-86]),posing.lean);
       ctx.save();
       ctx.translate(x,y);
       ctx.rotate(Math.atan2(posing.lean[1],posing.lean[0]));
       ctx.scale(unit,unit);
       ctx.translate(-neck,86);
       head();
       ctx.restore();
     }
     drawArm(passive,false,undressing?lift:0);
     if(!posing)drawArm(active,false);
   }
 };
 if(slump)slumpUpperBody(height,hip*unit,slump,upper);
 else upper();
 if(!rear&&posing)drawSippingArm(armArt,height,drink,posing,gesture);
 if(undressing&&posing&&lift>.25){
   const [x,y]=posing.hand;
   ctx.save();
   ctx.translate(x-activeSide*height*.08,y);
   ctx.rotate(activeSide*.26);
   const fabric=height*.19;
   figurePath([[-fabric,-fabric*.38],[-fabric*.54,-fabric*.75],[fabric*.61,-fabric*.56],[fabric,-fabric*.18],
     [fabric*.63,fabric*.08],[fabric*.48,fabric*.56],[-fabric*.58,fabric*.45]],shadedShirt);
   figurePath([[-fabric*.51,-fabric*.57],[fabric*.59,-fabric*.42],[fabric*.41,fabric*.39],[-fabric*.49,fabric*.28]],outfitShirt);
   ctx.restore();
 }
}
