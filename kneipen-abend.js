'use strict';

const pubLamps=[
 {x:169,y:197,name:'Am Stammtisch',tilt:0,hitAt:-Infinity},
 {x:284,y:62,name:'Vor dem Festsaal',tilt:0,hitAt:-Infinity},
 {x:185,y:152,name:'Am Tresen',tilt:0,hitAt:-Infinity},
 {x:347+windowTableShift,y:193,name:'An den Vierertischen',tilt:0,hitAt:-Infinity}
];
let lampMenuAvailable=false;
let pepperPortions=0,pepperJoke=null;
const lateSnacks=new Set(['pepper','sausage','chips']);
const guestOrderCounts=new Map();
let nextGuestOrder=0;
let guestServing=null;

function resetPubEveningExtras(){
 resetSecretSearches();
 pepperPortions=0;
 pepperJoke=null;
 guestOrderCounts.clear();
 nextGuestOrder=0;
 guestServing=null;
 lampMenuAvailable=false;
 for(const shade of pubLamps){shade.tilt=0;shade.hitAt=-Infinity;}
 closePinball();
 closeWaldlicht();
 closeRetroCabinet();
}

function pepperStemJoke(at,eater,t){
 if(pepperJoke||state.room!=='ground'||hallwayVisible())return;
 const [x,y]=seats[at].slice(0,2);
 if(state.seat!==at&&Math.hypot(state.x-x,state.y-y)>75)return;
 const companion=guestOrderDiners(at,t).find(diner=>diner.name!==eater)?.name??
   (eater!==playerName()&&state.seat===at?playerName():null);
 if(!companion||++pepperPortions%3!==1)return;
 pepperJoke={at,index:0,next:t+1.05,expires:t+32,lines:[
   [companion,'Isst du etwa die Stiele mit?'],
   [eater,'Klar, das ist der beste Teil.'],
   [companion,'Werner! En Sack Stiele!'],
 ]};
}
function advancePepperJoke(t){
 if(!pepperJoke)return;
 const {at,next,expires,lines}=pepperJoke;
 const [x,y]=seats[at].slice(0,2);
 if(t>=expires||state.room!=='ground'||hallwayVisible()||
   state.seat!==at&&Math.hypot(state.x-x,state.y-y)>95){pepperJoke=null;return;}
 if(t<next||dialogueIsPending(t)||dartFocus())return;
 const [speaker,words]=lines[pepperJoke.index++];
 showPubRemark(speaker,words,t,3.8,true);
 if(pepperJoke.index===lines.length)pepperJoke=null;
 else pepperJoke.next=t+4;
}

function guestOrderDiners(at,t,forMachine=false){
 const guests=[];
 const add=(name,seat)=>{
   if(seat&&name!==playerName()&&name!==onlineGuest()?.role&&!personAsleep(name,t)&&
     !hasGuestWcTrip(name)&&!eggGuestPosition(name,t))guests.push({name,seat});
 };
 for(const guest of guestRoutes){
   if(!canJoinTable(guest.name)||guestTable(guest.name,guest.start)!==at||anecdoteUses(guest.name)||
     guest.name==='Toady'&&toadyStory.active)continue;
   const {pos,walking}=guestSeat(guest.name,guest.seat,t);
   if(!walking)add(guest.name,seatAt(at,...pos));
 }
 if(at==='regulars'&&holgerAtTable(t))add('Holger',seating.regulars[2]);
 if(forMachine)return guests;
 if(at==='stools'&&evening.arrived.includes('Elleg')&&evening.ellegLeaving===null)
   add('Elleg',seating.stools[1]);
 if(at==='table5'&&corner.seated&&!corner.barVisit){
   cornerGuests.forEach((guest,i)=>{
     if(wcEscort?.name!==guest.name){
       const pose=cornerGuestPose(guest,i,t);
       if(pose.seated)add(guest.name,seatAt(at,...pose.pos));
     }
   });
 }
 if(kerb.active)for(const guest of kerbGuests){
   const pose=guest.at===at?kerbGuestPosition(guest,t):null;
   if(pose?.seat&&!pose.walking)add(guest.name,pose.seat);
 }
 return guests;
}

function mealInProgressAt(at){
 return [evening.sip,guestServing].some(serving=>serving?.at===at&&!drinks[serving.key].drink);
}

function guestOrderWeight(key,minute,alcohol,count){
 const late=minute>=22*60;
 const item=drinks[key];
 if(lateSnacks.has(key))return (late?8+Math.min(6,alcohol/21):1.2)/(1+.20*count);
 const variety=1+count;
 if(key==='machine')return (minute>=21*60&&minute<25*60?1.8:0)/variety;
 if(item.drink){
   const weight=key==='beer'?4:key==='fernet'?2.4:key==='asbach'||item.weizen?2:1;
   return weight*(item.alcohol&&alcohol>=160?.45:1)/variety;
 }
 return (kerbSpecial(key)?3:late?1.3:2.5)/variety;
}

function chooseGuestOrder(t,random=Math.random){
 const minute=evening.minutes;
 const tables=Object.keys(seating).filter(at=>!ledger.servings[at]&&!mealInProgressAt(at)&&!(at==='stools'&&ledger.selfTapPending));
 const diners=tables.flatMap(at=>guestOrderDiners(at,t).map(guest=>({...guest,at,alcohol:personAlcohol(guest.name,t)})));
 if(!diners.length)return null;
 const meal=isAfterKerbMorning()?'hering':kerbMealAt();
 const stockOut=asbachSoldOut();
 const eggsFrom=kerb.active?29*60+9:26*60+8;
 const supper=diners.filter(({at})=>at==='regulars');
 if(minute>=eggsFrom&&!guestOrderCounts.has('eggs')&&!kitchenIsClosed()&&!eggFeast&&supper.length)
   return {...supper[Math.floor(random()*supper.length)],key:'eggs'};
 const pots=new Map(tables.map(at=>[at,guestOrderDiners(at,t,true)]));
 const candidates=[];
 for(const [key,item] of Object.entries(drinks)){
   if(key==='eggs'||item.mass&&!kerb.active||(kerbSpecial(key)?meal!==key:kitchenOrder(key)&&kitchenIsClosed())||
     key==='pepperbeer'&&minute<22*60||key==='asbach'&&stockOut||
     key==='mariacron'&&!stockOut||
     (key==='beer'||key==='pepperbeer'||item.mass)&&host()==='Werner'&&keg?.phase==='empty')continue;
   const people=diners.filter(({name,at,seat})=>{
     if(key==='fernet'&&name!=='Elleg')return false;
     if(name===kerbStarName&&(item.alcohol||key==='machine'))return false;
     if(key==='machine')return pots.get(at).length>=2&&pots.get(at).some(guest=>guest.name===name);
     return !item.drink||canReachServing(seat,name,glassFromSeat(seat),key);
   });
   if(!people.length)continue;
   const count=guestOrderCounts.get(key)??0;
   // Average per guest so an item keeps the same chance when the pub fills up.
   const weighted=people.map(guest=>({guest,weight:guestOrderWeight(key,minute,guest.alcohol,count)}));
   const total=weighted.reduce((sum,entry)=>sum+entry.weight,0);
   if(total>0)candidates.push({key,weighted,total,weight:total/people.length});
 }
 const total=candidates.reduce((sum,candidate)=>sum+candidate.weight,0);
 let draw=random()*total;
 const choice=candidates.find(candidate=>(draw-=candidate.weight)<0);
 if(!choice)return null;
 draw=random()*choice.total;
 const selected=choice.weighted.find(entry=>(draw-=entry.weight)<0)?.guest;
 return selected?{...selected,key:choice.key}:null;
}

function receiveGuestOrder(order,t){
 const {key,at,guest:name,glassSeat,fill}=order;
 if(key==='eggs'){
   queuePubReaction('Lissy','Hier, zwanzig Eier. Die Pfanne ist für alle!',t,0);
   return;
 }
 guestServing={key,at,name,glassSeat,fill,begin:t+(key==='machine'?5:2.6)};
 if(key==='sausage')queuePubReaction(name,'Die ist schön im Zigarettenqualm nachgereift.',t,1.3);
}

function finishGuestServing(t){
 const {key,at,name,glassSeat}=guestServing;
 const item=drinks[key];
 if(item.drink&&guestOrderDiners(at,t).some(guest=>guest.name===name&&seating[at][glassSeat]===guest.seat)){
   if(item.alcohol)recordGuestDrink(name,item.alcohol);
   recordGuestFluid(name,item.ml);
 }
 queueDirtyDish(at,key,glassSeat);
 guestServing=null;
 storeLedger();
}

function advanceGuestOrders(t){
 if(guestServing&&t>=guestServing.begin){
   const {at,key,begin,fill}=guestServing;
   if(key==='machine'){
     if(ledger.servings[at]!==key||evening.group)guestServing=null;
     else if(guestOrderDiners(at,t,true).length){
       evening.group={at,fill,next:t+.3,pulse:null,automatic:true};
       guestServing=null;
     }else if(t-begin>18)guestServing=null;
   }else{
     if(key==='pepper'&&!guestServing.stemsChecked){
       guestServing.stemsChecked=true;
       pepperStemJoke(at,guestServing.name,t);
     }
     if(key==='mariacron'&&guestOrderDiners(at,t).some(guest=>guest.name===guestServing.name&&guest.seat===seating[at][guestServing.glassSeat]))
       reactToMariacron(guestServing,guestServing.name,t);
     if(t-begin>=servingDuration(key))finishGuestServing(t);
   }
 }
 if(guestServing||evening.order||evening.group||tapGame||cleanupJob||state.room!=='ground'||hallwayVisible()||
   dartFocus()||onlineSession||selfServiceOpen()||evening.minutes>=lastCallFor()||
   t-evening.guestStart<24||t<nextGuestOrder)return;
 const choice=chooseGuestOrder(t);
 nextGuestOrder=t+2;
 if(!choice)return;
 const {key,at,name,seat}=choice;
 const fill=ledger.day%2?'asbach':'beer';
 if(!startOrder(key,at,'guest',true,0,fill,null,false,null,{name,seat,time:t}))return;
 guestOrderCounts.set(key,(guestOrderCounts.get(key)??0)+1);
 nextGuestOrder=t+11+Math.random()*9;
}

function guestOrderPose(name,t,seat,x,y){
 if(guestServing?.name!==name||guestServing.key==='machine')return null;
 const {key,at,glassSeat,begin}=guestServing;
 const age=t-begin;
 if(!seat||seat.at!==at||age<0||age>=servingDuration(key)||seating[at][glassSeat]!==seat)return null;
 if(!drinks[key].drink)return foodBitePose(key,age,at,x,y,glassSeat);
 const frame=servingDrinkFrame(key,age);
 const [gx,gy]=servingGlassSpot(at,glassSeat);
 return glassSip(key,frame.age,[gx-x,gy-y],frame.level,frame.left);
}

function drawGuestOrderServing(t){
 if(!guestServing||guestServing.key==='machine')return;
 const {key,at,name,glassSeat,begin}=guestServing;
 if(drinks[key].drink){
   const frame=servingDrinkFrame(key,t-begin);
   const present=guestOrderDiners(at,t).some(guest=>guest.name===name&&guest.seat===seating[at][glassSeat]);
   const [x,y]=servingGlassSpot(at,glassSeat);
   if(!present||!glassIsHeld(frame.age))atTableDepth(at,y,()=>drinkSprite(key,x,y,glassLevel(frame)));
 }else{
   const [x,y]=foodServingSpot(at,key,glassSeat);
   atTableDepth(at,y,()=>drinkSprite(key,x,y,foodRemaining(key,t-begin)));
 }
}

function offerMariacron(at,payment,call){
 const more=asbachCounterActions().filter(([,action])=>action===askSportAsbach||action===deliverSportAsbach);
 speak(host(),'Asbach ist alle. Ich hab nur noch Mariacron. Willste den mit Cola?',[
   ...more.map(([label,action])=>[label,()=>travel(state.late?'chair':'stools',action)]),
   ['Mariacron-Cola nehmen',()=>startOrder('mariacron',at,payment,call)],
   ['Mariacron-Cola ansehen',()=>openQuestItemDetail(drinks.mariacron.art,drinks.mariacron.name)],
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
   ...(shade===pubLamps[0]?[['Alten Bierdeckel unter die Lampe halten',findLampCoaster]]:[]),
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
