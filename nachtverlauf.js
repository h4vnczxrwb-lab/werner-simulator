'use strict';

const closingTime=27*60+15;
function closingTimeFor(isKerb=kerb.active,role=playerName(),isMay=mayFestivalDayActive()){
 return (isKerb||isMay?30*60:closingTime)+(roleBonus(role).closingMinutes??0);
}
function lastCallFor(){return closingTimeFor()-15;}
function lastClockTimeFor(isKerb=kerb.active,role=playerName(),isMay=mayFestivalDayActive()){
 return closingTimeFor(isKerb,role,isMay)+(isKerb?15:0);
}
const wernerSleepTime=23*60+18;
const wernerBeerSchedule=[1224,1244,1265,1286,1307,1328,1347,1374];
const iddeLoiter=15*1.24;
const iddeHomeLine='Mmm, ich mach heim.';
const iddeDoorSpot=[240,267];
const wernerBeerSpot=[158,130];
const wernerSippingSpot=[152,154];
const wernerPouringSpot=[143,141];
const wernerSipsPerGlass=4;
const wernerRefillTime=2.58;
const wernerBeerWalkTime=.82;
const nightProgress={beerIndex:0,beerCount:0,beerStart:null,nextLaugh:0,laughAt:null,lastCall:false,closed:false};
function syncNightProgress(minutes){
 const finished=wernerBeerSchedule.filter(time=>time<=minutes).length;
 Object.assign(nightProgress,{beerIndex:finished,beerCount:finished,beerStart:null,nextLaugh:0,laughAt:null,lastCall:minutes>=lastCallFor(),closed:false});
 if(minutes<24*60)evening.leaving=null;
}
function wernerAlcohol(){
 return 32*nightProgress.beerCount;
}
function wernerSleepAtTv(t){
 return wernerAtTv(t)&&evening.minutes>=wernerSleepTime;
}
function wernerRefillsAfterSip(){
 return nightProgress.beerIndex%wernerSipsPerGlass===0;
}
function wernerBeerWorkTime(){
 return sipDuration+(wernerRefillsAfterSip()?wernerRefillTime:0);
}
function wernerDrinkEnds(){
 return nightProgress.beerStart+2*wernerBeerWalkTime+wernerBeerWorkTime();
}
function advanceWernerDrinks(t){
 const night=nightProgress;
 if(night.beerStart!==null&&t-night.beerStart>=wernerBeerWalkTime+glassAtMouth&&!night.counted){
   night.beerCount++;
   night.counted=true;
 }
 if(night.beerStart!==null&&t>=wernerDrinkEnds())night.beerStart=null;
 if(state.late||evening.minutes>=tvTime||state.room!=='ground'||tapGame||wernerStory||evening.order||cleanupJob||corner.delivery||tillBatches.length||dartFocus()||wernerCopyScene)return;
 if(night.beerStart===null&&evening.minutes>=wernerBeerSchedule[night.beerIndex]){
   night.beerIndex++;
   night.beerStart=t;
   night.counted=false;
 }
 if(night.beerCount>=2&&t>=night.nextLaugh&&night.beerStart===null){
   night.laughAt=t;
   night.nextLaugh=t+Math.max(9,37-night.beerCount*3.7);
   prepareRoomAudio();
   playRoomSound('./werner-lachen.wav',0,.64+night.beerCount*.09);
   if(pubRemark.hidden&&night.beerCount>=4){
     const lines=['Hahaha! Ihr seid mir vielleicht ein Haufen.','Ha! Ich lach mich schlapp, ihr Nabbe.','Hahaha! Wart, ich muss mich erst mal setzen.'];
     showPubRemark('Werner',lines[(night.beerCount-4)%lines.length],t,4);
   }
 }
}
function drawWernerBeer(t){
 const age=t-nightProgress.beerStart-wernerBeerWalkTime;
 const work=wernerBeerWorkTime();
 if(age<0||age>=work){
   const returning=age>=work;
   const route=walkPlan([serviceShop,[139,122],[140,145],wernerSippingSpot],70);
   const progress=returning?1-limit((age-work)/wernerBeerWalkTime):limit(1+age/wernerBeerWalkTime);
   sprite(...along(route,progress),'Werner',t,true,null,returning?-1:1);
   return;
 }
 if(age>=sipDuration){drawWernerRefill(t,age-sipDuration);return;}
 const [x,y]=wernerSippingSpot;
 const level=1-((nightProgress.beerIndex-1)%wernerSipsPerGlass)/wernerSipsPerGlass;
 const gesture=glassSip('beer',age,[wernerBeerSpot[0]-x,wernerBeerSpot[1]-y],level,level-1/wernerSipsPerGlass);
 sprite(x,y,'Werner',t,false,null,1,gesture);
}
function drawWernerBeerAtRest(t){
 const [x,y]=wernerBeerSpot;
 oval(x+2,y+6,3.5,1.7,'#c8af83');
 const age=nightProgress.beerStart===null?-1:t-nightProgress.beerStart-wernerBeerWalkTime;
 const refilling=wernerRefillsAfterSip()&&age>=sipDuration;
 const active=!dartFocus();
 const liftAge=age-sipDuration;
 if(active&&(glassIsHeld(age)||refilling&&liftAge>=glassGripAt&&liftAge<2.24))return;
 const remaining=nightProgress.beerCount%wernerSipsPerGlass;
 const level=refilling?(liftAge<glassGripAt?0:1):
   age>=glassOnTable&&age<sipDuration&&wernerRefillsAfterSip()?0:1-remaining/wernerSipsPerGlass;
 drinkSprite('beer',x,y,level);
}
function drawWernerRefill(t,age){
 const [sx,sy]=wernerSippingSpot;
 const [gx,gy]=wernerBeerSpot;
 const [tx,ty]=beerTapOutlet;
 const progress=smooth((age-glassGripAt)/.54)-smooth((age-1.70)/.54);
 const level=smooth((age-.85)/.85);
 const x=mix(sx,wernerPouringSpot[0],progress),y=mix(sy,wernerPouringSpot[1],progress);
 const glass=[mix(gx,tx-2,progress)-x,mix(gy,ty+4,progress)-y];
 const lifting=age>=glassGripAt&&age<2.24;
 const reachAge=age<glassGripAt?age:glassOnTable+age-2.24;
 const gesture=glassSip('beer',reachAge,glass,level,level,lifting);
 gesture.drink.transfer=lifting;
 if(age>=.85&&age<1.70)atActorDepth(y,()=>line([[tx,ty],[tx,ty+4]],'#e3ae53'));
 sprite(x,y,'Werner',t,false,null,1,gesture);
}
const lissyHomeLines=['Mach dich jetzt heim!','Es langt!','Ich will ins Bett!'];
const tiredHomeLines=['Ich geh besser nach Hause.','Ich bin müde. Ich mach heim.','Für heute reicht’s. Ich gehe heim.'];
const drunkHomeLines=['Es reicht. Ich kann kaum noch stehen.','Ich geh besser nach Hause. Bevor ich noch umfalle.',
 'Mir reicht’s. Ich mach mich langsam auf den Heimweg.'];
const homeTalk={day:0,lissyAt:0,playerAt:0,lissyLines:0,playerLines:0};
function advanceHomeTalk(t){
 const {minutes,order,group}=evening;
 const overtime=roleBonus().closingMinutes??0;
 const afterThree=minutes>=closingTime+overtime;
 const strong=ledger.alcohol>=shirtLevel;
 if(homeTalk.day!==ledger.day)Object.assign(homeTalk,{day:ledger.day,lissyAt:0,playerAt:0,lissyLines:0,playerLines:0});
 if(!['ground','street'].includes(state.room)||eveningScenes.homeward||state.trail.length||state.freeTarget||
   playerAsleep()||order&&order.phase!=='return'||group||dartFocus()||dialogueIsPending(t)||
   document.querySelector('dialog[open]'))return;
 const lissy=afterThree&&state.room==='ground'&&!hallwayVisible()&&!phoneActor('Lissy')&&t>=homeTalk.lissyAt;
 const tiredFrom=overtime?closingTimeFor():24*60+30;
 const player=(minutes>=tiredFrom||strong&&minutes>=22*60)&&t>=homeTalk.playerAt;
 if(lissy&&(!player||homeTalk.lissyAt<=homeTalk.playerAt)){
   const turn=homeTalk.lissyLines++;
   showPubRemark('Lissy',lissyHomeLines[turn%lissyHomeLines.length],t,5,true);
   homeTalk.lissyAt=t+Math.max(10,24-4*turn);
 }else if(player){
   const lines=strong?drunkHomeLines:tiredHomeLines;
   showPubRemark(playerName(),lines[homeTalk.playerLines++%lines.length],t,5,true);
   homeTalk.playerAt=t+(afterThree?21:strong?27:38);
 }
}
function advanceClosing(t){
 if(evening.minutes>=closingTimeFor()&&!nightProgress.closed){
   nightProgress.closed=true;
   stopStereo();
   refreshAfterKerb();
   homeDayButton.hidden=false;
   if(state.room==='ground'){
     refresh();
     setActionMenu([homeDayAction()]);
     showPubRemark('Lissy','Hebt ihr koa Bett??? So, Feierabend! Jetzt mach ich die Musik aus.',t,7,true);
   }else if(state.room==='street')setActionMenu(streetOptions);
   storeLedger();
   return;
 }
 if(evening.minutes>=lastCallFor()&&!nightProgress.lastCall&&state.room==='ground'){
   nightProgress.lastCall=true;
   showPubRemark('Lissy','Letzte Runde! Um '+formatHour(closingTimeFor())+' mach ich die Anlage aus.',t,8);
   return;
 }
 advanceHomeTalk(t);
}
function iddeFarewell(t,guest){
 const at=guestTable('Idde',guest.start);
 const position=guestSeat('Idde',guest.seat,t);
 if(position.walking)return null;
 const approach=walkPlan([position.pos,nodes[at],...route(at,'entry').map(id=>nodes[id]),iddeDoorSpot],68);
 const depart=walkPlan([iddeDoorSpot,nodes.entry,nodes.foyer,[250,309]],60);
 return {begin:t,approach,depart,atDoor:t+approach.duration,leaveAt:t+approach.duration+iddeLoiter};
}
function drawIddeFarewell(t,goodbye){
 const {begin,approach,depart,atDoor,leaveAt}=goodbye;
 if(t>=leaveAt+depart.duration)return;
 const waiting=t>=atDoor&&t<leaveAt;
 const leaving=t>=leaveAt;
 const path=leaving?depart:approach;
 const fraction=limit((t-(leaving?leaveAt:begin))/path.duration);
 const [x,y]=waiting?iddeDoorSpot:along(path,fraction);
 sprite(x,y,'Idde',t,!waiting,null,leaving?1:-1);
 const words=waiting?
   ['Nur noch die eine Geschichte.','Also, morgen muss ich wieder schaffen.',iddeHomeLine][Math.min(2,Math.floor((t-atDoor)/6.2))]:
   iddeHomeLine;
 if(waiting||t-begin<3.3||leaving)queueSceneSpeech('Idde',words,x,y-42);
}
function talkDepartingIdde(){
 if(!evening.leaving)return false;
 const t=performance.now()/1000;
 if(t>=evening.leaving.leaveAt+evening.leaving.depart.duration)return true;
 travel('entry',()=>{
   const options=canLeaveWithIdde('Idde')?[['Ein Stück mit Idde heimlaufen',()=>finishEveningWith('Idde')]]:[];
   speak('Idde',iddeHomeLine+' Aber die eine Geschichte muss ich dir noch erzählen.',options);
 });
 return true;
}
