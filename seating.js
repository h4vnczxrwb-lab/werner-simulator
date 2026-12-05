'use strict';

function makeSeat(at,x,y,direction,kind='chair'){
 return {at,pos:[x,y],direction,kind};
}
const seating=Object.fromEntries(tableRows.map((y,i)=>{
 const at='table'+(tableRows.length-i);
 return [at,[
   makeSeat(at,windowTableX+9,y+18,'north'),makeSeat(at,windowTableX+33,y+18,'north'),
   makeSeat(at,windowTableX+9,y-6,'south'),makeSeat(at,windowTableX+33,y-6,'south'),
 ]];
}));
seating.regulars=[
 ...[232,196,216,252].map(y=>makeSeat('regulars',188,y,'west')),
 ...[196,216,232,252].map(y=>makeSeat('regulars',151,y,'east','bench')),
];
seating.stools=[...[110,94,65,79].map(y=>makeSeat('stools',182,y,'west','stool')),
 makeSeat('stools',204,149,'north','stool')];
const tvSeat=makeSeat('hall',328,34,'west','armchair');
const tvArmchairArt=new Image();
tvArmchairArt.src='./werner-fernsehsessel.png';
const tvArmchairSize=[38,40];
const tvArmchairNearArm=[
 [.37,.72],[.39,.62],[.44,.55],[.54,.52],[.65,.50],[.76,.49],[.84,.49],
 [.89,.51],[.92,.56],[.91,.73],[.86,.88],[.67,.96],[.44,1],[.37,.94],
];

function seatAt(at,x,y){
 return seating[at]?.find(seat=>seat.pos[0]===x&&seat.pos[1]===y);
}
function occupiedSeats(at,t){
 const occupied=new Set();
 const edwin=edwinSeat();
 if(edwin?.at===at)occupied.add(edwin);
 const erwin=erwinSeat();
 if(erwin?.at===at)occupied.add(erwin);
 const remote=onlineGuest();
 const add=(x,y)=>{const seat=seatAt(at,x,y);if(seat)occupied.add(seat);};
 for(const guest of guestRoutes){
   if(guest.name===playerName()||guest.name===remote?.role||!evening.arrived.includes(guest.name)||guestTable(guest.name,guest.start)!==at||
     (guest.name==='Elleg'&&evening.ellegLeaving!==null)||(guest.name==='Idde'&&evening.leaving)||
     phoneActor(guest.name)||eggGuestPosition(guest.name,t))continue;
   const {pos,walking}=guestSeat(guest.name,guest.seat,t);
   if(!walking)add(...pos);
 }
 if(at==='regulars'){
   if(remote?.role!=='Holger'&&holgerAtTable(t)&&!eggGuestPosition('Holger',t))add(...holgerSeat);
   for(const name of eggFeast?.members.keys()??[]){
     const position=eggGuestPosition(name,t);
     if(position&&!position.walking)add(...position.pos);
   }
 }
 if(kerb.active){
   for(const guest of kerbGuests){
     if(guest.at!==at||hasGuestWcTrip(guest.name))continue;
     const pose=kerbGuestPosition(guest,t);
     if(pose?.seat)occupied.add(pose.seat);
   }
 }
 if(at==='table5'&&corner.seated){
   for(const [i,guest] of cornerGuests.entries()){
     if(eggGuestPosition(guest.name,t))continue;
     const pose=cornerGuestPose(guest,i,t);
     if(pose.seated)add(...pose.pos);
   }
 }
 return occupied;
}
function playerSeatAt(at,t){
 const spots=seating[at];
 if(!spots)return null;
 const occupied=occupiedSeats(at,t);
 const remote=onlineGuest();
 if(remote?.seat===at&&onlineSession.index===1){
   const otherSeat=seatAt(at,remote.x,remote.y);
   if(otherSeat)occupied.add(otherSeat);
 }
 const held=stammplatzSeat();
 const preferred=state.seatChoice?.at===at?state.seatChoice:held?.at===at?held:spots[onlineSession?.index===1?spots.length-1:0];
 if(!occupied.has(preferred))return preferred;
 return spots.find(seat=>!occupied.has(seat))??null;
}
function seatHit(x,y){
 for(const spots of Object.values(seating)){
   const seat=spots.find(({pos})=>Math.abs(pos[0]-x)<=5&&Math.abs(pos[1]-y)<=4);
   if(seat)return seat;
 }
 return null;
}
function sitAt(seat){
 if(occupiedSeats(seat.at,state.last??0).has(seat))return false;
 travel(seat.at,()=>{
   state.seatChoice=seat;
   if(seat.at==='stools')bar();else tableVisit(seat.at);
   showSeatActions(seat);
 });
 return true;
}
function drawSeating(){
 box(143,186,14,75,'#482c2c');
 box(144,187,13,72,'#98513c');
 box(144,187,3,72,'#bc7750');
 box(153,187,4,72,'#8a4536');
 roomFinish('leather',147,188,8,70);
 for(const s of Object.values(seating).flat())drawSeatFurniture(s);
}
function drawSeatFurniture({pos:[x,y],direction,kind}){
 if(kind==='bench')return;
 if(direction==='north'){
   oval(x,y+10,kind==='stool'?6:8,4,'#483028');
   if(kind==='chair'){
     box(x-5,y-1,2,10,'#57332d');
     box(x+3,y-1,2,10,'#57332d');
     box(x-7,y-2,14,4,'#9e5940');
     box(x-6,y-2,12,1,'#c58257');
   }
   drawNearSeatForeground({pos:[x,y],direction,kind});
   return;
 }
 if(kind==='stool'){
   oval(x,y+8,5,3,'#432e2c');
   box(x-1,y,2,9,'#6c4131');
   oval(x,y,5,4,'#9a4940');
   roomFinish('leather',x-3,y-1,6,3);
   box(x-3,y-2,7,1,'#cb7458');
   return;
 }
 oval(x,y+6,6,4,'#483028');
 box(x-4,y,2,8,'#58332d');
 box(x+3,y,2,8,'#58332d');
 box(x-5,y-2,10,5,'#93493a');
 roomFinish('leather',x-4,y-1,8,3);
 box(x-4,y-2,8,1,'#bc7651');
 if(direction==='south')box(x-5,y-9,10,4,'#8f4937');
 if(direction==='west')box(x+4,y-8,3,10,'#a35b42');
}
function drawTvArmchair(){
 const [x,y]=tvSeat.pos;
 oval(x+1,y+13,17,4,'#412c3090');
 if(!tvArmchairArt.naturalWidth){
   box(x+5,y-17,9,24,'#8e5353');
   box(x-10,y-4,24,13,'#6b4439');
   return;
 }
 paintTvArmchair();
}
function paintTvArmchair(foreground=false){
 if(!tvArmchairArt.naturalWidth)return;
 const [x,y]=tvSeat.pos,[width,height]=tvArmchairSize;
 ctx.save();
 ctx.translate(x-17,y-24);
 ctx.imageSmoothingEnabled=false;
 if(foreground){
   ctx.beginPath();
   for(const [index,[u,v]] of tvArmchairNearArm.entries()){
     if(index===0)ctx.moveTo(u*width,v*height);
     else ctx.lineTo(u*width,v*height);
   }
   ctx.closePath();
   ctx.clip();
 }
 ctx.drawImage(tvArmchairArt,0,0,width,height);
 ctx.restore();
}

function drawNearSeatForeground(seat,[x,y]=seat.pos){
 if(seat.direction!=='north')return;
 if(seat.kind==='stool'){
   box(x-1,y+2,2,9,'#673a31');
   oval(x,y+10,5,2,'#7b4633');
   box(x-4,y+8,8,1,'#ad6649');
   oval(x,y+1,6,2.5,'#984939');
   box(x-4,y,8,1,'#c48156');
   return;
 }
 // The rear uprights run from the backrest past the seat down to the floor.
 line([[x-6,y-10],[x-6,y+4],[x-7,y+12]],'#9e593c',2);
 line([[x+6,y-10],[x+6,y+4],[x+7,y+12]],'#784331',2);
 box(x-6,y+1,12,3,'#76402e');
 box(x-6,y+1,12,1,'#ba7750');
 box(x-6,y+7,12,1,'#623b2d');
 box(x-7,y-11,14,4,'#96563b');
 roomFinish('chestnut',x-6,y-10,12,2);
 box(x-6,y-11,12,1,'#c38759');
 box(x-7,y-8,14,1,'#693928');
 box(x-6,y-5,12,2,'#87503a');
}
