'use strict';

let cleanupJob=null;
let brokenGlass=null;
let nextCleanup=0;
let cleanShelfGlasses=0;
function resetCleanup(){
 cleanupJob=null;
 brokenGlass=null;
 cleanShelfGlasses=0;
 nextCleanup=performance.now()/1000+4;
}
function queueDirtyDish(at,key,glassSeat=null){
 const dishes=ledger.dirty[at]??=[];
 (ledger.dirtyGlassSeats[at]??=dishes.map(()=>null)).push(glassSeat);
 dishes.push(key);
 nextCleanup=Math.min(nextCleanup,performance.now()/1000+3.2);
 return dishes.length-1;
}
function dishIsGlass(key){return drinks[key].drink||key==='machine';}
function dishSurfaces(at){
 if(at==='regulars')return [regularsTable];
 if(at==='stools')return [{left:151,right:168,top:58,bottom:78},{left:150,right:215,top:128,bottom:139}];
 const top=seating[at][0].pos[1]-19;
 return [{left:windowTableX+1,right:windowTableX+42,top,bottom:top+13}];
}
function dishFootprint(key,[x,y]){
 if(drinks[key].drink)return [x-1,y+1,x+(drinks[key].mass?11:drinks[key].weizen?6:5),y+8];
 if(key==='machine')return [x-2,y-2,x+11,y+10];
 return [x-3,y-2,x+(key==='eggs'?13:key==='chips'?13:7),y+(key==='eggs'||key==='chips'?9:5)];
}
function dishNominalSpot(at,key,seat){
 return drinks[key].drink?servingGlassSpot(at,seat):foodServingSpot(at,key,seat);
}
function availableDishSpot(at,key,preferred,occupied){
 const [dx,dy,w,h]=dishFootprint(key,[0,0]);
 let best=null,score=Infinity;
 for(const {left,right,top,bottom} of dishSurfaces(at)){
   for(let x=left-dx;x<=right-w;x++){
     for(let y=top-dy;y<=bottom-h;y++){
       const distance=(x-preferred[0])**2+(y-preferred[1])**2;
       if(distance>=score||occupied.some(([l,t,r,b])=>x+dx<r&&x+w>l&&y+dy<b&&y+h>t))continue;
       best=[x,y];score=distance;
     }
   }
 }
 return best;
}
function dirtyDishLayout(at,t=performance.now()/1000,extra=null){
 const keys=ledger.dirty[at]??[],slots=ledger.dirtyGlassSeats[at]??[];
 const occupied=[];
 const reserve=(key,point)=>occupied.push(dishFootprint(key,point));
 const group=at==='regulars';
 if(group){
   occupied.push([166,237,176,244]);
   if(wageEnvelopeVisible())occupied.push([163,225,175,232]);
   if(!pubFinds().schneepackung)occupied.push([161,233,169,238]);
 }else if(at!=='stools'){
   const y=seating[at][0].pos[1]-12;
   occupied.push([windowTableX+17,y-3,windowTableX+27,y+3]);
 }
 const serving=ledger.servings[at];
 if(serving)reserve(serving,dishNominalSpot(at,serving,ledger.glassSeats[at]));
 if(guestServing?.at===at)reserve(guestServing.key,dishNominalSpot(at,guestServing.key,guestServing.glassSeat));
 for(const glass of servedHolgerRound)if(glass.at===at)reserve(glass.key,glass.spot);
 const order=evening.order;
 if(order?.at===at&&order.phase==='carry'&&order.dishPickups?.every(item=>item.index==null)){
   if(order.whisperItems)order.whisperItems.forEach((key,i)=>reserve(key,serviceItemSpot(at,key,i)));
   else{
     reserve(order.key,dishNominalSpot(at,order.key,order.glassSeat));
     for(const glass of order.roundDrinks??[])reserve(order.key,glass.spot);
   }
 }
 const sip=evening.sip?.at===at?evening.sip:null;
 const active=sip&&t-sip.begin<servingDuration(sip.key)?sip.dishIndex:-1;
 if(sip&&active>=0)reserve(sip.key,dishNominalSpot(at,sip.key,sip.glassSeat));
 const job=cleanupJob?.sweep?null:cleanupJob;
 const collected=job?.batch?job.batch.filter(item=>item.at===at&&t>=item.pickup).map(item=>item.index):
   job?.at===at&&t>=job.pickup?[job.index]:[];
 const layout=[],full=new Set();
 const entries=keys.map((key,index)=>({key,index,seat:slots[index]}));
 if(extra)entries.push({...extra,index:keys.length});
 const planned=[...(job?.batch??(job?[job]:[])).filter(item=>item.at===at),
   ...(order?.at===at?order.dishPickups??[]:[])];
 for(const item of planned){
   if(item.index==null||collected.includes(item.index))continue;
   reserve(item.key,item.spot);
   layout[item.index]=item.spot;
 }
 entries.sort((a,b)=>Number(dishIsGlass(a.key))-Number(dishIsGlass(b.key)));
 for(const {key,index,seat} of entries){
   if(layout[index]||index===active||collected.includes(index)||key==='machine'&&evening.group?.at===at&&evening.group.final)continue;
   const shape=dishFootprint(key,[0,0]).join(',');
   if(full.has(shape))continue;
   const point=availableDishSpot(at,key,dishNominalSpot(at,key,seat),occupied);
   if(!point){full.add(shape);continue;}
   reserve(key,point);
   layout[index]=point;
 }
 return layout;
}
function nextDirtyDishSpot(at,key,seat){
 return dirtyDishLayout(at,performance.now()/1000,{key,seat})[(ledger.dirty[at]??[]).length];
}
function removeDirtyDishes(at,indices){
 const removed=[];
 for(const index of [...indices].sort((a,b)=>b-a)){
   if(!ledger.dirty[at]?.[index])continue;
   removed.unshift(ledger.dirty[at].splice(index,1)[0]);
   ledger.dirtyGlassSeats[at]?.splice(index,1);
   if(evening.sip?.at===at&&evening.sip.dishIndex>index)evening.sip.dishIndex--;
   if(evening.order?.at===at&&evening.order.dishPickups){
     for(const item of evening.order.dishPickups){
       if(item.index===index)item.index=null;
       else if(item.index>index)item.index--;
     }
   }
 }
 if(!ledger.dirty[at]?.length){delete ledger.dirty[at];delete ledger.dirtyGlassSeats[at];}
 return removed;
}
function serviceDishesAt(order,t){
 const {at,key,glassSeat}=order;
 const layout=dirtyDishLayout(at,t);
 const [x,y]=dishNominalSpot(at,key,glassSeat);
 const old=(ledger.dirty[at]??[]).flatMap((dish,index)=>{
   const spot=layout[index];
   if(!spot)return [];
   return [{key:dish,index,spot,distance:(spot[0]-x)**2+(spot[1]-y)**2,seat:ledger.dirtyGlassSeats[at]?.[index]}];
 }).sort((a,b)=>a.distance-b.distance);
 const plate=order.plateService?old.find(item=>Object.hasOwn(mealPlates,item.key)&&
   (glassSeat!=null&&glassSeat===item.seat||item.distance<64&&(item.seat==null||glassSeat==null))):null;
 const glasses=old.filter(item=>drinks[item.key].drink).slice(0,plate?2:3);
 return plate?[plate,...glasses]:glasses;
}
function drawUsedDish(key,x,y){
 if(dishIsGlass(key)||key==='eggs'||key==='chips'){drinkSprite(key,x,y-3,0);return;}
 if(drawMealArt(key,x,y-3,0))return;
 oval(x+4,y,6,4,'#bba693');
 oval(x+4,y,4,2,'#8f7e76');
}
function drawDishesOnTables(t){
 for(const [at,keys] of Object.entries(ledger.dirty)){
   const layout=dirtyDishLayout(at,t);
   for(const [i,[x,y]] of Object.entries(layout))atTableDepth(at,y+3,()=>drawUsedDish(keys[i],x,y+3));
 }
}
function cleanupDue(t){
 const counts=Object.values(ledger.dirty).map(keys=>keys.length);
 return t>=nextCleanup&&(counts.some(count=>count>=4)||counts.reduce((sum,count)=>sum+count,0)>=8);
}
function advanceCleanup(t){
 if(asbachSupplierCalling(t))return;
 if(cleanupJob){
   if(cleanupJob.sweep){advanceGlassSweep(t,cleanupJob);return;}
   const {at,name,pickup}=cleanupJob;
   if(!cleanupJob.remarked&&name==='Lissy'&&t>=pickup-.5&&t<=pickup+.8&&state.room==='ground'&&
     (state.seat===at&&!state.shirtOn||at==='regulars'&&holgerShirtOff(t))){
     cleanupJob.remarked=true;
     showPubRemark('Lissy','Du Sau, zieh deine Klamotten an!',t,5.5);
   }
   if(cleanupJob.batch)advanceTraySounds(t,cleanupJob);
   if(!cleanupJob.pickupShown&&t>=pickup){
     cleanupJob.pickupShown=true;
     const [x,y]=cleanupJob.batch?.[0].spot??cleanupJob.spot;
     if(state.room==='ground'&&Math.hypot(state.x-x,state.y-y)<105&&dishIsGlass(cleanupJob.key)){
       showPubRemark(name,cleanupJob.key==='machine'?'Ich räume die Saufmaschine ab.':'Ich räume die leeren Gläser ab.',t,3.8);
       if(!cleanupJob.batch)playGlassClink(x,y);
     }
   }
   if(t<cleanupJob.end)return;
   const dishes=cleanupJob.batch??[cleanupJob];
   for(const table of new Set(dishes.map(item=>item.at))){
     removeDirtyDishes(table,dishes.filter(item=>item.at===table).map(item=>item.index));
   }
   cleanupJob=null;
   nextCleanup=t+2.5;
   storeLedger();
   refreshLocationMenu();
 }
 if(roundServiceCall||tapGame?.type==='shift'||wernerStory)return;
 if(brokenGlass){
   if(selfServiceOpen())return;
   if(t>=brokenGlass.begin+glassFallTime&&!brokenGlass.remarked){
     brokenGlass.remarked=true;
     if(state.room==='ground')showPubRemark(brokenGlass.name,'Mensch, '+playerName()+'! Jetzt darf ich die Scherben kehren.',t,4.6);
   }
   if(t>=brokenGlass.begin+glassFallTime&&state.room==='ground'&&!evening.order&&!wernerCopyScene&&!sockScene&&nightProgress.beerStart===null&&currentTill(t)===null&&!dartFocus()){
     const sweepAt=t+brokenGlass.approach.duration;
     showPubRemark(brokenGlass.name,'Jetzt darf ich die Scherben kehren.',t,brokenGlass.approach.duration+sweepTime);
     cleanupJob=Object.assign(brokenGlass,{start:t,sweepAt,end:sweepAt+sweepTime+brokenGlass.retreat.duration});
   }
   return;
 }
 if(t<nextCleanup||state.room!=='ground'||evening.order||evening.sip||evening.group||
   dartFocus()||corner.delivery||wernerCopyScene||sockScene||nightProgress.beerStart!==null||currentTill(t)!==null)return;
 const tables=Object.entries(ledger.dirty).sort((a,b)=>b[1].length-a[1].length);
 const visible=tables.flatMap(([at,keys])=>dirtyDishLayout(at,t).flatMap((spot,index)=>[{at,key:keys[index],index,spot}]));
 const entry=visible.find(item=>item.key==='machine')??(!selfServiceOpen()?visible[0]:null);
 if(!entry)return;
 const {at,key,index,spot}=entry;
 const toBar=dishIsGlass(key);
 const name=toBar?host():'Lissy';
 if(phoneActor(name))return;
 const workstation=toBar?'server':'kitchen';
 const face=at==='regulars'||at==='stools'?-1:1;
 const wernerCollects=name==='Werner'&&toBar;
 if(wernerCollects&&drinks[key].drink){
   cleanupJob=planGlassRound(t,at);
   refreshLocationMenu();
   return;
 }
 const handoff=trayFootFor(spot,face,name);
 const path=[toBar?serviceShop:nodes[workstation],...route(workstation,at).map(id=>nodes[id]),handoff];
 const approach=walkPlan(path,83);
 const retreat=walkPlan([...path].reverse(),83);
 const pickup=t+approach.duration+.28;
 const rinse=pickup+retreat.duration;
 cleanupJob={at,key,index,spot,name,begin:t,approach,retreat,pickup,face,wernerCollects,rinse,end:rinse+(wernerCollects?cleanGlassTime:.32)};
 refreshLocationMenu();
}
function drawCleanup(t){
 const job=cleanupJob;
 if(!job)return;
 if(job.sweep){drawGlassSweep(t,job);return;}
 if(job.batch){drawGlassRound(t,job);return;}
 const holding=t>=job.pickup;
 const path=holding?job.retreat:job.approach;
 const progress=limit((t-(holding?job.pickup:job.begin))/path.duration);
 const [x,y]=along(path,progress);
 const [nextX]=along(path,Math.min(1,progress+.03));
 const face=Math.sign(nextX-x)||(holding?-1:1);
 if(job.wernerCollects){
   if(t>=job.rinse){
     const age=t-job.rinse;
     if(age<rinsePerGlass)rinseGlasses(t,age,job.key==='machine'?'beer':job.key);
     else polishGlasses(t,glassWorkSpot);
     return;
   }
   const reaching=!holding&&progress>=1;
   const pose=trayPose(t,progress<1,reaching);
   if(holding)pose.prop=(hx,hy)=>{
     oval(hx,hy-1,5,2,'#40323a');
     oval(hx,hy-2,4,1.5,'#918583');
     drawUsedDish(job.key,hx-2,hy-2);
   };
   sprite(x,y,'Werner',t,progress<1,null,reaching?job.face:face,pose);
   return;
 }
 const reaching=!holding&&progress>=1;
 const reach=reaching?smooth((t-(job.pickup-.28))/.28):0;
 const pose=holding||reaching?servicePose(job.name,t,progress<1,reaching,reach):null;
 if(holding)pose.prop=(hx,hy)=>{
   oval(hx,hy-1,7,2.4,'#42303a');
   oval(hx,hy-2,6,1.5,'#8e8284');
   drawUsedDish(job.key,hx-4,hy-4);
 };
 sprite(x,y,job.name,t,progress<1,null,reaching?job.face:face,pose);
}

const glassFallTime=.56;
const sweepTime=2.2;
const wernerSweepArt=new Image();
wernerSweepArt.src='./werner-kehren.png';
wernerSweepArt.wernerPose='kehren';
const glassShards=[[-5,-1],[-3,2],[-2,-3],[0,0],[2,3],[4,-2],[6,1],[1,-4]];

function glassToDrop(at){
 if(!readyAt(at)||brokenGlass||evening.sip?.at===at||evening.group?.at===at||dartFocus())return null;
 const serving=ledger.servings[at];
 if(drinks[serving]?.drink){
   return {key:serving,origin:servingGlassSpot(at,ledger.glassSeats[at]),dirtyIndex:-1};
 }
 if(cleanupJob?.at===at||cleanupJob?.batch?.some(item=>item.at===at)||evening.order?.at===at&&evening.order.dishPickups)return null;
 const layout=dirtyDishLayout(at);
 const dirtyIndex=(ledger.dirty[at]??[]).findIndex((key,i)=>drinks[key].drink&&layout[i]);
 if(dirtyIndex<0)return null;
 return {key:ledger.dirty[at][dirtyIndex],origin:layout[dirtyIndex],dirtyIndex};
}
function dropGlass(at){
 const glass=glassToDrop(at);
 if(!glass){refreshLocationMenu();return;}
 const {key,origin,dirtyIndex}=glass;
 if(dirtyIndex<0){
   delete ledger.servings[at];
   delete ledger.glassSeats[at];
   clearServingPreparation(at);
 }else removeDirtyDishes(at,[dirtyIndex]);
 const t=performance.now()/1000;
 const seat=playerSeatAt(at,t);
 const direction=seat?.direction;
 const floor=at==='stools'?[174,origin[1]+13]:at==='regulars'?
   [direction==='east'?151:191,origin[1]+11]:[Math.min(370,origin[0]+4),direction==='south'?origin[1]-10:origin[1]+22];
 const sweepFace=at==='stools'||at==='regulars'&&direction!=='east'?-1:1;
 const stand=[floor[0]-sweepFace*21,floor[1]+1];
 const name=host();
 const path=[serviceShop,...route('server',at).map(id=>nodes[id]),stand];
 const approach=walkPlan(path,79),retreat=walkPlan([...path].reverse(),76);
 brokenGlass={name,at,key,begin:t,origin,floor,approach,retreat,sweepFace,sweep:true,level:Number(dirtyIndex<0)};
 adjustWerner('broken');
 storeLedger();
 speak(playerName(),'Das Glas fällt runter.',locationActions);
}
function advanceGlassSweep(t,job){
 if(t<job.end)return;
 brokenGlass=null;
 cleanupJob=null;
 nextCleanup=t+1;
 if(state.room==='ground')showPubRemark(job.name,'So. Jetzt sind die Scherben weg.',t,4);
 if(readyAt(job.at)&&actionMenuSource===locationActions){
   speak(job.name,'So. Jetzt sind die Scherben weg.',locationActions);
 }else refreshLocationMenu();
}
function drawBrokenGlass(t,job){
 const age=t-job.begin;
 const [x,y]=job.floor;
 if(age<glassFallTime){
   const progress=limit(age/glassFallTime);
   ctx.save();
   ctx.translate(mix(job.origin[0],x,progress),mix(job.origin[1],y-4,progress*progress)-3*Math.sin(Math.PI*progress));
   ctx.rotate(progress*2.1);
   drinkSprite(job.key,0,0,job.level);
   ctx.restore();
   return;
 }
 const cleared=job.sweepAt===undefined?0:limit((t-job.sweepAt)/sweepTime);
 const scatter=.5+.5*limit((age-glassFallTime)/.16);
 for(const [i,[dx,dy]] of glassShards.entries()){
   if(i<Math.floor(cleared*glassShards.length))continue;
   const px=x+dx*scatter,py=y+dy*scatter;
   line([[px-1,py+1],[px,py-1],[px+1,py+1]],i%2?'#dce8e2':'#8fa8ac');
 }
}
function drawGlassSweep(t,job){
 const sweeping=t>=job.sweepAt&&t<job.sweepAt+sweepTime;
 const returning=t>=job.sweepAt+sweepTime;
 const path=returning?job.retreat:job.approach;
 const start=returning?job.sweepAt+sweepTime:job.start;
 const p=limit((t-start)/path.duration);
 const [x,y]=along(path,p);
 const [ahead]=along(path,Math.min(1,p+.03));
 const face=sweeping?job.sweepFace:Math.sign(ahead-x)||(returning?-job.sweepFace:job.sweepFace);
 const walking=p>0&&p<1&&!sweeping;
 if(job.name==='Werner'&&wernerSweepArt.complete&&wernerSweepArt.naturalWidth){
   const frame=sweeping?[0,1,2,1][Math.floor((t-job.sweepAt)*8)%4]:0;
   drawCharacter(wernerSweepArt,x,y,spriteHeight('Werner'),t,walking,face,[frame*128,0,128,108],false,'Werner');
 }else{
   sprite(x,y,job.name,t,walking,null,face);
   if(sweeping)atActorDepth(y,()=>{
     const tip=face*(14+Math.sin((t-job.sweepAt)*13)*3);
     line([[x+face*4,y-20],[x+tip,y-2]],'#945e42');
     box(x+tip-2,y-2,5,2,'#ba996c');
   });
 }
}
