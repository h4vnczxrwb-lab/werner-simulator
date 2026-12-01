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
function usesTray(order){
 return order.name==='Werner'&&(order.round>1||drinks[order.key].drink||order.key==='machine');
}
function serviceSetDownTime(order){
 return usesTray(order)?trayStep*(order.whisperItems?.length??(order.round||1))+.13:.32;
}
function roundGlassSpot(at,index){
 const [,,x,y]=seats[at];
 return [x+(at==='regulars'?-(index%2)*5:(index%2)*6),y-3+Math.floor(index/2)*7];
}
function trayFootFor(spot,face){
 const scale=spriteHeight('Werner')/108;
 const [hx,hy]=trayReach.map(value=>value*scale);
 return [spot[0]-face*hx+(face<0?3:1),Math.min(273,spot[1]-hy+6)];
}
function trayPose(t,walking,unload){
 const row=unload?2:walking?Math.floor(t*7)%2:0;
 return attachedPose(wernerTrayArt,0,row,56,108,unload?trayReach:trayPalms[row],null);
}
function drawWernerTray({x,y,t,walking,face,items,spots,fill,unloading=null}){
 const unload=unloading!==null;
 const elapsed=unloading??0;
 const index=unload?Math.floor(elapsed/trayStep):0;
 const handoff=unload&&index<items.length&&elapsed%trayStep>=.12;
 const placed=unload?index+Number(handoff):0;
 const gesture=trayPose(t,walking,unload&&index<items.length);
 if(unload&&index<items.length){
   const next=trayFootFor(spots[index],face);
   const previous=index?trayFootFor(spots[index-1],face):[x,y];
   const step=smooth(elapsed%trayStep/.10);
   x=mix(previous[0],next[0],step);
   y=mix(previous[1],next[1],step);
 }
 gesture.prop=(hx,hy)=>{
   const scale=spriteHeight('Werner')/108;
   const [palmX,palmY]=trayPalms[gesture.cell[1]/108];
   const cradleX=palmX*scale,cradleY=palmY*scale;
   const radius=items.length>4?10:items.length>2?8:items.length>1?6:5;
   oval(cradleX+1,cradleY-1,radius,3,'#372730');
   oval(cradleX+1,cradleY-2,radius-1,2,'#817979');
   if(index<items.length&&unload&&!handoff&&elapsed%trayStep>=.065)drinkSprite(items[index],hx-1,hy-6,1,false,fill);
   for(let i=placed;i<items.length;i++){
     if(i===index&&unload&&elapsed%trayStep>=.065)continue;
     const [dx,dy]=items.length===1?[0,-3]:traySlot(i);
     drinkSprite(items[i],cradleX+dx-1,cradleY+dy-5,1,false,fill);
   }
 };
 sprite(x,y,'Werner',t,walking,null,face,gesture);
 if(placed>0)atActorDepth(canvas.height,()=>{
   for(let i=0;i<Math.min(placed,items.length);i++)drinkSprite(items[i],...spots[i],1,false,fill);
 });
}
