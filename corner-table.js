'use strict';

const freshCorner=()=>({seated:false,round:0,nextOrder:0,delivery:null,pourAt:null,last:null,kegs:null,tastes:[],asideUntil:0,barVisit:null,nextVisit:0});
const corner=freshCorner();
const cornerOrderWait=[49,61,43,54];
const cornerBarSpots=[[193,85],[204,112]];
const cornerSipTimes=[2,8.4,15.8,24,33.4,40.2];
let cornerGuests,cornerRoute;
const cornerDispenserRoutes={};
const cornerSeats=[seating.table5[1].pos,seating.table5[3].pos];
const cornerGlassSeats=[1,3];
const cornerGlasses=cornerGlassSeats.map(index=>glassFromSeat(seating.table5[index]));
const cornerPoseArt=new Image();
cornerPoseArt.src='./ecktisch-posen.png';
const cornerHands=[
 [[17,-71],[14,-83],[18,-90]],
 [[10,-71],[3,-88],[-10,-92]],
];
const cornerAside=document.querySelector('#corner-aside');

function initCornerTable(){
 cornerGuests=cornerSeats.map((seat,i)=>{
   const path=[nodes.foyer,nodes.entry,...route('entry','table5').map(id=>nodes[id]),seat];
   const toBar=[seat,nodes.table5,...route('table5','stools').map(id=>nodes[id]),cornerBarSpots[i]];
   return {name:i===0?'GastBraun':'GastPflaume',delay:17+i*1.25,path:walkPlan(path,66),seat,
     toBar:walkPlan(toBar,60),fromBar:walkPlan(toBar.slice().reverse(),60)};
 });
 const stops=[...route('server','table5').map(id=>nodes[id]),[302+windowTableShift,91]];
 cornerRoute=walkPlan([serviceShop,...stops],74);
 for(const name of ['Werner','Lissy'])cornerDispenserRoutes[name]=walkPlan([asbachStaffPosition(name),serviceShop,...stops],74);
}
function cornerRouteFor(order){
 return order.items.includes('asbach')?cornerDispenserRoutes[order.host]:cornerRoute;
}
function resetCornerTable(){
 Object.assign(corner,freshCorner());
 cornerAside.hidden=true;
}
function visitCorner(name){
 if(!readyAt('table5'))return;
 state.seat='table5';
 if(name&&cornerNames[name]){offerCornerFlirt(name);return;}
 speak(playerName(),corner.barVisit?'Die beiden sind gerade kurz drüben am Tresen.':'Die beiden sitzen oben rechts am Ecktisch.',locationActions);
 actionsMenu.open=true;
}
function selectCornerOrder(round){
 return round%3===2?['beer',asbachSoldOut()?'mariacron':'asbach']:['beer','beer'];
}
function cornerCanServe(t){
 return (!roundServiceCall||Boolean(corner.delivery))&&!asbachSupplierCalling(t)&&!selfServiceOpen()&&!tapGame&&!wernerStory&&!evening.order&&!cleanupJob&&!wernerCopyScene&&!sockScene&&nightProgress.beerStart===null&&currentTill(t)===null&&!dartFocus()&&state.room==='ground'&&!(host()==='Lissy'&&phoneActor('Lissy'));
}
function advanceCornerTable(t){
 const elapsed=t-evening.guestStart;
 const dt=corner.last===null?0:Math.min(.25,Math.max(0,t-corner.last));
 corner.last=t;
 if(!corner.seated&&cornerGuests.every(guest=>elapsed>=arrivalDelay(guest)+guest.path.duration)){
   corner.seated=true;
   corner.nextOrder=t+8;
   corner.nextVisit=t+34;
   if(state.room==='ground')refresh();
 }
 cornerAside.hidden=dartFocus()||state.room!=='ground'||t>=corner.asideUntil;
 if(!corner.seated)return;
 if(!corner.barVisit&&corner.kegs){
   for(const [i,key] of corner.kegs.entries()){
     if(!key)continue;
     const {level,sip}=cornerDrink(t,i);
     const name=cornerGuests[i].name;
     if(key==='mariacron'&&level===1&&sip>=0&&!personAsleep(name,t)&&
       !guestOrderPose(name,t,seating.table5[cornerGlassSeats[i]],...cornerSeats[i])){
       const taste=corner.tastes[i]??={begin:t-sip};
       reactToMariacron(taste,name,t);
     }
     if(level>0)continue;
     queueDirtyDish('table5',key,cornerGlassSeats[i]);
     corner.kegs[i]=null;
     storeLedger();
   }
 }
 if(eggFeast?.members.has('GastBraun')){
   corner.nextOrder+=dt;
   corner.nextVisit+=dt;
   if(corner.delivery)corner.delivery.begin+=dt;
   if(corner.barVisit)for(const key of ['begin','returnAt','end'])corner.barVisit[key]+=dt;
   return;
 }
 if(corner.barVisit&&cornerFlirtActive(t)){
   for(const key of ['begin','returnAt','end'])corner.barVisit[key]+=dt;
 }
 if(corner.barVisit&&t>=corner.barVisit.end){
   corner.barVisit=null;
   corner.nextVisit=t+110+corner.round%3*19;
 }
 if(corner.barVisit&&corner.pourAt!==null)corner.pourAt+=dt;
 if(!brokenGlass&&!corner.delivery&&!corner.barVisit&&t>=corner.nextVisit&&!cornerFlirtActive(t)&&cornerCanServe(t))beginCornerBarVisit(t);
 if(!cornerCanServe(t)){
   if(corner.delivery)corner.delivery.begin+=dt;
   return;
 }
 if(!brokenGlass&&!corner.delivery&&!corner.barVisit&&t>=corner.nextOrder&&cornerGuests.some(guest=>!personAsleep(guest.name,t))){
   corner.delivery={begin:t,items:selectCornerOrder(corner.round),served:false,host:host()};
 }
 const order=corner.delivery;
 if(!order)return;
 const age=t-order.begin;
 const setDown=trayStep*order.items.length+.13;
 const duration=cornerRouteFor(order).duration;
 if(!order.served&&age>=1.65+duration+setDown){
   order.served=true;
   const amount=order.items.reduce((total,key)=>total+asbachAmount(key),0);
   useAsbachStock(amount);
   const beerPortions=order.items.reduce((total,key)=>total+draftBeerPortions(key),0);
   useBeerSupply(beerPortions);
   if(amount||beerPortions)storeLedger();
   corner.round++;
   corner.kegs=[...order.items];
   corner.tastes=[];
   corner.pourAt=t;
   if(order.host==='Werner')playServingSound();
   if(corner.round===2&&order.host==='Werner'){
     corner.asideUntil=t+6;
     cornerAside.hidden=false;
   }
 }
 if(age>1.65+setDown+duration*2){
   corner.delivery=null;
   corner.nextOrder=t+cornerOrderWait[(corner.round-1)%cornerOrderWait.length];
 }
}
function beginCornerBarVisit(t){
 const guests=cornerGuests.filter(guest=>!personAsleep(guest.name,t));
 if(!guests.length)return;
 const walk=Math.max(...guests.map(guest=>guest.toBar.duration));
 const returnAt=t+walk+17+corner.round%3*3;
 corner.barVisit={begin:t,returnAt,end:returnAt+walk,guests:guests.map(guest=>guest.name)};
 corner.nextOrder=Math.max(corner.nextOrder,corner.barVisit.end+8);
}
function cornerGuestPose(guest,i,t){
 const visit=corner.barVisit;
 if(!visit||!visit.guests.includes(guest.name))return {pos:guest.seat,seated:true};
 const elapsed=t-visit.begin-i*.25;
 if(elapsed<0)return {pos:guest.seat,seated:true};
 if(elapsed<guest.toBar.duration)return {pos:along(guest.toBar,elapsed/guest.toBar.duration),walking:true};
 if(t<visit.returnAt)return {pos:cornerBarSpots[i],seated:false};
 const returned=(t-visit.returnAt)/guest.fromBar.duration;
 return {pos:along(guest.fromBar,returned),walking:returned<1,seated:returned>=1};
}
function cornerDrink(t,i){
 if(!corner.kegs)return {level:0,sip:Infinity};
 const elapsed=t-corner.pourAt-i*1.05;
 const finished=cornerSipTimes.filter(time=>elapsed>=time+sipDuration).length;
 const sip=finished<cornerSipTimes.length?elapsed-cornerSipTimes[finished]:Infinity;
 return {level:Math.max(0,1-finished/cornerSipTimes.length),sip};
}
function cornerGesture(i,row,prop){
 return attachedPose(cornerPoseArt,i,row,48,108,cornerHands[i][row],prop);
}
function drawCornerDrinks(t){
 if(!corner.kegs)return;
 for(let i=0;i<cornerGuests.length;i++){
   const key=corner.kegs[i];
   if(!key)continue;
   const {level,sip}=cornerDrink(t,i);
   if(corner.barVisit||personAsleep(cornerGuests[i].name,t)||!glassIsHeld(sip)||
     guestOrderPose(cornerGuests[i].name,t,seating.table5[cornerGlassSeats[i]],...cornerSeats[i])){
     const remaining=sip>=glassOnTable&&sip<sipDuration?1/cornerSipTimes.length:0;
     const [x,y]=cornerGlasses[i];
     atTableDepth('table5',y,()=>drinkSprite(key,x,y,Math.max(0,level-remaining)));
   }
 }
}
function drawCornerTable(t){
 const elapsed=t-evening.guestStart;
 for(let i=0;i<cornerGuests.length;i++){
   const guest=cornerGuests[i];
   if(wcEscort?.name===guest.name||hasGuestWcTrip(guest.name))continue;
   if(drawEggGuest(guest.name,t))continue;
   const delay=arrivalDelay(guest);
   if(elapsed<delay)continue;
   const progress=(elapsed-delay)/guest.path.duration;
   const pos=along(guest.path,progress);
   if(progress<1){sprite(...pos,guest.name,t,true,null,-1,cornerGesture(i,0));continue;}
   const pose=cornerGuestPose(guest,i,t);
   const [x,y]=pose.pos;
   const {level,sip}=cornerDrink(t,i);
   const drinking=pose.seated&&!corner.barVisit&&corner.kegs?.[i]&&sip>=0&&sip<sipDuration;
   if(pose.walking){
     sprite(x,y,guest.name,t,true,null,-1,cornerGesture(i,0));
     continue;
   }
   const smokeClock=(elapsed+i*4.4)%9.8;
   ctx.save();
   const sway=corner.round>=3&&!personAsleep(guest.name,t)?Math.sin(t*3.6+i)*Math.min(2.1,(corner.round-2)*.6):0;
   const seat=pose.seated?seatAt('table5',x,y):null;
   ctx.translate(x+sway,y);
   let gesture=seat?null:cornerGesture(i,0);
   const order=guestOrderPose(guest.name,t,seat,x+sway,y);
   if(order)gesture=order;
   else if(drinking){
     const [gx,gy]=cornerGlasses[i];
     gesture=glassSip(corner.kegs[i],sip,[gx-x-sway,gy-y],level,Math.max(0,level-1/cornerSipTimes.length));
   }else if(smokeClock>3.7&&smokeClock<8.3){
     const smoke=smokeClock-3.7;
     const pose=smokingPose(smoke,0,false);
     gesture={...cornerGesture(i,pose.row,pose.prop),seatGesture:pose.seatGesture};
   }
   sprite(0,0,guest.name,t,false,null,-1,gesture,seat);
   if(cornerFlirtFocus?.name===guest.name&&cornerFlirtActive(t)){
     atActorDepth(seat?seatedFootOffset(spriteHeight(guest.name)):0,()=>label('♥',0,-spriteHeight(guest.name)-1,'#f2a6af',11));
   }
   ctx.restore();
 }
 if(corner.delivery&&t-corner.delivery.begin<1.65){
   const {host,items}=corner.delivery;
   const words=items[1]==='beer'?'Zwei Bier, '+host+'!':'Ein Bier und '+drinks[items[1]].name+'!';
   queueSceneSpeech(cornerNames[cornerGuests[0].name],words,329+windowTableShift,57);
 }
}
function drawCornerService(t){
 const order=corner.delivery;
 if(!order||!cornerCanServe(t))return false;
 const age=t-order.begin;
 const move=age-1.65;
 const route=cornerRouteFor(order);
 if(move<0&&order.items.includes('asbach')){
   drawAsbachPour(order.host,t,limit(age/1.65));
   return true;
 }
 const setDown=trayStep*order.items.length+.13;
 const returning=move>=route.duration+setDown;
 const progress=returning?1-(move-route.duration-setDown)/route.duration:Math.max(0,move/route.duration);
 const [x,y]=along(route,progress);
 const host=order.host;
 const walking=progress>0&&progress<1;
 if(!returning&&move>=0)drawServiceTray({name:host,at:'table5',x,y,t,walking,face:1,items:order.items,spots:cornerGlasses,
   unloading:move>=route.duration?move-route.duration:null});
 else sprite(x,y,host,t,walking,null,returning?-1:1);
 return true;
}

const shareButton=document.querySelector('#copy-play-link');
const shareNote=document.querySelector('#play-share-note');
const shareAddress=document.querySelector('#play-share-address');
shareButton.addEventListener('click',async()=>{
 const address=new URL('./',location.href).href;
 shareNote.hidden=false;
 shareAddress.value=address;
 try{await navigator.clipboard.writeText(address);}
 catch{
   shareAddress.hidden=false;
   shareAddress.focus();
   shareAddress.select();
   return;
 }
 document.querySelector('#play-share-message').textContent='Link kopiert. Eingeladene Personen können ihn mit ihrer freigegebenen E‑Mail-Adresse öffnen.';
});
