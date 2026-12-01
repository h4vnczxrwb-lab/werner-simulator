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
 if(pubRemark.hidden)showPubRemark('Werner','Ist das warm hier. Weg mit Hemd und Hose.',t,5);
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
const wernerBriefArt=new Image();
wernerBriefArt.src='./werner-slip.png';
wernerBriefArt.wernerPose='sprite';
const fittedWernerBriefs=new WeakMap();
function wernerInBriefs(art,cell=null){
 if(!wernerBriefArt.complete||!wernerBriefArt.naturalWidth)return wernerWithoutShirt(art);
 if(art===characterArt.Werner&&!cell)return wernerBriefArt;
 const [x,y,width,height]=cell??[0,0,art.naturalWidth,art.naturalHeight];
 const key=[x,y,width,height].join('/');
 const frames=fittedWernerBriefs.get(art)??new Map();
 if(frames.has(key))return frames.get(key);
 const copy=document.createElement('canvas');
 copy.width=art.naturalWidth;copy.height=art.naturalHeight;
 const paint=copy.getContext('2d');
 if(!paint||!width||!height)return art;
 const fittedWidth=Math.min(width,Math.round(height*wernerBriefArt.naturalWidth/wernerBriefArt.naturalHeight));
 paint.imageSmoothingEnabled=false;
 paint.drawImage(wernerBriefArt,x+Math.round((width-fittedWidth)/2),y,fittedWidth,height);
 copy.wernerPose=art.wernerPose;
 frames.set(key,copy);
 fittedWernerBriefs.set(art,frames);
 return copy;
}
function wernerWithoutShirt(art){
 if(!art.wernerPose)return art;
 if(bareWernerCache.has(art))return bareWernerCache.get(art);
 const skin=readActorSkin('Werner');
 if(!skin)return art;
 const copy=document.createElement('canvas');
 copy.width=art.naturalWidth;copy.height=art.naturalHeight;
 const paint=copy.getContext('2d',{willReadFrequently:true});
 if(!paint||!copy.width||!copy.height)return art;
 paint.drawImage(art,0,0);
 const image=paint.getImageData(0,0,copy.width,copy.height);
 const {data}=image;
 const poseHeight=art.wernerPose==='tablett'?108:copy.height;
 const poseWidth=art.wernerPose==='kehren'?128:copy.width;
 const marked=(x,y)=>{
   if(x<0||x>=copy.width||y<0||y>=copy.height)return false;
   const i=(y*copy.width+x)*4;
   const [r,g,b]=[data[i],data[i+1],data[i+2]];
   return data[i+3]&&r>=65&&r-g>=24&&g-b<=30;
 };
 const shirt=new Uint8Array(copy.width*copy.height);
 for(let y=0;y<copy.height;y++){
   const row=(y%poseHeight)/poseHeight;
   if(row<.19||row>.55)continue;
   for(let x=0;x<copy.width;x++)shirt[y*copy.width+x]=Number(marked(x,y));
 }
 for(let y=0;y<copy.height;y++){
   const row=(y%poseHeight)/poseHeight;
   for(let left=0;left<copy.width;left+=poseWidth){
     let start=-1,end=-1;
     for(let x=left;x<Math.min(left+poseWidth,copy.width);x++){
       if(!shirt[y*copy.width+x])continue;
       if(start<0)start=x;
       end=x;
     }
     if(start<0)continue;
     for(let x=start;x<=end;x++){
       const at=y*copy.width+x;
       if(!shirt[at])continue;
       const u=(x-start)/Math.max(1,end-start);
       const belly=Math.max(0,1-Math.abs(row-.43)*8);
       const chest=Math.max(0,1-Math.abs(row-.305)*15);
       const outline=Number(!shirt[at-1]||!shirt[at+1]);
       const form=.20+Math.sin(Math.PI*u)*(.43+belly*.19+chest*.13)-outline*.28;
       data.set(actorSkinPixel(skin,u,(row-.19)/.36,form),at*4);
     }
   }
 }
 if(art.wernerPose==='sprite'){
   for(const [x,y,u] of [[15,27,.28],[25,28,.76],[22,36,.52]]){
     if(shirt[y*copy.width+x])data.set(actorSkinPixel(skin,u,.8,.02),(y*copy.width+x)*4);
   }
 }
 paint.putImageData(image,0,0);
 copy.wernerPose=art.wernerPose;
 bareWernerCache.set(art,copy);
 return copy;
}
