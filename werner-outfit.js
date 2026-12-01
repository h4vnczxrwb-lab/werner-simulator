'use strict';

const wernerHeads={
 sprite:[[21,10,13]],
 wash:[[38,14,17]],'wash-b':[[38,15,17]],
 'carry-a':[[39,15,17]],'carry-b':[[39,15,17]],'set-down':[[48,16,17]],
 'kasse-schein':[[46,16,16]],'kasse-muenze':[[45,17,16]],
 'im-sessel':[[23,17,20]],
 tablett:[[35,17,19],[35,17,19],[36,16,19]],
 kehren:[[77,20,19],[77,20,19],[77,20,19]],
};
const bareWernerCache=new WeakMap();
let wernerShirtUntil=0;
let wernerNextShirt=0;

function resetWernerOutfit(){
 wernerShirtUntil=0;
 wernerNextShirt=performance.now()/1000+72;
}
function advanceWernerOutfit(t){
 if(t<wernerNextShirt||state.room!=='ground'||state.late||evening.order||cleanupJob||brokenGlass||corner.delivery||dartFocus())return;
 wernerShirtUntil=t+19;
 wernerNextShirt=t+150;
 if(pubRemark.hidden)showPubRemark('Werner','Ist das warm hier. Weg mit dem Hemd.',t,5);
}
function wernerFrameIndex(key,cell){
 return key==='tablett'?Math.floor((cell?.[1]??0)/108):key==='kehren'?Math.floor((cell?.[0]??0)/128):0;
}
function wernerMaskBounds(art,cell,bounds){
 const key=art.wernerPose;
 const [headX,headY,headWidth]=wernerHeads[key]?.[wernerFrameIndex(key,cell)]??wernerHeads.sprite[0];
 const [left,top,width,height]=bounds;
 const spriteWidth=cell?.[2]??art.naturalWidth;
 const spriteHeight=cell?.[3]??art.naturalHeight;
 const x=left+headX*width/spriteWidth;
 const y=top+headY*height/spriteHeight;
 const w=headWidth*width/spriteWidth;
 return [x,y,w,w*.87];
}
function wernerMaskLips(art,cell,bounds){
 const [x,y,w,h]=wernerMaskBounds(art,cell,bounds);
 return [x+w*.32,y+h*.36];
}
function drawWernerMask(art,cell,bounds){
 const [x,y,w,h]=wernerMaskBounds(art,cell,bounds);
 box(x-w*.52,y-h*.46,w*.28,h*.39,'#ce8296');
 box(x+w*.25,y-h*.46,w*.24,h*.38,'#ce8296');
 box(x-w*.50,y-h*.27,w*.99,h*.72,'#f0aabd');
 box(x-w*.30,y+h*.13,w*.68,h*.37,'#d88198');
 box(x-w*.18,y+h*.22,1,1,'#7b4b5e');
 box(x+w*.15,y+h*.22,1,1,'#7b4b5e');
}
function wernerWithoutShirt(art){
 if(!art.wernerPose)return art;
 if(bareWernerCache.has(art))return bareWernerCache.get(art);
 const copy=document.createElement('canvas');
 copy.width=art.naturalWidth;copy.height=art.naturalHeight;
 const paint=copy.getContext?.('2d',{willReadFrequently:true});
 if(!paint)return art;
 paint.drawImage(art,0,0);
 const pixels=paint.getImageData(0,0,copy.width,copy.height);
 const {data}=pixels;
 const poseHeight=art.wernerPose==='tablett'?108:copy.height;
 for(let y=0;y<copy.height;y++){
   const row=(y%poseHeight)/poseHeight;
   if(row<.235||row>.64)continue;
   for(let x=0;x<copy.width;x++){
     const i=(y*copy.width+x)*4,r=data[i],g=data[i+1],b=data[i+2];
     if(!data[i+3]||r<71||r-g<28||g-b<1||g-b>27)continue;
     data[i]=Math.max(0,r-4);
     data[i+1]=Math.min(255,g+Math.round((r-g)*.30));
     data[i+2]=Math.min(255,b+5);
   }
 }
 paint.putImageData(pixels,0,0);
 copy.wernerPose=art.wernerPose;
 bareWernerCache.set(art,copy);
 return copy;
}
