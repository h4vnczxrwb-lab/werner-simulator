'use strict';

const mayBoothShotPrice=50,mayBoothBottleMl=750,mayBoothGlassMl=125;
const mayBoothPrizes={
 baer:{name:'Plüschbär',icon:'',art:'maifest-plueschbaer.webp'},
 blume:{name:'Rose',icon:'',art:()=>mayBoothGiftArt('blume')},
 schraubenzieher:{name:'Schraubenzieher',icon:'',art:()=>mayBoothGiftArt('schraubenzieher')},
 sekt:{cost:15,name:'Fürst von Rimhorn',icon:'',art:'maifest-sekt.webp'},
};
const mayBoothShop=document.querySelector('#may-booth-shop');
const mayBoothHud=document.querySelector('#may-booth-hud');
const mayBoothShotCount=document.querySelector('#may-booth-shot-count');
const mayBoothHitCount=document.querySelector('#may-booth-hit-count');
const mayBoothCash=document.querySelector('#may-booth-cash');
const mayBoothBuyButtons=[...mayBoothShop.querySelectorAll('[data-shots]')];
const mayBoothPrizeButtons=[...mayBoothShop.querySelectorAll('[data-prize]')];
const mayBoothBearAsset=new Image();
mayBoothBearAsset.src='./'+mayBoothPrizes.baer.art;
const mayBoothSektAsset=new Image();
mayBoothSektAsset.src='./'+mayBoothPrizes.sekt.art;

const kerbBoothPropsArt=new Image();
kerbBoothPropsArt.src='./kerb-budenrequisiten.webp';

function paintMayPrizeRose(p){
 mayPrizeShape(p,'#3f5b38',[[-1,13],[-.3,-8],[1,-8],[.8,13]]);
 mayPrizeShape(p,'#637a46',[[0,5],[-5,4],[-8,-1],[-3,0],[0,2],[5,-1],[7,0],[4,4]]);
 mayPrizeShape(p,'#52643c',[[-3,-7],[-4,-3],[0,-4],[2,-3],[4,-7]]);
 mayPrizeShape(p,'#6f303c',[[-6,-12],[-4,-15],[0,-14],[4,-15],[6,-12],[4,-8],[1,-5],[-3,-7]]);
 mayPrizeShape(p,'#b74558',[[-5,-12],[-3,-14],[1,-13],[4,-14],[5,-11],[2,-8],[-1,-7],[-4,-9]]);
 mayPrizeShape(p,'#dd7e80',[[-4,-12],[-2,-13],[1,-11],[4,-12],[2,-10],[0,-9],[-2,-11]]);
}
function paintMayPrizeScrewdriver(p){
 // Same red, fluted screwdriver as in the shooting gallery. Its handle
 // crosses the local origin so the sprite can be placed at the grip.
 if(kerbBoothPropsArt.naturalWidth){
   p.drawImage(kerbBoothPropsArt,154,66,12,60,-2.8,-19,5.6,28);
   return;
 }
 mayPrizeShape(p,'#9b9991',[[-1.3,-19],[1.3,-19],[.8,-16],[.8,-5],[-.8,-5],[-.8,-16]]);
 mayPrizeShape(p,'#9f332a',[[-1.6,-6],[1.6,-6],[2.7,-3],[2.7,7],[1.6,9],[-1.6,9],[-2.7,7],[-2.7,-3]]);
 mayPrizeShape(p,'#df7951',[[-1.4,-3],[-.5,-3],[-.5,6],[-1.4,6]]);
}
function mayPrizeShape(p,color,points){
 p.beginPath();
 p.moveTo(...points[0]);
 for(const point of points.slice(1))p.lineTo(...point);
 p.closePath();
 p.fillStyle=color;
 p.fill();
}
function mayBoothGiftArt(key){
 const canvas=document.createElement('canvas');
 canvas.width=64;canvas.height=80;
 const p=canvas.getContext('2d');
 p.translate(32,40);p.rotate(.48);p.scale(2,2);
 if(key==='blume')paintMayPrizeRose(p);
 else paintMayPrizeScrewdriver(p);
 return canvas.toDataURL();
}

function checkedMayBoothSave(saved){
 const remaining=progressCount(saved?.openSekt);
 const orders=Object.fromEntries(Object.keys(festHallMenu).map(key=>
   [key,progressCount(saved?.orders?.[key]??(key==='himbi'?saved?.orders?.candy:undefined))]));
 return {
   festivalDay:progressCount(saved?.festivalDay),orders,
   sharedDay:progressCount(saved?.sharedDay),
   guestPrizeDays:Object.fromEntries(['sekt','baer','blume','schraubenzieher'].map(key=>[key,progressCount(saved?.guestPrizeDays?.[key])])),
   quietDay:Object.fromEntries(['may','kerb'].map(key=>[key,progressCount(saved?.quietDay?.[key])])),
   shots:progressCount(saved?.shots),
   hits:progressCount(saved?.hits),
   prizes:Object.fromEntries(Object.keys(mayBoothPrizes).map(key=>[key,progressCount(saved?.prizes?.[key])])),
   openSekt:remaining<=mayBoothBottleMl&&remaining%mayBoothGlassMl===0?remaining:0,
 };
}
function mayBoothSave(){return ledger.stories.mayBooth;}
function refreshMayBoothShop(){
 const bank=mayBoothSave(),cash=orderCashAvailable();
 mayBoothShotCount.textContent=bank.shots;
 mayBoothHitCount.textContent=bank.hits;
 mayBoothCash.textContent=mark(ledger.cash);
 for(const button of mayBoothBuyButtons)button.disabled=cash<Number(button.dataset.shots)*mayBoothShotPrice;
 for(const button of mayBoothPrizeButtons)button.disabled=bank.hits<mayBoothPrizes[button.dataset.prize].cost;
 if(mayFestRound?.kind==='booth')mayFestRestart.disabled=bank.shots===0;
}
function mayBoothShopAvailable(){
 return mayFestDialog.open&&mayFestRound?.kind==='booth'&&fairgroundVisitAvailable();
}
function buyMayBoothShots(shots){
 if(!mayBoothShopAvailable()||![1,10].includes(shots))return;
 const cost=shots*mayBoothShotPrice;
 if(orderCashAvailable()<cost)return;
 changeCash(-cost);
 mayBoothSave().shots+=shots;
 storeLedger();
 refreshMayBoothShop();
 if(mayFestRound.done||mayFestRound.start===null)
   mayFestStatus.textContent=shots+' Schuss gekauft. '+mayBoothRules(mayFestRound.station);
}
function redeemMayBoothPrize(key){
 if(!mayBoothShopAvailable()||!Object.hasOwn(mayBoothPrizes,key))return;
 const bank=mayBoothSave(),prize=mayBoothPrizes[key];
 if(!prize.cost||bank.hits<prize.cost)return;
 bank.hits-=prize.cost;
 bank.prizes[key]++;
 storeLedger();
 refreshMayBoothShop();
 sayMayBooth(mayBoothPrizeCalls[key]);
 mayFestStatus.textContent=prize.name+' ist im Inventar.';
}
function mayBoothInventoryItems(){
 const bank=mayBoothSave();
 return Object.entries(mayBoothPrizes).flatMap(([key,{name,icon,art}])=>{
   const count=bank.prizes[key]+Number(key==='sekt'&&bank.openSekt>0);
   return count?[[icon,name+(count>1?' ×'+count:''),art,null,()=>inspectMayBoothPrize(key)]]:[];
 });
}
function inspectMayBoothPrize(key){
 const {name,art}=mayBoothPrizes[key];
 if(key!=='sekt'){
   const gift=key!=='baer'&&!mayRace?.running&&festivalContext();
   openQuestItemDetail(art,name,'Ein Gewinn von der Schießbude an der Bushalle.',
     gift?['Verschenken',()=>openFestivalContacts(gift,key)]:null);
   return;
 }
 const bank=mayBoothSave();
 if(!bank.openSekt&&!bank.prizes.sekt)return;
 const description=bank.openSekt?
   'Vom Fürst von Rimhorn sind noch '+bank.openSekt+' ml in der geöffneten Flasche.':
   'Eine ungeöffnete Flasche Sekt von der Schießbude.';
 openQuestItemDetail(art,name,description,[bank.openSekt?'Ein Glas Sekt trinken':'Flasche öffnen',useMayBoothSekt],
   'Grüne Flasche Fürst von Rimhorn mit goldener Folie.',null,
   fairgroundVisitAvailable()?['Eine Runde Sekt ausgeben',shareMayBoothSekt]:null);
}
function drinkMayBoothGlass(){
 recordPlayerDrink(festivalSektAlcohol);
 recordPlayerFluid(mayBoothGlassMl);
 progressConsumption('maifest:sekt',mayBoothGlassMl);
}
function refreshMayBoothInventory(){
 if(inventoryDialog.open)renderInventoryItems();
 if(maxPromilleHomeAvailable()){
   if(inventoryDialog.open)inventoryDialog.close();
   if(mayFestDialog.open)mayFestDialog.close();
   updateMaxPromilleHome();
 }else if(mayBoothSave().openSekt||mayBoothSave().prizes.sekt)inspectMayBoothPrize('sekt');
 else openQuestItemDetail(mayBoothPrizes.sekt.art,mayBoothPrizes.sekt.name,'Der letzte Schluck ist weg. Die Flasche ist leer.');
}
function useMayBoothSekt(){
 if(!gameStarted||playerAsleep()||maxPromilleHomeAvailable()||mayFestSip)return;
 const bank=mayBoothSave();
 if(bank.openSekt){
   bank.openSekt-=mayBoothGlassMl;
   drinkMayBoothGlass();
   if(fairgroundVisitAvailable()){
     if(inventoryDialog.open)inventoryDialog.close();
     beginMayFestSip('sekt');
     storeLedger();
     if(maxPromilleHomeAvailable())updateMaxPromilleHome();
     return;
   }
 }else{
   if(!bank.prizes.sekt)return;
   bank.prizes.sekt--;
   bank.openSekt=mayBoothBottleMl;
   playActionSound('./glas-abstellen.wav',.5);
 }
 storeLedger();
 refreshMayBoothInventory();
}
function shareMayBoothSekt(){
 if(!fairgroundVisitAvailable()||mayFestSip||maxPromilleHomeAvailable())return;
 const venue=atKerbYardFair()?'kerb':'may';
 const bank=mayBoothSave();
 if(!bank.openSekt){
   if(!bank.prizes.sekt)return;
   bank.prizes.sekt--;
   bank.openSekt=mayBoothBottleMl;
 }
 const glasses=bank.openSekt/mayBoothGlassMl;
 const visible=venue==='kerb'?kerbFairVisibleGuests:mayVisibleGuests;
 const guests=[...new Map(visible.filter(guest=>!guest.name&&!guest.playing&&!guest.prize)
   .map(guest=>[guest.sprite,guest])).values()].slice(0,glasses-1);
 bank.openSekt-=(guests.length+1)*mayBoothGlassMl;
 for(const {sprite} of guests){
   const {name}=kerbGuests[sprite];
   changeFestivalRelationship(name,1);
 }
 beginFestivalToast(venue,null,guests,performance.now(),guests.length);
 drinkMayBoothGlass();
 if(inventoryDialog.open)inventoryDialog.close();
 beginMayFestSip('sekt');
 playActionSound('./glas-abstellen.wav',.54);
 if(guests.length&&bank.sharedDay!==ledger.day){
   bank.sharedDay=ledger.day;
   progressAchievement(venue==='kerb'?'Eine Runde Sekt an der Kerb ausgegeben':'Eine Runde Sekt am Maifest ausgegeben',5,true,false);
 }else storeLedger();
 if(maxPromilleHomeAvailable()){updateMaxPromilleHome();return;}
 const names=guests.map(({sprite})=>displayGuestName(kerbGuests[sprite].name).split(' ')[0]);
 const lastName=names.pop();
 const recipients=names.length?names.join(', ')+' und '+lastName:lastName;
 const words=recipients?'Ein Glas für dich, je eins für '+recipients+'.':
   'Das letzte Glas hast du dir selbst eingeschenkt.';
 const report=words+(bank.openSekt?' Noch '+bank.openSekt+' ml in der Flasche.':' Die Flasche ist leer.');
 if(inventoryDialog.open){
   renderInventoryItems();
   const feedback=document.querySelector('#inventory-feedback');
   feedback.textContent=report;
   feedback.hidden=false;
 }else if(mayCartDialog.open){
   if(mayCartParty)sayAtMayCart(report);
   else mayCartText.textContent=report;
 }else if(mayFestDialog.open)mayFestStatus.textContent=report;
 else{
   villageSpeech.hidden=false;
   villageSpeaker.textContent=playerName();
   villageDialogue.textContent=report;
 }
}
for(const button of mayBoothBuyButtons)button.addEventListener('click',()=>buyMayBoothShots(Number(button.dataset.shots)));
for(const button of mayBoothPrizeButtons)button.addEventListener('click',()=>redeemMayBoothPrize(button.dataset.prize));
