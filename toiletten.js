'use strict';

const bladderLimit=850;
const bladderStatus=document.querySelector('#bladder-status');
const bladderValue=document.querySelector('#bladder-value');
const bladderButton=document.querySelector('#bladder-wc');
const urinalLines=[
 'Muss ich schiffen …',
 'Gott, muss ich saasche!',
 'Das Bier treibt ganz schön heute.',
 'Ei, das war höchste Zeit.',
 'Aaaah … das tut gut!',
 'Kaum sitz ich wieder oben, muss ich bestimmt noch mal.',
];
let nextUrinalLine=0;
function takeUrinalLine(){
 return urinalLines[nextUrinalLine++%urinalLines.length];
}
const wcFixtures={
 urinalLeft:{room:'wc1',pos:[113,136],queue:[108,158],hit:[104,91,18,35],kind:'urinal'},
 urinalRight:{room:'wc1',pos:[133,136],queue:[130,158],hit:[124,91,18,35],kind:'urinal'},
 toiletMen:{room:'wc1',pos:[200,121],queue:[181,158],hit:[188,100,23,36],kind:'toilet'},
 sinkMen:{room:'wc1',pos:[167,131],queue:[155,158],hit:[155,94,24,34],kind:'wash'},
 toiletWomen:{room:'wc2',pos:[314,121],queue:[308,158],hit:[303,100,22,36],kind:'toilet'},
 sinkWomen:{room:'wc2',pos:[247,131],queue:[263,158],hit:[235,94,24,34],kind:'wash'},
};
const guestFluids=new Map();
let playerWcAction=null,playerWcPending=null;
let nextWcTicket=0;
const guestWcTrips=new Map();
let nextBladderWarning=0;
let bladderWarningIndex=0;
let wasWcLocked=false;
let nextGuestWc=0;
function resetRestroomActions(){
 closeUrinalGame();
 restroomCatGreeting=null;
 guestFluids.clear();
 playerWcAction=playerWcPending=null;
 nextWcTicket=0;
 guestWcTrips.clear();
 nextBladderWarning=0;
 bladderWarningIndex=0;
 wasWcLocked=false;
 nextGuestWc=0;
}
function playerBladderCapacity(progress=ledger.progress){
 const level=progress?.skills?.tolerance??0;
 return Math.round(bladderLimit*(1+level*bladderBonusPercentPerLevel/100));
}
function recordPlayerFluid(volume){
 eveningProgress().stats.fluid+=volume;
 ledger.bladder=Math.min(playerBladderCapacity(),(ledger.bladder??0)+volume);
}
function bladderPercent(){
 return Math.min(100,Math.floor((ledger.bladder??0)/playerBladderCapacity()*100));
}
function mustUseWc(){
 return bladderPercent()>=100&&!playerAsleep();
}
function wcTravelAllowed(id){
 return ['frontDoor','stairs','landing','lower','wcDoor1','wcDoor2','wc1','wc2'].includes(id);
}
function reflectBladder(){
 const percent=bladderPercent();
 bladderValue.textContent=percent+' %';
 bladderStatus.setAttribute('data-urgency',percent>=100?'full':percent>=75?'high':'normal');
 const locked=mustUseWc();
 bladderButton.hidden=!locked||urinalGame!==null||playerWcAction!==null||playerWcPending!==null;
 bladderButton.disabled=Boolean(state.trail.length||state.freeTarget);
 if(locked)bladderButton.textContent=state.room==='street'?'Blase voll · Rein zum WC':state.room==='basement'?'Blase voll · Ans Pissoir':'Blase voll · Jetzt aufs WC';
 document.querySelector('#role').disabled=locked;
 document.querySelector('#setup-menu').inert=locked;
 document.querySelector('#destinations').inert=locked;
 refreshMayHallWc();
}
function urgentRestroomActions(){
 return [
   ['Ans Pissoir · Fußball-Zielspiel',useRoomUrinal],
   ['Toilette benutzen',()=>useWcFixture(wcFixtures.toiletMen)],
 ];
}
bladderButton.addEventListener('click',()=>{
 if(!mustUseWc())return;
 if(state.room==='street')enterPub();
 else if(state.room==='basement')useRoomUrinal();
 else restroom();
});
function recordGuestFluid(name,volume){
 const fluid=guestFluids.get(name)??{volume:0,ambient:0};
 fluid.volume=Math.max(0,fluid.volume+volume);
 guestFluids.set(name,fluid);
}
function hasGuestWcTrip(name){return guestWcTrips.has(name);}
function restroomFixtureAt(x,y){
 return Object.values(wcFixtures).find(({hit:[left,top,w,h]})=>x>=left&&x<=left+w&&y>=top&&y<=top+h);
}
const restroomCatLines=[
 'Na … wieder zu tief ins Glas geschaut?',
 'Du zählst die Gläser? Werner zählt was ganz anderes.',
 'Wenn Lissy sagt, du sollst die Hände waschen, hör auf sie. Sie sieht mehr, als du denkst.',
 'Du meinst, hier unten hört dich keiner? Süß.',
 'Frag ruhig Werner, warum manchmal das Licht flackert. Mal sehen, wie schnell er das Thema wechselt.',
];
let nextRestroomCatLine=0;
let restroomCatGreeting=null;
function restroomCatVisible(){return state.room==='basement'&&ledger.alcohol>=250&&!playerAsleep();}
function nextRestroomCatRemark(){return restroomCatLines[nextRestroomCatLine++%restroomCatLines.length];}
function advanceRestroomCat(){
 if(!restroomCatVisible()){restroomCatGreeting=null;return;}
 if(restroomCatGreeting!==null||urinalGame||state.trail.length||state.freeTarget||
   !['wc1','wc2','wcDoor1','wcDoor2'].includes(state.node))return;
 restroomCatGreeting=nextRestroomCatRemark();
 showSceneSpeech('Katze',restroomCatGreeting,5,{defer:true});
}
function restroomCatSpot(){return [state.node==='wc2'||state.node==='wcDoor2'?305:135,128];}
function inspectRestroomCat(){
 if(!restroomCatVisible()||questItemDetail.open)return;
 const line=restroomCatGreeting||nextRestroomCatRemark();
 restroomCatGreeting=false;
 openQuestItemDetail('wc-katze.webp','Die Katze im WC','„'+line+'“',null,'Graue Katze mit Turban und Laterne');
 if(urinalGame&&questItemDetail.open){
   urinalGame.catOpen=true;
   pauseUrinalGame();
 }
}
function clickRestroomCat(x,y){
 if(!restroomCatVisible())return false;
 const [left,top]=restroomCatSpot();
 if(!hitRegion([left-3,top-4,23,20],x,y))return false;
 inspectRestroomCat();
 return true;
}
function restroomActions(room='wc1'){
 const action=room==='wc2'?[
   ['Toilette benutzen',()=>useWcFixture(wcFixtures.toiletWomen)],
   ['Hände waschen',()=>useWcFixture(wcFixtures.sinkWomen)],
 ]:[
   ['Ans Pissoir · Fußball-Zielspiel',useRoomUrinal],
   ['Toilette benutzen',()=>useWcFixture(wcFixtures.toiletMen)],
   ['Hände waschen',()=>useWcFixture(wcFixtures.sinkMen)],
   ['In den Mülleimer schauen',lookInRestroomBin],
 ];
 if(restroomCatVisible())action.push(['Mit der Katze sprechen',inspectRestroomCat]);
 if(playerName()==='Kai')action.push(['Im Slip im WC-Vorraum grölen',kaiPlayerStairGag]);
 return [...action,['In den Hof',()=>travel('landing',returnToPubYard)]];
}
function useRoomUrinal(){
 const t=performance.now()/1000;
 const {urinalLeft,urinalRight}=wcFixtures;
 useWcFixture(canClaimWcFixture(urinalLeft,t)?urinalLeft:urinalRight,true);
}
function useWcFixture(fixture,play=false){
 if(state.room!=='basement'||playerAsleep()||wcCutawayOpen||playerWcAction||mustUseWc()&&fixture.kind==='wash')return;
 if(playerWcPending?.fixture===fixture)return;
 const request={fixture,play,ticket:++nextWcTicket,spot:null,ready:false,claim:false,walkTarget:null};
 playerWcPending=request;
 if(canClaimWcFixture(fixture,performance.now()/1000,request)){
   approachPlayerWc(request);
   return;
 }
 request.spot=wcWaitingSpot(fixture);
 trackPlayerWcWalk(request,request.spot,'lower',()=>{
   request.ready=true;
   speak(playerName(),'Besetzt. Ich warte, bis frei ist.',restroomActions(fixture.room));
 });
}
function trackPlayerWcWalk(request,point,node,arrive){
 const previous=state.freeTarget;
 walkOnFloor(...point,node,()=>{
   if(playerWcPending!==request)return;
   request.walkTarget=null;
   arrive();
 });
 if(playerWcPending!==request||request.ready&&!request.claim)return;
 if(state.freeTarget===previous)playerWcPending=null;
 else request.walkTarget=state.freeTarget;
}
function approachPlayerWc(request){
 const {fixture,play}=request;
 request.claim=true;
 trackPlayerWcWalk(request,fixture.pos,fixture.room,()=>{
   playerWcPending=null;
   const duration=fixture.kind==='urinal'?3.3:fixture.kind==='toilet'?4.2:2;
   playerWcAction={fixture,begin:performance.now()/1000,duration};
   if(fixture.kind!=='wash'){
     ledger.dirtyHands=true;
     ledger.wcWarned=false;
     storeLedger();
   }
   const words=fixture.kind==='wash'?'Ich wasche mir kurz die Hände.':fixture.kind==='urinal'?takeUrinalLine():'Ich mach mal die Kabinentür zu.';
   speak(playerName(),words);
   if(fixture.kind==='urinal'&&play)openUrinalGame(words);
 });
}
function advancePlayerWcQueue(t){
 const request=playerWcPending;
 if(!request)return;
 const moving=state.trail.length||state.freeTarget;
 if(state.room!=='basement'||playerAsleep()||
   (request.walkTarget?state.freeTarget!==request.walkTarget:moving)){
   playerWcPending=null;
   return;
 }
 if(request.ready&&canClaimWcFixture(request.fixture,t,request))approachPlayerWc(request);
}
function shouldWarnDirtyHands(){
 return ledger.dirtyHands&&!ledger.wcWarned;
}
function finishPlayerWcAction(summary=''){
 if(!playerWcAction)return;
 const {fixture}=playerWcAction;
 playerWcAction=null;
 if(fixture.kind==='wash'){ledger.dirtyHands=false;ledger.wcWarned=false;}
 else{ledger.bladder=0;nextBladderWarning=0;}
 progressRoutineAction(fixture.kind==='wash'?'waschen':'wc');
 storeLedger();
 const finished=()=>{
   speak(playerName(),summary||(fixture.kind==='wash'?'Hände sauber.':'So, fertig.'),restroomActions(fixture.room));
   actionsMenu.open=true;
 };
 walkOnFloor(fixture.pos[0],144,fixture.room,finished);
}
function advanceRestroomActions(t){
 advancePlayerWcQueue(t);
 advanceRestroomCat();
 if(playerWcAction){
   if(state.room!=='basement'||state.trail.length||state.freeTarget){
     playerWcAction=null;
     closeUrinalGame();
   }else if(!urinalGame&&t>=playerWcAction.begin+playerWcAction.duration)finishPlayerWcAction();
 }
 const locked=mustUseWc();
 if(locked!==wasWcLocked){
   wasWcLocked=locked;
   if(locked){
     dismissSceneActions();
     closeDart3d();
     stopMachineGame();
     closeSmokeGame();
     closeVendingGame();
     if(!wcTravelAllowed(state.trail.at(-1))&&state.room!=='basement'){
       state.trail=[];state.freeTarget=null;state.queued=null;
     }
     speak(playerName(),'Jetzt muss ich aufs Klo. Sofort.');
   }
   reflectBladder();
 }
 if(locked)reflectBladder();
 if(bladderPercent()>=75&&!playerAsleep()&&!playerWcAction&&!playerWcPending&&!urinalGame&&t>=nextBladderWarning){
   nextBladderWarning=t+13;
   const words=['Ich muss so aufs Klo.','Ich muss so schiffen.'];
   const line=words[bladderWarningIndex++%words.length];
   if(state.room==='basement')showSceneSpeech(playerName(),line,4);
   else showPubRemark(playerName(),line,t,4);
 }
 advanceGuestRestroom(t);
}
function restroomGuestUsing(trip,t){
 return trip.useAt!==null&&t>=trip.useAt&&t<trip.leaveAt;
}
function wcFixtureOccupied(fixture,t){
 return playerWcAction?.fixture===fixture||
   (playerWcPending?.fixture===fixture&&playerWcPending.claim)||
   [...guestWcTrips.values()].some(trip=>trip.fixture===fixture&&trip.useAt!==null&&t<trip.leaveAt+.35);
}
function canClaimWcFixture(fixture,t,request=null){
 if(wcFixtureOccupied(fixture,t))return false;
 const ticket=request?.ticket??Infinity;
 if(playerWcPending?.fixture===fixture&&playerWcPending.ready&&playerWcPending.ticket<ticket)return false;
 return ![...guestWcTrips.values()].some(trip=>trip.fixture===fixture&&trip.useAt===null&&
   trip.waitAt<=t&&trip.ticket<ticket);
}
function wcWaitingSpot(fixture){
 const [x,y]=fixture.queue;
 const trips=[...guestWcTrips.values()];
 const used=trips.filter(trip=>trip.fixture===fixture&&trip.useAt===null).map(trip=>trip.spot[1]);
 if(playerWcPending?.fixture===fixture&&playerWcPending.spot)used.push(playerWcPending.spot[1]);
 let row=y;
 while(used.includes(row))row+=12;
 return [x,row];
}
function reserveGuestWc(trip,t){
 const {fixture,spot,down,back}=trip;
 const door=fixture.room==='wc2'?nodes.wcDoor2:nodes.wcDoor1;
 const approach=[spot,door,nodes[fixture.room],fixture.pos];
 trip.approach=walkPlan(approach,79);
 trip.approachAt=t;
 trip.useAt=t+trip.approach.duration;
 trip.leaveAt=trip.useAt+(kerb.active?6:4);
 trip.up=walkPlan([...approach.slice(1).reverse(),...down.points.map(({pos})=>pos).reverse()],79);
 trip.end=trip.leaveAt+trip.up.duration+back.duration;
}
function talkToRestroomGuest(name,t=performance.now()/1000){
 const trip=guestWcTrips.get(name);
 if(!trip||state.room!=='basement')return false;
 speak(cornerNames[name]??name,restroomGuestUsing(trip,t)?'Bin gleich fertig.':
   slurLine(name,kerb.active?'Ganz schön Betrieb hier unten. Oben sehen wir uns wieder.':'Na, du auch hier unten?'));
 return true;
}
function advanceGuestRestroom(t){
 for(const [name,trip] of guestWcTrips){
   if(t>=trip.end){
     if(trip.outfit)resumeHolgerClothing(trip);
     guestWcTrips.delete(name);
     if(!kerb.active)nextGuestWc=t+12;
     continue;
   }
   if(trip.useAt===null&&t>=trip.waitAt&&canClaimWcFixture(trip.fixture,t,trip))reserveGuestWc(trip,t);
   if(state.room==='basement'&&restroomGuestUsing(trip,t)&&!trip.remarked&&(!timedSpeech||t>=timedSpeech.until)){
     trip.remarked=true;
     const atUrinal=trip.fixture.kind==='urinal';
     const words=atUrinal?takeUrinalLine():'Bin gleich fertig hier.';
     showSceneSpeech(name,slurLine(name,words),3);
   }
 }
 const limit=kerb.active?3:1;
 if(t<nextGuestWc||guestWcTrips.size>=limit)return;
 nextGuestWc=t+1.2;
 const tappers=guestRoutes.filter(guest=>guest.name!==playerName()&&evening.arrived.includes(guest.name));
 if(!sockScene&&playerName()!=='Holger'&&holgerAtTable(t))tappers.push({name:'Holger',start:'regulars',seat:holgerSeat,delay:0,plan:{duration:0}});
 if(corner.seated&&!corner.barVisit&&!cornerFlirtActive(t))tappers.push(...cornerGuests.map(guest=>({...guest,start:'table5',plan:guest.path})));
 if(kerb.active)tappers.push(...kerbGuests.filter(guest=>t>=kerb.begin+guest.delay+guest.walk.duration));
 const ready=[];
 for(const guest of tappers){
   const {name}=guest;
   const fest=Boolean(guest.walk);
   const festIndex=fest?kerbGuests.indexOf(guest):-1;
   if(name===onlineGuest()?.role||hasGuestWcTrip(name)||personAsleep(name,t)||phoneActor(name)||
     name==='Idde'&&(evening.leaving||kerbWingman)||name==='Elleg'&&evening.ellegLeaving!==null||
     name==='Toady'&&toadyStory.active||eggFeast?.members.has(fest?'kerb-'+festIndex:name)||
     evening.group?.pulse?.guests.includes(name)||activities.dart?.players.includes(name)&&!activities.dart.winner)continue;
   recordGuestFluid(name,0);
   const fluid=guestFluids.get(name);
   const arrived=fest?kerb.begin+guest.delay+guest.walk.duration:evening.guestStart+arrivalDelay(guest)+guest.plan.duration;
   const ambient=Math.max(0,Math.floor((t-arrived)/(fest?kerbDrinkInterval(guest):(drinkPace[name]??30)*(kerb.active?3:1))));
   if(ambient>fluid.ambient){fluid.volume+=(ambient-fluid.ambient)*300;fluid.ambient=ambient;}
   if(fluid.volume<bladderLimit){
     if(fluid.volume>=bladderLimit*.75&&t>=(fluid.nextWarning??0)&&state.room==='ground'){
       queuePubReaction(cornerNames[name]??name,'Ich muss so aufs Klo.',t);
       fluid.nextWarning=t+(kerb.active?65:17);
     }
     continue;
   }
   const position=fest?kerbGuestPosition(guest,t):guestSeat(name,guest.seat,t);
   const at=fest?position.at:guestTable(name,guest.start);
   if(!position.walking)ready.push({name,at,pos:position.pos,fluid,ambient,women:fest?guest.wc==='wc2':Object.hasOwn(cornerNames,name)});
 }
 ready.sort((a,b)=>b.fluid.volume-a.fluid.volume);
 for(const {name,at,pos,fluid,ambient,women} of ready){
   const men=[wcFixtures.urinalRight,wcFixtures.toiletMen,wcFixtures.urinalLeft];
   if(ambient%3===1)men.unshift(men.splice(1,1)[0]);
   const fixtures=women?[wcFixtures.toiletWomen]:men;
   const fixture=fixtures.find(item=>canClaimWcFixture(item,t))??fixtures[0];
   const spot=wcWaitingSpot(fixture);
   const upstairsPoints=[pos,nodes[at],...route(at,'stairs').map(id=>nodes[id])];
   const downstairsPoints=[nodes.landing,nodes.lower,spot];
   const out=walkPlan(upstairsPoints,75),down=walkPlan(downstairsPoints,79);
   const back=walkPlan([...upstairsPoints].reverse(),75);
   const waitAt=t+out.duration+down.duration;
   const outfit=name==='Holger'?{shirtless:holgerShirtless(t),boxers:wearsBoxers(name,t)}:null;
   guestWcTrips.set(name,{name,fixture,spot,t,out,down,back,waitAt,outfit,ticket:++nextWcTicket,useAt:null,end:Infinity});
   fluid.volume=0;
   nextGuestWc=t+2.7;
   if(state.room==='ground'&&pubRemark.hidden)showPubRemark(cornerNames[name]??name,'Bin gleich wieder da. Muss mal runter.',t,4);
   break;
 }
}
function drawGuestRestroomTrip(t){
 for(const trip of guestWcTrips.values()){
   const {name,fixture,out,down,approach,up,back,waitAt,approachAt,useAt,leaveAt}=trip;
   const downAt=trip.t+out.duration;
   const backAt=up?leaveAt+up.duration:Infinity;
   const upstairs=t<downAt||t>=backAt;
   if(upstairs?state.room!=='ground':state.room!=='basement')continue;
   if(restroomGuestUsing(trip,t)){
     drawUsingWc(name,fixture,t-useAt,t);
     continue;
   }
   if(t>=waitAt&&useAt===null){
     drawWcGuest(name,...trip.spot,t);
     continue;
   }
   const [path,start]=t<downAt?[out,trip.t]:t<waitAt?[down,downAt]:
     t<useAt?[approach,approachAt]:t<backAt?[up,leaveAt]:[back,backAt];
   const p=path.duration?limit((t-start)/path.duration):1;
   const [x,y]=along(path,p),[ahead]=along(path,Math.min(1,p+.03));
   drawWcGuest(name,x,y,t,true,Math.sign(ahead-x)||1);
 }
}
function drawWcGuest(name,x,y,t,walking=false,face=1,seat=null){
 const i=kerbGuests.findIndex(guest=>guest.name===name);
 if(i>=0)drawKerbPerson(kerbGuests[i],i,x,y,t,walking,'none',face,seat);
 else sprite(x,y,name,t,walking,null,face,null,seat);
}
function drawUsingWc(name,fixture,age,t=performance.now()/1000){
 const [x,y]=fixture.pos;
 if(fixture.kind==='toilet'){
   const seat={at:fixture.room,pos:[x,y],direction:'south'};
   drawWcGuest(name,x,y,t,false,1,seat);
   atActorDepth(y+20,()=>{
     box(x-11,y-16,22,11,'#28232a');
     label('ZENSIERT',x,y-8,'#ead6b8',5);
   });
   return;
 }
 const h=spriteHeight(name);
 const rearColumn=seatedRoles.indexOf(name)*verticalSeatTileWidth;
 drawWcStanding(name,x,y,h,t,rearColumn);
 if(fixture.kind==='urinal'&&age>.33){
   const edge=x+9;
   line([[edge,y-17],[x+8,y-20],[x+4,y-21]],'#dbb740');
   box(x+3,y-20+(Math.sin(age*16)>0?1:0),1,1,'#edca58');
 }else if(fixture.kind==='wash'){
   line([[x+3,y-23],[x+3,y-17]],'#c0e0dd');
   box(x+3+Math.round(Math.sin(age*19)),y-16,1,1,'#e1f2e6');
 }
}

function drawWcStanding(name,x,y,h,t,rearColumn){
 if(name==='Holger'&&holgerShirtless(t)){drawHolgerAtWc(x,y,h,t,rearColumn);return;}
 const art=characterOutfitArt(name,t);
 const boxers=wearsBoxers(name,t);
 if(!art?.complete||!art.naturalWidth){drawWcGuest(name,x,y,t);return;}
 if(art!==characterArt[name]||boxers){
   const rows=art.naturalHeight;
   const body=boxers&&art!==kaiBriefArt&&art!==mundiBriefArt?
     briefSprite(art,Math.round(rows*.49),Math.round(rows*.65),rows,null,name):art;
   const model=seatedStandingSprite(body,null,name);
   const rear=rearStandingTorso(model,name,true);
   const {width,height,hip}=model;
   const scale=h/height, left=x-width*scale/2, top=y-h;
   oval(x,y,8,2,'#33303788');
   ctx.save();
   ctx.imageSmoothingEnabled=false;
   for(const arm of model.arms)ctx.drawImage(arm.layer,left,top,width*scale,h);
   ctx.drawImage(rear,0,0,width,hip,left,top,width*scale,hip*scale);
   ctx.drawImage(body,0,hip,width,height-hip,left,top+hip*scale,width*scale,(height-hip)*scale);
   ctx.restore();
   return;
 }
 if(rearColumn<0||!verticalSeatArt.complete||!verticalSeatArt.naturalWidth){drawWcGuest(name,x,y,t);return;}
 const w=h*.49,upper=h*.63;
 oval(x,y,8,2,'#33303788');
 ctx.drawImage(verticalSeatArt,rearColumn,poseTileHeight,verticalSeatTileWidth,62,x-w/2,y-h,w,upper+1);
 const sh=Math.round(art.naturalHeight*.38);
 ctx.drawImage(art,0,art.naturalHeight-sh,art.naturalWidth,sh,x-w*.38,y-h+upper,w*.76,h-upper);
}

function drawHolgerAtWc(x,y,height,t,column){
 const bare=shirtlessArt.Holger;
 const art=wearsBoxers('Holger',t)?holgerInBriefs(bare,null):bare;
 if(!art?.complete||!art.naturalWidth||!verticalBareSeatArt.complete||!verticalBareSeatArt.naturalWidth){
   drawWcGuest('Holger',x,y,t);
   return;
 }
 // Cut at the waist of the standing sprite so the waistband and legs stay together.
 const waist=52;
 const width=height*art.naturalWidth/art.naturalHeight;
 const top=y-height;
 const upper=height*waist/art.naturalHeight;
 oval(x,y,8,2,'#33303788');
 ctx.save();
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(verticalBareSeatArt,column+7,poseTileHeight,50,53,x-width/2,top,width,upper);
 ctx.drawImage(art,0,waist,art.naturalWidth,art.naturalHeight-waist,x-width/2,top+upper,width,height-upper);
 ctx.restore();
}
