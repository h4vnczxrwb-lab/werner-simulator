'use strict';

const glassGripAt=.31;
const glassAtMouth=.84;
const glassLowerAt=1.37;
const glassOnTable=2.02;
const upperArmRatio=.16;
const forearmRatio=.178;
// Outer edges of the resting sleeves and hands in the front-view sprites.
const clothedArmPixels=[
 [[49,32],[49,47],[46,58],[43,62]], [[47,32],[49,48],[46,57],[42,63]],
 [[48,32],[50,48],[49,57],[44,62]], [[45,33],[49,47],[50,59],[46,65]],
 [[49,33],[53,48],[53,58],[46,65]], [[50,33],[53,48],[53,58],[47,65]],
 [[47,33],[52,49],[49,57],[44,64]], [[48,33],[50,49],[50,59],[44,64]],
 [[50,33],[54,48],[54,58],[48,64]],
];
const bareArmPixels=[
 [[47,34],[51,48],[51,57],[47,63]], [[47,34],[51,48],[51,57],[47,63]],
 [[49,34],[52,48],[51,57],[48,63]], [[46,34],[50,48],[52,57],[48,65]],
 [[49,34],[53,48],[55,57],[49,65]], [[48,34],[54,48],[56,57],[50,65]],
];

function glassSip(key,age,spot,level=1,left=0,held=false){
 return {drink:{key,age,spot,level,left,held}};
}
function glassIsHeld(age){
 return age>=glassGripAt&&age<glassOnTable;
}
function glassLevel({age,level,left}){
 return mix(level,left,smooth((age-glassAtMouth)/(glassLowerAt-glassAtMouth)));
}
const mariacronReaction='Ah … Mariacron. Naja. Besser als nix.';
function reactToMariacron(serving,name,t){
 if(serving.tasted||t-serving.begin<glassLowerAt)return;
 serving.tasted=true;
 showSceneAside(name,mariacronReaction);
}
function glassFromSeat(seat){
 const [x,y]=seat.pos;
 switch(seat.direction){
   case 'north':return seat.at==='stools'?[x-2,130]:[x-2,y-12];
   case 'south':return [x-2,y+2];
   case 'east':return [164,y-5];
   default:return seat.at==='stools'?[166,y-5]:[174,y-5];
 }
}
function servingGlassSpot(at,index){
 const seat=seating[at]?.[index];
 return seat?glassFromSeat(seat):roundGlassSpot(at,0);
}

// Follow the sleeve contour while removing the resting arm from the base sprite.
function drawSippingBody(art,[sx,sy,sw,sh],[x,y,w,h],side,vertical,fullHeight=sh,lean=null,werner=false,hogan=false,rear=false,sideAtlas=false){
 const contour=hogan?[[.32,1],[.35,.85],[.44,.88],[.50,.86],[.53,.81],[.65,.82],[.67,1]]:werner?[[.18,1],[.23,.79],[.32,.86],[.46,.87],[.49,1],[.64,1]]:
   rear?[[.26,1],[.31,.84],[.40,.74],[.52,.68],[.61,.64],[.70,.69]]:
   sideAtlas?[[.28,1],[.34,.69],[.43,.648],[.51,.64],[.58,.65],[.63,1]]:
   vertical?[[.26,1],[.33,.76],[.43,.65],[.54,.565],[.62,.565],[.68,1]]:
     [[.27,1],[.34,.80],[.44,.73],[.57,.73],[.64,1]];
 const first=Math.round(contour[0][0]*fullHeight);
 const waist=Math.min(sh,Math.round(fullHeight*(hogan?.67:rear?.69:vertical?.64:.61)));
 const topRows=Math.min(first,sh);
 const band=h/sh;
 ctx.save();
 if(lean)ctx.transform(...lean);
 ctx.drawImage(art,sx,sy,sw,topRows,x,y,w,topRows*band+.13);
 let edge=0;
 // Group source rows so the contour still paints at room-overview zoom.
 for(let row=topRows;row<waist;row+=3){
   const rows=Math.min(3,waist-row);
   const position=(row+rows*.5)/fullHeight;
   if(edge+2<contour.length&&position>=contour[edge+1][0])edge++;
   const [from,wide]=contour[edge], [to,narrow]=contour[edge+1];
   const visible=mix(wide,narrow,limit((position-from)/(to-from)));
   const offset=side>0?0:1-visible;
   ctx.drawImage(art,sx+sw*offset,sy+row,sw*visible,rows,
     x+w*offset,y+band*row,w*visible,band*rows+.17);
   if(vertical&&side>0&&position>=.55){
     const lapWidth=Math.min(.14,1-visible);
     ctx.drawImage(art,sx+sw*visible,sy+Math.round(fullHeight*.65),sw*lapWidth,rows,
       x+w*visible,y+band*row,w*lapWidth,band*rows+.17);
   }
 }
 ctx.restore();
 if(waist<sh){
   ctx.drawImage(art,sx,sy+waist,sw,sh-waist,x,y+waist*band,w,(sh-waist)*band);
 }
}
function pointDistance(a,b){return Math.hypot(b[0]-a[0],b[1]-a[1]);}
function withinReach(from,to,length){
 const distance=pointDistance(from,to);
 if(distance<=length)return to;
 return [mix(from[0],to[0],length/distance),mix(from[1],to[1],length/distance)];
}
function reachTransform(height,face,direction,lean){
 const pivot=-height*(1-torsoFraction);
 const angle=direction*lean*(face==='profile'?.66:face==='rear'?.17:.055);
 const a=Math.cos(angle),b=Math.sin(angle),c=-b;
 // Foreshorten a face-on reach around the same hip joint used for profile and rear.
 const d=a*(face==='front'?1-.54*lean:1);
 return [a,b,c,d,-pivot*c,pivot*(1-d)];
}
function transformReachPoint([x,y],[a,b,c,d,e,f]){
 return [a*x+c*y+e,b*x+d*y+f];
}
function leanToReach(shoulder,hand,height,face,reach,maxLean=1){
 const delta=hand[0]-shoulder[0];
 const direction=Math.abs(delta)<.5?0:Math.sign(delta);
 const transform=(amount)=>reachTransform(height,face,direction,amount);
 if(!maxLean||pointDistance(shoulder,hand)<=reach)return transform(0);
 if(pointDistance(transformReachPoint(shoulder,transform(maxLean)),hand)>=pointDistance(shoulder,hand))return transform(0);
 let near=0,far=maxLean;
 for(let step=0;step<12;step++){
   const middle=(near+far)/2;
   if(pointDistance(transformReachPoint(shoulder,transform(middle)),hand)>reach)near=middle;
   else far=middle;
 }
 return transform(far);
}
function boundedElbow(shoulder,hand,height,side,werner=false){
 const upper=height*upperArmRatio,lower=height*forearmRatio;
 const preferred=[mix(shoulder[0],hand[0],.43)+side*height*(werner?.19:.045),
   Math.max(shoulder[1],mix(shoulder[1],hand[1],.40))+height*(werner?.09:.115)];
 return fitElbow(shoulder,hand,preferred,upper,lower);
}
function fitElbow(shoulder,hand,preferred,upper,lower){
 if(pointDistance(shoulder,preferred)<=upper&&pointDistance(hand,preferred)<=lower)return preferred;
 const upperEdge=withinReach(shoulder,preferred,upper);
 if(pointDistance(hand,upperEdge)<=lower)return upperEdge;
 const lowerEdge=withinReach(hand,preferred,lower);
 if(pointDistance(shoulder,lowerEdge)<=upper)return lowerEdge;
 const distance=pointDistance(shoulder,hand);
 const dx=(hand[0]-shoulder[0])/distance,dy=(hand[1]-shoulder[1])/distance;
 const along=(upper**2-lower**2+distance**2)/(2*distance);
 const offset=Math.sqrt(Math.max(0,upper**2-along**2));
 const middle=[shoulder[0]+dx*along,shoulder[1]+dy*along];
 const sign=(preferred[0]-middle[0])*-dy+(preferred[1]-middle[1])*dx<0?-1:1;
 return [middle[0]-dy*offset*sign,middle[1]+dx*offset*sign];
}
// Keep upper-arm and forearm length fixed across every pose; targets outside reach are clamped.
function fixedArmJoints(shoulder,target,height,side){
 const upper=height*upperArmRatio,lower=height*forearmRatio;
 const dx=target[0]-shoulder[0],dy=target[1]-shoulder[1];
 const distance=Math.hypot(dx,dy);
 const x=distance>0?dx/distance:0, y=distance>0?dy/distance:1;
 const reach=Math.max(Math.abs(upper-lower)+.01,Math.min(distance,upper+lower-.01));
 const along=(reach**2+upper**2-lower**2)/(2*reach);
 const bend=Math.sqrt(Math.max(0,upper**2-along**2));
 return {
   hand:[shoulder[0]+x*reach,shoulder[1]+y*reach],
   elbow:[shoulder[0]+x*along-side*y*bend,shoulder[1]+y*along+side*x*bend],
 };
}
// Use a single elbow hinge for authored motion. The sign is fixed for the shot
// and defines the projection of flexion, not the anatomical side of the arm.
function anatomicalArmJoints(shoulder, lengths, shoulderAngle, elbowFlex, projectedFlexDirection){
 if(projectedFlexDirection!==1&&projectedFlexDirection!==-1)throw new RangeError('Armprojektion fehlt');
 if(!Number.isFinite(shoulderAngle)||!Number.isFinite(elbowFlex)||elbowFlex<0||elbowFlex>Math.PI*5/6){
   throw new RangeError('Ungültige Armbeugung');
 }
 const advance=(point,length,angle)=>[point[0]+length*Math.sin(angle),point[1]+length*Math.cos(angle)];
 const elbow=advance(shoulder,lengths[0],shoulderAngle);
 const hand=advance(elbow,lengths[1],shoulderAngle+projectedFlexDirection*elbowFlex);
 return {elbow,hand};
}
function rearPocketArmJoints(shoulder,target,height,projectedFlexDirection){
 const lengths=[height*upperArmRatio,height*forearmRatio];
 const {elbow,hand}=fixedArmJoints(shoulder,target,height,projectedFlexDirection);
 const upper=Math.atan2(elbow[0]-shoulder[0],elbow[1]-shoulder[1]);
 const lower=Math.atan2(hand[0]-elbow[0],hand[1]-elbow[1]);
 const flex=Math.min(Math.PI*5/6,Math.acos(Math.max(-1,Math.min(1,Math.cos(lower-upper)))));
 return anatomicalArmJoints(shoulder,lengths,upper,flex,projectedFlexDirection);
}
const frontUpperArmRatio=.17;
const frontForearmRatio=.19;
function frontArmJoints(shoulder,target,height,side){
 const upper=height*frontUpperArmRatio,lower=height*frontForearmRatio;
 const hand=withinReach(shoulder,target,upper+lower-.01);
 // In the front view the bones can point into the scene and appear shorter.
 // Keep the elbow low and on its own side as the hand comes up to the face.
 const preferred=[shoulder[0]+side*height*.042,shoulder[1]+height*.133];
 return {hand,elbow:fitElbow(shoulder,hand,preferred,upper,lower)};
}
function sipView(seat,height,facing){
 const direction=seat?.direction;
 const face=direction==='north'?'rear':direction==='south'?'front':'profile';
 const footOffset=seat?Math.round(height*(1-torsoFraction)*seatedScale)-2:0;
 return {seat,footOffset,facing:face==='profile'?facing:1,face};
}
function canReachServing(seat,name,[x,y],key){
 const facing=seat.direction==='west'?-1:1;
 const [sx,sy]=seat.pos;
 const height=spriteHeight(name);
 const pickup={key,age:glassGripAt,spot:[x-sx,y-sy],held:false};
 return sipArmPose(pickup,height,seatedActionView(name,seat,height,facing,pickup)).inReach;
}
const frontLipPixels=[[32,16],[32,17],[31,17],[32,20],[33,19],[33,21],[32,21],[33,18],[33,20]];
const bareLipPixels=[[32,17],[32,17],[31,17],[32,20],[34,20],[33,23]];
const profileLipPixels={
 Tim:[16,12],Manu:[17,13],Idde:[18,13],Toady:[13,14],Patrick:[20,14],Holger:[20,18],
 GastBraun:[34,14],GastPflaume:[12,13],Elleg:[26,17],Werner:[24,10],Hogan:[36,14],Haschert:[11,9],
};

function mouthForSip(art,cell,[left,top,width],name,height,face,bare){
 if(face!=='profile'){
   const [x,y]=(bare?bareLipPixels:frontLipPixels)[seatedRoles.indexOf(name)]??[32,18];
   // In the back view, the cheek hides the actual point of contact.
   if(face==='rear')return [-height*.095,top+2+y*height/poseTileHeight];
   return [(x-verticalSeatTileWidth/2)*height/poseTileHeight,top+y*height/poseTileHeight];
 }
 const original=characterArt[name];
 const [x,y]=profileLipPixels[name]??[15,8];
 const sourceWidth=cell?.[2]??original?.naturalWidth??art.naturalWidth;
 const sourceHeight=cell?.[3]??original?.naturalHeight??art.naturalHeight;
 return [left+x*width/sourceWidth,top+y*height/sourceHeight];
}

function heldGlassRim(key,side){
 const {mass,weizen}=drinks[key]??{};
 return [(side>0?-4:0)+(mass?4:weizen?3:2),mass?-4:weizen?-4.8:isTulipOrColaGlass(key)?-4.3:key==='rotwein'||key==='weisswein'?-5:key==='fernet'?-4.4:isShortShotGlass(key)?-1.8:-2.8];
}
function isTulipOrColaGlass(key){return ['beer','pepperbeer','asbach','mariacron'].includes(key);}
function isShortShotGlass(key){return key==='himbi'||key==='pepperwater';}
function rotateSipPoint([x,y],angle){
 return [x*Math.cos(angle)-y*Math.sin(angle),x*Math.sin(angle)+y*Math.cos(angle)];
}
function glassLipOffset(side,angle,werner,tall=false,frontKey=null){
 const [x,y]=frontKey?heldGlassRim(frontKey,side):
   [tall?(side>0?-4:6):-side*(werner?4:3.2),tall?-4.8:-2.8];
 return rotateSipPoint([x,y],angle);
}

function sipArmPose({key,age,spot,held,transfer=false,rim,maxLean,tableGrip},height,view,lips=null,gesture=null){
 const {seat,footOffset,facing,face,werner,hogan,bareHip}=view;
 const side=face==='rear'?-1:1;
 const front=view.fixedJoints&&face==='front';
 const scale=seat?seatedScale:1;
 const gripX=spot[0]*facing+(facing<0?-4:0)+(side>0?4:0);
 const tall=Boolean(drinks[key]?.weizen||drinks[key]?.mass);
 const grip=tableGrip?[(spot[0]+tableGrip[0])*facing,(spot[1]-footOffset)/scale+tableGrip[1]]:
   [gripX,(spot[1]-footOffset)/scale+(tall?0:3)];
 const raised=transfer?0:smooth((age-glassGripAt)/(glassAtMouth-glassGripAt))*
   (1-smooth((age-glassLowerAt)/(glassOnTable-glassLowerAt)));
 const reach=held?0:smooth(age/glassGripAt)*(1-smooth((age-glassOnTable)/.30));
 const armSide=view.armSide??side;
 const rest=view.rest??(bareHip?[height*.10,-height*(1-torsoFraction)+1]:
   hogan?[height*.23,-height*.35]:[armSide*height*.16,-height*.43]);
 const mouth=lips??[side*height*(face==='rear'?.095:.06),-height*.82];
 const drinkingAngle=-side*.91;
 const lipOffset=rim?rotateSipPoint(rim(side),drinkingAngle):
   glassLipOffset(side,drinkingAngle,werner,tall,front||isTulipOrColaGlass(key)||isShortShotGlass(key)?key:null);
 const mouthGrip=[mouth[0]-lipOffset[0],mouth[1]-lipOffset[1]];
 const tilt=drinkingAngle*smooth((raised-.60)/.40);
 const shoulder=view.shoulder??(hogan?[height*.195,-height*.66]:werner?[height*.125,-height*.76]:
   [side*height*(face==='profile'?.085:.124)+(bareHip?.dx??0),-height*(face==='rear'?.698:.735)+(bareHip?.dy??0)]);
 const gripped=held||glassIsHeld(age);
 const low=held?rest:grip;
 const frontHandSide=view.active===0?-1:1;
 const endpoint=gesture?.target==='rearPocket'?[-side*height*.105,-height*.405]:
   gesture?.target==='head'?[(front?frontHandSide:armSide)*height*.11,-height*.955]:
   gesture?.target==='lap'?front?[frontHandSide*height*.13,-height*.34]:[side*height*.056,-height*.405]:
   gesture?.target==='out'?[side*height*.27,-height*.57]:
   front?[mouth[0]+2.5*frontHandSide,mouth[1]+2.4]:[mouth[0]+(face==='profile'?-1:side)*1.6,mouth[1]+1.5];
 const pickup=gesture?.pickup?
   [gesture.pickup[0]*facing,(gesture.pickup[1]-footOffset)/scale]:rest;
 const gestureRest=gesture?.pickup?rest.map((point,i)=>mix(point,pickup[i],gesture.reach)):rest;
 const target=gesture?gestureRest.map((point,i)=>mix(point,endpoint[i],gesture.lift)):transfer?grip:gripped?[mix(low[0],mouthGrip[0],raised),mix(low[1],mouthGrip[1],raised)]:
   [mix(rest[0],grip[0],reach),mix(rest[1],grip[1],reach)];
 const armLength=height*(front?frontUpperArmRatio+frontForearmRatio:upperArmRatio+forearmRatio);
 const lean=['smoke','rearPocket'].includes(gesture?.target)?reachTransform(height,face,0,0):leanToReach(shoulder,target,height,face,armLength*.96,maxLean);
 const joint=transformReachPoint(shoulder,lean);
 const hand=withinReach(joint,target,armLength);
 const joints=gesture?.target==='rearPocket'?rearPocketArmJoints(joint,target,height,armSide):
   front?frontArmJoints(joint,target,height,frontHandSide):
   view.fixedJoints?fixedArmJoints(joint,target,height,armSide):{hand,elbow:boundedElbow(joint,hand,height,armSide,werner)};
 const propSide=front&&gesture?.target==='smoke'?-frontHandSide:side;
 return {side,propSide,...joints,shoulder:joint,raised,tilt,gripped,lean,inReach:pointDistance(joints.hand,target)<.05};
}
function armArtwork(art,cell,name,bare){
 if(name==='Haschert')return {jointed:true,skin:['#985b44','#d89b70'],sleeve:['#24242a','#414047'],sleeveLength:.86,armScale:.077};
 if(name==='Hogan')return {art,points:[[51,37],[54,48],[55,59],[55,65]],width:2,skin:['#934c2f','#d57b4e'],armScale:.077,opaqueSkin:true};
 if(name==='Werner')return {
   art,points:[[8,21],[6,27],[7,34],[11,38]],width:3,opaqueSkin:true,
 };
 if(cell&&kerbGuests.some(guest=>guest.name===name)){
   const right=cell[0]+18,top=cell[1];
   return {art,points:[[right,top+13],[right+1,top+20],[right+1,top+27],[right,top+29]],width:4};
 }
 const index=seatedRoles.indexOf(name);
 const atlas=bare?verticalBareSeatArt:verticalSeatArt;
 const pixels=(bare?bareArmPixels:clothedArmPixels)[index];
 if(!pixels||!atlas.complete||!atlas.naturalWidth)return null;
 return {art:atlas,points:pixels.map(([x,y])=>[index*verticalSeatTileWidth+x,y]),width:9};
}
function drawArmSegment({art,width,opaqueSkin,skin=['#af5f46','#e68f6e']},[x,y],end,[startX,startY],[endX,endY],fromWidth,toWidth){
 const length=pointDistance([x,y],end);
 if(length<.1)return;
 const rows=Math.max(2,Math.ceil(length*2));
 ctx.save();
 ctx.translate(x,y);
 ctx.rotate(Math.atan2(end[1]-y,end[0]-x)-Math.PI/2);
 for(let row=0;row<rows;row++){
   const phase=(row+.5)/rows;
   const edge=Math.round(mix(startX,endX,phase));
   const sourceY=Math.round(mix(startY,endY,phase));
   const pixels=mix(fromWidth,toWidth,phase);
   const top=length*row/rows;
   const band=length/rows+(opaqueSkin?.24:.19);
   if(opaqueSkin){
     // Keep the full arm opaque even where the source sprite has transparent edge pixels.
     ctx.fillStyle=skin[0];
     ctx.fillRect(-pixels/2,top,pixels,band);
     ctx.fillStyle=skin[1];
     ctx.fillRect(-pixels*.34,top,pixels*.73,band);
   }
   const texture=opaqueSkin?pixels*.64:pixels;
   ctx.drawImage(art,edge-width,sourceY,width,1,-texture/2,top,texture,band);
 }
 ctx.restore();
}
const seatedSleeves={
 Tim:['#262444','#3f395d'],Manu:['#b38b57','#e5bd80'],Idde:['#20263d','#364364'],
 Toady:['#846879','#b68fa5'],Patrick:['#252951','#474c86'],Holger:['#b7a0a9','#e2cbd0'],
 GastBraun:['#58311f','#804b33'],GastPflaume:['#322528','#514143'],Elleg:['#251e29','#454052'],
 Kai:['#202a43','#344260'],Raymundo:['#b4a39c','#ded2c9'],Michael:['#283651','#425978'],
 Werner:['#6a5551','#968079'],Lissy:['#703831','#a76151'],
};
function seatedArmArtwork(name,bare,shirt){
 const skin=friendRig[name]?.skin??['#a26248','#da946c'];
 const sleeve=bare||name==='Hogan'?null:shirt?[shirt,shirt]:seatedSleeves[name];
 return {skin,jointed:true,armScale:name==='Raymundo'?.083:name==='Hogan'?.077:.071,
   sleeve,sleeveLength:({Manu:1.75,Idde:1.88,Michael:1.88,GastBraun:1.86,GastPflaume:1.92,Elleg:1.8})[name]??.57};
}
function drawGlassFingerGrip(height,side,skin){
 const scale=height/42;
 const [shadow,mid,light]=skin??['#945538','#c58a63','#eab087'];
 ctx.save();
 ctx.scale(side*scale,scale);
 // Fingers overlap the glass at the grip point.
 oval(-.34,.04,1.18,.79,shadow);
 oval(-.17,-.18,.95,.62,mid);
 line([[-.75,-.53],[.31,-.52],[.68,-.25]],light,.44);
 line([[-.51,.34],[.49,.34]],shadow,.28);
 ctx.restore();
}
function drawSippingArm(artwork,height,drink,pose,gesture=null){
 const {side,hand,shoulder,elbow,tilt,gripped}=pose;
 const [hx,hy]=hand;
 if(artwork?.jointed){
   const {skin,sleeve,sleeveLength}=artwork;
   const width=height*artwork.armScale;
   paintFriendArmContour(shoulder,elbow,hand,width,[skin[0],skin[1],skin[2]??'#edaa83']);
   if(sleeve){
     const cuffs=sleeveLength>1?[shoulder,elbow,elbow.map((point,i)=>mix(point,hand[i],sleeveLength-1))]:
       [shoulder,shoulder.map((point,i)=>mix(point,elbow[i],sleeveLength))];
     ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
     line(cuffs,sleeve[0],width*.92);
     line(cuffs,sleeve[1],width*.64);
     ctx.restore();
   }
 }else if(artwork){
   const [start,bend,wrist]=artwork.points;
   const width=height*(artwork.opaqueSkin?.113:.092);
   const join=[mix(elbow[0],hx,.17),mix(elbow[1],hy,.17)];
   if(artwork.opaqueSkin){
     oval(...shoulder,width*.47,width*.43,artwork.skin?.[1]??'#dc825f');
     oval(...elbow,width*.39,width*.39,artwork.skin?.[0]??'#af5f46');
   }
   drawArmSegment(artwork,shoulder,join,start,bend,width,width*.83);
   drawArmSegment(artwork,elbow,hand,bend,wrist,width*.84,width*.56);
 }
 if(gesture?.prop){
   ctx.save();
   ctx.translate(hx,hy);
   if((pose.propSide??pose.side)<0)ctx.scale(-1,1);
   gesture.prop(0,0);
   ctx.restore();
 }
 if(drink&&gripped){
   ctx.save();
   ctx.translate(hx,hy);
   ctx.rotate(tilt);
   const glassX=side>0?-4:0;
   const {weizen,mass}=drinks[drink.key]??{};
   const large=weizen||mass;
   if(drink.paint)drink.paint(glassX,glassLevel(drink));
   else drinkSprite(drink.key,glassX,large?0:-3,glassLevel(drink));
   if(drink.fingerGrip)drawGlassFingerGrip(height,side,drink.gripSkin??artwork?.skin);
   if(!drink.paint&&Math.abs(tilt)>.25){
     const beer=mass||['beer','pepperbeer'].includes(drink.key);
     const small=isShortShotGlass(drink.key);
     const [rimX,rimY]=heldGlassRim(drink.key,side);
     oval(rimX,rimY,mass?4:weizen?3:small?1.45:2,.69,beer||weizen?'#e6d7ac':'#d0c8bd');
     const color=drink.key==='pepperbeer'?'#92974c':drink.key==='mariacron'?'#75604c':beer?'#a26c31':
       drink.key==='pepperwater'?'#aab168':small?'#e9d9c1':'#624b40';
     oval(rimX,rimY,mass?3:weizen?2:small?.82:1.3,.34,weizen??color);
   }
   ctx.restore();
 }
 if(drink?.fingerGrip&&gripped)return;
 if(artwork?.jointed){
   oval(hx,hy,height*.028,height*.026,artwork.skin[0]);
   oval(hx,hy-.25,height*.022,height*.019,artwork.skin[1]);
 }else if(artwork){
   const [, ,wrist,fingers]=artwork.points;
   const palm=[mix(elbow[0],hx,.90),mix(elbow[1],hy,.90)];
   const tips=[hx+(hx-palm[0])*.55,hy+(hy-palm[1])*.55];
   if(artwork.opaqueSkin)oval(hx,hy,height*.035,height*.032,artwork.skin?.[1]??'#db815e');
   drawArmSegment(artwork,palm,tips,wrist,fingers,height*.052,height*.047);
 }
}
function drawMariacronGrimace(drink,lips,face,lean){
 if(drink?.key!=='mariacron'||drink.level!==1||drink.age<glassLowerAt+.17||face==='rear')return;
 const [x,y]=transformReachPoint(lips,lean);
 const front=face==='front';
 line([[x-(front?2.3:2.1),y+.65],[x-.4,y-.65],[x+1.25,y+.45]],'#5b3330',1.05);
 line([[x-1.65,y-3.1],[x-.25,y-3.8],[x+.85,y-3.15]],'#593934',.8);
 if(front)line([[x+1.5,y-3.25],[x+2.55,y-3.8],[x+3.45,y-3.15]],'#593934',.8);
}
function drawGlassSip(art,cell,bounds,name,height,drink,view,bare,masked=false,boxers=false,gesture=null){
 const {seat,face}=view;
 const bareHip=bare&&seat&&face==='profile'&&!cell?bareSideTorso(name,art,bounds):null;
 const bodyBounds=bareHip?.bounds??bounds;
 const lips=masked?wernerMaskLips(art,cell,bounds):mouthForSip(art,cell,bodyBounds,name,height,face,bare);
 const werner=name==='Werner',hogan=name==='Hogan';
 const pose=sipArmPose(drink??{age:0,spot:[0,0],held:false},height,{...view,werner,hogan,bareHip},lips,gesture);
 const artwork=seat?seatedArmArtwork(name,bare||werner&&boxers):armArtwork(art,cell,name,bare);
 const [left,top,width]=bodyBounds;
 const rear=face==='rear';
 const vertical=face!=='profile';
 if(vertical){
   const base=bare?verticalBareSeatArt:verticalSeatArt;
   const holgerInSlip=boxers&&name==='Holger';
   const atlas=boxers&&!holgerInSlip?verticalBoxerArt(base,name):base;
   const col=seatedRoles.indexOf(name);
   if(col>=0&&base.naturalWidth>(col*verticalSeatTileWidth)){
     const tile=verticalSeatTileWidth;
     const [x,y,w,h]=[-height*tile/poseTileHeight/2,top+(rear?2:0),height*tile/poseTileHeight,height];
     if(rear){
       const ankleRows=18;
       if(!holgerInSlip||!drawHolgerSeatLower('rear',height))
         ctx.drawImage(atlas,col*tile,2*poseTileHeight-ankleRows,tile,ankleRows,-w*.38,-11,w*.76,7);
       drawSippingArm(artwork,height,drink,pose,gesture);
       const rows=holgerInSlip?64:72;
       drawSippingBody(atlas,[col*tile,poseTileHeight,tile,rows],[x,y,w,h*rows/poseTileHeight],pose.side,true,poseTileHeight,pose.lean,false,false,true);
     }else{
       const rows=holgerInSlip&&drawHolgerSeatLower('front',height)?64:84;
       drawSippingBody(atlas,[col*tile,0,tile,rows],[x,y,w,h*rows/poseTileHeight],pose.side,true,poseTileHeight,pose.lean);
       drawSippingArm(artwork,height,drink,pose,gesture);
       if(!masked)drawMariacronGrimace(drink,lips,face,pose.lean);
     }
     return;
   }
 }
 const index=seatedRoles.indexOf(name);
 if(seat&&!bare&&!boxers&&index>=0&&sideIdleArt.naturalWidth){
   const scale=height/poseTileHeight;
   const source=[index*seatedTileWidth,0,seatedTileWidth,poseTileHeight];
   const fitted=[-seatedTileWidth*scale/2,-height,seatedTileWidth*scale,height];
   const seatMouth=[[34,16],[33,17],[36,17],[33,18],[36,18],[39,19],[38,16],[37,16],[38,18]];
   const mouth=seatMouth[index].map((point,i)=>fitted[i]+point*scale);
   const seatedPose=sipArmPose(drink??{age:0,spot:[0,0]},height,{...view,armSide:-1,
     shoulder:[-height*.128,-height*.715],rest:[-height*.105,-height*.455]},mouth,gesture);
   drawSippingBody(sideIdleArt,source,fitted,-1,false,poseTileHeight,seatedPose.lean,false,false,false,true);
   drawSippingArm(artwork,height,drink,seatedPose,gesture);
   if(!masked)drawMariacronGrimace(drink,mouth,face,seatedPose.lean);
   return;
 }
 const seated=seat&&drawSeatedLegs(name,height,boxers);
 const source=cell??[0,0,art.naturalWidth??art.width,art.naturalHeight??art.height];
 const rows=seated?(bareHip?.rows??Math.round(source[3]*torsoFraction)):source[3];
 drawSippingBody(art,[source[0],source[1],source[2],rows],
   [left,top,width,height*rows/source[3]],pose.side,false,source[3],pose.lean,werner,hogan);
 if(masked)drawWernerMask(art,cell,bounds);
 drawSippingArm(artwork,height,drink,pose,gesture);
 if(!masked)drawMariacronGrimace(drink,lips,face,pose.lean);
}
