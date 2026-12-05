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
 nextCleanup=Math.max(nextCleanup,performance.now()/1000+4.7);
 return dishes.length-1;
}
function reservedGlassCount(at){
 if(cleanupJob?.batch)return cleanupJob.batch.filter(glass=>glass.at===at).length;
 return Number(cleanupJob?.at===at&&!cleanupJob.sweep);
}
function collectedGlassCount(at,t){
 if(cleanupJob?.batch)return cleanupJob.batch.filter(glass=>glass.at===at&&t>=glass.pickup).length;
 return Number(cleanupJob?.at===at&&!cleanupJob.sweep&&t>=cleanupJob.pickup);
}
function dishIsGlass(key){return drinks[key].drink||key==='machine';}
function servicePlatesAt(order){
 const {at,key,glassSeat}=order;
 const seat=seating[at]?.[glassSeat];
 const [x,y]=foodServingSpot(at,key,glassSeat);
 return (ledger.dirty[at]??[]).flatMap((dish,index)=>{
   if(!Object.hasOwn(mealPlates,dish)||evening.sip?.at===at&&evening.sip.dishIndex===index)return [];
   const oldSeat=seating[at]?.[ledger.dirtyGlassSeats[at]?.[index]];
   if(seat&&oldSeat&&seat!==oldSeat)return [];
   const [px,py]=dishOffset(at,index,index);
   return seat&&seat===oldSeat||Math.abs(px-x)<(key==='eggs'?16:10)&&Math.abs(py-3-y)<6?
     [{key:dish,index,spot:[px,py-3]}]:[];
 });
}
function takeServicePlates(order){
 const {at}=order;
 const plates=servicePlatesAt(order);
 for(const {index} of plates.slice().reverse()){
   ledger.dirty[at].splice(index,1);
   ledger.dirtyGlassSeats[at]?.splice(index,1);
   if(evening.sip?.at===at&&evening.sip.dishIndex>index)evening.sip.dishIndex--;
 }
 if(!ledger.dirty[at]?.length){delete ledger.dirty[at];delete ledger.dirtyGlassSeats[at];}
 return plates.map(plate=>plate.key);
}
function dishOffset(at,index,dishIndex){
 const key=ledger.dirty[at]?.[dishIndex];
 const glassSeat=ledger.dirtyGlassSeats[at]?.[dishIndex];
 if(glassSeat!=null){
   const [gx,gy]=drinks[key].drink?servingGlassSpot(at,glassSeat):foodServingSpot(at,key,glassSeat);
   const slots=ledger.dirtyGlassSeats[at];
   const earlier=slots.slice(0,dishIndex).filter(seat=>seat===glassSeat).length;
   const activeSeat=ledger.glassSeats[at]===glassSeat||
     guestServing?.at===at&&guestServing.glassSeat===glassSeat;
   const offset=gx+(earlier+Number(activeSeat))*5;
   if(at==='regulars'&&!dishIsGlass(key))return [Math.min(offset,regularsTable.right-(key==='eggs'?14:8)),gy+3];
   return [offset,gy+3];
 }
 const [x,y]=serviceItemSpot(at,key);
 if(key==='machine')return [x,y+3];
 if(at==='regulars')return [Math.min(x+index%2*4,regularsTable.right-8),Math.min(y+11+Math.floor(index/2)%3*8,regularsTable.bottom-4)];
 if(at.startsWith('table'))return [x+index%4*7,y+6+Math.floor(index/4)%2*4];
 return [x-index%3*5,y+5];
}
function drawUsedDish(key,x,y){
 if(dishIsGlass(key)||key==='eggs'||key==='chips'){drinkSprite(key,x,y-3,0);return;}
 if(drawMealArt(key,x,y-3,0))return;
 oval(x+4,y,6,4,'#bba693');
 oval(x+4,y,4,2,'#8f7e76');
}
function drawDishesOnTables(t){
 for(const [at,keys] of Object.entries(ledger.dirty)){
   const busy=evening.sip?.at===at?evening.sip:null;
   const age=busy?t-busy.begin:Infinity;
   const heldDish=busy&&age<servingDuration(busy.key)?busy.dishIndex:-1;
   const hideMachine=evening.group?.at===at&&evening.group.final;
   const collected=collectedGlassCount(at,t);
   for(let i=collected;i<keys.length;i++){
     if(i===heldDish||hideMachine&&i===keys.length-1&&keys[i]==='machine')continue;
     const [x,y]=dishOffset(at,(ledger.servings[at]?1:0)+i,i);
     atTableDepth(at,y,()=>drawUsedDish(keys[i],x,y));
   }
 }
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
     const [x,y]=cleanupJob.batch?.[0].stop??dishOffset(at,0,0);
     if(state.room==='ground'&&Math.hypot(state.x-x,state.y-y)<105&&dishIsGlass(cleanupJob.key)){
       showPubRemark(name,cleanupJob.key==='machine'?'Ich räume die Saufmaschine ab.':'Ich räume die leeren Gläser ab.',t,3.8);
       if(!cleanupJob.batch)playGlassClink(x,y);
     }
   }
   if(t<cleanupJob.end)return;
   const tables=cleanupJob.batch?[...new Set(cleanupJob.batch.map(glass=>glass.at))]:[at];
   for(const table of tables){
     const count=reservedGlassCount(table);
     if(evening.sip?.at===table&&evening.sip.dishIndex>=count)evening.sip.dishIndex-=count;
     ledger.dirty[table].splice(0,count);
     ledger.dirtyGlassSeats[table]?.splice(0,count);
     if(!ledger.dirty[table].length){delete ledger.dirty[table];delete ledger.dirtyGlassSeats[table];}
   }
   cleanupJob=null;
   nextCleanup=t+4;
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
 const tables=Object.entries(ledger.dirty);
 const machine=tables.find(([,keys])=>keys.includes('machine'));
 const entry=machine??(!selfServiceOpen()?tables.find(([,keys])=>keys.length):null);
 if(!entry)return;
 const [at,[key]]=entry;
 const toBar=dishIsGlass(key);
 const name=toBar?host():'Lissy';
 if(name==='Lissy'&&phoneActor('Lissy'))return;
 const workstation=toBar?'server':'kitchen';
 const [dishX,dishY]=dishOffset(at,ledger.servings[at]?1:0,0);
 const face=at==='regulars'||at==='stools'?-1:1;
 const spot=[dishX,dishY-3];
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
 cleanupJob={at,key,name,begin:t,approach,retreat,pickup,face,wernerCollects,rinse,end:rinse+(wernerCollects?cleanGlassTime:.32)};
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
 const dirtyIndex=ledger.dirty[at]?.findIndex((key,i)=>drinks[key].drink&&i>=reservedGlassCount(at))??-1;
 if(dirtyIndex<0)return null;
 const [x,y]=dishOffset(at,dirtyIndex+(serving?1:0),dirtyIndex);
 return {key:ledger.dirty[at][dirtyIndex],origin:[x,y-3],dirtyIndex};
}
function dropGlass(at){
 const glass=glassToDrop(at);
 if(!glass){refreshLocationMenu();return;}
 const {key,origin,dirtyIndex}=glass;
 if(dirtyIndex<0){
   delete ledger.servings[at];
   delete ledger.glassSeats[at];
   clearServingPreparation(at);
 }else{
   ledger.dirty[at].splice(dirtyIndex,1);
   ledger.dirtyGlassSeats[at]?.splice(dirtyIndex,1);
   if(!ledger.dirty[at].length){delete ledger.dirty[at];delete ledger.dirtyGlassSeats[at];}
 }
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
