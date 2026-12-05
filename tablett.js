'use strict';

const wernerTrayArt=new Image();
wernerTrayArt.src='./werner-tablett.png';
wernerTrayArt.wernerPose='tablett';
const trayPalms=[[21,-62],[20,-63],[19,-63]];
const trayReach=[22,-69];
const traySlots=[[0,-2],[5,-2],[-3,-5],[3,-6],[0,-9]];
function traySlot(index){
 return traySlots[index]??[index%2?-6:6,-9-Math.floor((index-5)/2)*3];
}
const trayStep=.33;
const clearDishTime=.62;
const clearDishContact=.29;
function usesTray(order){
 return order.name==='Werner'||order.name==='Lissy';
}
function serviceSetDownTime(order){
 const pickup=(order.dishPickups?.length??0)*clearDishTime;
 return usesTray(order)?pickup+trayStep*(order.whisperItems?.length??(order.round||1))+.13:.32;
}
function roundGlassSpot(at,index){
 const [,,x,y]=seats[at];
 return [x+(at==='regulars'?-(index%2)*5:(index%2)*6),y-3+Math.floor(index/2)*7];
}
function serviceItemSpot(at,key,index=0){
 if(drinks[key]?.drink)return roundGlassSpot(at,index);
 const [,,x,y]=seats[at];
 if(at==='regulars')return [key==='machine'?167:key==='eggs'?162:164,y-3+index*7];
 if(at.startsWith('table'))return [windowTableX+8+index%4*7,y-3+Math.floor(index/4)*6];
 return [x+index%2*6,y-3+Math.floor(index/2)*6];
}
function foodServingSpot(at,key,seatIndex){
 const seat=seatIndex==null?null:seating[at]?.[seatIndex];
 let preferred=serviceItemSpot(at,key);
 if(seat){
   const [x,y]=glassFromSeat(seat);
   preferred=[x-3,y-(seat.direction==='south'?3:at==='regulars'?2:0)];
 }
 if(drinks[key]?.drink||key==='machine')return preferred;
 const [left,top,right,bottom]=dishFootprint(key,[0,0]);
 let distance=Infinity,spot=preferred;
 for(const surface of dishSurfaces(at)){
   if(surface.right-surface.left<right-left||surface.bottom-surface.top<bottom-top)continue;
   const x=Math.max(surface.left-left,Math.min(surface.right-right,preferred[0]));
   const y=Math.max(surface.top-top,Math.min(surface.bottom-bottom,preferred[1]));
   const offset=(x-preferred[0])**2+(y-preferred[1])**2;
   if(offset<distance){spot=[x,y];distance=offset;}
 }
 return spot;
}
function lissyServiceHand(height,t=0,reaching=false){
 return reaching?[height*.34,-height*.55]:[height*.26,-height*.61+Math.sin(t*13)*.45];
}
function trayFootFor(spot,face,name='Werner'){
 const scale=spriteHeight(name)/108;
 const [hx,hy]=name==='Werner'?trayReach.map(value=>value*scale):lissyServiceHand(spriteHeight(name),0,true);
 return [spot[0]-face*(hx-1),Math.min(273,spot[1]-hy+6)];
}
function trayPose(t,walking,unload){
 const row=unload?2:walking?Math.floor(t*7)%2:0;
 return attachedPose(wernerTrayArt,0,row,56,108,unload?trayReach:trayPalms[row],null);
}
function servicePose(name,t,walking,reaching,reach=1){
 if(name==='Werner'&&wernerTrayArt.naturalWidth)return trayPose(t,walking,reaching);
 return {service:{t,walking,reaching,reach}};
}
function serviceCradle(name,pose){
 if(!pose.art)return lissyServiceHand(spriteHeight(name),pose.service.walking?pose.service.t:0,false);
 const scale=spriteHeight(name)/108;
 return trayPalms[pose.cell[1]/108].map(value=>value*scale);
}
const serviceBodies=new WeakMap();
function drawStaffServicePose(art,[left,top,width,height],name,gesture){
 let body=serviceBodies.get(art);
 if(!body){
   body=document.createElement('canvas');
   body.width=art.naturalWidth;body.height=art.naturalHeight;
   const paint=body.getContext('2d');
   paint.drawImage(art,0,0);
   paint.globalCompositeOperation='destination-out';
   const edge=[[24,5],[29,7],[37,8],[46,9],[53,8],[56,7]];
   const pixels=name==='Lissy'?edge:edge.map(([y,x])=>[y*body.height/84,x*body.width/27]);
   traceFriendArmEdge(paint,pixels,body.width,false);
   paint.fill();
   serviceBodies.set(art,body);
 }
 const {t,walking,reaching,reach}=gesture.service;
 const stride=walking?Math.sin(t*14)*height*.027:0;
 const waist=Math.round(body.height*.67);
 ctx.drawImage(body,0,0,body.width,waist,left,top,width,height*waist/body.height);
 const legs=body.height-waist,y=top+height*waist/body.height,h=height*legs/body.height,half=Math.floor(body.width/2);
 ctx.drawImage(body,0,waist,half,legs,left-stride,y,width*half/body.width,h);
 ctx.drawImage(body,half,waist,body.width-half,legs,left+width*half/body.width+stride,y,width*(1-half/body.width),h);
 const shoulder=[-height*.13,-height*.71];
 const carry=lissyServiceHand(height,walking?t:0,false);
 const setDown=lissyServiceHand(height,0,reaching);
 const hand=carry.map((point,i)=>mix(point,setDown[i],reach));
 const elbow=[mix(shoulder[0],hand[0],.37),Math.max(shoulder[1],hand[1])+height*.087];
 paintFriendArmContour(shoulder,elbow,hand,height*.076,['#895139','#bf805b','#e2a479']);
 const sleeve=[mix(shoulder[0],elbow[0],.49),mix(shoulder[1],elbow[1],.49)];
 line([shoulder,sleeve],name==='Lissy'?'#34394b':'#78635d',height*.087);
 line([shoulder,sleeve],'#8b8693',height*.029);
 oval(hand[0],hand[1],height*.031,height*.026,'#cd906a');
 gesture.prop?.(...hand);
}

function drawReturnedDishes(dishes,x,y){
 let plates=0,glasses=0;
 for(const key of dishes){
   if(dishIsGlass(key)){
     drawUsedDish(key,x-4+glasses*4,y-4-glasses%2*4);
     glasses++;
   }else{
     drawUsedDish(key,x-4,y-2-plates);
     plates++;
   }
 }
}
function drawServiceDishPickup(order,x,y,t,face,elapsed){
 const index=Math.floor(elapsed/clearDishTime);
 const age=elapsed%clearDishTime;
 const touching=age>=clearDishContact;
 const phase=touching?1-smooth((age-clearDishContact)/(clearDishTime-clearDishContact)):smooth(age/clearDishContact);
 const pose=servicePose(order.name,t,false,true,phase);
 const pickup=order.dishPickups[index];
 const [px,py]=trayFootFor(pickup.spot,face,order.name);
 pose.prop=(hx,hy)=>{
   const [cx,cy]=serviceCradle(order.name,pose);
   oval(cx,cy-1,12,3,'#372730');
   oval(cx,cy-2,11,2,'#817979');
   const items=order.whisperItems??Array(order.round||1).fill(order.key);
   for(const [i,item] of items.entries()){
     const [dx,dy]=traySlot(i);
     drinkSprite(item,cx-7+dx,cy-5+dy,1,false,order.fill);
   }
   drawReturnedDishes(order.returnDishes.slice(0,index),cx+4,cy-2);
   if(touching&&pickup.index==null)drawUsedDish(pickup.key,mix(cx+5,hx,phase)-1,mix(cy-2,hy,phase));
 };
 sprite(mix(x,px,phase),mix(y,py,phase),order.name,t,false,null,face,pose);
}
function drawServiceTray({name='Werner',at,x,y,t,walking,face,items,spots,fill,unloading=null,returnDishes=[]}){
 const unload=unloading!==null;
 const elapsed=unloading??0;
 const index=unload?Math.floor(elapsed/trayStep):0;
 const handoff=unload&&index<items.length&&elapsed%trayStep>=.15;
 const placed=unload?index+Number(handoff):0;
 const reaching=unload&&index<items.length;
 const step=reaching?smooth(elapsed%trayStep/.15):0;
 const gesture=servicePose(name,t,walking,reaching,step);
 if(reaching){
   const next=trayFootFor(spots[index],face,name);
   const previous=index?trayFootFor(spots[index-1],face,name):[x,y];
   x=mix(previous[0],next[0],step);
   y=mix(previous[1],next[1],step);
 }
 gesture.prop=(hx,hy)=>{
   const [cx,cy]=serviceCradle(name,gesture);
   const hasPlate=items.some(key=>!drinks[key].drink&&key!=='machine');
   const radius=hasPlate?10:items.length>4?10:items.length>2?8:items.length>1?6:5;
   if(returnDishes.length||placed<items.length&&!reaching||placed+1<items.length){
     oval(cx+1,cy-1,radius,3,'#372730');
     oval(cx+1,cy-2,radius-1,2,'#817979');
   }
   drawReturnedDishes(returnDishes,cx+(placed<items.length?5:0),cy-2);
   for(let i=placed;i<items.length;i++){
     if(i===index&&reaching){
       const slide=smooth((elapsed%trayStep)/.15);
       drinkSprite(items[i],mix(cx-4,hx-1,slide),mix(cy-6,hy-6,slide),1,false,fill);
     }else{
       const [dx,dy]=items.length===1?[0,-2]:traySlot(i);
       drinkSprite(items[i],cx+dx-4,cy+dy-5,1,false,fill);
     }
   }
 };
 sprite(x,y,name,t,walking,null,face,gesture);
 for(let i=0;i<Math.min(placed,items.length);i++){
   const [px,py]=spots[i];
   atTableDepth(at,py,()=>drinkSprite(items[i],px,py,1,false,fill));
 }
}
