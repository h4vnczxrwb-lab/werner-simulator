'use strict';

const mayBoothShotPrice=50,mayBoothBottleMl=750,mayBoothGlassMl=125;
const mayBoothPrizes={
 baer:{cost:10,name:'Plüschbär',icon:'',art:'maifest-plueschbaer.webp'},
 blume:{cost:10,name:'Jahrmarktsblume',icon:'🌼'},
 schraubenzieher:{cost:10,name:'Schraubenzieher',icon:'🪛'},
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

function checkedMayBoothSave(saved){
 const remaining=progressCount(saved?.openSekt);
 return {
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
 if(bank.hits<prize.cost)return;
 bank.hits-=prize.cost;
 bank.prizes[key]++;
 storeLedger();
 refreshMayBoothShop();
 inspectMayBoothPrize(key);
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
   openQuestItemDetail(art,name,'Ein Gewinn von der Schießbude an der Bushalle.');
   return;
 }
 const bank=mayBoothSave();
 if(!bank.openSekt&&!bank.prizes.sekt)return;
 const description=bank.openSekt?
   'Vom Fürst von Rimhorn sind noch '+bank.openSekt+' ml in der geöffneten Flasche.':
   'Eine ungeöffnete Flasche Sekt von der Schießbude an der Bushalle.';
 openQuestItemDetail(art,name,description,[bank.openSekt?'Ein Glas Sekt trinken':'Flasche öffnen',useMayBoothSekt],
   'Grüne Flasche Fürst von Rimhorn mit goldener Folie.');
}
function useMayBoothSekt(){
 if(!gameStarted||playerAsleep()||maxPromilleHomeAvailable())return;
 const bank=mayBoothSave();
 if(bank.openSekt){
   bank.openSekt-=mayBoothGlassMl;
   recordPlayerDrink(27);
   recordPlayerFluid(mayBoothGlassMl);
   progressConsumption('maifest:sekt',mayBoothGlassMl);
 }else{
   if(!bank.prizes.sekt)return;
   bank.prizes.sekt--;
   bank.openSekt=mayBoothBottleMl;
   playActionSound('./glas-abstellen.wav',.5);
 }
 storeLedger();
 if(inventoryDialog.open)renderInventoryItems();
 if(maxPromilleHomeAvailable()){
   if(inventoryDialog.open)inventoryDialog.close();
   if(mayFestDialog.open)mayFestDialog.close();
   updateMaxPromilleHome();
 }else if(bank.openSekt||bank.prizes.sekt)inspectMayBoothPrize('sekt');
 else openQuestItemDetail(mayBoothPrizes.sekt.art,mayBoothPrizes.sekt.name,'Der letzte Schluck ist weg. Die Flasche ist leer.');
}
for(const button of mayBoothBuyButtons)button.addEventListener('click',()=>buyMayBoothShots(Number(button.dataset.shots)));
for(const button of mayBoothPrizeButtons)button.addEventListener('click',()=>redeemMayBoothPrize(button.dataset.prize));
