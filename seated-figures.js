'use strict';

// Joint and cut positions in the standing sprites. Values are fractions of the original frame.
const seatedSpriteCuts={
 Tim:[.25,.48,.60,.24,.81], Toady:[.26,.46,.56,.25,.79],
 Idde:[.27,.50,.61,.21,.79], Manu:[.26,.53,.52,.25,.78],
 Patrick:[.25,.51,.60,.21,.79], Holger:[.25,.49,.61,.21,.82],
 Werner:[.25,.53,.54,.27,.87], Lissy:[.25,.52,.62,.22,.85],
 Hogan:[.24,.55,.65,.23,.80], Elleg:[.26,.56,.67,.22,.80],
 Kai:[.26,.53,.61,.25,.79], Raymundo:[.25,.53,.64,.24,.82],
 Michael:[.25,.47,.59,.22,.78], GastBraun:[.24,.53,.61,.20,.75],
 GastPflaume:[.25,.52,.59,.32,.78],
};
const rearHeadRows=[26,26,27,25,26,27,29,27,26];
const seatedSpriteCache=new WeakMap();

// Pixel joints in the original 40 × 108 Holger sprite, including the briefs variant.
const holgerSeatJoints={
 hip:57,shoulder:31,armTop:27,armBottom:69,torsoEnd:68,
 arms:[[[8,31],[4.5,49],[6,64]],[[32,31],[36,49],[35.5,64]]],
 legs:[[[14,57],[12.5,81],[12.5,98],[10,107]],[[26,57],[27.5,81],[27,98],[29,107]]],
};
function holgerArmAt(x,y,centerOffset){
 const left=y<45?mix(10,8,limit((y-31)/14)):y<61?7.5:9;
 const right=y<45?mix(30,33,limit((y-31)/14)):y<61?33:32;
 return x<left+centerOffset?0:x>=right+centerOffset?1:-1;
}


function figurePath(points,color,c=ctx){
 c.beginPath();
 c.moveTo(...points[0]);
 for(const point of points.slice(1)){
   if(point.length===2)c.lineTo(...point);
   else c.quadraticCurveTo(...point);
 }
 c.closePath();
 c.fillStyle=color;
 c.fill();
}

function seatedStandingSprite(art,cell,name){
 if(!art)return null;
 const frame=cell??[0,0,art.naturalWidth??art.width,art.naturalHeight??art.height];
 const [left,top,width,height]=frame;
 if(!width||!height)return null;
 const key=[name,...frame].join('/');
 const cache=seatedSpriteCache.get(art)??new Map();
 if(cache.has(key))return cache.get(key);
 const surface=()=>{
   const canvas=document.createElement('canvas');
   canvas.width=width;
   canvas.height=height;
   return canvas;
 };
 const source=surface();
 const sourcePaint=source.getContext('2d',{willReadFrequently:true});
 sourcePaint.drawImage(art,...frame,0,0,width,height);
 const original=sourcePaint.getImageData(0,0,width,height).data;
 const joints=name==='Holger'&&height===108&&width>=39&&width<=40?holgerSeatJoints:null;
 const centerOffset=(width-40)/2;
 const [shoulderAt,hipAt,handAt,leftCut,rightCut]=seatedSpriteCuts[name]??[.25,.49,.63,.29,.73];
 const shoulder=joints?.shoulder??Math.round(height*shoulderAt);
 const hip=joints?.hip??Math.round(height*hipAt);
 const hand=Math.min(height-1,Math.round(height*handAt));
 const armTop=joints?.armTop??Math.round(height*(shoulderAt-.04));
 const armBottom=joints?.armBottom??Math.min(height,hand+Math.max(1,Math.round(height*.04)));
 const thigh=joints?.hip??Math.round(height*(hipAt+.06));
 const knee=Math.round(height*(hipAt+.84)/2);
 const ankle=Math.round(height*.93);
 const leftEdge=Math.round(width*leftCut),rightEdge=Math.round(width*rightCut);
 const torsoEnd=joints?.torsoEnd??thigh+Math.ceil(height*.035);
 const splitRow=joints?Math.floor(width/2):Math.floor((leftEdge+rightEdge)/2);
 const layers=Array.from({length:5},surface);
 const data=layers.map(layer=>layer.getContext('2d').createImageData(width,height));
 const center=(pixels,y,fallback)=>{
   const xs=[];
   for(let x=0;x<width;x++)if(pixels[(y*width+x)*4+3]>100)xs.push(x);
   return xs.length?(xs[0]+xs.at(-1)+1)/2:fallback;
 };
 for(let y=0;y<height;y++){
   let mid=splitRow;
   if(y>=knee){
     for(let radius=0;radius<width*.15;radius++){
       const gap=[splitRow-radius,splitRow+radius].find(x=>original[(y*width+x)*4+3]===0);
       if(gap!==undefined){mid=gap;break;}
     }
   }
   for(let x=0;x<width;x++){
     const i=(y*width+x)*4;
     if(!original[i+3])continue;
     const side=y<armTop||y>=armBottom?-1:joints?holgerArmAt(x,y,centerOffset):
       x<leftEdge?0:x>=rightEdge?1:-1;
     const arm=side!==-1;
     const pixel=original.subarray(i,i+4);
     if(arm)data[1+side].data.set(pixel,i);
     if(y<torsoEnd&&(!arm||y<=shoulder||!joints&&(x===leftEdge-1||x===rightEdge)))data[0].data.set(pixel,i);
     if(y>=thigh&&!arm)data[x<mid?3:4].data.set(pixel,i);
   }
 }
 layers.forEach((layer,i)=>layer.getContext('2d').putImageData(data[i],0,0));
 const points=(pixels,rows,fallback)=>rows.map(y=>[center(pixels,y,fallback),y]);
 const align=points=>points.map(([x,y])=>[x+centerOffset,y]);
 const sprite={
   width,height,hip,shoulder,armTop,armBottom,torsoEnd,joints,
   center:joints?width/2:center(data[0].data,hip,splitRow),
   torso:layers[0],rearTorso:null,torsoPixels:data[0].data,
   arms:layers.slice(1,3).map((layer,i)=>{
     const bend=Math.round((shoulder+hand)/2);
     return {layer,points:joints?align(joints.arms[i]):points(data[i+1].data,[shoulder,bend,hand],i?rightEdge:leftEdge-1)};
   }),
   legs:layers.slice(3).map((layer,i)=>({
     layer,points:joints?align(joints.legs[i]):points(data[i+3].data,[thigh,knee,ankle,height-1],splitRow+(i?1:-1)*width*.15),
   })),
 };
 cache.set(key,sprite);
 seatedSpriteCache.set(art,cache);
 return sprite;
}

function rearStandingTorso(model){
 if(model.rearTorso)return model.rearTorso;
 const {width,height,torsoPixels,armTop,torsoEnd,hip}=model;
 const layer=document.createElement('canvas');
 layer.width=width;
 layer.height=torsoEnd;
 const paint=layer.getContext('2d');
 const frame=paint.createImageData(width,torsoEnd);
 frame.data.set(torsoPixels.subarray(0,frame.data.length));
 const headEnd=Math.floor(armTop*.90);
 const hairRow=Math.round(height*.06);
 const span=y=>{
   let left=0,right=width-1;
   while(left<width&&torsoPixels[(y*width+left)*4+3]<120)left++;
   while(right>=left&&torsoPixels[(y*width+right)*4+3]<120)right--;
   return [left,right];
 };
 // Keep the original outline and sample the person's existing hair and side of the shirt.
 for(let y=hairRow+1;y<hip;y++){
   const [left,right]=span(y);
   const hair=y<headEnd;
   if(!hair&&y<armTop+2)continue;
   const sourceY=hair?Math.max(1,hairRow-y%3):y;
   const [start,end]=span(sourceY);
   if(end<=start||right-left<2)continue;
   for(let x=left;x<=right;x++){
     const to=(y*width+x)*4;
     if(!frame.data[to+3])continue;
     const u=(x-left)/(right-left);
     if(!hair&&(u<.18||u>.82))continue;
     const sample=hair?u:.21+Math.abs(u-.5)*.49;
     const from=(sourceY*width+Math.round(start+(end-start)*sample))*4;
     if(torsoPixels[from+3]<120)continue;
     frame.data.set(torsoPixels.subarray(from,from+3),to);
   }
 }
 paint.putImageData(frame,0,0);
 model.rearTorso=layer;
 return layer;
}

function seatedFigureView(name,seat,height,facing,forwardReach=false,model=null){
 const view=sipView(seat,height,facing);
 const profile=view.face==='profile';
 const rear=view.face==='rear';
 const sx=model?height/model.height*(profile?.86:1):0;
 const sy=model?height*(model.joints?torsoFraction:.58)/model.hip:0;
 const shoulders=model?model.arms.map(({points:[point]})=>[(point[0]-model.center)*sx,point[1]*sy-height]):
   [[-height*.115,-height*.71],[height*.115,-height*.71]];
 const wrists=profile?[[height*.13,-height*.40],[height*.19,-height*.42]]:
   shoulders.map(([x])=>[x*.67,-height*.38]);
 const active=rear||profile&&!forwardReach?0:1;
 return {...view,shoulders,wrists,active,armSide:profile||rear?1:-1,fixedJoints:true,
   shoulder:shoulders[active],rest:wrists[active]};
}

function seatedActionView(name,seat,height,facing,drink,gesture=null,model=null){
 const view=seatedFigureView(name,seat,height,facing,false,model);
 if(view.face!=='profile'||(!drink||drink.held)&&!gesture?.pickup)return view;
 const pickup={...drink,age:glassGripAt,spot:drink?.spot??[0,0]};
 const reach=gesture?.pickup?{...gesture,lift:0,reach:1}:null;
 const near=sipArmPose(pickup,height,view,null,reach);
 return near.inReach?view:seatedFigureView(name,seat,height,facing,true,model);
}

// Bend the original colored pixels around a joint. The overlap belongs to the same sprite.
function paintSeatedStrip(layer,from,to,start,end,widthScale,sourceStart,sourceEnd){
 const [dx,dy]=[end[0]-start[0],end[1]-start[1]];
 const distance=Math.hypot(dx,dy);
 const rise=to[1]-from[1];
 if(distance<.01||rise<=0)return;
 const x=dy/distance*widthScale;
 const y=-dx/distance*widthScale;
 ctx.save();
 ctx.translate(...start);
 ctx.transform(x,y,(dx-x*(to[0]-from[0]))/rise,(dy-y*(to[0]-from[0]))/rise,0,0);
 ctx.drawImage(layer,0,sourceStart,layer.width,sourceEnd-sourceStart,
   -from[0],sourceStart-from[1],layer.width,sourceEnd-sourceStart);
 ctx.restore();
}

// Both sides of a joint use the same cross-section, so the original pixels stay
// connected when the elbow or knee bends. The limb layer contains the source art.
function paintJointedLimb({layer,points},targets,scale,firstRow,lastRow){
 const axes=targets.slice(1).map(([x,y],i)=>{
   const [px,py]=targets[i];
   const length=Math.hypot(x-px,y-py)||1;
   return [(y-py)/length,(px-x)/length];
 });
 const across=targets.map((_,i)=>{
   if(i===0)return axes[0];
   if(i===targets.length-1)return axes.at(-1);
   const x=axes[i-1][0]+axes[i][0],y=axes[i-1][1]+axes[i][1];
   const magnitude=Math.hypot(x,y);
   return magnitude<.001?axes[i-1]:[x/magnitude,y/magnitude];
 });
 let segment=0;
 for(let row=firstRow;row<lastRow;row++){
   if(segment<points.length-2&&row>=points[segment+1][1])segment++;
   const [x,y]=points[segment], [nx,ny]=points[segment+1];
   const [px,py]=targets[segment], [qx,qy]=targets[segment+1];
   const from=(row-y)/(ny-y),to=(row+1-y)/(ny-y),middle=(from+to)/2;
   const sourceX=mix(x,nx,from);
   const ax=mix(across[segment][0],across[segment+1][0],limit(middle))*scale;
   const ay=mix(across[segment][1],across[segment+1][1],limit(middle))*scale;
   const dx=(qx-px)*(to-from),dy=(qy-py)*(to-from);
   const sourceDx=(nx-x)*(to-from);
   if(Math.abs(ax*dy-ay*dx)<.00001)continue;
   ctx.save();
   ctx.transform(ax,ay,dx-ax*sourceDx,dy-ay*sourceDx,mix(px,qx,from),mix(py,qy,from));
   ctx.drawImage(layer,0,row,layer.width,1,-sourceX,-.12,layer.width,1.24);
   ctx.restore();
 }
}

function paintSeatedLeg(part,model,height,sx,hip,side,face,connectHip){

 const [top,knee,ankle,sole]=part.points;
 const x=(top[0]-model.center)*sx;
 const profile=face==='profile';
 const back=face==='rear';
 const thigh=[x,hip];
 const lower=profile?[height*(.18+side*.065),height*(-.27+side*.016)]:
   [x+side*height*.045,-height*(back?.32:.23)];
 const foot=[lower[0]+(profile?height*.012:0),-height*(back?.12:.08)];
 const end=[foot[0],foot[1]+(sole[1]-ankle[1])*height/model.height];
 if(model.joints){
   const jointKnee=profile?[height*(side<0?.075:.16),-height*(side<0?.27:.22)]:lower;
   const jointAnkle=profile?[jointKnee[0]-height*.025,-height*(side<0?.12:.07)]:foot;
   const jointFoot=[jointAnkle[0],jointAnkle[1]+(sole[1]-ankle[1])*height/model.height];
   paintJointedLimb(part,[connectHip(thigh),jointKnee,jointAnkle,jointFoot],sx,top[1],model.height);
   return;
 }
 paintSeatedStrip(part.layer,top,knee,thigh,lower,sx,top[1],knee[1]+2);
 paintSeatedStrip(part.layer,knee,ankle,lower,foot,sx,knee[1]-1,ankle[1]+1);
 paintSeatedStrip(part.layer,ankle,sole,foot,end,sx,ankle[1]-1,model.height);
}

function paintSeatedArm(part,model,shoulder,elbow,hand,sx){
 if(model.joints){
   paintJointedLimb(part,[shoulder,elbow,hand],sx,model.armTop,model.armBottom);
   return;
 }
 const [top,bend,end]=part.points;
 paintSeatedStrip(part.layer,top,bend,shoulder,elbow,sx,model.armTop,bend[1]+2);
 paintSeatedStrip(part.layer,bend,end,elbow,hand,sx,bend[1]-1,model.armBottom);
}

function paintSeatedFigure(art,cell,name,height,seat,arm,t,facing,slump,bare,masked,motion){
 const uniform=kerbClothing(name);
 const shirt=uniform&&!bare;
 if(shirt)art=kerbStandingShirt(art,cell);
 const model=seatedStandingSprite(art,cell,name);
 if(!model)return;
 const drink=arm?.drink;
 const seatedGesture=arm?.seatGesture??(arm?.prop?{target:'out',lift:arm.row===1?.92:.39,prop:arm.prop}:null);
 const dressing=motion?.friendType==='shirt'&&!drink&&!slump;
 const gesture=dressing?{target:'head',lift:smooth(motion.phase/.48)*(1-smooth((motion.phase-.58)/.42))}:seatedGesture;
 const view=seatedActionView(name,seat,height,facing,drink,gesture,model);
 const {face,shoulders,wrists,active}=view;
 const profile=face==='profile',rear=face==='rear';
 const sx=height/model.height*(profile?.86:1);
 const sy=height*(model.joints?torsoFraction:.58)/model.hip;
 const hip=-height*(model.joints?1-torsoFraction:.42);
 const mouth=[height*(profile?.07:rear?-.06:.02),-height*.84];
 const posing=drink||gesture?sipArmPose(drink??{age:0,spot:[0,0],held:false},height,view,mouth,gesture):null;
 const connectHip=point=>{
   const [x,y]=posing?transformReachPoint(point,posing.lean):point;
   if(!slump)return [x,y];
   const angle=.27*slump;
   const rise=(y-hip)*(1-.17*slump);
   return [x*Math.cos(angle)-rise*Math.sin(angle),hip+height*.035*slump+x*Math.sin(angle)+rise*Math.cos(angle)];
 };
 paintSeatedLeg(model.legs[0],model,height,sx,hip,-1,face,connectHip);
 paintSeatedLeg(model.legs[1],model,height,sx,hip,1,face,connectHip);
 const restArm=i=>{
   if(posing&&i===active)return;
   const shoulder=shoulders[i],side=i===0?-1:1;
   const pose=face==='front'?frontArmJoints(shoulder,wrists[i],height,side):
     fixedArmJoints(shoulder,wrists[i],height,profile?1:side);
   paintSeatedArm(model.arms[i],model,shoulder,pose.elbow,pose.hand,sx);
 };
 const upper=()=>{
   const bounds=[-model.center*sx,-height,model.width*sx,model.torsoEnd*sy];
   ctx.save();
   if(posing)ctx.transform(...posing.lean);
   if(rear||profile)restArm(1);
   if(rear)restArm(0);
   paintSeatedUpperBody(model,bounds,name,rear);
   if(shirt)drawKerbShirtPrint(0,-height*.64,Math.min(height*.26,bounds[2]*.55),profile?facing:1);
   if(uniform==='leader')drawKerbHat(0,-height+1,height*.28);
   if(masked&&!rear)drawWernerMask(art,cell,[bounds[0],bounds[1],bounds[2],model.height*sy]);
   if(!rear)restArm(0);
   if(!rear&&!profile)restArm(1);
   ctx.restore();
   if(posing){
     paintSeatedArm(model.arms[active],model,posing.shoulder,posing.elbow,posing.hand,sx);
     drawSippingArm(null,height,drink,posing,gesture);
   }
 };
 if(slump)slumpUpperBody(height,hip,slump,upper);
 else upper();
}

function paintSeatedUpperBody(model,[x,y,w,h],name,rear){
 const column=rear?seatedRoles.indexOf(name):-1;
 const rearHead=column>=0&&verticalSeatArt.complete&&verticalSeatArt.naturalWidth;
 const cut=rearHead?Math.floor(model.armTop*.92):0;
 const sy=h/model.torsoEnd;
 const torso=rear?rearStandingTorso(model):model.torso;
 ctx.drawImage(torso,0,cut,model.width,model.torsoEnd-cut,x,y+cut*sy,w,h-cut*sy);
 if(rearHead){
   const rows=rearHeadRows[column],headW=w*Math.min(.83,34/(verticalSeatTileWidth*.73));
   ctx.drawImage(verticalSeatArt,column*verticalSeatTileWidth+15,108,34,rows,
     x+w*.5-headW/2,y,headW,cut*sy+sy);
 }
}
