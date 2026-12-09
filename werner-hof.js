'use strict';

const pubYardUp=document.querySelector('#pub-yard-up');
const pubYardMen=document.querySelector('#pub-yard-men');
const pubYardWomen=document.querySelector('#pub-yard-women');
const pubYardBarrow=document.querySelector('#pub-yard-barrow');
const pubYardCarButton=document.querySelector('#pub-yard-car');
const pubYardBenchButton=document.querySelector('#pub-yard-bench');
const pubYardScene=document.querySelector('#pub-yard-scene');
const pubYardPaint=pubYardScene.getContext('2d');
const pubYardMotion=matchMedia('(prefers-reduced-motion: reduce)');
const pubYardBenchArt=new Image();
pubYardBenchArt.src='./kerb-bierbank.png?v=285';
const pubYardBench={x:153,y:190,w:69,h:25};
const pubYardGuests=[
 {sprite:3,x:72,y:214,face:1},
 {sprite:0,x:91,y:214,face:-1},
 {sprite:7,x:107,y:224,face:1},
 {sprite:1,x:128,y:223,face:-1},
 {sprite:4,x:175,y:185,face:1},
 {sprite:5,x:198,y:188,face:-1},
 {sprite:2,x:219,y:222,face:-1},
 {sprite:6,x:201,y:230,face:1},
];
function frontYardGuestHeight(footY,guest){
 return festivalProjectedHeight(34+(footY-227)*.24,guest);
}
const pubYardPlayerStart=[165,227];
const pubYardStairArrival=[145,188];
const pubYardWcArrival=[165,185];
const pubYardPaths={
 wc1:[[160,185],[158,181]],
 wc2:[[170,188],[174,181]],
 up:[[140,190],[137,181]],
 fair:[[183,221],[224,219]],
 front:[[118,232],[60,232],[8,238]],
};
let pubYardFrame=null,pubYardWalk=null,pubYardEnteredAt=0;
let pubYardPosition=pubYardPlayerStart,pubYardAfterWc=null;

let gruenewaldFinale=null;
const gruenewaldBenchSeats=[
 {x:pubYardBench.x+28,y:pubYardBench.y+6},
 {x:pubYardBench.x+42,y:pubYardBench.y+5},
];
// Wege im gepflasterten Vordergrund, links vom Mauervorsprung.
const gruenewaldYardPaths={
 player:[[125,222],[151,223],[174,214]],
 sandra:[[212,224],[205,222],[198,214]],
 crowd:[
   [[76,234],[108,232],[126,220]],
   [[91,241],[123,238],[145,231]],
   [[227,242],[213,239],[207,231]],
   [[233,239],[230,229],[222,221]],
 ],
 coach:[[91,235],[114,227],[137,218],[154,214]],
};
let gruenewaldYardPlans;
const gruenewaldApproachMs=1250,gruenewaldSitMs=650,gruenewaldCrowdMs=1050;
const gruenewaldDressMs=1200,gruenewaldCoachMs=1100;
const gruenewaldJackets=[
 {from:[178,185],ground:[161,212],color:'#527eb0',light:'#9abbd2'},
 {from:[198,184],ground:[214,211],color:'#974f60',light:'#d79796'},
];

function playGruenewaldJingle(){
 const audio=prepareRoomAudio();
 if(!audio||!effectsOutput)return;
 for(const [index,note] of [60,64,67,72].entries()){
   const start=audio.currentTime+.02+index*.12;
   const oscillator=audio.createOscillator(),gain=audio.createGain();
   oscillator.type='triangle';
   oscillator.frequency.value=440*2**((note-69)/12);
   gain.gain.setValueAtTime(.001,start);
   gain.gain.exponentialRampToValueAtTime(.13,start+.018);
   gain.gain.exponentialRampToValueAtTime(.001,start+.21);
   oscillator.connect(gain);
   gain.connect(effectsOutput);
   oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();};
   oscillator.start(start);
   oscillator.stop(start+.22);
 }
}
function beginGruenewaldFinale(){
 if(gruenewaldFinale||!gruenewaldYardReady()||pubYardWalk||pubYardScene.hidden||!villageDialog.open)return;
 gruenewaldFinale={step:0,pairAt:performance.now(),sitAt:0,crowdAt:0,dressAt:0,coachAt:0,next:null};
 waitForGruenewaldBeat(gruenewaldApproachMs,gruenewaldGuest,'Hier draußen versteht man wenigstens sein eigenes Wort.',
   'Auf die Hofbank setzen');
}
function waitForGruenewaldBeat(duration,speaker,words,action){
 setVillageScene(speaker,words);
 gruenewaldFinale.next={at:performance.now()+(pubYardMotion.matches?0:duration),speaker,words,action};
}
function advanceGruenewaldFinale(){
 if(!gruenewaldFinale||gruenewaldFinale.next||!gruenewaldYardReady()||!villageDialog.open)return;
 const finale=gruenewaldFinale;
 switch(++finale.step){
   case 1:
     finale.sitAt=performance.now();
     waitForGruenewaldBeat(gruenewaldSitMs,gruenewaldGuest,'Rück ein Stück näher. Hier bleiben wir noch einen Moment.','Weiter');
     break;
   case 2:
     finale.crowdAt=performance.now();
     void playRoomSound('./lampentakt-jubel.wav',0,.55);
     waitForGruenewaldBeat(gruenewaldCrowdMs,gruenewaldFinaleFriends()[0],
       'Ei guck, da hocken sie! Dat wird ja noch was!','„Macht euch fort!“ rufen');
     break;
   case 3:
     finale.dressAt=performance.now();
     waitForGruenewaldBeat(gruenewaldDressMs,playerName(),'Macht euch fort! Macht euch fort!','Grünewald kommt dazu');
     break;
   case 4:
     finale.coachAt=performance.now();
     waitForGruenewaldBeat(gruenewaldCoachMs,kerbStarName,'Ei, lasst die zwei doch in Ruh! Mensch, hat er es doch geschafft.',
       'Challenge abschließen');
     setVillageScene(playerName(),'Da kommt Grünewald um die Ecke.');
     break;
   case 5:
     ledger.stories.gruenewaldComplete=true;
     storeLedger();
     playGruenewaldJingle();
     setVillageScene(playerName(),'Grünewald-Challenge geschafft. +100 XP · +1 Skillpunkt','Weiter im Hof',()=>visitPubYard([184,217]));
     break;
 }
}
function gruenewaldFinaleFriends(){
 return kerbStarFriends.filter(name=>name!==playerName()).slice(0,gruenewaldYardPaths.crowd.length);
}
function gruenewaldYardActor(art,cell,path,amount,h,face){
 const [x,y]=along(path,amount);
 return {art,cell,x,y,h,face,walking:amount>0&&amount<1};
}
function drawGruenewaldYardPeople(now){
 const finale=gruenewaldFinale;
 const step=finale?.step??-1;
 const fraction=(start,duration)=>pubYardMotion.matches?1:limit((now-start)/duration);
 const pair=finale?fraction(finale.pairAt,gruenewaldApproachMs):0;
 gruenewaldYardPlans??={
   player:walkPlan(gruenewaldYardPaths.player,1),
   sandra:walkPlan(gruenewaldYardPaths.sandra,1),
   crowd:gruenewaldYardPaths.crowd.map(path=>walkPlan(path,1)),
   coach:walkPlan(gruenewaldYardPaths.coach,1),
 };
 const {player,sandra,crowd,coach}=gruenewaldYardPlans;
 const outfit=outdoorPlayerOutfit(),playerArt=outfit.art;
 const people=[
   {...gruenewaldYardActor(playerArt,[0,0,playerArt.naturalWidth??playerArt.width,playerArt.naturalHeight??playerArt.height],player,pair,35,1),outfit},
   gruenewaldYardActor(kerbGuestArt,kerbGuestCell(1),sandra,pair,34,-1),
 ];
 if(step>=1){
   const sitting=smooth(fraction(finale.sitAt,gruenewaldSitMs));
   for(const [index,actor] of people.entries()){
     const seat=gruenewaldBenchSeats[index];
     actor.x+=(seat.x-actor.x)*sitting;
     actor.y+=(seat.y+12-actor.y)*sitting;
     actor.sitting=sitting;
   }
 }
 if(step>=2&&step<=4){
   const arriving=fraction(finale.crowdAt,gruenewaldCrowdMs);
   const leaving=step===4&&!finale.next?fraction(finale.coachAt+gruenewaldCoachMs,1250):0;
   if(leaving<1){
     for(const [index,name] of gruenewaldFinaleFriends().entries()){
       const art=characterArt[name];
       people.push(gruenewaldYardActor(art,[0,0,art.naturalWidth,art.naturalHeight],crowd[index],
         arriving*(1-leaving),32,index<2?1:-1));
     }
   }
 }
 if(step>=4){
   const amount=fraction(finale.coachAt,gruenewaldCoachMs);
   people.push(gruenewaldYardActor(kerbStarArt,[0,0,kerbStarArt.naturalWidth,kerbStarArt.naturalHeight],
     coach,amount,35,1));
 }
 return people;
}
function drawGruenewaldYardSeated(art,[sx,sy,sw,sh],width,height,sitting){
 const c=pubYardPaint,left=-Math.round(width/2);
 const torso=Math.round(sh*.58),leg=sh-torso;
 const seatDepth=Math.round(height*(1-torso/sh)*(1-sitting)+12*sitting);
 const torsoHeight=Math.round(height*torso/sh);
 const hipY=-seatDepth;
 for(const side of [0,1]){
   const half=sw/2;
   const pantLeft=sx+side*half;
   const legLeft=left+side*width/2;
   const kneeLeft=legLeft+(side===0?-1:1)*sitting;
   const thighHeight=Math.round(leg*.39);
   c.drawImage(art,pantLeft,sy+torso,half,thighHeight,legLeft,hipY,width/2,Math.max(4,thighHeight*.55));
   c.drawImage(art,pantLeft,sy+torso+thighHeight,half,leg-thighHeight,
     kneeLeft,hipY+4,width/2,seatDepth-4);
 }
 c.drawImage(art,sx,sy,sw,torso,left,hipY-torsoHeight,width,torsoHeight+1);
 return hipY-torsoHeight;
}
function drawGruenewaldJacket(x,y,turn,flat,{color,light}){
 const c=pubYardPaint;
 c.save();
 c.translate(Math.round(x),Math.round(y));
 c.rotate(turn);
 c.scale(1,1-flat*.32);
 c.fillStyle='#25212a';
 c.fillRect(-6,-1,12,4);
 c.fillRect(-4,-4,8,10);
 c.fillStyle=color;
 c.fillRect(-3,-3,6,8);
 c.fillRect(-5,0,3,3);
 c.fillRect(2,0,3,3);
 c.fillStyle=light;
 c.fillRect(-2,-3,4,1);
 c.fillRect(-1,-1,1,5);
 c.restore();
}
function drawGruenewaldCensor(reveal=0){
 const c=pubYardPaint;
 c.save();
 c.globalAlpha=1-reveal;
 c.translate(0,-Math.round(9*reveal));
 c.fillStyle='#201920';
 c.fillRect(159,170,59,38);
 c.strokeStyle='#e3b577';
 c.strokeRect(159.5,170.5,58,37);
 c.fillStyle='#f9d99d';
 c.font='bold 10px monospace';
 c.textAlign='center';
 c.fillText('ZENSIERT',188,193);
 c.restore();
}
function drawGruenewaldBenchGag(now){
 const finale=gruenewaldFinale;
 if(!finale||finale.step<2||finale.step>3)return;
 const dressing=finale.step===3;
 const elapsed=now-(dressing?finale.dressAt:finale.crowdAt);
 const reveal=dressing?(pubYardMotion.matches?1:limit((elapsed-820)/300)):0;
 if(reveal>=1)return;
 drawGruenewaldCensor(reveal);
 for(const [index,jacket] of gruenewaldJackets.entries()){
   const t=dressing?1-smooth(limit((elapsed-index*80)/720)):
     pubYardMotion.matches?1:smooth(limit((elapsed-index*120)/530));
   const [x,y]=jacket.from,[gx,gy]=jacket.ground;
   drawGruenewaldJacket(x+(gx-x)*t,y+(gy-y)*t-4*Math.sin(Math.PI*t),index===0?-t*.7:t*.62,t,jacket);
 }
}

const chestnutYardButton=document.querySelector('#chestnut-yard');
const chestnutSpot=document.querySelector('#chestnut-spot');
const tapSpot=document.querySelector('#hofhahn-spot');
const tapButton=document.querySelector('#hofhahn-ansehen');
tapSpot.onclick=tapButton.onclick=inspectChestnutTap;
const dryYard=new Image(), wateredYard=new Image();
dryYard.src='./blick-kastanie-hof-trocken.webp';
wateredYard.src='./blick-kastanie-ecke.webp';
chestnutSpot.onclick=chestnutYardButton.onclick=inspectChestnutYard;
function hidePubYardControls(){
 tapSpot.hidden=tapButton.hidden=true;
 chestnutSpot.hidden=chestnutYardButton.hidden=true;
 pubYardMen.hidden=pubYardWomen.hidden=pubYardUp.hidden=pubYardBarrow.hidden=pubYardCarButton.hidden=pubYardBenchButton.hidden=true;
}

let kerbYardFair=false,kerbFairVisibleGuests=[],kerbYardBarSales=0;
let kerbYardPlayerPosition=[156,222],kerbYardPlayerFace=1,kerbYardWalk=null;
function kerbYardFairAvailable(){
 return kerb.active&&currentVillagePlace===villagePlaces.pubYard&&villageDialog.open&&
   !pubYardWalk&&!gruenewaldFinale&&!gruenewaldYardReady()&&!pubClosedForNight()&&!mustUseWc()&&!playerAsleep();
}
function atKerbYardFair(){
 return kerbYardFair&&kerbYardFairAvailable();
}
function openKerbYardFair(){
 if(!kerbYardFairAvailable())return;
 walkAcrossPubYard('fair','Ich geh hinter die Mauer zu den Buden.',()=>{
   pubYardWalk=null;
   pubYardPosition=pubYardPaths.fair.at(-1);
   showKerbYardFair();
   pubYardFrame=requestAnimationFrame(drawPubYard);
 });
}
function showKerbYardFair(){
 if(!kerbYardFairAvailable())return;
 kerbYardFair=true;
 kerbYardPlayerPosition=[156,222];
 kerbYardPlayerFace=1;
 kerbYardWalk=null;
 pubYardEnteredAt=performance.now();
 resetKerbBoothCalls();
 villageTitle.textContent='Kerb · Im Hinterhof';
 setVillageScene(playerName(),'Hinter der Mauer ist die Kerb in vollem Gang. In der Halle gibt’s Bier und Bratwurst im Brötchen.',
   'An der Schießbude spielen',()=>openMayFestGame('booth'),
   ['Schiffschaukel fahren',()=>openMayFestGame('swing')],
   ['Zur Bar in der Halle',openKerbYardBar]);
 showVillageErrandActions([['Leute ansprechen',openKerbYardContacts],['Inventar',openInventory],['Zurück vor die Mauer',()=>{
   leaveKerbYardFair();
   visitPubYard(pubYardPosition,pubYardAfterWc);
 }]]);
}
function leaveKerbYardFair(){
 kerbBarCall.hidden=true;
 kerbYardFair=false;
 kerbYardWalk=null;
 kerbFairVisibleGuests=[];
 resetFestivalToast('kerb');
 villageTitle.textContent=villagePlaces.pubYard.title;
}
const kerbYardTalk=[
 'Ich komm jedes Jahr zur Rimmener Kerb. Beim Werner drinnen war heut schon alles voll.',
 'Erst eine Fahrt, dann hol ich mir hinten ein Brötchen. Die Worscht riecht bis hier.',
 'Hast du drinnen die Musik gehört? Später geh ich noch mal rein zum Tanzen.',
 'Die Rose von der Schießbude ist für meine Mutter. Bei der Kerb vergess ich die nie.',
 'Wenn du am höchsten Punkt bist, siehst du bis über die Mauer. Probier’s mal.',
 'Gestern haben wir den Kerbbaum aufgestellt. Heute wird erst mal gefeiert.',
 'Gewonnen hab ich noch nix. Aber die Flasche Rimmener Sekt krieg ich noch.',
 'Ich bleib hier im Hof, bis Werner die letzte Runde ausruft.',
];
function openKerbYardContacts(){
 if(!atKerbYardFair())return;
 const guests=[...new Map(kerbFairVisibleGuests.filter(guest=>!guest.counter).map(guest=>[kerbYardGuestName(guest),guest])).values()];
 openStoryChoice('Rimmener Kerb','Mit wem willst du reden?',[
   ...guests.map(guest=>[kerbYardGuestName(guest),()=>talkToKerbYardGuest(guest)]),
   ['Zurück in den Hof',()=>{}],
 ],villageDialog);
}
function kerbYardGuestName(guest){
 return displayGuestName(guest.name??kerbGuests[guest.sprite].name);
}
function talkAsKerbvadder(name){
 openStoryChoice(playerName(),'Ich bin heut de Kerbvadder.',[
   ['Weiter',()=>openStoryChoice(name,'Ei, dann prost, Kerbvadder! Schön, dass de da bist.',[
     ['Weiterfeiern',()=>{}],
   ],villageDialog)],
 ],villageDialog);
}
function talkToKerbYardGuest(guest){
 if(!kerb.active||!villageDialog.open||pubYardScene.hidden)return;
 if(guest.counter){openKerbYardBar();return;}
 if(guest.offer){openMayGuestOffer(guest);return;}
 const name=kerbYardGuestName(guest);
 const choices=[['Frag nach der Kerb',()=>openStoryChoice(name,
   'Seit dem Frühschoppen bin ich unterwegs. Vorhin beim Kerbbaum, jetzt bei der Schießbude. Später geht’s wieder rein zum Werner.',
   [['Weiterfeiern',()=>{}]],villageDialog)]];
 const leader=kerbClothing(playerName())==='leader';
 if(leader)choices.unshift(['Als Kerbvadder vorstellen',()=>talkAsKerbvadder(name)]);
 if(atKerbYardFair()&&(mayBoothSave().openSekt||mayBoothSave().prizes.sekt))choices.push(['Eine Runde Sekt ausgeben',shareMayBoothSekt]);
 choices.push(['Weiterfeiern',()=>{}]);
 const line=guest.name?'Setz dich kurz dazu. Nachher gehen wir wieder raus zur Kerb.':kerbYardTalk[guest.sprite];
 openStoryChoice(name,leader?'Ei, unser Kerbvadder! '+line:line,choices,villageDialog);
}
const pubYardWalkable=[[10,215,218,23],[148,181,74,7],[142,181,8,39]];
const kerbYardWalkable=[[28,178,212,56],[235,204,62,30]];
function yardWalkRoute(start,target,areas,waypoints){
 const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const onGround=point=>areas.some(area=>hitRegion(area,...point));
 if(!onGround(target))return null;
 const clear=(a,b)=>{
   const checks=Math.ceil(distance(a,b)/2);
   for(let i=1;i<=checks;i++)if(!onGround([mix(a[0],b[0],i/checks),mix(a[1],b[1],i/checks)]))return false;
   return true;
 };
 const routes=[[target],...waypoints.map(point=>[point,target]),
   ...waypoints.flatMap(a=>waypoints.filter(b=>a!==b).map(b=>[a,b,target]))];
 return routes.filter(route=>route.every((point,i)=>clear(route[i-1]??start,point)))
   .sort((a,b)=>length(a)-length(b))[0]??null;
 function length(route){return route.reduce((sum,point,i)=>sum+distance(route[i-1]??start,point),0);}
}
function placeKerbYardPlayer(now){
 let walking=false;
 if(kerbYardWalk){
   const {plan,start}=kerbYardWalk;
   const progress=pubYardMotion.matches?1:Math.min(1,(now-start)/1000/plan.duration);
   kerbYardPlayerPosition=along(plan,progress);
   kerbYardPlayerFace=festivalWalkFace(plan,progress,kerbYardPlayerFace);
   walking=progress<1;
   if(!walking)kerbYardWalk=null;
 }
 const [x,y]=kerbYardPlayerPosition;
 return {player:true,x,y,walking,face:kerbYardPlayerFace,height:kerbYardGuestHeight(y,{name:playerName()})};
}
document.querySelector('#village-place-picture').addEventListener('click',event=>{
 if(event.target.closest('button')||pubYardScene.hidden||!villageDialog.open||
   currentVillagePlace!==villagePlaces.pubYard||playerAsleep()||mustUseWc())return;
 const rect=pubYardScene.getBoundingClientRect();
 const x=(event.clientX-rect.left)*320/rect.width,y=(event.clientY-rect.top)*240/rect.height;
 if(atKerbYardFair()){
   if(x>=92&&x<=108&&y>=135&&y<=169){talkToMayRideOperator();return;}
   const guest=kerbFairVisibleGuests.findLast(actor=>Math.abs(actor.x-x)<9&&y<=actor.y&&y>=actor.y-actor.height);
   if(guest){talkToKerbYardGuest(guest);return;}
   if(x>=246&&x<=302&&y>=119&&y<=146){openMayFestGame('booth');return;}
   const now=performance.now();
   placeKerbYardPlayer(now);
   const route=yardWalkRoute(kerbYardPlayerPosition,[x,y],kerbYardWalkable,[[237,216]]);
   if(!route)return;
   const plan=walkPlan([kerbYardPlayerPosition,...route],55);
   if(plan.length>.5)kerbYardWalk={start:now,plan};
   return;
 }
 if(kerbYardFair||gruenewaldFinale||gruenewaldYardReady()||pubYardWalk&&!pubYardWalk.free)return;
 if(kerb.active){
   const guest=pubYardGuests.findLast(guest=>{
     const h=frontYardGuestHeight(guest.y,guest);
     return Math.abs(x-guest.x)<h*.23&&y>=guest.y-h&&y<=guest.y-h*.25;
   });
   if(guest){talkToKerbYardGuest(guest);return;}
 }
 const now=performance.now();
 const start=pubYardWalk?along(pubYardWalk.plan,(now-pubYardWalk.start)/1000/pubYardWalk.plan.duration):pubYardPosition;
 const route=yardWalkRoute(start,[x,y],pubYardWalkable,[[146,216],[146,185]]);
 if(!route)return;
 const plan=walkPlan([start,...route],55);
 if(plan.length<=.5)return;
 pubYardWalk={start:now,plan,free:true,arrive:()=>{
   pubYardPosition=[x,y];
   pubYardWalk=null;
   pubYardFrame=requestAnimationFrame(drawPubYard);
 }};
});
const kerbBarOrderWords={beer:'E Bier, bitte.',radler:'En Radler, bitte.',wine:'En Rote, bitte.'};
function kerbYardServiceLine(key){
 if(key==='radler')return 'Lissy: Dei Radler. Bitte schee!';
 if(key==='wine'||key==='rotwein')return 'Lissy: En Rote für dich. Bitte schee!';
 if(key==='beer')return 'Lissy: Dei Bier. Bitte schee!';
 if(key==='bratwurst')return 'Lissy: Dei Worscht! Vorsicht, die hat noch mehr Dampf wie der Werner.';
 if(key==='pommes')return 'Lissy: Heiße Pommes. Lass de annern aa noch was übrig!';
 if(key==='asbach')return 'Lissy: En Schwazze. Heb dir noch Platz für die Worscht auf.';
 return 'Lissy: Bitte schee! Und stell mer’s leere Glas wieder her.';
}
function openKerbYardBar(line='Was darf’s sein?'){
 if(!atKerbYardFair())return;
 const choices=Object.keys(festHallMenu).map(key=>{
   const {name,cost}=festHallMenu[key];
   return [name+' · '+mark(cost),()=>{
     if(!atKerbYardFair())return;
     if(orderCashAvailable()<cost){openKerbYardBar('Dafür reicht dein Bargeld gerade nicht.');return;}
     changeCash(-cost);
     mayBoothSave().orders[key]++;
     storeLedger();
     kerbYardBarSales++;
     const reply=kerbYardBarSales%3===1?kerbYardServiceLine(key)+' ':'';
     openKerbYardBar(reply+name+' ist im Inventar.');
   }];
 });
 const leader=kerbClothing(playerName())==='leader';
 if(leader)choices.unshift(['Als Kerbvadder vorstellen',()=>talkAsKerbvadder('Lissy')]);
 const greeting=leader&&line==='Was darf’s sein?'?'Ei, Kerbvadder! Was darf’s sein?':line;
 openStoryChoice(kerbYardCounterStaff.join(' und ')+' · Kerbbar',greeting,[...choices,['Zurück auf den Hof',()=>{}]],villageDialog);
}
function resetPubYard(){
 kerbBarCall.hidden=true;
 kerbYardFair=false;
 kerbYardWalk=null;
 kerbFairVisibleGuests=[];
 resetFestivalToast('kerb');
 cancelAnimationFrame(pubYardFrame);
 pubYardFrame=null;
 pubYardWalk=null;
 gruenewaldFinale=null;
 hidePubYardControls();
 pubYardScene.hidden=true;
 pubYardPosition=pubYardPlayerStart;
 pubYardAfterWc=null;
}
function showPubYardEntrances(words){
 setVillageScene(playerName(),words,'Herren-WC',walkToPubYardMen,['Damen-WC',walkToPubYardWomen]);
 if(kerb.active&&!mustUseWc()&&!pubClosedForNight())
   showVillageErrandActions([['Hinter die Mauer zur Kerb',openKerbYardFair]]);
 pubYardMen.hidden=pubYardWomen.hidden=false;
 pubYardUp.hidden=pubClosedForNight()||mustUseWc();
}
function visitPubYard(position=pubYardPlayerStart,afterWc=null){
 if(pubClosedForNight()&&!mustUseWc())setVillageScene(playerName(),'Die Kneipe ist zu. Ich gehe heim.',homeDayLabel,finishDayHome);
 else if(gruenewaldYardReady())setVillageScene(gruenewaldGuest,'Hier hinten ist gerade keiner. Kommst du mit zur Bank?',
   'Mit Sandra zur Bank gehen',beginGruenewaldFinale,['Nach oben zum Werner',walkToPubYardBackDoor]);
 else showPubYardEntrances(mustUseWc()?'Ich muss aufs WC.':position===pubYardPlayerStart&&kerb.active?
   'Ei, heut steht ja die halbe Kerb im Hof!':'Vor mir sind die WC-Türen. Links daneben geht’s wieder hoch zum Werner.');
 gruenewaldFinale=null;
 cancelAnimationFrame(pubYardFrame);
 pubYardPosition=position;
 pubYardAfterWc=afterWc;
 pubYardEnteredAt=performance.now();
 pubYardScene.hidden=false;
 pubYardFrame=requestAnimationFrame(drawPubYard);
}
function walkToPubYardMen(){walkToPubYardWc('wc1','Zum Herren-WC.');}
function walkToPubYardWomen(){walkToPubYardWc('wc2','Zum Damen-WC.');}
function walkToPubYardWc(room,words){
 if(pubClosedForNight()&&!mustUseWc()){openVillageRoute();return;}
 walkAcrossPubYard(room,words,()=>enterPubYardWc(room));
}
function walkToPubYardBackDoor(){
 if(mustUseWc()){showPubYardEntrances('Ich muss erst aufs WC.');return;}
 if(pubClosedForNight()){openVillageRoute();return;}
 walkAcrossPubYard('up','Ich geh die Treppe hoch zum Werner.',enterPubFromYard);
}
function walkAroundPubFront(){
 if(mustUseWc())return;
 if(kerbYardFair)leaveKerbYardFair();
 walkAcrossPubYard('front','Ich gehe vorne herum.',returnToWernerStreet);
}
function walkAcrossPubYard(key,words,arrive){
 if(pubYardWalk||pubYardScene.hidden||!villageDialog.open||state.room!=='street'||playerAsleep())return;
 gruenewaldFinale=null;
 const crossingBench=kerb.active&&['front','fair'].includes(key)&&pubYardPosition[1]<189;
 const detour=crossingBench?[[146,185],[146,216]]:
   kerb.active&&!['front','fair'].includes(key)&&pubYardPosition[1]>=213?[[146,218],[147,194]]:[];
 pubYardWalk={start:performance.now(),plan:walkPlan([pubYardPosition,...detour,...pubYardPaths[key]],65),arrive};
 setVillageScene(playerName(),words);
}
function inspectPubYardBench(){
 if(pubYardWalk||gruenewaldFinale||pubYardScene.hidden||!villageDialog.open)return;
 inspectBenchCarving();
}
function drawPubYardBench(){
 const {x,y,w,h}=pubYardBench;
 pubYardPaint.fillStyle='#261e2380';
 pubYardPaint.beginPath();
 pubYardPaint.ellipse(x+w*.48,y+h*.94,w*.45,3.8,0,0,Math.PI*2);
 pubYardPaint.fill();
 if(pubYardBenchArt.complete&&pubYardBenchArt.naturalWidth)pubYardPaint.drawImage(pubYardBenchArt,x,y,w,h);
}
// Only the roofs and upper frame are visible on the street side of the wall.
function drawKerbYardStreetSilhouettes(p){
 if(!mayCartBackdrop.naturalWidth)return;
 const art=mayCartBackdrop;
 const draw=(clip,x,y,scale)=>{
   p.save();
   p.translate(x,y);
   p.scale(scale,scale);
   p.beginPath();
   p.moveTo(...clip[0]);
   for(const corner of clip.slice(1))p.lineTo(...corner);
   p.closePath();
   p.clip();
   p.drawImage(art,0,0,660,495);
   p.restore();
 };
 const booth=[[0,267],[79,302],[79,337],[73,337],[73,450],[55,470],[0,495]];
 const swing=[[32,266],[74,169],[214,170],[255,281],[255,328],[213,347],[85,348],[82,285]];
 p.save();
 p.beginPath();
 p.rect(249,103,71,55);
 p.clip();
 draw(booth,294,34,.36);
 draw(swing,229,89,.32);
 p.restore();
}
const kerbYardInsideArt=new Image();
kerbYardInsideArt.src='./kerb-hinterhof.webp?v=549';
const kerbYardFairGuests=[
 {sprite:6,x:126,y:173,face:1,drink:'radler',path:[[126,173],[117,161],[114,148]],orderAt:3},
 {sprite:3,x:149,y:174,face:-1,drink:'wine',path:[[149,174],[141,159],[126,149]],orderAt:15},
 {sprite:7,x:114,y:190,face:1,drink:'beer',path:[[114,190],[139,175],[142,161],[123,152]],orderAt:63},
];
const kerbYardBoothSpots=[
 {x:241,y:176,sprite:0,station:'rail',offset:0},
 {x:256,y:185,sprite:2,station:'star',offset:5},
 {x:276,y:195,sprite:5,station:'tube',offset:10},
];
const kerbYardSwingSeats=[
 {straps:[[62,116,65,147],[71,116,74,147]],
   hull:[[61,147],[77,147],[76,152],[71,154],[64,153],[61,151]],footY:151,rider:1,period:1.48},
 {straps:[[84,117,87,145],[91,117,95,145]],
   hull:[[83,145],[99,145],[98,150],[93,152],[86,151],[83,149]],footY:149,rider:4,period:1.32},
];
const kerbYardHallSeats=[
 {name:'Kai',bench:[182.8,134.8],glass:[178,130.9],direction:'west',drink:'radler',
   path:[[183,146],[172,155],[143,155],[118,148]],orderAt:27},
 {name:'Holger',bench:[166,134.7],glass:[171,130.4],direction:'east',drink:'wine',
   path:[[166,146],[155,153],[139,152],[133,150]],orderAt:39},
 {name:'Raymundo',bench:[202.9,136.3],glass:[208.7,133.7],direction:'east',drink:'beer',
   path:[[203,148],[191,157],[145,158],[120,151]],orderAt:51},
];
const kerbYardCounterStaff=['Lissy','Erich'];
const kerbBarHelperArt=new Image();
kerbBarHelperArt.src='./kerb-barhilfe.webp';
function kerbYardGuestHeight(footY,guest){
 return festivalProjectedHeight(27+(Math.min(footY,240)-145)*.20,guest);
}
const kerbBarOrderPeriod=72,kerbBarWait=2.8,kerbBarPickup=.65;
function kerbBarGuestAt(guest,time){
 const {path,bench,direction,orderAt,drink}=guest;
 guest.outward??=walkPlan(path,23);
 guest.inward??=walkPlan(path.slice().reverse(),23);
 const travel=guest.outward.duration;
 const elapsed=time-orderAt;
 const age=(elapsed%kerbBarOrderPeriod+kerbBarOrderPeriod)%kerbBarOrderPeriod;
 const servedAt=travel+kerbBarWait;
 const leaveBarAt=servedAt+kerbBarPickup;
 const homeAt=leaveBarAt+travel;
 const phase=elapsed<0||age>=homeAt?'home':age<travel?'out':age<servedAt?'order':age<leaveBarAt?'pickup':'back';
 if(phase==='home'){
   const [x,y]=bench??path[0];
   const sipAge=elapsed<0?null:age-homeAt-1.6;
   const drinkFrame=sipAge===null?null:festivalGlassFrame(drink,sipAge);
   return {...guest,x,y,barCustomer:true,hall:Boolean(bench),phase,drink:drinkFrame?drink:null,drinkFrame,
     face:bench?(direction==='west'?-1:1):guest.face,height:kerbYardGuestHeight(y,guest)};
 }
 const trip=phase==='back'?guest.inward:guest.outward;
 const progress=(phase==='back'?age-leaveBarAt:age)/travel;
 const [x,y]=along(trip,progress);
 const walking=phase==='out'||phase==='back';
 const served=phase==='pickup'||phase==='back';
 const hasGlass=served||phase==='out'&&elapsed>=kerbBarOrderPeriod;
 return {...guest,x,y,barCustomer:true,phase,walking,orderAge:age-travel,order:drink,
   face:festivalWalkFace(trip,progress,guest.face??-1),height:kerbYardGuestHeight(y,guest),
   drink:hasGlass?drink:null,drinkFrame:served?fullFestivalGlass:emptyFestivalGlass};
}
function kerbBoothGuestAt(guest,index,time){
 const elapsed=time+guest.offset;
 const lap=Math.floor(elapsed/17);
 const roundAge=elapsed%17-5;
 const result=roundAge>=0?mayBoothGuestResults[(lap*3+index)%mayBoothGuestResults.length]:null;
 const prize=result&&result!=='daneben'?result:null;
 const offer=prize&&mayBoothSave().guestPrizeDays[prize]!==ledger.day?prize:null;
 return {...guest,face:1,boothVisitor:true,walking:false,playing:roundAge<0,
   aim:kerbBoothAim(guest.station,time),roundAge,roundId:index+':'+lap,rest:roundAge,result,prize,offer};
}
function paintKerbHallPatron(p,guest,time){
 const {name,height,face,drinkFrame:frame,bench:[benchX,benchY],glass:[glassX,glassY],direction}=guest;
 const art=characterArt[name];
 if(!art?.naturalWidth)return;
 const standardHeight=spriteHeight(name);
 const model=seatedStandingSprite(art,null,name);
 if(!model)return;
 const scale=height/standardHeight;
 const benchToFeet=standardHeight*seatedScale*(model.joints?1-torsoFraction:.42);
 const originY=benchY+scale*(benchToFeet-seatedFootOffset(standardHeight));
 const seat={direction,pos:[0,0]};
 // Match the native tavern coordinates: the glass spot is relative to the seat,
 // and the renderer applies the seat's foot offset and horizontal mirror.
 const spot=[(glassX-benchX)/scale-2,(glassY-originY)/scale-7];
 const sip=!frame||pubYardMotion.matches?-1:frame.age;
 const key=festivalGlassKey(guest.drink);
 const serving=frame?mayFestGlassDrink(key,Math.max(0,sip),frame.level,frame.left):null;
 const drink=sip>=0&&sip<sipDuration?serving:null;
 if(drink)Object.assign(drink,{spot,held:false,maxLean:.16,gripSkin:festivalGripSkin(model)});
 const arm=drink?{drink}:null;
 withPaintContext(p,()=>{
   p.translate(benchX,originY);
   p.scale(scale,scale);
   if(serving&&!glassIsHeld(sip)){
     p.save();
     p.translate(spot[0]+2,spot[1]+4);
     serving.paint(0,pubYardMotion.matches?frame.left:glassLevel(frame));
     p.restore();
   }
   drawCharacter(art,0,0,standardHeight,time,false,face,null,false,name,arm,seat);
 });
}
function kerbCounterStaffPosition(index,time){
 const baseX=108+index*17;
 const age=(time+index*4.4)%13;
 const moving=age>=4.5&&age<6||age>=10&&age<11.5;
 const returning=age>=10;
 const offset=pubYardMotion.matches?0:age<4.5?0:age<6?smooth((age-4.5)/1.5):
   age<10?1:age<11.5?1-smooth((age-10)/1.5):0;
 const direction=index===0?-1:1;
 return {x:baseX+direction*offset*4.2,face:direction*(returning?-1:1),walking:moving&&!pubYardMotion.matches};
}
function paintKerbCounterStaff(p,crew,time){
 p.save();
 // The counter lip occludes the staff at the waist.
 p.beginPath();
 p.moveTo(98,102);
 p.lineTo(133,102);
 p.lineTo(133,128);
 p.lineTo(98,126);
 p.closePath();
 p.clip();
 for(const guest of crew){
   if(guest.name==='Lissy'){paintMayVisitor(p,guest,time);continue;}
   if(kerbBarHelperArt.naturalWidth){
     const width=guest.height*kerbBarHelperArt.naturalWidth/kerbBarHelperArt.naturalHeight;
     p.save();
     p.translate(guest.x,guest.y);
     p.scale(guest.face,1);
     if(guest.walking){
       paintFestivalWalk(p,seatedStandingSprite(kerbBarHelperArt,null,guest.name),guest.height,time,null);
     }else p.drawImage(kerbBarHelperArt,-width/2,-guest.height,width,guest.height);
     p.restore();
   }
 }
 p.restore();
}
const kerbBoothHostArt=new Image();
kerbBoothHostArt.src='./kerb-schiessbudenfrau.webp?v=548';
const kerbBoothHostStops=[
 {x:273,wait:4.7,travel:2.1},
 {x:256,wait:5.8,travel:3.4},
 {x:293,wait:6.3,travel:2.6},
];
const kerbBoothHostCycle=kerbBoothHostStops.reduce((sum,stop)=>sum+stop.wait+stop.travel,0);
function kerbBoothHostPosition(time){
 if(pubYardMotion.matches)return {x:273,face:1,step:0};
 let age=time%kerbBoothHostCycle;
 for(const [index,stop] of kerbBoothHostStops.entries()){
   const next=kerbBoothHostStops[(index+1)%kerbBoothHostStops.length];
   if(age<stop.wait)return {x:stop.x,face:Math.sign(stop.x-kerbBoothHostStops.at(index-1).x),step:0};
   age-=stop.wait;
   if(age<stop.travel){
     const progress=age/stop.travel;
     return {x:mix(stop.x,next.x,smooth(progress)),face:Math.sign(next.x-stop.x),
       step:Math.abs(Math.sin(age*10))*Math.sin(progress*Math.PI)};
   }
   age-=stop.travel;
 }
 return {x:273,face:1,step:0};
}
function paintKerbBoothHost(p,x,feet,height,_time,{face=1,step=0}={}){
 if(!kerbBoothHostArt.naturalWidth)return;
 const width=height*kerbBoothHostArt.naturalWidth/kerbBoothHostArt.naturalHeight;
 p.save();
 p.translate(x,feet-step*height*.025);
 p.scale(face,1);
 p.drawImage(kerbBoothHostArt,-width/2,-height,width,height);
 p.restore();
}
function paintKerbBoothProp(p,cell,x,y,size){
 if(!kerbBoothPropsArt.naturalWidth)return;
 p.drawImage(kerbBoothPropsArt,(cell%3)*64,Math.floor(cell/3)*64,64,64,x-size/2,y-size/2,size,size);
}
function kerbBoothRailX(time,index){return 269-(time*3.4+index*7)%21;}
function kerbBoothStar(time,index){
 const angle=index*2*Math.PI/5+time*.55;
 return [274+Math.cos(angle)*4.2,136+Math.sin(angle)*4.2];
}
function kerbBoothTube(index){return [285+index*4.2,140+index*.33];}
function kerbBoothAim(station,time){
 const t=pubYardMotion.matches?0:time;
 if(station==='tube')return kerbBoothTube(3);
 if(station==='star')return [0,1,2,3,4].map(i=>kerbBoothStar(t,i)).reduce((right,star)=>star[0]>right[0]?star:right);
 const onTrack=[0,1,2].map(i=>kerbBoothRailX(t,i)).filter(x=>x>=255&&x<=264);
 return [onTrack.at(-1)??259,134.25];
}
function paintKerbBoothRail(p,time){
 p.save();
 p.beginPath();
 p.rect(252,128,14,12);
 p.clip();
 // The drive and the ends of the moving targets sit behind the inner rails.
 mayVisitorPixels(p,'#352620',[[252,137.5,14,2.4]]);
 mayVisitorPixels(p,'#87705c',[[252,137.5,14,.55],[252,139.2,14,.5]]);
 for(let i=0;i<3;i++){
   const x=kerbBoothRailX(time,i);
   paintKerbBoothProp(p,i===1?0:1,x,134.25,6.6);
   mayVisitorPixels(p,'#82715f',[[x-.28,137,.56,1.3]]);
 }
 p.restore();
 mayVisitorPixels(p,'#493122',[[251.25,131.5,.75,8],[266,131.5,.75,8]]);
}
function paintKerbBoothDisplay(p,time){
 const t=pubYardMotion.matches?0:time;
 p.save();
 p.beginPath();
 p.rect(247,126,53,21);
 p.clip();
 // Only cover the painted merchandise strip. The canopy and counter keep their original texture.
 if(kerbYardInsideArt.naturalWidth){
   const pixel=kerbYardInsideArt.naturalWidth/320;
   p.drawImage(kerbYardInsideArt,247*pixel,126*pixel,53*pixel,5*pixel,247,130,53,13);
 }
 paintKerbBoothRail(p,t);
 p.save();
 p.translate(274,136);
 p.rotate(t*.55);
 paintKerbBoothProp(p,2,0,0,15);
 p.restore();
 for(let i=0;i<5;i++)paintKerbBoothProp(p,3,...kerbBoothStar(t,i),4.3);
 for(let i=0;i<4;i++){
   const [x,y]=kerbBoothTube(i);
   if(i%2===0)paintKerbBoothProp(p,4,x,y-3.1,7.8);
   else{
     p.save();
     p.translate(x,y-2.8);
     p.rotate(Math.PI);
     paintKerbBoothProp(p,5,0,0,7.8);
     p.restore();
   }
   paintMayBoothSleeve(p,x,y,1.55,3.8);
 }
 p.restore();
 // The wooden lip masks the bottom of her apron as she walks behind it.
 p.save();
 p.beginPath();
 p.moveTo(249,125);p.lineTo(300,125);p.lineTo(300,151);p.lineTo(249,145);
 p.closePath();p.clip();
 const host=kerbBoothHostPosition(t);
 const counterEdge=145+(host.x-249)*6/51;
 paintKerbBoothHost(p,host.x,counterEdge+10,29,t,host);
 p.restore();
}
// Paint only the solid foreground beams back over the ride and its spectator.
const kerbSwingFrontBeams=[
 [[54,96],[59,96],[60,160],[54,163]],
 [[73,112],[78,112],[84,155],[80,157]],
 [[96,111],[101,111],[105,153],[101,157]],
];
function paintKerbSwingFront(p){
 p.save();
 p.beginPath();
 for(const [first,...points] of kerbSwingFrontBeams){
   p.moveTo(...first);
   for(const point of points)p.lineTo(...point);
   p.closePath();
 }
 p.clip();
 p.drawImage(kerbYardInsideArt,0,0,320,240);
 p.restore();
}
const kerbBarCall=document.querySelector('#kerb-bar-call');
function refreshKerbBarCall(customers){
 const guest=customers.find(guest=>guest.phase==='order'||guest.phase==='pickup');
 const visible=Boolean(guest)&&atKerbYardFair()&&!storyChoiceDialog.open&&!inventoryDialog.open&&!mayFestDialog.open;
 if(visible){
   const order=guest.order;
   const name=guest.name??kerbGuests[guest.sprite].name.split(' ')[0];
   const words=guest.orderAge<1.55?name+': '+kerbBarOrderWords[order]:kerbYardServiceLine(order);
   if(kerbBarCall.textContent!==words)kerbBarCall.textContent=words;
 }
 kerbBarCall.hidden=!visible;
}
function paintKerbYardFair(p,time,withPlayer=false){
 if(!kerbYardInsideArt.naturalWidth)return;
 p.drawImage(kerbYardInsideArt,0,0,320,240);
 paintFestivalSwingBoats(p,pubYardMotion.matches?0:time,kerbYardInsideArt,kerbYardSwingSeats,320,240,4.5,
   (y,guest)=>kerbYardGuestHeight(y+14,guest));
 paintKerbSwingFront(p);
 paintKerbBoothDisplay(p,time);
 paintMayRideOperator(p,time,{x:100,y:169},kerbYardGuestHeight(169));
 const visitors=kerbYardBoothSpots.map((guest,index)=>kerbBoothGuestAt(guest,index,time));
 const customers=[...kerbYardFairGuests,...kerbYardHallSeats].map(guest=>kerbBarGuestAt(guest,time));
 const guests=[...customers.filter(guest=>!guest.hall),...visitors].map(guest=>({
   ...guest,yardGuest:true,height:kerbYardGuestHeight(guest.y,guest),
 }));
 if(withPlayer)updateFestivalToast('kerb',visitors,guests,performance.now());
 const crew=kerbYardCounterStaff.map((name,index)=>({
   name,counter:true,y:140,height:kerbYardGuestHeight(140,{name}),...kerbCounterStaffPosition(index,time),
 }));
 const hall=customers.filter(guest=>guest.hall);
 paintKerbCounterStaff(p,crew,time);
 const people=[...guests,...hall].sort((a,b)=>a.y-b.y);
 const now=performance.now();
 const actors=withPlayer?[...people,placeKerbYardPlayer(now)].sort((a,b)=>a.y-b.y):people;
 for(const guest of actors){
   if(guest.player)paintMayFestPlayer(p,now/1000,guest);
   else if(guest.hall)paintKerbHallPatron(p,guest,time);
   else paintMayVisitor(p,guest,time);
 }
 if(withPlayer){
   kerbFairVisibleGuests=[...crew,...people];
   refreshMayGuestOffers(guests);
   refreshKerbBarCall(customers);
   refreshMayFairCalls(time,visitors,true);
 }
}
function drawPubYard(now){
 if(!villageDialog.open||pubYardScene.hidden)return;
 const next=gruenewaldFinale?.next;
 if(next&&now>=next.at){
   gruenewaldFinale.next=null;
   setVillageScene(next.speaker,next.words,next.action,advanceGruenewaldFinale);
 }
 if(kerbYardFair){
   hidePubYardControls();
   pubYardPaint.clearRect(0,0,pubYardScene.width,pubYardScene.height);
   pubYardPaint.imageSmoothingEnabled=false;
   pubYardPaint.save();
   pubYardPaint.scale(pubYardScene.width/320,pubYardScene.height/240);
   paintKerbYardFair(pubYardPaint,(now-pubYardEnteredAt)/1000,true);
   pubYardPaint.restore();
   pubYardFrame=requestAnimationFrame(drawPubYard);
   return;
 }
 const elapsed=(now-pubYardEnteredAt)/1000;
 const motion=pubYardWalk;
 const walk=motion?Math.min(1,(now-motion.start)/1000/motion.plan.duration):0;
 const [x,y]=motion?along(motion.plan,walk):pubYardPosition;
 const nextX=motion?along(motion.plan,Math.min(1,walk+.05))[0]:x;
 pubYardPaint.clearRect(0,0,pubYardScene.width,pubYardScene.height);
 pubYardPaint.imageSmoothingEnabled=false;
 pubYardPaint.save();
 pubYardPaint.scale(pubYardScene.width/320,pubYardScene.height/240);
 const challenge=!motion&&(gruenewaldFinale||gruenewaldYardReady());
 pubYardBarrow.hidden=pubYardCarButton.hidden=Boolean(motion||gruenewaldFinale)||pubClosedForNight()||mustUseWc();
 const chestnut=ledger.stories.chestnutStep;
 tapSpot.hidden=tapButton.hidden=pubYardBarrow.hidden;
 chestnutSpot.hidden=chestnutYardButton.hidden=pubYardBarrow.hidden||!['rinne','korken','glanz','fund'].includes(chestnut);
 const yardArt=ledger.stories.chestnutDay||chestnut==='montiert'?wateredYard:dryYard;
 if(yardArt.naturalWidth)pubYardPaint.drawImage(villageSeasonArt(yardArt,'pubYard'),0,0,320,240);
 if(kerb.active&&!challenge)drawKerbYardStreetSilhouettes(pubYardPaint);
 const barrowLabel=kerb.active?'Hinter die Mauer zur Kerb':'Hinterhof inspizieren';
 if(pubYardBarrow.title!==barrowLabel){
   pubYardBarrow.title=barrowLabel;
   pubYardBarrow.setAttribute('aria-label',barrowLabel);
   pubYardBarrow.firstElementChild.textContent=barrowLabel;
 }
 const benchHidden=!kerb.active||Boolean(motion||challenge)||mustUseWc();
 if(pubYardBenchButton.hidden!==benchHidden)pubYardBenchButton.hidden=benchHidden;
 const people=challenge?drawGruenewaldYardPeople(now):kerb.active?pubYardGuests.map(guest=>({
   ...guest,yardGuest:true,height:frontYardGuestHeight(guest.y,guest),
 })):[];
 if(motion?.escortName){
   const name=motion.escortName;
   const [ex,ey]=along(motion.plan,Math.min(1,walk+.065));
   people.push({name,x:ex+6,y:ey,height:frontYardGuestHeight(ey,{name}),face:nextX<x?-1:1,walking:true});
 }
 if(!challenge){
   const name=playerName();
   people.push({player:true,name,x,y,height:frontYardGuestHeight(y,{name}),face:nextX<x?-1:1,walking:Boolean(motion)});
 }
 if(kerb.active){
   const seated=challenge&&gruenewaldFinale?.step>=1;
   people.push({bench:true,y:seated?201:challenge?208:pubYardBench.y+pubYardBench.h});
 }
 for(const person of people.sort((a,b)=>a.y-b.y)){
   const {art,cell,x,y,h,face,bench,sitting,walking}=person;
   if(bench){drawPubYardBench();continue;}
   if(person.player){paintMayFestPlayer(pubYardPaint,now/1000,person);continue;}
   if(!art){paintMayVisitor(pubYardPaint,person,elapsed);continue;}
   if(!(art.naturalWidth??art.width))continue;
   const width=cell[2]*h/cell[3];
   pubYardPaint.save();
   const bob=walking&&!pubYardMotion.matches?Math.abs(Math.sin(now*.023))*1.6:0;
   pubYardPaint.translate(Math.round(x),Math.round(y-bob));
   pubYardPaint.scale(face,1);
   let head=-Math.round(h);
   if(sitting)head=drawGruenewaldYardSeated(art,cell,Math.round(width),h,sitting);
   else pubYardPaint.drawImage(art,...cell,-Math.round(width/2),head,Math.round(width),Math.round(h));
   if(person.outfit)paintOutdoorKerbDetails(pubYardPaint,person.outfit,h,width,face,head);
   pubYardPaint.restore();
 }
 drawGruenewaldBenchGag(now);
 drawVillageSnow(pubYardPaint,now/1000,0,0,320,240);
 pubYardPaint.restore();
 if(motion&&(walk>=1||pubYardMotion.matches)){motion.arrive();return;}
 pubYardFrame=requestAnimationFrame(drawPubYard);
}
function enterPubYardWc(room){
 if(state.room!=='street'||playerAsleep()||!villageDialog.open)return;
 const afterWc=pubYardAfterWc;
 villageDialog.close();
 state.returnNode='frontYard';
 state.room='basement';
 placeTim(room==='wc2'?'wcDoor2':'wcDoor1');
 updateCamera(0,true);
 refresh();
 storeLedger();
 speak(playerName(),room==='wc2'?'Hier ist das Damen-WC.':'Hier ist das Herren-WC.',restroomActions(room));
 afterWc?.(room);
}
function enterPubFromYard(){
 if(state.room!=='street'||playerAsleep()||!villageDialog.open)return;
 if(mustUseWc()){pubYardWalk=null;visitPubYard(pubYardPosition,pubYardAfterWc);return;}
 if(pubClosedForNight()){
   pubYardWalk=null;
   visitPubYard();
   return;
 }
 villageDialog.close();
 state.room='ground';
 restoreStreetVisit(false);
 evening.smoke=null;
 placeTim('stairs');
 updateCamera(0,true);
 refresh();
 if(shouldWarnDirtyHands()){
   ledger.wcWarned=true;
   speak('Lissy','Hast du dir nicht die Hände gewaschen? Du Sau!',foyerActions);
 }else speak(playerName(),'Wieder oben im Gang.',foyerActions);
 storeLedger();
 actionsMenu.open=true;
}
function showPubYardFromInside(position,afterWc=null,escortName=null){
 state.room='street';
 offerHaschertFuelQuest();
 placeTim('frontYard');
 refresh();
 storeLedger();
 speakStreet(playerName(),'Wieder im Hof.');
 showVillagePlace(villagePlaces.pubYard,()=>visitPubYard(position,afterWc));
 if(escortName){
   walkToPubYardWomen();
   if(pubYardWalk)pubYardWalk.escortName=escortName;
 }
}
function returnToPubYard(){
 if(state.room!=='basement'||playerAsleep()||mustUseWc())return;
 showPubYardFromInside(pubYardWcArrival);
}
function leavePubThroughBackDoor(){
 if(state.room!=='ground'||playerAsleep()||mustUseWc())return;
 if(evening.order&&!evening.order.guest&&evening.order.payment!=='gift'&&evening.order.phase!=='return'){
   speak(playerName(),'Ich warte noch auf meine Bestellung.',foyerActions);
   return;
 }
 travel('stairs',()=>{
   restoreStreetVisit(true);
   showPubYardFromInside(pubYardStairArrival);
 });
}
pubYardMen.addEventListener('click',walkToPubYardMen);
pubYardWomen.addEventListener('click',walkToPubYardWomen);
pubYardUp.addEventListener('click',walkToPubYardBackDoor);
pubYardBarrow.onclick=()=>{
 if(pubYardBarrow.hidden||pubYardWalk||pubYardScene.hidden||!villageDialog.open)return;
 if(kerbYardFairAvailable()){openKerbYardFair();return;}
 openDorfDetail('hintermauer','Hinterhof','Neben der Schubkarre steht die alte Bierbank. In der Mulde liegt etwas aus Stoff.');
 detailAction('Schubkarre ansehen',[8,36,34,41],inspectYardBarrow);
 detailAction('Bierbank ansehen',[42,46,50,29],inspectBenchCarving,true);
};
pubYardCarButton.addEventListener('click',()=>{
 if(pubYardScene.hidden||!villageDialog.open||pubYardWalk||gruenewaldFinale||pubClosedForNight()||mustUseWc())return;
 openQuestItemDetail('hof-auto.webp','Das weiße Auto im Hof','Das ist das Auto von Werner und Lissy. Damit holen die beiden wahrscheinlich immer die Getränke und das Essen von der Metro.');
});
pubYardBenchButton.addEventListener('click',inspectPubYardBench);

