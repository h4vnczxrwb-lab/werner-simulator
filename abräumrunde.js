'use strict';

const rinsePerGlass=1.42;
const polishPerGlass=1.25;
const shelvePerGlass=.62;
const cleanGlassTime=rinsePerGlass+polishPerGlass;
const glassWorkCycle=cleanGlassTime+shelvePerGlass;
const glassesShelfSpot=[124,117];

function planGlassRound(t,firstTable){
 const batch=[],walks=[];
 let from='server',pos=serviceShop,clock=t;
 const tables=[firstTable,...Object.keys(ledger.dirty).filter(at=>at!==firstTable)];
 for(const at of tables){
   const keys=ledger.dirty[at];
   const layout=dirtyDishLayout(at,t);
   for(const [index,spot] of layout.entries()){
     if(!spot||!drinks[keys[index]].drink)continue;
     const key=keys[index];
     const face=at==='regulars'||at==='stools'?-1:1;
     const stop=trayFootFor(spot,face);
     const path=walkPlan(from===at?[pos,stop]:[pos,nodes[from],...route(from,at).map(id=>nodes[id]),stop],83);
     walks.push({path,start:clock});
     clock+=path.duration;
     batch.push({at,key,index,spot,stop,face,reach:clock,pickup:clock+.32});
     clock+=.32;
     from=at;
     pos=stop;
     if(batch.length>=3)break;
   }
   if(batch.length>=3)break;
 }
 const path=walkPlan([pos,nodes[from],...route(from,'server').map(id=>nodes[id]),serviceShop],83);
 walks.push({path,start:clock});
 const rinse=clock+path.duration;
 const marks=batch.flatMap((glass,i)=>[
   {at:glass.pickup,pos:glass.stop},
   {at:rinse+i*glassWorkCycle+cleanGlassTime+.52,pos:glassesShelfSpot,shelf:true},
 ]).sort((a,b)=>a.at-b.at);
 return {at:firstTable,key:batch[0].key,name:'Werner',wernerCollects:true,batch,walks,marks,
   pickup:batch[0].pickup,rinse,end:rinse+batch.length*glassWorkCycle,workSound:0};
}
function advanceTraySounds(t,job){
 const {marks}=job;
 while(job.workSound<marks.length&&t>=marks[job.workSound].at){
   const mark=marks[job.workSound++];
   if(mark.shelf)cleanShelfGlasses=Math.min(3,cleanShelfGlasses+1);
   if(t-mark.at<.25)playGlassClink(...mark.pos);
 }
}
function drawGlassRound(t,job){
 if(t>=job.rinse){
   const work=t-job.rinse;
   const i=Math.min(job.batch.length-1,Math.floor(work/glassWorkCycle));
   const age=work-i*glassWorkCycle;
   if(age<rinsePerGlass){
     rinseGlasses(t,age,job.batch[i].key);
     return;
   }
   if(age<cleanGlassTime){
     polishGlasses(t,glassWorkSpot);
     return;
   }
   const fraction=limit((age-cleanGlassTime)/shelvePerGlass);
   const [shelfX,shelfY]=glassesShelfSpot;
   const progress=smooth(fraction);
   const pose=trayPose(t,false,true);
   pose.prop=(hx,hy)=>{if(fraction<.85)drawUsedDish(job.batch[i].key,hx-1,hy-3);};
   const x=mix(149,shelfX+9,progress),y=mix(117,shelfY+27,progress);
   sprite(x,y,'Werner',t,false,null,-1,pose);
   return;
 }
 const reaching=job.batch.find(glass=>t>=glass.reach&&t<glass.pickup);
 const active=job.walks.find(({path,start})=>t>=start&&t<start+path.duration);
 if(!active&&!reaching)return;
 const p=active?limit((t-active.start)/active.path.duration):0;
 const [x,y]=reaching?reaching.stop:along(active.path,p);
 const [ahead]=active?along(active.path,Math.min(1,p+.035)):[x];
 const face=reaching?.face??(Math.sign(ahead-x)||-1);
 const pose=trayPose(t,Boolean(active),Boolean(reaching));
 const carried=job.batch.filter(glass=>t>=glass.pickup);
 pose.prop=(hx,hy)=>{
   if(!carried.length)return;
   const scale=spriteHeight('Werner')/108;
   const [palmX,palmY]=trayPalms[pose.cell[1]/108];
   const cx=palmX*scale,cy=palmY*scale;
   oval(cx,cy-1,6,2.5,'#40323a');
   oval(cx,cy-2,5,1.7,'#918583');
   for(const [i,glass] of carried.entries())drawUsedDish(glass.key,cx-4+i*3,cy-2-i%2*2);
 };
 sprite(x,y,'Werner',t,Boolean(active),null,face,pose);
}
