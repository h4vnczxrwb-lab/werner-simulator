'use strict';

const asbachCapacity=3000;
const asbachServing=40;
const asbachMachineFill=200;
const asbachQuestThreshold=120;
const asbachOrderThreshold=240;
const asbachRewardCash=800;
const asbachRewardXp=12;
let supplierCallUntil=0;

function checkedAsbachStock(saved,day){
 const phase=['schluessel','flasche','erledigt'].includes(saved?.phase)?saved.phase:null;
 const ordered=phase==='erledigt'&&Number.isSafeInteger(saved?.ordered)&&saved.ordered>=1&&saved.ordered<=day?saved.ordered:0;
 const validMl=Number.isSafeInteger(saved?.ml)&&saved.ml>=0&&saved.ml<=asbachCapacity;
 const delivered=ordered>0&&ordered<day;
 return {
   ml:delivered?asbachCapacity:validMl?saved.ml:360,phase,ordered:delivered?0:ordered,
   hinted:saved?.hinted===true,told:ordered===day&&saved?.told===true,
 };
}
function asbachAmount(key,fill='asbach'){
 return key==='asbach'?asbachServing:key==='machine'&&fill==='asbach'?asbachMachineFill:0;
}
function asbachAvailable(){
 const cornerOrder=corner.delivery;
 const reserved=cornerOrder&&!cornerOrder.served?cornerOrder.items.reduce((total,key)=>total+asbachAmount(key),0):0;
 const order=evening.order;
 const preparing=order&&order.phase!=='return'?order.asbachMl??0:0;
 return Math.max(0,ledger.asbach.ml-reserved-preparing);
}
function asbachSoldOut(){return asbachAvailable()<asbachServing;}
function orderAsbachSupply(){
 const supply=ledger.asbach;
 if(supply.phase==='erledigt'&&supply.ml<=asbachOrderThreshold&&!supply.ordered)supply.ordered=ledger.day;
}
function useAsbachStock(amount){
 if(!amount)return;
 ledger.asbach.ml=Math.max(0,ledger.asbach.ml-amount);
 orderAsbachSupply();
}
function asbachBottleLevel(t){
 const order=evening.order;
 const pouring=order&&['prep','carry'].includes(order.phase)?
   limit(((t-order.begin-.62)/order.prep-.23)/.25):0;
 return Math.max(0,ledger.asbach.ml-(order?.asbachMl??0)*pouring)/asbachCapacity;
}
function asbachSportTip(){
 return 'Der Asbach geht mir aus. Bergab zum Sportplatz. Die Garage ist links am Sportheim. Unter dem linken Torpfosten liegt der Schlüssel. Im Regal steht noch ’ne Drei-Liter-Flasche.';
}
function asbachStockStatus(){
 const supply=ledger.asbach;
 const hint=supply.ordered?' Der Getränkehändler bringt morgen eine volle Flasche.':'';
 speak(host(),'Asbach im Spender · '+supply.ml+' von '+asbachCapacity+' ml.'+hint,counterActions);
 actionsMenu.open=true;
}
function asbachCounterActions(){
 const {ml,phase}=ledger.asbach;
 const options=[['Asbach-Vorrat ansehen',asbachStockStatus]];
 if(phase==='flasche'&&!personAsleep('Werner'))options.unshift(['Werner die Drei-Liter-Flasche bringen',deliverSportAsbach]);
 else if(phase!=='erledigt'&&ml<=asbachQuestThreshold&&!state.late)
   options.unshift(['Werner nach Asbach-Nachschub fragen',askSportAsbach]);
 return options;
}
function askSportAsbach(){
 if(!readyAt('stools')||state.late||ledger.asbach.phase==='erledigt'||ledger.asbach.phase==='flasche')return;
 ledger.asbach.hinted=true;
 storeLedger();
 speak('Werner',asbachSportTip(),counterActions);
 actionsMenu.open=true;
}
function deliverSportAsbach(){
 if(state.room!=='ground'||personAsleep('Werner')||ledger.asbach.phase!=='flasche')return;
 const at=state.late?'chair':'stools';
 if(!readyAt(at)){travel(at,deliverSportAsbach);return;}
 Object.assign(ledger.asbach,{ml:asbachCapacity,phase:'erledigt',ordered:0,told:false});
 changeCash(asbachRewardCash,state.node);
 ledger.wernerMood=Math.min(10,ledger.wernerMood+2);
 progressAchievement('Drei-Liter-Flasche vom Sportheim gebracht',asbachRewardXp,true);
 speak('Werner','Jawohl, die Drei-Liter-Bombe! Ich tausch die Flasche am Spender. Acht Mark für den Weg.',state.late?tvActions:counterActions);
 actionsMenu.open=true;
}
function asbachSupplierCalling(t=performance.now()/1000){return t<supplierCallUntil;}
function resetAsbachSupplierCall(){supplierCallUntil=0;}
function advanceAsbachSupplier(t){
 const supply=ledger.asbach;
 const atBar=state.room==='ground'&&!hallwayVisible()&&!state.late&&!playerAsleep()&&!dartFocus();
 if(!atBar||dialogueIsPending(t)||document.querySelector('dialog[open]'))return;
 if(supply.phase!=='erledigt'&&!supply.hinted&&supply.phase!=='flasche'&&
   supply.ml<=asbachQuestThreshold&&Math.hypot(state.x-nodes.stools[0],state.y-nodes.stools[1])<75){
   showSceneSpeech('Werner',asbachSportTip(),7,{
     nearby:()=>state.room==='ground'&&!hallwayVisible()&&Math.hypot(state.x-nodes.stools[0],state.y-nodes.stools[1])<75,
     onStart:()=>{supply.hinted=true;storeLedger();refreshLocationMenu();},
   });
   return;
 }
 if(supply.ordered!==ledger.day||supply.told||evening.order||cleanupJob||corner.delivery||wernerStory||tapGame||
   nightProgress.beerStart!==null||wernerCopyScene||sockScene||phoneActor('Lissy')||kerbNoteCalling)return;
 supply.told=true;
 supplierCallUntil=t+5.5;
 storeLedger();
 const [x,y]=nodes.phone;
 showSceneSpeech('Werner','Hallo, Getränkehandel? Bring mer morgen ’ne volle Drei-Liter-Flasche Asbach mit. Danke!',5,{
   x:x+6,y:y-38,nearby:()=>state.room==='ground'&&asbachSupplierCalling(),
 });
}
function drawAsbachSupplier(t){
 if(!asbachSupplierCalling(t))return false;
 const [x,y]=nodes.phone;
 const pose=trayPose(t,false,true);
 pose.prop=(hx,hy)=>{box(hx-2,hy-8,3,7,'#34252d');box(hx-3,hy-9,5,2,'#765549');};
 sprite(x+6,y,'Werner',t,false,null,-1,pose);
 return true;
}
