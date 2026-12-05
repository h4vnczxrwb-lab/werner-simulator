'use strict';

const penDuration=1.65;
const toadyStory={index:0,next:0,active:null,player:null,prepared:new Set()};
let invitedParty=null;
const seatSwaps=new Map();
let nextSeatSwap=0;
function resetSeatSwaps(){
 seatSwaps.clear();
 nextSeatSwap=0;
}
function advanceGuestSeatSwaps(t){
 for(const [name,move] of seatSwaps)if(t>=move.begin+move.plan.duration)seatSwaps.delete(name);
 if(state.room!=='ground'||seatSwaps.size||invitedParty||evening.group||evening.order||activities.cards||dartFocus())return;
 nextSeatSwap||=t+46+Math.random()*18;
 if(t<nextSeatSwap)return;
 const guests=guestRoutes.filter(guest=>guest.name!==onlineGuest()?.role&&canJoinTable(guest.name)&&
   guest.name!==guestServing?.name&&!eggGuestPosition(guest.name,t)&&!anecdoteUses(guest.name)&&!servedHolgerRound.some(glass=>glass.name===guest.name)&&
   (guest.name!=='Michael'||!michaelFilm&&t-michaelBeerAt>=sipDuration));
 const pairs=guests.flatMap((first,i)=>guests.slice(i+1).filter(second=>second.start===first.start).map(second=>[first,second]));
 if(!pairs.length){nextSeatSwap=t+8;return;}
 const [first,second]=pairs[Math.floor(Math.random()*pairs.length)];
 const [a,b]=[first.seat,second.seat];
 const [x,y]=nodes[first.start];
 const side=first.start==='regulars'?-1:1;
 seatSwaps.set(first.name,{begin:t,plan:walkPlan([a,[x,y-12],b],55)});
 seatSwaps.set(second.name,{begin:t,plan:walkPlan([b,[x+side*8,y+12],a],56)});
 first.seat=b;
 second.seat=a;
 nextSeatSwap=t+48+Math.random()*30;
}


function clearTableScenes(){
 toadyStory.index=0;
 toadyStory.next=0;
 toadyStory.active=null;
 toadyStory.player=null;
 toadyStory.prepared.clear();
 invitedParty=null;
 clearEggFeast();
 sceneCaption('');
}
function sceneCaption(text){
 const node=document.querySelector('#table-scene');
 if(node.textContent!==text)node.textContent=text;
 node.hidden=!text;
}
function toadyNeedsInsulin(at){
 return playerName()==='Toady'&&!toadyStory.prepared.has(at);
}
function toadyPreparing(at){return toadyStory.player?.at===at;}
function clearServingPreparation(at){
 toadyStory.prepared.delete(at);
 if(toadyPreparing(at))toadyStory.player=null;
}
function prepareToadyServing(at){
 if(!readyAt(at)||!ledger.servings[at]||!toadyNeedsInsulin(at)||toadyStory.player||evening.sip)return;
 evening.smoke=null;
 toadyStory.player={at,begin:performance.now()/1000};
 speak('Toady','Erst mein Insulin.',locationActions);
}
function invitedMember(name){
 return invitedParty?.members.find(member=>member.name===name);
}
function guestTable(name,defaultTable){
 return invitedMember(name)?invitedParty.at:defaultTable;
}
function guestSeat(name,defaultSeat,t){
 const member=invitedMember(name)??seatSwaps.get(name);
 if(!member)return {pos:defaultSeat,walking:false};
 const progress=member.plan.duration?(t-member.begin)/member.plan.duration:1;
 return {pos:along(member.plan,progress),walking:progress<1};
}
function partyReadyAt(at,t){
 if(invitedParty?.at!==at)return null;
 return invitedParty.members.filter(member=>t-member.begin>=member.plan.duration&&canJoinTable(member.name));
}
function canJoinTable(name){
 return evening.arrived.includes(name)&&name!==playerName()&&name!=='Elleg'&&!personAsleep(name)&&!hasGuestWcTrip(name)&&!guestAtActivity(name)&&
   !(name==='Toady'&&phoneActor(name))&&
   !(name==='Idde'&&evening.leaving)&&
   !(activities.dart&&!activities.dart.winner&&activities.dart.players[1]===name);
}
function seatsForParty(at,t,members){
 const player=playerSeatAt(at,t);
 const occupied=occupiedSeats(at,t);
 return seating[at].filter(seat=>seat!==player&&(!occupied.has(seat)||members.some(guest=>
   guestTable(guest.name,guest.start)===at&&seatAt(at,...guestSeat(guest.name,guest.seat,t).pos)===seat)));
}
function inviteFriends(at,purpose='machine'){
 if(!readyAt(at)||(purpose==='machine'&&ledger.servings[at]!=='machine'))return;
 const now=performance.now()/1000;
 const after=purpose==='cards'?[['Zur Kartenauswahl',()=>cards(at)]]:purpose==='round'?[['Runde ausgeben',()=>callRoundService(at)],['Zurück',()=>backFromOrderMenu(at)]]:locationActions;
 const previous=invitedParty;
 let available=guestRoutes.filter(guest=>canJoinTable(guest.name)&&(purpose!=='stammplatz'||conversationScore(guest.name)>=2)).sort((a,b)=>
   Number(guestTable(b.name,b.start)===at)-Number(guestTable(a.name,a.start)===at)
 ).slice(0,3);
 const spots=seatsForParty(at,now,available);
 if(purpose==='stammplatz'){
   const seat=playerSeatAt(at,now);
   if(seat)spots.sort((a,b)=>Math.hypot(a.pos[0]-seat.pos[0],a.pos[1]-seat.pos[1])-Math.hypot(b.pos[0]-seat.pos[0],b.pos[1]-seat.pos[1]));
 }
 if(!available.length||!spots.length){
   speak(playerName(),available.length?'Hier ist gerade kein weiterer Platz frei.':'Die Jungs sind noch unterwegs.',after);
   return;
 }
 available=available.slice(0,spots.length);
 const members=available.map((guest,index)=>{
   const prior=previous?.members.find(person=>person.name===guest.name);
   const from=prior?guestSeat(guest.name,guest.seat,now).pos:guest.seat;
   const source=prior?previous.at:guest.start;
   const goal=spots[index].pos;
   const path=source===at?[from,goal]:[from,nodes[source],...route(source,at).map(id=>nodes[id]),goal];
   return {name:guest.name,plan:walkPlan(path,72),begin:now};
 });
 invitedParty={at,members};
 if(evening.group?.at===at)evening.group.next=Math.max(evening.group.next,inviteReadyTime(at)+.15);
 speak(playerName(),purpose==='stammplatz'?'Rückt mal ein Stück zusammen! '+members.map(member=>member.name).join(', ')+' setzen sich dazu.':
   'Jungs, kommt rüber! '+members.map(member=>member.name).join(', ')+' kommen an den Tisch.',after);
}
function inviteReadyTime(at){
 return invitedParty?.at===at?Math.max(...invitedParty.members.map(member=>member.begin+member.plan.duration)):0;
}
function advanceToady(t){
 const player=toadyStory.player;
 if(player){
   if(!readyAt(player.at)||!ledger.servings[player.at])toadyStory.player=null;
   else if(t-player.begin>=penDuration){
     toadyStory.prepared.add(player.at);
     toadyStory.player=null;
     if(actionMenuSource===locationActions)speak('Toady','Jetzt kann ich '+(drinks[ledger.servings[player.at]].drink||ledger.servings[player.at]==='machine'?'trinken.':'essen.'),locationActions);
   }else{
     sceneCaption('Toady spritzt sich Insulin.');
     return;
   }
 }
 const npc=guestRoutes.find(guest=>guest.name==='Toady');
 const at=guestTable('Toady',npc.start);
 const seat=guestSeat('Toady',npc.seat,t);
 const visible=!phoneActor('Toady')&&canJoinTable('Toady')&&readyAt(at)&&!seat.walking;
 if(toadyStory.active&&t-toadyStory.active.begin>=penDuration+2.45){
   toadyStory.active=null;
   toadyStory.next=t+12;
 }
 if(!toadyStory.active&&!evening.group&&visible&&toadyStory.index<2&&t>=toadyStory.next){
   toadyStory.active={key:toadyStory.index===0?'beer':'schnitzel',begin:t};
   toadyStory.index++;
 }
 const act=toadyStory.active;
 if(!act||!visible){sceneCaption('');return;}
 sceneCaption(t-act.begin<penDuration?'Toady spritzt sich Insulin.':act.key==='beer'?'Toady trinkt sein Bier.':'Toady fängt an zu essen.');
}
function toadySeatGesture(age,meal=false){
 if(age<0)return null;
 if(age<penDuration){
   const lift=smooth(age/.33)*(1-smooth((age-penDuration+.33)/.33));
   return {seatGesture:{lift,target:'lap',prop:(x,y)=>{
     line([[x,y-2],[x-4,y+2]],'#e4dcc9',1.5);
     box(x-3,y+1,1,1,'#74a698');
   }}};
 }
 const bite=age-penDuration;
 if(!meal||bite>=2.45)return null;
 const lift=smooth(bite/.36)*(1-smooth((bite-1.8)/.57));
 return {seatGesture:{lift,prop:(x,y)=>drawHeldFork(x,y,bite<.9)}};
}

const eggPanSize=20;
const eggFeastDuration=8;
const eggStandingSpots=[
 [127,191],[127,210],[127,230],[128,249],[145,267],[167,265],
 [189,265],[209,252],[209,226],[209,205],[207,186],[175,172],
];
const eggCaption=document.querySelector('#egg-feast');
let eggFeast=null;

function clearEggFeast(){
 eggFeast=null;
 eggCaption.hidden=true;
}
function eggFeastGuests(t){
 const seated=guestRoutes.filter(guest=>guest.name==='Elleg'?
   evening.arrived.includes('Elleg')&&evening.minutes<23*60&&evening.ellegLeaving===null:
   canJoinTable(guest.name)&&(guest.name!=='Toady'||!phoneActor('Toady')));
 const guests=seated.map(guest=>({
   name:guest.name,at:guestTable(guest.name,guest.start),pos:guestSeat(guest.name,guest.seat,t).pos,
 }));
 if(holgerAtTable(t))guests.push({name:'Holger',at:'regulars',pos:holgerSeat});
 if(corner.seated){
   cornerGuests.forEach((guest,i)=>guests.push({name:guest.name,
     at:corner.barVisit?'stools':'table5',pos:cornerGuestPose(guest,i,t).pos}));
 }
 if(kerb.active){
   kerbGuests.forEach((guest,i)=>{
     if(hasGuestWcTrip(guest.name))return;
     const position=kerbGuestPosition(guest,t);
     if(position&&!position.walking)guests.push({name:'kerb-'+i,at:position.at,pos:position.pos});
   });
 }
 return guests;
}
function beginEggFeast(key='eggs',chicken=null){
 if(eggFeast||ledger.servings.regulars!==key)return;
 const t=performance.now()/1000;
 const player=playerSeatAt('regulars',t);
 const spots=[...seating.regulars.filter(seat=>seat!==player).map(seat=>seat.pos),...eggStandingSpots];
 const diners=chicken?.mode==='gift'?[chicken.names[0]]:chicken?.names;
 const guests=eggFeastGuests(t).filter(guest=>!diners||diners.includes(guest.name));
 if(chicken&&!guests.length)return;
 const members=new Map(guests.map(({name,at,pos},i)=>{
   const steps=at==='regulars'?[pos,spots[i]]:[pos,nodes[at],...route(at,'regulars').map(step=>nodes[step]),spots[i]];
   return [name,{in:walkPlan(steps,68),out:walkPlan(steps.slice().reverse(),67),goal:spots[i]}];
 }));
 const arrival=Math.max(.9,...Array.from(members.values(),member=>member.in.duration));
 eggFeast={key,chicken,members,begin:t,arrive:t+arrival,eat:null,leave:null,player:null};
 eggCaption.textContent=key==='kochkaesschnitzel'?'Lissy bringt den letzten Teller mit Kochkässchnitzel.':key==='chicken'?lastChickenServedLine(chicken):
   'Die Gäste kommen zum Stammtisch. Lissy hat 20 Eier in die Pfanne gehauen.';
 eggCaption.hidden=false;
}
function eggGuestPosition(name,t){
 const member=eggFeast?.members.get(name);
 if(!member)return null;
 const {begin,leave}=eggFeast;
 const going=(t-begin)/Math.max(.01,member.in.duration);
 if(leave===null)return {pos:going<1?along(member.in,going):member.goal,walking:going<1};
 const returning=(t-leave)/Math.max(.01,member.out.duration);
 return returning>=1?null:{pos:along(member.out,returning),walking:true};
}
function advanceEggFeast(t){
 const feast=eggFeast;
 if(!feast)return;
 const present=state.room==='ground';
 eggCaption.hidden=!present||dartFocus();
 if(feast.leave!==null){
   if(t-feast.leave>=Math.max(0,...Array.from(feast.members.values(),member=>member.out.duration))+1)clearEggFeast();
   return;
 }
 if(t<feast.arrive)return;
 const starting=feast.eat===null;
 const atTable=!feast.player&&feast.chicken?.mode!=='gift'&&readyAt('regulars')&&!evening.sip;
 // Guests may already be eating when the player reaches the Stammtisch.
 const canJoin=atTable&&(starting||feast.key==='eggs'&&t-feast.eat<eggFeastDuration);
 if(starting){
   if(atTable&&toadyNeedsInsulin('regulars'))return;
   feast.eat=t;
 }
 const joined=canJoin&&!toadyNeedsInsulin('regulars');
 if(joined){
   feast.player=playerName();
   state.seat='regulars';
   progressConsumption(feast.key);
   storeLedger();
 }
 const count=feast.members.size+Number(Boolean(feast.player));
 if(starting||joined){
   eggCaption.textContent=feast.key==='kochkaesschnitzel'?(feast.chicken.mode==='gift'?'Holger nimmt den ersten Bissen.':'Das Kochkässchnitzel geht reihum.'):
     feast.key==='chicken'?(feast.chicken.mode==='gift'?feast.chicken.names[0]+' lässt sich das letzte Hähnchen schmecken.':'Das Hähnchen und die letzten Pommes gehen rum.'):
     feast.player?(count>1?'Zu '+count+' teilt ihr euch die 20 Eier.':'Du isst von der Eierpfanne.'):
     'Die 20 Eier werden am Stammtisch geteilt.';
 }
 if(t-feast.eat<(feast.key==='eggs'?eggFeastDuration:servingDuration(feast.key)))return;
 if(count&&ledger.servings.regulars===feast.key){
   delete ledger.servings.regulars;
   queueDirtyDish('regulars',feast.key);
   clearServingPreparation('regulars');
   storeLedger();
 }
 feast.leave=t;
 eggCaption.textContent=feast.key==='kochkaesschnitzel'?'Der Teller mit dem Kochkässchnitzel ist leer.':feast.key==='chicken'?(count?'Der letzte Teller ist leer.':'Das Hähnchen steht noch am Stammtisch.'):
   count?'Die Pfanne ist leer.':'Die Eierpfanne steht am Stammtisch.';
 if(readyAt('regulars')&&actionMenuSource===locationActions)speak(playerName(),eggCaption.textContent,locationActions);
 else refreshLocationMenu();
}
function eggsLeft(t){
 const eat=eggFeast?.eat;
 return eat==null?eggPanSize:Math.max(0,eggPanSize-Math.floor((t-eat)*eggPanSize/eggFeastDuration));
}
function sharedChickenRemaining(at,t){
 if(at!=='regulars'||!eggFeast||eggFeast.key==='eggs'||eggFeast.eat===null||
   !eggFeast.members.size&&!eggFeast.player)return 1;
 return foodRemaining(eggFeast.key,t-eggFeast.eat);
}
function eggBitePhase(t,offset,name){
 if(eggFeast?.eat==null||eggFeast.leave!==null)return null;
 const age=t-eggFeast.eat;
 if(eggFeast.key!=='eggs'){
   const diners=[...eggFeast.members.keys()];
   if(eggFeast.player)diners.push(eggFeast.player);
   const bite=Math.floor(age/foodBiteInterval);
   if(name!==diners[bite%diners.length])return null;
 }
 const phase=eggFeast.key!=='eggs'?age%foodBiteInterval:(age+offset)%2.45;
 return phase>=0&&phase<=.98?phase:null;
}
function eggBiteGesture(name,t,offset,shirtless=false){
 const phase=eggBitePhase(t,offset,name);
 if(phase===null)return null;
 const row=phase>=.26&&phase<.68?1:0;
 const prop=(x,y)=>drawHeldFork(x,y,eggFeast.key==='chicken'?phase>=foodPickupAt&&phase<.67:phase<.50);
 const seatGesture={lift:smooth(phase/.26)*(1-smooth((phase-.68)/.30)),prop};
 if(name==='GastBraun'||name==='GastPflaume')return {...cornerGesture(name==='GastBraun'?0:1,row,prop),seatGesture};
 if(name==='Elleg')return {...ellegGuestGesture(row,prop),seatGesture};
 return {row,shirtless,prop,seatGesture};
}
function drawEggGuest(name,t){
 const position=eggGuestPosition(name,t);
 if(!position)return false;
 const [x,y]=position.pos;
 const gesture=position.walking?null:eggBiteGesture(name,t,x*.13);
 const face=position.walking?null:Math.sign(seats.regulars[2]-x)||1;
 const seat=position.walking?null:seatAt('regulars',x,y);
 sprite(x,y,name,t,position.walking,null,face,gesture,seat);
 return true;
}
