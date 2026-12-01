'use strict';

const pubLamps=[
 {x:169,y:197,name:'Am Stammtisch',tilt:0,hitAt:-Infinity},
 {x:284,y:62,name:'Vor dem Festsaal',tilt:0,hitAt:-Infinity},
 {x:185,y:152,name:'Am Tresen',tilt:0,hitAt:-Infinity},
 {x:347+windowTableShift,y:193,name:'An den Vierertischen',tilt:0,hitAt:-Infinity}
];
let lampMenuAvailable=false;
let pepperPortions=0;
const guestOrderSchedule=[
 {key:'pepper',minute:20*60+32,until:22*60},
 {key:'sausage',minute:20*60+49,until:23*60},
 {key:'machine',minute:21*60+6,until:24*60},
 {key:'kochkaesschnitzel',minute:21*60+22,until:25*60},
 {key:'eggs',late:true},
];
const guestOrdersServed=new Set();
let guestServing=null;
let asbachServed=0;

function resetPubEveningExtras(){
 pepperPortions=0;
 guestOrdersServed.clear();
 guestServing=null;
 asbachServed=0;
 lampMenuAvailable=false;
 for(const shade of pubLamps){shade.tilt=0;shade.hitAt=-Infinity;}
 closePinball();
 closeWaldlicht();
 closeRetroCabinet();
}

function pepperStemJoke(at,t){
 if(++pepperPortions%3!==1)return;
 const guest=clubAt(at).find(({name})=>name!==playerName())?.name;
 queuePepperLines(guest??'Lissy',t);
}

function queuePepperLines(speaker,t){
 queuePubReaction(speaker,'Hast du den Stiel jetzt mitgegessen?',t,3);
 queuePubReaction(speaker,'Werner! Ein Sack Stiele bitte!!!',t,7.8);
}

function guestOrderDiners(at,t){
 const guests=guestRoutes.filter(guest=>canJoinTable(guest.name)&&guestTable(guest.name,guest.start)===at&&
   !guestSeat(guest.name,guest.seat,t).walking);
 if(at==='regulars'&&holgerAtTable(t)&&!hasGuestWcTrip('Holger')&&!personAsleep('Holger',t))guests.push({name:'Holger'});
 return guests.filter(guest=>guest.name!==onlineGuest()?.role);
}
function receiveGuestOrder(order,t){
 const {key,at,guest}=order;
 if(key==='eggs'){
   queuePubReaction('Lissy','Hier, zwanzig Eier. Die Pfanne ist für alle!',t,0);
 }else{
   guestServing={key,at,name:guest,begin:t+(key==='machine'?5:2.6),fill:order.fill};
   if(key==='sausage')queuePubReaction(guest,'Die ist schön im Zigarettenqualm nachgereift.',t,1.3);
   if(key==='pepper'){
     const friend=guestOrderDiners(at,t).find(diner=>diner.name!==guest);
     if(friend&&++pepperPortions%3===1)queuePepperLines(friend.name,t);
   }
 }
}
function advanceGuestOrders(t){
 if(guestServing){
   const serving=guestServing;
   const {at,key}=serving;
   if(ledger.servings[at]!==key||key==='machine'&&evening.group){
     guestServing=null;
   }else if(t>=serving.begin){
     if(key==='machine'){
       if(guestOrderDiners(at,t).length){
         evening.group={at,fill:serving.fill,next:t+.3,pulse:null,automatic:true};
         guestServing=null;
       }else if(t-serving.begin>18)guestServing=null;
     }else if(t>=serving.begin+2.3){
       delete ledger.servings[at];
       clearServingPreparation(at);
       queueDirtyDish(at,key);
       storeLedger();
       refreshLocationMenu();
       guestServing=null;
     }
   }
 }
 if(guestServing||evening.order||evening.group||cleanupJob||state.room!=='ground'||hallwayVisible()||
   dartFocus()||onlineSession||evening.minutes>=lastCallFor()||t-evening.guestStart<24)return;
 for(const {key,minute,until,late} of guestOrderSchedule){
   const first=late?(kerb.active?29*60+9:26*60+8):minute;
   if(guestOrdersServed.has(key)||evening.minutes<first||evening.minutes>=(until??lastCallFor()))continue;
   if(kitchenOrder(key)&&kitchenIsClosed()||key==='eggs'&&eggFeast)continue;
   const tables=late?['regulars']:['regulars','table4','table3','table2'];
   for(const at of tables){
     if(ledger.servings[at])continue;
     const diners=guestOrderDiners(at,t);
     if(diners.length<(key==='machine'?2:1))continue;
     const {name}=diners[(ledger.day+guestOrdersServed.size)%diners.length];
     const fill=ledger.day%2?'asbach':'beer';
     if(startOrder(key,at,'guest',true,0,fill,null,false,null,{name,time:t})){
       guestOrdersServed.add(key);
       return;
     }
   }
 }
}

function guestFoodPose(name,t){
 if(guestServing?.name!==name||guestServing.key==='machine')return null;
 const {key,begin}=guestServing;
 const age=t-begin;
 if(age<0||age>=2.3)return null;
 const prop=age>=.2&&age<=1.8?(x,y)=>{
   if(key==='pepper')line([[x,y-1],[x+2,y-3],[x+4,y-4]],'#87a244',2);
   else if(key==='sausage')line([[x,y],[x+3,y-3]],'#984e37',2);
   else drawHeldFork(x,y,age<1);
 }:null;
 const lift=smooth((age-.25)/.45)*(1-smooth((age-1.45)/.45));
 return {row:age>=.7&&age<1.6?1:0,prop,seatGesture:{lift,prop}};
}

function asbachSoldOut(){
 return ledger.day%3===0?asbachServed>=1:asbachServed>=3;
}

function offerMariacron(at,payment,call){
 speak('Werner','Asbach ist alle. Ich hab nur noch Mariacron. Willste den mit Cola?',[
   ['Mariacron-Cola nehmen',()=>startOrder('mariacron',at,payment,call)],
   ['Was anderes bestellen',()=>drinkMenu(at,call)]
 ]);
 actionsMenu.open=true;
}

function wernerTvLine(){
 return 'Psst, da läuft grad Beate Uhse. Setz dich, wenn du willst!';
}

function drawWernerLateTv(t){
 if(wernerSleepAtTv(t)){
   drawTvReception(t);
   return;
 }
 box(264,20,13,8,'#64364b');
 box(264,20,13,2,'#aa586a');
 box(264,25,13,3,'#493149');
 const wave=Math.floor(t*2)%12;
 box(265+wave,22,1,3,'#9b4865');
 box(265+(wave+5)%12,24,1,2,'#ac6576');
 label('BU',270,26,'#ffe0cb',5);
}

function canPlayLamps(){
 return state.room==='ground'&&state.late&&ledger.alcohol>=100&&!playerAsleep()&&!mustUseWc();
}

function syncLampMenu(){
 const available=canPlayLamps();
 if(lampMenuAvailable!==available){
   lampMenuAvailable=available;
   refresh();
   refreshLocationMenu();
 }
}

function lampAction(){
 return ['Lampenschirme',openLampPicker];
}

function openLampPicker(){
 if(!canPlayLamps())return;
 speak(playerName(),'Welchen Lampenschirm nehme ich?',pubLamps.map(shade=>[shade.name,()=>openLampActions(shade)]));
 actionsMenu.open=true;
}

function openLampActions(shade){
 if(!canPlayLamps())return;
 speak(playerName(),'Der Lampenschirm: '+shade.name+'.',[
   ['Lampenschirm verbiegen',()=>playWithLamp(shade,false)],
   ['Mit Kochlöffeln draufhauen',()=>playWithLamp(shade,true)],
   ['Andere Lampe',openLampPicker]
 ]);
 actionsMenu.open=true;
}

function clickLamp(x,y){
 if(!canPlayLamps())return false;
 const shade=pubLamps.find(lamp=>Math.abs(x-lamp.x)<=10&&Math.abs(y-lamp.y)<=6);
 if(!shade)return false;
 openLampActions(shade);
 return true;
}

function playWithLamp(shade,drum){
 if(!canPlayLamps())return;
 const t=performance.now()/1000;
 const audio=prepareRoomAudio();
 if(drum){
   shade.hitAt=t;
   if(audio){
     for(const [delay,frequency] of [[0,615],[.18,515],[.36,725]]){
       const start=audio.currentTime+delay+.015;
       const tone=audio.createOscillator(), gain=audio.createGain();
       tone.type='triangle';
       tone.frequency.setValueAtTime(frequency,start);
       tone.frequency.exponentialRampToValueAtTime(frequency*.68,start+.09);
       gain.gain.setValueAtTime(.22,start);
       gain.gain.exponentialRampToValueAtTime(.001,start+.2);
       tone.connect(gain);gain.connect(effectsOutput);
       tone.onended=()=>{tone.disconnect();gain.disconnect();};
       tone.start(start);tone.stop(start+.21);
     }
   }
 }else{
   shade.tilt=shade.tilt>0?-.32:.32;
 }
 playRoomSound('./werner-lachen.wav',drum ? .48 : .12,1.4);
 speak('Werner',drum?'HAHAHAHA! Jetzt trommelt der auch noch mit Kochlöffeln!':'HAHAHAHA! Guckt euch den Lampenschirm an!',[
   ['Noch mal',()=>openLampActions(shade)],
   lampAction(),
   ['Weiter',()=>setActionMenu(locationActions)]
 ]);
}

function drawPubLamps(t){
 for(const shade of pubLamps){
   const {x,y,tilt,hitAt}=shade, age=t-hitAt;
   if(!tilt&&age>.64){lamp(x,y);continue;}
   light(x,y+4,32,16);
   ctx.save();
   ctx.translate(x,y);
   ctx.rotate(tilt+(age<.64?Math.sin(age*55)*(.64-age)*.55:0));
   box(-10,-3,20,4,'#6b4132');box(-8,-4,16,4,'#e6a454');box(-5,-1,10,2,'#ffd688');
   ctx.restore();
   if(age<.64){
     const beat=Math.abs(Math.sin(age*18))*5;
     line([[x-12,y+11],[x-5,y+1+beat]],'#c6925c',2);
     line([[x+12,y+11],[x+5,y+6-beat]],'#edba7a',2);
   }
 }
}
