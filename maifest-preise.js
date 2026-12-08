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

function paintMayPrizeRose(p){
 mayVisitorPixels(p,'#35503b',[[-1,-5,2,21],[-6,1,6,2],[0,6,5,3],[-7,0,3,2]]);
 mayVisitorPixels(p,'#779455',[[0,-5,1,20],[-5,1,4,1],[1,6,4,1]]);
 mayVisitorPixels(p,'#4e2a35',[[-5,-12,10,5],[-4,-14,8,2],[-3,-7,7,3]]);
 mayVisitorPixels(p,'#b64457',[[-4,-12,8,4],[-3,-14,7,3],[-1,-7,4,2]]);
 mayVisitorPixels(p,'#de7480',[[-3,-13,4,2],[1,-10,3,2]]);
 mayVisitorPixels(p,'#873645',[[-1,-11,3,2],[-3,-8,3,1]]);
}

function mayBoothGiftArt(key){
 const canvas=document.createElement('canvas');
 canvas.width=64;canvas.height=80;
 const p=canvas.getContext('2d');
 p.translate(32,40);p.rotate(.48);p.scale(2,2);
 if(key==='blume')paintMayPrizeRose(p);
 else{
   mayVisitorPixels(p,'#51525a',[[-1,-16,2,19],[-2,-16,4,3]]);
   mayVisitorPixels(p,'#d7cabe',[[0,-15,1,16]]);
   mayVisitorPixels(p,'#552f36',[[-4,1,8,16],[-3,0,6,1],[-3,17,6,1]]);
   mayVisitorPixels(p,'#a74e43',[[-3,2,6,14]]);
   mayVisitorPixels(p,'#dc8065',[[-2,3,1,12],[0,3,1,11]]);
 }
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
 return mayFestDialog.open&&mayFestRound?.kind==='booth'&&mayFestUnlocked()&&canVisitVillagePlaces(villagePlaces.bushalle);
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
   'Eine ungeöffnete Flasche Sekt von der Schießbude an der Bushalle.';
 openQuestItemDetail(art,name,description,[bank.openSekt?'Ein Glas Sekt trinken':'Flasche öffnen',useMayBoothSekt],
   'Grüne Flasche Fürst von Rimhorn mit goldener Folie.',null,
   atMayFest()?['Eine Runde Sekt ausgeben',shareMayBoothSekt]:null);
}
function drinkMayBoothGlass(){
 recordPlayerDrink(27);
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
 if(!gameStarted||playerAsleep()||maxPromilleHomeAvailable())return;
 const bank=mayBoothSave();
 if(bank.openSekt){
   bank.openSekt-=mayBoothGlassMl;
   drinkMayBoothGlass();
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
 if(!atMayFest())return;
 const bank=mayBoothSave();
 if(!bank.openSekt){
   if(!bank.prizes.sekt)return;
   bank.prizes.sekt--;
   bank.openSekt=mayBoothBottleMl;
 }
 const glasses=bank.openSekt/mayBoothGlassMl;
 const guests=festivalRoundGuests().slice(0,glasses-1);
 bank.openSekt-=(guests.length+1)*mayBoothGlassMl;
 for(const {name} of guests)changeFestivalRelationship(name,1);
 drinkMayBoothGlass();
 playActionSound('./glas-abstellen.wav',.54);
 if(guests.length&&bank.sharedDay!==ledger.day){
   bank.sharedDay=ledger.day;
   progressAchievement('Eine Runde Sekt am Maifest ausgegeben',5,true,false);
 }else storeLedger();
 if(maxPromilleHomeAvailable()){refreshMayBoothInventory();return;}
 const names=guests.map(({name})=>displayGuestName(name).split(' ')[0]);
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
