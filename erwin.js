'use strict';

const erwinArrival=21*60;
const erwinDeparture=22*60+30;
const erwinDrinks=[
 {key:'fernet',start:3,offset:0},
 {key:'beer',start:13,offset:5},
];
let erwinVisit=null;

function currentErwinVisit(){
 return erwinVisit?.day===ledger.day&&erwinVisit.run===activeRun&&erwinVisit.role===playerName()?erwinVisit:null;
}

function erwinSeat(){
 const visit=currentErwinVisit();
 return visit&&!visit.exit&&evening.minutes>=erwinArrival&&evening.minutes<erwinDeparture?visit.seat:null;
}

function erwinAlcohol(t){
 const visit=currentErwinVisit();
 if(!visit||visit.arrivedAt===null)return 0;
 const elapsed=Math.min(t,visit.exit?.begin??t)-visit.arrivedAt;
 return erwinDrinks.reduce((alcohol,{key,start})=>{
   const count=drinkSips[key]??1;
   const swallowed=Math.max(0,Math.min(count,Math.floor((elapsed-start-glassLowerAt)/sipDuration)+1));
   return alcohol+Math.round(drinks[key].alcohol*swallowed/count);
 },0);
}

function advanceErwin(t){
 if(!currentErwinVisit()||evening.minutes<erwinArrival)erwinVisit=null;
 if(!erwinVisit){
   if(state.room!=='ground'||pubClosedForNight()||dartFocus()||
      evening.minutes<erwinArrival||evening.minutes>=erwinDeparture)return;
   const seat=availableEveningVisitorSeat(edwinTable,t);
   if(!seat)return;
   const path=eveningVisitorPath(seat);
   erwinVisit={day:ledger.day,run:activeRun,role:playerName(),seat,path,
     plan:walkPlan(path,52),begin:t,arrivedAt:null,exit:null};
 }
 const visit=erwinVisit;
 if(evening.minutes>=erwinDeparture){
   if(visit.exit)return;
   const elapsed=visit.arrivedAt===null?0:t-visit.arrivedAt;
   const [x,y]=visit.arrivedAt===null?along(visit.plan,limit((t-visit.begin)/visit.plan.duration)):visit.seat.pos;
   const path=visit.arrivedAt===null?[[x,y],nodes.foyer]:visit.path.slice().reverse();
   visit.exit={plan:walkPlan(path,52),begin:t};
   if(state.room==='ground'&&elapsed>=1){
     const slot=seating[visit.seat.at].indexOf(visit.seat);
     for(const {key} of erwinDrinks)queueDirtyDish(visit.seat.at,key,slot);
     storeLedger();
   }
   refreshLocationMenu();
 }else if(!visit.exit&&visit.arrivedAt===null&&t>=visit.begin+visit.plan.duration){
   visit.arrivedAt=t;
   refreshLocationMenu();
 }
}

function drawErwin(t){
 const visit=currentErwinVisit();
 if(!visit||evening.minutes<erwinArrival||pubClosedForNight())return;
 if(visit.exit){
   if(t<visit.exit.begin+visit.exit.plan.duration)drawWalkingEveningVisitor('Erwin',visit.exit.plan,visit.exit.begin,t);
   return;
 }
 if(visit.arrivedAt===null){
   drawWalkingEveningVisitor('Erwin',visit.plan,visit.begin,t);
   return;
 }
 const [x,y]=visit.seat.pos;
 const [gx,gy]=glassFromSeat(visit.seat);
 const elapsed=t-visit.arrivedAt;
 let arm=null;
 for(const {key,start,offset} of erwinDrinks){
   const age=elapsed-start;
   const sip=age>=0&&age<servingDuration(key)?servingDrinkFrame(key,age):null;
   if(sip)arm=glassSip(key,sip.age,[gx+offset-x,gy-y],sip.level,sip.left);
   if(elapsed>=1&&(!sip||!glassIsHeld(sip.age))){
     const level=sip?glassLevel(sip):age<0?1:0;
     atTableDepth(visit.seat.at,gy,()=>drinkSprite(key,gx+offset,gy,level));
   }
 }
 sprite(x,y,'Erwin',t,false,null,1,arm,visit.seat);
 atActorDepth(y+seatedFootOffset(spriteHeight('Erwin')),()=>label('Erwin',x,y-28,'#f1c890',7));
}

function erwinConversationOpen(){
 return pubEveningOpen()&&Boolean(erwinSeat())&&erwinVisit.arrivedAt!==null;
}

function erwinOpenerStage(){return villageStories().erwinOpener;}
function erwinOpenerHint(){
 return erwinOpenerStage()==='gefunden'?'Bring den Flaschenöffner zwischen 21 und 22:30 Uhr zu Erwin.':
   'Frag Werner nach dem Öffner oder schau unter der Bierbank im Hof nach.';
}
function erwinWernerActions(){
 if(erwinOpenerStage()!=='suchen'||personAsleep('Werner')||!pubEveningOpen())return [];
 return [['Werner nach Erwins Flaschenöffner fragen',()=>speak('Werner',
   'Beim Abräumen hat’s unner de Bank im Hof geklimpert. Guck do mal nach.',locationActions,{immediate:true})]];
}
function inspectErwinOpener(){
 openQuestItemDetail(erwinOpenerImage,'Erwins Flaschenöffner','Auf dem Griff sind Erwins Initialen eingeritzt.');
}
function findErwinOpener(){
 if(erwinOpenerStage()!=='suchen')return;
 villageStories().erwinOpener='gefunden';
 storeLedger();
 inspectErwinOpener();
}
function erwinOpenerImage(){
 const image=document.createElement('canvas');
 image.width=96;image.height=56;
 const paint=image.getContext('2d');
 paint.fillStyle='#372939';paint.fillRect(0,0,96,56);
 const shape=(color,points)=>{
   paint.fillStyle=color;paint.beginPath();
   paint.moveTo(...points[0]);points.slice(1).forEach(point=>paint.lineTo(...point));
   paint.closePath();paint.fill();
 };
 shape('#1d1822',[[10,20],[31,14],[46,17],[83,20],[87,25],[85,36],[44,37],[30,43],[10,37]]);
 shape('#8c8a83',[[12,21],[31,16],[44,19],[83,22],[85,26],[83,34],[43,35],[30,41],[12,35]]);
 shape('#c9beab',[[12,21],[31,16],[44,19],[83,22],[85,26],[43,24],[31,22],[13,26]]);
 shape('#302734',[[17,25],[31,21],[37,25],[33,29],[25,28],[22,33],[16,34]]);
 paint.fillStyle='#4b453f';paint.fillRect(49,25,4,7);paint.fillRect(57,25,4,7);
 paint.fillStyle='#b9ad97';paint.fillRect(50,26,3,1);paint.fillRect(50,28,2,1);paint.fillRect(50,30,3,1);
 paint.fillRect(58,26,2,3);paint.fillRect(58,29,1,2);paint.fillRect(60,30,1,1);
 return image.toDataURL();
}
function talkToErwin(){
 if(!erwinConversationOpen())return;
 const stage=erwinOpenerStage();
 const actions=[['Fragen, ob er noch länger bleibt',()=>{
   if(erwinConversationOpen())speak('Erwin','Um halb elf geh ich. Des Bier werd ich aber noch leer krieje.');
 }]];
 if(!stage)actions.unshift(['Nach dem Flaschenöffner fragen',()=>{
   if(!erwinConversationOpen()||erwinOpenerStage())return;
   villageStories().erwinOpener='suchen';
   storeLedger();
   speak('Erwin','Mei alter Flaschenöffner is weg. Die Initialen hab ich selbst reingeritzt. Frag de Werner mal.',locationActions,{immediate:true});
 }]);
 if(stage==='suchen')actions.unshift(['Nach dem Flaschenöffner fragen',()=>{
   if(erwinConversationOpen())speak('Erwin','Frag de Werner. Der hat gestern noch abgeräumt.');
 }]);
 if(stage==='gefunden')actions.unshift(['Erwin den Flaschenöffner zurückgeben',()=>{
   if(!erwinConversationOpen()||erwinOpenerStage()!=='gefunden')return;
   villageStories().erwinOpener='erledigt';
   storeLedger();
   speak('Erwin','Den hat mir mein Vadder geschenkt. Ei, setz dich halt.',locationActions,{immediate:true});
 }]);
 villagePubScene('Erwin',stage?'Was gibt’s? Setz dich, wenn de was zu sage hast.':
   'Was gibt’s? Mei alter Flaschenöffner is weg.',actions);
}
