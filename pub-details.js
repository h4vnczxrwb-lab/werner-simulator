'use strict';

const registerPoses=Object.fromEntries(['schein','muenze'].map(type=>{
 const image=new Image();image.src='./werner-kasse-'+type+'.png';image.wernerPose='kasse-'+type;return [type,image];
}));

const tillBatches=[];
const holgerBriefArt=new Image();
holgerBriefArt.src='./holger-slip.png';
const holgerBriefFrames=new Map();
const holgerSmoking=new Image();
holgerSmoking.src='./holger-rauchen.png';
const holgerSeat=seating.regulars[2].pos;
const fractureLine='Ich habe mir am Zigarettenautomat einen offenen Bruch geholt.';
const holgerTripStart=25;
let holgerStripReacted=false;
let holgerFractureShown=false;
let holgerProtestUntil=0;
let holgerBoxersUntil=0;
let wernerCopyPending=0;
let wernerCopyUntil=0;
let wernerCopyScene=null;
let sockScene=null;
let sockSceneDone=false;
let registerPayments=0;
let wernerBeerCheersIndex=0;
let holgerOut,holgerHome,holgerGagTime;
let nextHolgerRound,servedHolgerRound,holgerApproach;

function resetPubDetails(){
 tillBatches.length=0;
 holgerStripReacted=false;
 holgerFractureShown=false;
 holgerProtestUntil=0;
 holgerBoxersUntil=0;
 wernerCopyPending=0;
 wernerCopyUntil=0;
 wernerCopyScene=null;
 sockScene=null;
 sockSceneDone=false;
 registerPayments=0;
 wernerBeerCheersIndex=0;
 nextHolgerRound=28;
 servedHolgerRound=[];
}
function wernerBeerCheers(round){
 const lines=[
   'Zum Wohl!',
   'Schnapp de sherrif!',
   round?'Sauft, ihr Nappe!':'Da sauf, du Nabb!',
   wernerLine('Hier, lass es dir schmecken.','Na, auf euch!', 'Hier. Und lass das Glas diesmal bitte auf dem Tisch.'),
 ];
 const cheer=lines[wernerBeerCheersIndex];
 wernerBeerCheersIndex=(wernerBeerCheersIndex+1)%lines.length;
 return cheer;
}
function changeCash(delta,at,receiver=null,delay=0){
 const cashBefore=ledger.cash;
 ledger.cash+=delta;
 if(!delta)return;
 const now=performance.now()/1000;
 progressMoney(delta);
 if(receiver==='Werner'&&delta<0){
   const amount=-delta;
   const note=Math.ceil(amount/1000)*1000;
   const rounded=Math.ceil(amount/500)*500;
   const useNote=amount>=550&&cashBefore>=note&&(registerPayments++%2===0||amount>1000);
   const tender=useNote?note:cashBefore>=rounded?rounded:amount;
   const last=tillBatches.at(-1);
   const available=Math.max(nightProgress.beerStart===null?now:wernerDrinkEnds(),wernerCopyScene?.end??0);
   tillBatches.push({begin:Math.max(now+delay,available,last?last.begin+1.38:0),type:useNote?'schein':'muenze',tender,change:tender-amount});
 }
}
function advancePubDetails(t){
 while(tillBatches.length&&t-tillBatches[0].begin>1.38)tillBatches.shift();
 advanceWernerCopy(t);
 advanceSockScene(t);
 if(sockScene)return;
 const elapsed=t-evening.guestStart;
 const at=state.seat;
 if(playerName()!=='Holger'&&elapsed>=nextHolgerRound&&holgerAtTable(t)&&at&&at!=='stools'&&readyAt(at)&&
   actionMenuSource===locationActions&&!dartFocus()&&!evening.sip&&!evening.group&&!evening.smoke)startHolgerRound(at,false);
 if(playerName()==='Holger')return;
 advanceHolgerFracture(t);
 if(!holgerStripReacted&&state.room==='ground'&&!dartFocus()&&holgerShirtOff(t)){
   holgerStripReacted=true;
   reactFromTheBar(t);
 }
}
function holgerFractureAudience(t){
 return pubEveningOpen()&&!dartFocus()&&holgerAtTable(t)&&!personAsleep('Holger',t)&&
   !hasGuestWcTrip('Holger')&&!eggGuestPosition('Holger',t)&&
   onlineGuest()?.role!=='Holger'&&!doubleSceneHides('Holger',t)&&sceneSpeechDistance({name:'Holger'})<=88;
}
function advanceHolgerFracture(t){
 if(holgerFractureShown||t-evening.guestStart<holgerGagTime||!holgerFractureAudience(t)||
   !pubRemark.hidden||dialogueIsPending(t)||document.querySelector('dialog[open]'))return;
 showPubRemark('Holger',fractureLine,t,7,false,{
   nearby:()=>holgerFractureAudience(performance.now()/1000),
   onStart:()=>{holgerFractureShown=true;},
 });
}
function currentTill(t){
 const slot=tillBatches[0];
 return slot&&t>=slot.begin?t-slot.begin:null;
}
const registerBounds=[151,62,15,14];

function clickRegister(x,y){
 if(hallwayVisible()||dartFocus()||playerAsleep()||!hitRegion(registerBounds,x,y))return false;
 openQuestItemDetail('werner-registrierkasse.webp','Werners Registrierkasse','Das Papier ist schon ewig leer.');
 return true;
}

function drawRegister(t){
 const [x,y,w,h]=registerBounds;
 box(x,y+3,w,h-3,'#473930');
 box(x+1,y+1,w-2,10,'#b3ab8d');
 box(x+8,y+1,6,5,'#383137');
 box(x+9,y+2,4,1,'#59515a');
 box(x+2,y+2,4,2,'#766f5f');
 box(x+2,y+6,4,4,'#93896e');
 box(x+1,y+11,w-2,2,'#908771');
 box(x+7,y+11,1,1,'#352f2b');
 for(let row=0;row<2;row++){
   box(x+7,y+7+row*2,2,1,'#e2cb8c');
   box(x+10,y+7+row*2,2,1,'#719694');
   box(x+13,y+7+row*2,1,1,'#ba826e');
 }
 const age=currentTill(t);
 if(age!==null&&age>.34&&age<1.04){
   const drawerY=y+2;
   box(x-3,drawerY+8,15,5,'#493641');
   box(x-2,drawerY+9,13,2,'#272732');
     if(age>.57){
     if(tillBatches[0].type==='schein')box(x+1,drawerY+9,5,1,'#9eae7f');
     else {oval(x+2,drawerY+10,1.5,1,'#cbcad0');oval(x+5,drawerY+10,1.5,1,'#acb1b3');}
   }
 }
}
function drawTillWerner(t){
 const age=currentTill(t);
 if(age===null||state.late)return false;
 const move=Math.max(0,Math.min(1,age/.35,(1.38-age)/.35));
 const y=108-24*move;
 const {type,tender,change}=tillBatches[0];
 const art=registerPoses[type];
 const pose=age>.33&&age<1.10&&art.complete&&art.naturalWidth?art:null;
 sprite(133,y,'Werner',t,pose===null,pose,1);
 if(age>.56&&age<1.30){
   const caption=type==='schein'?mark(tender)+' Schein':tender%500===0?(tender===500?'5-DM-Stück':tender/500+' × 5 DM'):mark(tender);
   label(caption,156,56,'#e8c993',7);
   if(change)label('Rückgeld '+mark(change),156,48,'#dedeb5',7);
 }
 return true;
}
function talkHolger(){
 const seconds=performance.now()/1000-evening.guestStart;
 const extras=seconds>=holgerGagTime?[
   ['Was war am Zigarettenautomaten?',()=>speak('Holger',fractureLine,[['Weiterreden',talkHolger]],
     {onStart:()=>{holgerFractureShown=true;}})]
 ]:[];
 if(wageEnvelopeVisible())extras.push(['Die offene Lohntüte ansehen',inspectHolgerWage]);
 const offer=holgerEscortAction();
 if(offer)extras.unshift(offer);
 talkAtTable('Holger',null,extras);
}
function outdoorPlayerArt(){
 const name=playerName(),boxers=wearsBoxers(name,performance.now()/1000);
 const bare=shirtlessArt[name];
 if(name==='Michael')return michaelStandingArt(characterArt[name],performance.now()/1000);
 if(!bare?.naturalWidth||state.shirtOn&&!boxers)return characterArt[name];
 if(!boxers)return bare;
 const special={Holger:holgerBriefArt,Kai:kaiBriefArt,Raymundo:mundiBriefArt}[name];
 if(special?.naturalWidth)return special;
 const h=bare.naturalHeight;
 return briefSprite(bare,Math.round(h*.49),Math.round(h*.65),h,null,name);
}
function outdoorPlayerOutfit(){
 const name=playerName(),base=outdoorPlayerArt();
 const role=kerbClothing(name);
 const shirt=Boolean(role&&base===characterArt[name]&&base.naturalWidth);
 return {art:shirt?kerbStandingShirt(base,null):base,shirt,leader:role==='leader'};
}
function paintOutdoorKerbDetails(p,{shirt,leader},height,width,face,head=-height){
 if(shirt)drawKerbShirtPrint(1,head+height*.35,Math.min(width*.55,height*.25),face,p);
 if(leader)drawKerbHat(0,head+1,height*.28,p);
}
const outdoorOutfitSources=new WeakMap();
function outdoorPlayerSource(){
 const outfit=outdoorPlayerOutfit();
 const {art,shirt,leader}=outfit;
 if(!art.naturalWidth||!shirt&&!leader)return art.src??art.toDataURL();
 const cache=outdoorOutfitSources.get(art)??new Map();
 if(!cache.has(leader)){
   const canvas=document.createElement('canvas');
   const {naturalWidth:w,naturalHeight:h}=art;
   canvas.width=w;
   canvas.height=h;
   const p=canvas.getContext('2d');
   p.drawImage(art,0,0);
   p.translate(w/2,0);
   if(shirt)drawKerbShirtPrint(1,h*.35,Math.min(w*.55,h*.25),1,p);
   // Retain the established height and foot anchor of the image element.
   if(leader)drawKerbHat(0,h*.118,h*.28,p);
   cache.set(leader,canvas.toDataURL());
   outdoorOutfitSources.set(art,cache);
 }
 return cache.get(leader);
}
function holgerRoundSize(at){
 return 1+roundDrinkers(at,performance.now()/1000).length;
}
function startHolgerRound(at,paid,playerTray=false,key='beer'){
 const count=holgerRoundSize(at);
 const budget=ledger.day===1?apprenticePay:startingCash;
 if(count<2||(!paid&&ledger.holgerSpent+count*drinks.beer.cost>budget))return;
 if(!startOrder(key,at,paid?'cash':'gift',true,count,'beer',paid?playerName():null))return;
 if(paid){
   evening.order.roundGuests=evening.order.roundDrinks.map(({name})=>name).filter(Boolean);
   if(playerTray)evening.order.playerTray=true;
 }else nextHolgerRound=performance.now()/1000-evening.guestStart+56;
 return true;
}
function roundDrinkers(at,t){
 return guestOrderDiners(at,t,false,true);
}
function planRoundGlasses(at,count,t){
 const guests=roundDrinkers(at,t);
 return Array.from({length:count-1},(_,i)=>{
   const guest=guests[i];
   const seat=seating[at].indexOf(guest?.seat);
   return {name:guest?.name,seat,spot:guest?glassFromSeat(guest.seat):roundGlassSpot(at,i+1)};
 });
}
function recordHolgerRound(order){
 const t=performance.now()/1000;
 servedHolgerRound.push(...order.roundDrinks.map((glass,i)=>{
   const pending=servedHolgerRound.filter(previous=>previous.name&&previous.name===glass.name);
   const begin=Math.max(t+2+i*.9,...pending.map(previous=>previous.begin+servingDuration(previous.key)+.35));
   return {...glass,key:order.key,at:order.at,begin};
 }));
}
function advanceRoundGlasses(t){
 const finished=servedHolgerRound.filter(glass=>glass.name&&t>=glass.begin+servingDuration(glass.key));
 for(const glass of finished){
   queueDirtyDish(glass.at,glass.key,glass.seat);
   if(glass.name==='Michael'){
     recordGuestDrink('Michael',18);
     recordGuestFluid('Michael',drinks[glass.key].ml);
   }
 }
 if(finished.length){
   servedHolgerRound=servedHolgerRound.filter(glass=>!finished.includes(glass));
   storeLedger();
 }
}
function roundGuestSip(name,at,t,x,y){
 const glass=servedHolgerRound.find(g=>g.name===name&&g.at===at&&t>=g.begin&&t<g.begin+servingDuration(g.key));
 if(!glass)return null;
 const frame=servingDrinkFrame(glass.key,t-glass.begin);
 return glassSip(glass.key,frame.age,[glass.spot[0]-x,glass.spot[1]-y],frame.level,frame.left);
}
function drawHolgerRound(t){
 if(dartFocus())return;
 for(const glass of servedHolgerRound){
   const [x,y]=glass.spot;
   const frame=servingDrinkFrame(glass.key,t-glass.begin);
   if(!glass.name||!glassIsHeld(frame.age))atTableDepth(glass.at??'regulars',y,()=>drinkSprite(glass.key,x,y,glass.name?glassLevel(frame):1));
 }
}
function hitsRoundGuestGlass(x,y){
 return servedHolgerRound.some(({spot:[gx,gy]})=>x>=gx-2&&x<=gx+6&&y>=gy-2&&y<=gy+10);
}
function holgerAtTable(t){
 if(playerName()==='Holger'||holgerWasEscorted())return false;
 const elapsed=t-evening.guestStart;
 return elapsed>=arrivalDelay({name:'Holger',delay:-holgerApproach.duration})+holgerApproach.duration&&
   (elapsed<holgerTripStart||elapsed>=holgerGagTime);
}
function holgerShirtless(t){
 const outfit=guestWcTrips.get('Holger')?.outfit;
 if(outfit)return outfit.shirtless;
 return wearsBoxers('Holger',t)||(playerName()==='Holger'?!state.shirtOn:
   t<holgerProtestUntil||personAlcohol('Holger',t)>=holgerShirtLevel);
}
function holgerShirtOff(t){
 return holgerAtTable(t)&&holgerShirtless(t);
}
function resumeHolgerClothing({t,end}){
 const elapsed=end-t;
 if(holgerProtestUntil>t)holgerProtestUntil+=elapsed;
 if(holgerBoxersUntil>t)holgerBoxersUntil+=elapsed;
}
const sockTableSpot=[170,214];
const sockLissySpot=[187,225];
function advanceSockScene(t){
 if(sockScene){
   const scene=sockScene;
   if(t>=scene.end){sockScene=null;return;}
   if(t>=scene.pull&&!scene.scolded){
     scene.scolded=true;
     if(state.room==='ground')showPubRemark('Lissy','Du Sau!',t,3.2);
   }
   return;
 }
 const playerHolger=playerName()==='Holger';
 const holgerReady=playerHolger?readyAt('regulars'):holgerAtTable(t)&&!hasGuestWcTrip('Holger')&&!eggGuestPosition('Holger',t);
 if(sockSceneDone||state.room!=='ground'||hallwayVisible()||dartFocus()||!holgerReady||
   onlineGuest()?.role==='Holger'||t-evening.guestStart<12||document.querySelector('dialog[open]')||
   wernerStory||phoneActor('Lissy')||evening.order?.name==='Lissy'||cleanupJob?.name==='Lissy')return;
 const home=state.late?serviceShop:[80,130];
 const path=walkPlan([home,...route(state.late?'server':'kitchen','regulars').map(id=>nodes[id]),sockLissySpot],74);
 const approach=t+3.5;
 const pull=approach+path.duration+.26;
 const dressed=pull+1.1;
 const descend=dressed+.65;
 const end=descend+1.05+path.duration;
 sockScene={start:t,approach,path,pull,dressed,descend,end,scolded:false};
 sockSceneDone=true;
 showPubRemark('Holger','Guckt emol her!',t,3,true);
}
function drawSockHolger(t){
 const {start,pull,descend}=sockScene;
 if(t>=descend+1.05)return false;
 const climbing=smooth((t-start)/1.05);
 const lowering=smooth((t-descend)/1.05);
 const top=climbing-lowering;
 const [x,y]=holgerSeat.map((v,i)=>mix(v,sockTableSpot[i],top));
 const jump=Math.sin(Math.PI*top)*4;
 const feet=y-jump;
 if(t<start+1.05||t>=descend)sprite(x,feet,'Holger',t,false,shirtlessArt.Holger,1);
 else atActorDepth(feet,()=>drawSockHolgerTurn(t,x,feet));
 atActorDepth(y-jump,()=>{
   const height=spriteHeight('Holger');
   if(t>=start+1.05&&t<pull+.48)drawSockProp(t,x,feet,height);
   label('Holger',x,feet-height-5,'#f1c890',7);
 });
 return true;
}
function drawSockHolgerTurn(t,x,feet){
 const {pull,dressed}=sockScene;
 // The sprite is already facing away when Lissy takes the sock.
 const turn=smooth((t-pull+.42)/.42)*(1-smooth((t-dressed-.17)/.43));
 const angle=Math.PI*turn;
 const back=turn>=.5;
 const art=shirtlessArt.Holger;
 if(!art.complete||!art.naturalWidth)return;
 if(back&&(!verticalBareSeatArt.complete||!verticalBareSeatArt.naturalWidth)){
   sprite(x,feet,'Holger',t,false,art,-1);
   return;
 }
 const height=spriteHeight('Holger');
 const scale=height/108;
 const width=art.naturalWidth*scale;
 const dressedArt=holgerInBriefs(art,null)??briefSprite(art,52,67,108);
 const waist=51;
 oval(x,feet,9,3,'#2b252999');
 registerPerson('Holger',x,feet,width,height);
 ctx.save();
 ctx.translate(x,feet-height);
 ctx.scale(.28+.72*Math.abs(Math.cos(angle)),1);
 ctx.imageSmoothingEnabled=false;
 if(back){
   const column=seatedRoles.indexOf('Holger')*verticalSeatTileWidth;
   ctx.drawImage(verticalBareSeatArt,column,108,verticalSeatTileWidth,61,-width*.69,0,width*1.38,waist*scale+.2);
 }else ctx.drawImage(art,0,0,art.naturalWidth,waist,-width/2,0,width,waist*scale+.2);
 ctx.drawImage(dressedArt,0,waist,art.naturalWidth,108-waist,
   -width/2,waist*scale,width,(108-waist)*scale);
 ctx.restore();
}
function drawSockProp(t,x,feet,height){
 const p=smooth((t-sockScene.pull)/.48);
 const sx=mix(x,sockLissySpot[0]-5,p);
 const sy=mix(feet-height*.50,sockLissySpot[1]-25,p)-2*Math.sin(p*Math.PI);
 box(sx-1,sy,4,6,'#e7dfd0');
 box(sx-2,sy+5,5,2,'#e7dfd0');
 box(sx-1,sy,4,1,'#b65d52');
}
function drawSockLissy(t){
 const {approach,path,pull,descend}=sockScene;
 const returning=t>=descend;
 const progress=returning?1-limit((t-descend)/path.duration):limit((t-approach)/path.duration);
 const [x,y]=along(path,progress);
 const [nextX]=along(path,limit(progress+(returning?-.035:.035)));
 sprite(x,y,'Lissy',t,progress>0&&progress<1,null,Math.sign(nextX-x)||-1);
 if(t>=pull-.18&&t<pull+.48)atActorDepth(y,()=>{
   const reach=smooth((t-pull+.18)/.18)-smooth((t-pull)/.48);
   const [hx,hy]=sockTableSpot;
   armMotion(x-3,y-28,mix(x-5,hx+4,reach),mix(y-25,hy-18,reach),'#384c68','#c18b72',spriteHeight('Lissy'));
 });
}
function holgerProtests(t){
 const isPlayer=playerName()==='Holger';
 if(isPlayer?!state.shirtOn:holgerShirtOff(t)){
   holgerProtestUntil=holgerBoxersUntil=t+22;
   wernerCopyPending=t+1.15;
   return 'Holger zieht aus Protest seine Hose aus.';
 }
 if(isPlayer){
   state.shirtOn=false;
   refreshClothes();
   storeLedger();
 }else holgerProtestUntil=t+22;
 return 'Holger zieht aus Protest sein T-Shirt aus.';
}
function advanceWernerCopy(t){
 if(onlineSession&&state.late)return;
 if(wernerCopyScene){
   const scene=wernerCopyScene;
   if(t>=scene.end){wernerCopyScene=null;return;}
   if(!scene.masked&&t>=scene.arrival){
     scene.masked=true;
     state.maskUntil=Math.max(state.maskUntil,scene.leave);
   }
   if(!scene.revealed&&t>=scene.reveal){
     scene.revealed=true;
     wernerCopyUntil=scene.leave;
     wernerShirtUntil=Math.max(wernerShirtUntil,scene.leave);
     prepareRoomAudio();
     playRoomSound('./werner-lachen.wav',0,1.10);
     showPubRemark('Werner','Hahaha! Das kann ich auch!',t,4.5);
   }
   return;
 }
 if(!wernerCopyPending||t<wernerCopyPending)return;
 if(t>=holgerBoxersUntil){wernerCopyPending=0;return;}
 if(state.room!=='ground'||evening.order||cleanupJob||corner.delivery||currentTill(t)!==null||
   nightProgress.beerStart!==null||dartFocus()||state.late&&!wernerAtTv(t))return;
 const player=playerName()==='Holger'?tableTalkPlayer(t):null;
 if(playerName()==='Holger'&&!player)return;
 const table=player?.table??'regulars';
 const [hx,hy]=player?.pos??holgerSeat;
 const stop=[hx+15,hy+9];
 const start=state.late?tvSeat.pos:serviceShop;
 const from=state.late?'chair':'server';
 const points=[start,...route(from,table).map(id=>nodes[id]),stop];
 const path=walkPlan(points,84);
 const arrival=t+path.duration;
 const leave=arrival+5.4;
 wernerCopyPending=0;
 wernerCopyScene={path,start:t,arrival,stop,reveal:arrival+.85,leave,end:leave+path.duration,
   masked:false,revealed:false};
}
function drawWernerCopy(t){
 const scene=wernerCopyScene;
 if(!scene)return false;
 const {path,start,arrival,stop,leave}=scene;
 const walking=t<arrival||t>=leave;
 const returning=t>=leave;
 const progress=returning?1-limit((t-leave)/path.duration):limit((t-start)/path.duration);
 const pos=walking?along(path,progress):stop;
 const next=along(path,limit(progress+(returning?-.035:.035)));
 const face=walking?Math.sign(next[0]-pos[0])||1:-1;
 sprite(...pos,'Werner',t,walking,null,face);
 return true;
}
const actorSkinCache=new Map();
function readActorSkin(name){
 if(actorSkinCache.has(name))return actorSkinCache.get(name);
 const werner=name==='Werner';
 const image=werner?characterArt.Werner:shirtlessArt[name];
 if(!image?.complete||!image.naturalWidth)return null;
 // Sample the actor's chest or arm so the legs match the existing sprite.
 const [x,y,width,height]=werner?[3,20,10,22]:name==='Holger'?[9,27,22,22]:
   [Math.floor(image.naturalWidth*.30),Math.floor(image.naturalHeight*.29),
     Math.floor(image.naturalWidth*.40),Math.floor(image.naturalHeight*.15)];
 const classic=werner||name==='Holger';
 const canvas=document.createElement('canvas');
 canvas.width=width;
 canvas.height=height;
 const paint=canvas.getContext('2d',{willReadFrequently:true});
 if(!paint)return null;
 paint.drawImage(image,x,y,width,height,0,0,width,height);
 const {data}=paint.getImageData(0,0,width,height);
 const rows=[];
 for(let row=0;row<height;row++){
   const pixels=[];
   for(let col=0;col<width;col++){
     const i=(row*width+col)*4;
     const [r,g,b,a]=data.subarray(i,i+4);
     if(a>=220&&r-b>(classic?36:24)&&r-g>(classic?24:12)&&g-b>(classic?18:8))pixels.push([r,g,b]);
   }
   if(pixels.length)rows.push(pixels);
 }
 const brightness=([r,g,b])=>r+2*g+b;
 const palette=rows.flat().sort((a,b)=>brightness(a)-brightness(b));
 if(!palette.length)return null;
 const skin={rows,palette};
 actorSkinCache.set(name,skin);
 return skin;
}
function actorSkinPixel(skin,u,v,light){
 const shade=skin.palette[Math.round((.05+.9*limit(light))*(skin.palette.length-1))];
 const row=skin.rows[Math.round(limit(v)*(skin.rows.length-1))];
 const texture=row[Math.round(limit(u)*(row.length-1))];
 return shade.map((channel,i)=>Math.round(channel*.78+texture[i]*.22));
}
function holgerInBriefs(art,cell){
 if(!holgerBriefArt.complete||!holgerBriefArt.naturalWidth)return null;
 if(art===shirtlessArt.Holger&&!cell)return holgerBriefArt;
 if(art!==holgerSmoking||!cell)return null;
 const [x,y,width,height]=cell;
 const key=x+'/'+y;
 if(holgerBriefFrames.has(key))return holgerBriefFrames.get(key);
 const copy=document.createElement('canvas');
 copy.width=art.naturalWidth;copy.height=art.naturalHeight;
 const paint=copy.getContext('2d');
 if(!paint)return null;
 const waist=52,handBottom=68;
 const offset=x+Math.round((width-40)/2);
 paint.drawImage(art,x,y,width,waist,x,y,width,waist);
 paint.drawImage(holgerBriefArt,8,waist,24,handBottom-waist,offset+8,y+waist,24,handBottom-waist);
 paint.drawImage(holgerBriefArt,0,handBottom,40,height-handBottom,offset,y+handBottom,40,height-handBottom);
 // The standing briefs sprite has both hands down, the smoking frame has one hand raised.
 paint.drawImage(art,x,y+waist,11,handBottom-waist,x,y+waist,11,handBottom-waist);
 holgerBriefFrames.set(key,copy);
 return copy;
}
const briefSpriteCache=new WeakMap();
function briefSprite(art,start,hem,tileHeight,columns=null,name='Holger'){
 const [left,right]=columns??[0,art.naturalWidth??art.width];
 const key=[name,start,hem,tileHeight,left,right].join('/');
 const variants=briefSpriteCache.get(art)??new Map();
 if(variants.has(key))return variants.get(key);
 const skin=readActorSkin(name);
 if(!skin)return art;
 const copy=document.createElement('canvas');
 copy.width=art.naturalWidth??art.width;
 copy.height=art.naturalHeight??art.height;
 const paint=copy.getContext('2d',{willReadFrequently:true});
 if(!paint||!copy.width||!copy.height)return art;
 paint.drawImage(art,0,0);
 const image=paint.getImageData(0,0,copy.width,copy.height);
 const pixels=image.data;
 const original=new Uint8ClampedArray(pixels);
 const garment=(x,y)=>{
   if(x<left||x>=right)return false;
   const i=(y*copy.width+x)*4;
   return original[i+3]&&!(original[i]-original[i+2]>36&&original[i]-original[i+1]>24&&original[i+1]-original[i+2]>18);
 };
 for(let y=0;y<copy.height;y++){
   const row=y%tileHeight;
   if(row<start)continue;
   const fabric=[];
   for(let x=left;x<right;x++)if(garment(x,y))fabric.push(x);
   if(!fabric.length)continue;
   const first=fabric[0],last=fabric.at(-1),center=(first+last)/2;
   const width=Math.max(1,(last-first)/2);
   const rise=(row-start)/Math.max(1,hem-start);
   const runs=[];
   for(const x of fabric){
     if(!runs.length||x>runs.at(-1).at(-1)+1)runs.push([]);
     runs.at(-1).push(x);
   }
   for(const run of runs){
     const length=run.length;
     for(const [offset,x] of run.entries()){
       const i=(y*copy.width+x)*4;
       const shade=Math.round((pixels[i]+pixels[i+1]+pixels[i+2])/18)*6;
       const side=Math.abs(x-center)/width;
       if(rise<1&&side<=Math.min(1,1.43-rise*1.22)){
         const white=rise<.18?242:Math.min(249,202+Math.round(shade*.44)+(x%3===0?0:8));
         pixels.set([white,white-3,white-10],i);
       }else{
         const edge=Math.min(offset,length-1-offset);
         const lowerLeg=start>20&&row>=tileHeight*.72&&row<tileHeight*.96;
         const inset=lowerLeg&&length>=8?Math.min(2,Math.floor(length*.15)):0;
         if(edge<inset){
           pixels[i+3]=0;
           continue;
         }
         const across=(offset+.5)/length;
         const down=(row-start)/Math.max(1,tileHeight-start-1);
         const knee=Math.max(0,1-Math.abs(down-.49)*7);
         const form=Math.sin(Math.PI*across)*.64+.10+knee*.12-down*.08;
         const sampleX=x<center?across*.42:.54+across*.42;
         pixels.set(actorSkinPixel(skin,sampleX,down,form),i);
       }
     }
   }
 }
 paint.putImageData(image,0,0);
 copy.wernerPose=art.wernerPose;
 variants.set(key,copy);
 briefSpriteCache.set(art,variants);
 return copy;
}
function drawHolgerSmoking(t,begin,shirtless,face,seat=null){
 const age=t-begin;
 if(age<0||age>5.8||!holgerSmoking.complete||!holgerSmoking.naturalWidth)return false;
 const atMouth=age>=.38&&age<1.48||age>=3.12&&age<4.14;
 const frameWidth=48,frameHeight=108;
 const cell=[atMouth?frameWidth:0,shirtless||wearsBoxers('Holger',t)?frameHeight:0,frameWidth,frameHeight];
 drawCharacter(holgerSmoking,0,0,spriteHeight('Holger'),t,false,face,cell,false,'Holger',null,seat);
 if(atMouth)return true;
 const exhale=age>=4.14?age-4.14:age>=1.48?age-1.48:-1;
 atActorDepth(seat?seatedFootOffset(spriteHeight('Holger')):0,()=>{
   for(let i=0;i<6;i++){
     const rise=exhale*12-i*2.6;
     if(rise<0||rise>19)continue;
     const opacity=.46*(1-rise/19);
     oval(face*(3+rise*.32),(seat?-17:-33)-rise,1+rise*.09,1.2,'rgba(214,204,193,'+opacity+')');
   }
 });
 return true;
}
function initPubDetails(){
 holgerOut=walkPlan([holgerSeat,nodes.regulars,...route('regulars','foe').map(id=>nodes[id])],57);
 holgerHome=walkPlan([...holgerOut.points].reverse().map(item=>item.pos),55);
 holgerGagTime=holgerTripStart+holgerOut.duration+1.5+holgerHome.duration;
 holgerApproach=walkPlan([nodes.foyer,...route('foyer','regulars').map(id=>nodes[id]),holgerSeat],62);
}
function drawHolger(t){
 if(playerName()==='Holger'||holgerWasEscorted()||hasGuestWcTrip('Holger'))return;
 if(sockScene&&drawSockHolger(t))return;
 if(drawEggGuest('Holger',t))return;
 const seconds=t-evening.guestStart;
 const arrival=seconds-arrivalDelay({name:'Holger',delay:-holgerApproach.duration});
 if(arrival<holgerApproach.duration){
   if(arrival>=0)sprite(...along(holgerApproach,arrival/holgerApproach.duration),'Holger',t,true);
   return;
 }
 const elapsed=seconds-holgerTripStart;
 let pos=holgerSeat;
 let moving=false;
 if(elapsed>=0&&elapsed<holgerOut.duration){
   pos=along(holgerOut,elapsed/holgerOut.duration);moving=true;
 }else if(elapsed>=holgerOut.duration&&elapsed<holgerOut.duration+1.5){
   pos=nodes.foe;
 }else if(elapsed>=holgerOut.duration+1.5&&seconds<holgerGagTime){
   pos=along(holgerHome,(elapsed-holgerOut.duration-1.5)/holgerHome.duration);moving=true;
 }
 const [x,y]=pos;
 const seat=pos===holgerSeat?seating.regulars[2]:null;
 const strip=seat&&holgerShirtOff(t);
 const smokePhase=(seconds+6)%19;
 const group=evening.group;
 const straw=seat&&group?.at==='regulars'?group.pulse?.guests.indexOf('Holger')??-1:-1;
 if(straw>=0&&machineSipProgress(t,group.pulse)>0){
   drawMachineSip(x,y,'Holger',t,group.at,group.pulse,straw+Number(!group.automatic));
   return;
 }
 const arm=seat?guestOrderPose('Holger',t,seat,x,y)??roundGuestSip('Holger','regulars',t,x,y)??smokingPose(smokePhase,8,strip):null;
 ctx.save();
 ctx.translate(x+(moving?Math.sin(t*6)*2.3:0),y);
 const face=seat||moving&&elapsed>=holgerOut.duration?-1:1;
 sprite(0,0,'Holger',t,moving,strip?shirtlessArt.Holger:null,face,arm,seat);
 ctx.restore();
 const height=spriteHeight('Holger');
 atActorDepth(y+(seat?seatedFootOffset(height):0),()=>label('Holger',x,y-Math.round(height*(seat?.53:1))-6,'#f1c890',7));
}
