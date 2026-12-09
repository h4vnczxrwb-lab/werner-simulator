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
 Edwin:[.22,.49,.58,.27,.83], Erwin:[.24,.49,.62,.23,.83],
 GastPflaume:[.25,.52,.59,.32,.78], Grünewald:[.26,.49,.59,.34,.65],
};
const rearHeadRows=[26,26,27,25,26,27,29,27,26];
const seatedSpriteCache=new WeakMap();
const gruenewaldBackArt=new Image();
gruenewaldBackArt.src='./gruenewald-rueckendruck.png?v=261';

// Pixel joints in the original 40 × 108 Holger sprite, including the briefs variant.
const holgerSeatJoints={
 hip:57,shoulder:31,armTop:27,armBottom:69,torsoEnd:64,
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

function raymundoArmAt(x,y){
 // His wrists curve inward over the jeans in the original standing sprite.
 const left=y<40?12:y<54?11:y<60?12:13;
 const right=y<36?33:y<51?34:y<60?33:34;
 return x<left?0:x>=right?1:-1;
}

function seatedStandingSprite(art,cell,name,cutOverride){
 if(!art)return null;
 const frame=cell??[0,0,art.naturalWidth??art.width,art.naturalHeight??art.height];
 const [left,top,width,height]=frame;
 if(!width||!height)return null;
 const key=[name,...frame,...(cutOverride??[])].join('/');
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
 const raymundo=name==='Raymundo'&&art===characterArt.Raymundo&&height===108&&width===42;
 const centerOffset=(width-40)/2;
 const [shoulderAt,hipAt,handAt,leftCut,rightCut,armEdges]=cutOverride??seatedSpriteCuts[name]??[.25,.49,.63,.29,.73];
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
   const edges=armEdges?.find(([endRow])=>y<endRow);
   const innerLeft=edges?.[1]??leftEdge,innerRight=edges?.[2]??rightEdge;
   for(let x=0;x<width;x++){
     const i=(y*width+x)*4;
     if(!original[i+3])continue;
     const side=y<armTop||y>=armBottom?-1:joints?holgerArmAt(x,y,centerOffset):
       raymundo?raymundoArmAt(x,y):x<innerLeft?0:x>=innerRight?1:-1;
     const arm=side!==-1;
     const pixel=original.subarray(i,i+4);
     if(arm)data[1+side].data.set(pixel,i);
     // Below the hips the material follows each thigh. Leaving the original
     // straight thighs in the torso layer creates an extra bare stump in profile.
     const pelvisEdge=joints?hip+6-Math.abs(x+.5-width/2)*.48:torsoEnd;
     if(y<Math.min(torsoEnd,pelvisEdge)&&(!arm||y<=shoulder||!joints&&!raymundo&&(x===leftEdge-1||x===rightEdge)))data[0].data.set(pixel,i);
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

// Back of Michael’s short haircut, aligned to the neck of his standing sprite.
function paintMichaelRearHead(paint,width){
 const center=Math.round(width/2);
 paint.clearRect(center-8,0,17,18);
 const hairSpans=[[-3,3],[-5,4],[-6,5],[-6,6],[-7,6],[-7,6],[-7,6],[-7,6],
   [-7,6],[-7,6],[-6,6],[-6,5],[-5,5],[-4,4],[-3,3]];
 for(const [row,[left,right]] of hairSpans.entries()){
   paint.fillStyle='#493021';
   paint.fillRect(center+left,row,right-left+1,1);
   if(row>0){
     paint.fillStyle=row<5?'#865b43':'#694731';
     paint.fillRect(center+left+1,row,right-left-2,1);
     if(row<11){
       paint.fillStyle='#906349';
       paint.fillRect(center+left+2,row,row<6?4:2,1);
     }
   }
 }
 paint.fillStyle='#b57351';
 paint.fillRect(center-4,9,1,1);
 paint.fillRect(center+6,10,1,2);
 paint.fillRect(center-3,15,7,5);
 paint.fillStyle='#cb8962';
 paint.fillRect(center-2,16,4,3);
}

function paintMichaelBareBack(paint){
 // Sample the painted nape, shoulder blades and waist from the existing seated atlas.
 // Clip the arms out of the donor pose so Michael's articulated arms can still reach his glass.
 paint.clearRect(0,0,36,46);
 paint.save();
 paint.imageSmoothingEnabled=false;
 const outline=[[8,0],[28,0],[28,20],[30,25],[27,29],[25,32],[25,45],[26,47],[10,47],[11,44],[11,32],[8,29],[6,25],[8,20]];
 paint.beginPath();paint.moveTo(...outline[0]);
 for(const point of outline.slice(1))paint.lineTo(...point);
 paint.closePath();paint.clip();
 paint.drawImage(verticalBareSeatArt,12,108,40,61,1,0,34,47);
 paint.restore();
}
function rearStandingTorso(model,name,bare){
 if(model.rearTorso)return model.rearTorso;
 const {width,height,torsoPixels,armTop,torsoEnd,hip}=model;
 const layer=document.createElement('canvas');
 layer.width=width;
 layer.height=torsoEnd;
 const paint=layer.getContext('2d');
 const frame=paint.createImageData(width,torsoEnd);
 frame.data.set(torsoPixels.subarray(0,frame.data.length));
 const headEnd=Math.floor(armTop*.90);
 const hairBottom=Math.round(headEnd*.84);
 const span=y=>{
   let left=0,right=width-1;
   while(left<width&&torsoPixels[(y*width+left)*4+3]<120)left++;
   while(right>=left&&torsoPixels[(y*width+right)*4+3]<120)right--;
   return [left,right];
 };
 const crown=[];
 const silverHair=name==='Erwin'||name==='Edwin';
 for(let y=0;y<Math.round(height*.085);y++){
   const [left,right]=span(y);
   const samples=[];
   for(let x=left;x<=right;x++){
     const i=(y*width+x)*4;
     if(torsoPixels[i+3]>=120&&(!silverHair||torsoPixels[i]-torsoPixels[i+2]<40))samples.push(i);
   }
   if(samples.length>=4)crown.push(samples);
 }
 const neckY=Math.min(headEnd,armTop-1);
 const [neckLeft,neckRight]=span(neckY);
 const neck=[];
 for(let x=neckLeft;x<=neckRight;x++){
   const i=(neckY*width+x)*4;
   if(torsoPixels[i+3]>=120&&torsoPixels[i]-torsoPixels[i+2]>22)neck.push(i);
 }
 // The silhouette and hairstyle come from the source sprite. Facial detail
 // never contributes to its rear head; ears and nape use skin tones only.
 for(let y=0;y<headEnd;y++){
   const [left,right]=span(y);
   if(right<=left)continue;
   for(let x=left;x<=right;x++){
     const to=(y*width+x)*4;
     if(!frame.data[to+3])continue;
     const u=(x-left)/(right-left);
     const ear=y>headEnd*.48&&y<hairBottom&&(u<.07||u>.93);
     const skin=neck.length>0&&(ear||y>=hairBottom);
     if(skin){
       const sample=neck[Math.floor(u*(neck.length-1))];
       frame.data.set(torsoPixels.subarray(sample,sample+3),to);
       continue;
     }
     if(!crown.length){
       frame.data.set([80,68,66],to);
       continue;
     }
     const row=crown[Math.min(crown.length-1,Math.floor(y*crown.length/Math.max(1,hairBottom)))];
     const from=row[Math.round((row.length-1)*(.10+u*.80))];
     const shade=1-Math.max(0,y/hairBottom-.45)*.26;
     if(silverHair){
       const light=Math.round((torsoPixels[from]+torsoPixels[from+1]+torsoPixels[from+2])/3*shade);
       frame.data.set([light+4,light+1,light],to);
     }else for(let c=0;c<3;c++)frame.data[to+c]=Math.round(torsoPixels[from+c]*shade);
   }
 }
 // Preserve the neck and shoulders and remove front-facing shirt detail.
 for(let y=armTop+2;y<hip;y++){
   const [left,right]=span(y);
   if(right-left<2)continue;
   for(let x=left;x<=right;x++){
     const to=(y*width+x)*4;
     const u=(x-left)/(right-left);
     if(!frame.data[to+3]||u<.18||u>.82)continue;
     const from=(y*width+Math.round(left+(right-left)*(.21+Math.abs(u-.5)*.49)))*4;
     if(torsoPixels[from+3]>=120)frame.data.set(torsoPixels.subarray(from,from+3),to);
   }
 }
 paint.putImageData(frame,0,0);
 if(name==='Michael'){
   if(bare&&width===36&&height===108&&verticalBareSeatArt.naturalWidth)paintMichaelBareBack(paint);
   else paintMichaelRearHead(paint,width);
 }
 if(name!=='Michael'||!bare||verticalBareSeatArt.naturalWidth)model.rearTorso=layer;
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
function paintSeatedStrip(layer,from,to,start,end,widthScale,sourceStart,sourceEnd,paint=ctx){
 const [dx,dy]=[end[0]-start[0],end[1]-start[1]];
 const distance=Math.hypot(dx,dy);
 const rise=to[1]-from[1];
 if(distance<.01||rise<=0)return;
 const x=dy/distance*widthScale;
 const y=-dx/distance*widthScale;
 paint.save();
 paint.translate(...start);
 paint.transform(x,y,(dx-x*(to[0]-from[0]))/rise,(dy-y*(to[0]-from[0]))/rise,0,0);
 paint.drawImage(layer,0,sourceStart,layer.width,sourceEnd-sourceStart,
   -from[0],sourceStart-from[1],layer.width,sourceEnd-sourceStart);
 paint.restore();
}

// Paint whole bones with an overlap at each pivot. At game resolution thin
// transformed rows can disappear between canvas pixels and split the limb.
function paintJointedLimb({layer,points},targets,scale,firstRow,lastRow,paint=ctx){
 for(let i=0;i<points.length-1;i++){
   const from=points[i],to=points[i+1];
   const start=i===0?firstRow:from[1]-3;
   const end=i===points.length-2?lastRow:to[1]+4;
   paintSeatedStrip(layer,from,to,targets[i],targets[i+1],scale,start,end,paint);
 }
}

function paintSeatedLeg(part,model,height,sx,hip,side,face,connectHip){
 const [top,,,sole]=part.points;
 const x=(top[0]-model.center)*sx;
 const profile=face==='profile';
 const rear=face==='rear';
 const far=side<0;
 const thigh=connectHip([x,hip]);
 const knee=profile?[height*(far?.075:.16),-height*(far?.27:.22)]:
   [x+side*height*.025,-height*(rear?.28:.24)];
 // Keep the ankle under its own knee, with the far foot a little higher in profile.
 const ankle=[knee[0],-height*(profile?(far?.12:.07):rear?.11:.08)];
 const toe=[ankle[0]+(profile?height*.012:0),ankle[1]+(sole[1]-part.points[2][1])*height/model.height];
 paintJointedLimb(part,[thigh,knee,ankle,toe],sx,top[1],model.height);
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
   const pose=face==='front'||rear&&name==='Michael'?frontArmJoints(shoulder,wrists[i],height,side):
     fixedArmJoints(shoulder,wrists[i],height,profile?1:side);
   paintSeatedArm(model.arms[i],model,shoulder,pose.elbow,pose.hand,sx);
 };
 const upper=()=>{
   const bounds=[-model.center*sx,-height,model.width*sx,model.torsoEnd*sy];
   ctx.save();
   if(posing)ctx.transform(...posing.lean);
   if(rear||profile)restArm(1);
   if(rear)restArm(0);
   paintSeatedUpperBody(model,bounds,name,rear,bare);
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

function paintSeatedUpperBody(model,[x,y,w,h],name,rear,bare){
 const column=rear?seatedRoles.indexOf(name):-1;
 const rearHead=column>=0&&verticalSeatArt.complete&&verticalSeatArt.naturalWidth;
 const cut=rearHead?Math.floor(model.armTop*.92):0;
 const sy=h/model.torsoEnd;
 const torso=rear?rearStandingTorso(model,name,bare):model.torso;
 ctx.drawImage(torso,0,cut,model.width,model.torsoEnd-cut,x,y+cut*sy,w,h-cut*sy);
 if(rear&&name===kerbStarName&&gruenewaldBackArt.complete&&gruenewaldBackArt.naturalWidth){
   const printWidth=w*11/model.width;
   ctx.drawImage(gruenewaldBackArt,x+w/2-printWidth/2,y+(model.shoulder+1)*sy,printWidth,(model.hip-model.shoulder-2)*sy);
 }
 if(rearHead){
   const rows=rearHeadRows[column],headW=w*Math.min(.83,34/(verticalSeatTileWidth*.73));
   ctx.drawImage(verticalSeatArt,column*verticalSeatTileWidth+15,108,34,rows,
     x+w*.5-headW/2,y,headW,cut*sy+sy);
 }
}
