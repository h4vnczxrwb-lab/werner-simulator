'use strict';

const kitchenClosingTime=26*60+30;
const stairliftLine='Wenn es jetzt einen Treppenlift bis nach Hause gäbe …';
let wrongWeizen=null;
let kitchenAnnounced=false,kitchenMenuClosed=false;

function resetLateExtras(){
 wrongWeizen=null;
 kitchenAnnounced=false;
 kitchenMenuClosed=false;
}
function kitchenIsClosed(){
 return evening.minutes>=(kerb.active?29*60+30:kitchenClosingTime);
}
function advanceKitchenClosing(t){
 const closed=kitchenIsClosed();
 if(closed!==kitchenMenuClosed){
   kitchenMenuClosed=closed;
   refreshLocationMenu();
 }
 if(kitchenAnnounced||!closed||evening.minutes>=lastCallFor()||state.room!=='ground'||
   !pubRemark.hidden||evening.order||dartFocus())return;
 kitchenAnnounced=true;
 showPubRemark('Lissy',kerb.active?'Die Küche ist zu. Bratwurst gibt’s noch bis sechs.':'Die Küche ist zu. Wer jetzt noch Pommes will, ist spät dran.',t,5);
}
function canAskLastKitchenPlate(at,needGuest=true){
 return state.seat===at&&readyAt(at)&&kitchenIsClosed()&&evening.minutes<closingTimeFor()&&
   ledger.stories.kitchenDay!==ledger.day&&!evening.order&&!ledger.servings.regulars&&!eggFeast&&
   (!needGuest||cardGroup(at).length>0);
}
function checkedLastChicken(saved,day){
 if(!saved||saved.day!==day||!['share','gift','self'].includes(saved.mode)||!Array.isArray(saved.names))return null;
 const names=[...new Set(saved.names.filter(name=>roles.includes(name)))].slice(0,2);
 if(saved.mode!=='self'&&!names.length)return null;
 return {day,mode:saved.mode,names};
}
function askLastKitchenPlate(at){
 if(!canAskLastKitchenPlate(at))return;
 const names=cardGroup(at).slice(0,2);
 const [first,second]=names;
 const confirm=(mode,people)=>()=>decideLastKitchenPlate(at,{day:ledger.day,mode,names:people});
 showPubRemark(first,'Hier! Ein Hähnchen für mich!',performance.now()/1000,4.5);
 if(second)queuePubReaction(second,'Hier! Ich hab auch noch Hunger.',performance.now()/1000,.4);
 const actions=[
   ['Hähnchen und Pommes teilen',confirm('share',names)],
   ...names.map(name=>['Die Portion '+name+' gönnen',confirm('gift',[name,...names.filter(other=>other!==name)])]),
   ['Die ganze Portion selbst nehmen',confirm('self',names)],
   ['Zurück zum Tisch',()=>tableVisit(at)],
 ];
 villagePubScene('Lissy','Ein Hähnchen mit Pommes hab ich noch. Wie machen wir das?',actions);
 actionsMenu.open=true;
}
function decideLastKitchenPlate(at,choice){
 if(!canAskLastKitchenPlate(at)||choice.day!==ledger.day)return;
 const start=()=>{
   if(!canAskLastKitchenPlate('regulars',false)){
     speak('Lissy','Heute schaff ich keine letzte Portion mehr.',locationActions);
     return;
   }
   if(startOrder('chicken','regulars','gift',false,0,'beer',null,true)){
     evening.order.lastChicken=choice;
     speak('Lissy','Ich bring euch den letzten Teller an den Stammtisch.',locationActions);
   }
 };
 if(at==='regulars')start();
 else travel('regulars',()=>{state.seat='regulars';start();});
}
function lastChickenServedLine({mode,names}){
 if(mode==='share')return 'Hier ist das letzte Hähnchen. Teilt euch die Pommes gerecht!';
 if(mode==='gift')return 'Das letzte Hähnchen mit Pommes geht an '+names[0]+'.';
 return 'Für dich. Das letzte Hähnchen mit Pommes.';
}
function announceLastChickenDelivery(order){
 const choice=order.lastChicken;
 ledger.stories.kitchenDay=ledger.day;
 ledger.stories.lastChicken=choice;
 const t=performance.now()/1000;
 const ask=choice.mode==='gift'?choice.names[1]??cardGroup('regulars').find(name=>name!==choice.names[0]):
   choice.mode==='self'?choice.names[0]:choice.names.at(-1);
 const words=choice.mode==='share'?'Lissy, die Gewürzmischung ist wieder der Hammer. Woher hast du die?':
   'Ich krieg zwar nix ab, aber sag mal, Lissy, woher hast du das Gewürz?';
 if(ask)queuePubReaction(ask,words,t,.9);
 queuePubReaction('Lissy',chickenSecret,t,5.7);
}
function sharedLastChicken(at){
 const choice=ledger.stories.lastChicken;
 return at==='regulars'&&ledger.servings.regulars==='chicken'&&choice?.day===ledger.day&&choice.mode!=='self'?choice:null;
}
function resumeLastChicken(t){
 const choice=sharedLastChicken('regulars');
 if(!choice||eggFeast||state.room!=='ground'||dartFocus()||!(choice.mode==='gift'?[choice.names[0]]:choice.names).some(name=>isHere(name,t)))return;
 beginEggFeast('chicken',choice);
}
function startWrongWeizen(order,t){
 const {key,at}=order;
 if(!drinks[key]?.weizen||at==='stools'||wrongWeizen||ledger.stories.weizenDay===ledger.day||ledger.day%3===2||
   state.seat!==at||!readyAt(at))return;
 const guest=cardGroup(at)[0];
 if(!guest)return;
 const other=key==='colaweizen'?'bananenweizen':'colaweizen';
 ledger.stories.weizenDay=ledger.day;
 wrongWeizen={at,guest,key,other,remarkAt:t+1.25,remarked:false};
}
function weizenMixup(at){
 return wrongWeizen?.at===at&&wrongWeizen.resolvedAt===undefined&&ledger.servings[at]===wrongWeizen.key?wrongWeizen:null;
}
function wrongWeizenLine(scene){
 return scene.other==='colaweizen'?'Warum schmeckt mein Colaweizen nach Banane?':'Seit wann schmeckt mein Bananenweizen nach Cola?';
}
function advanceWrongWeizen(t){
 const scene=wrongWeizen;
 if(!scene)return;
 if(scene.resolvedAt!==undefined){
   if(t-scene.resolvedAt>=6)wrongWeizen=null;
   return;
 }
 if(!weizenMixup(scene.at)){wrongWeizen=null;return;}
 if(!scene.remarked&&t>=scene.remarkAt&&state.seat===scene.at&&readyAt(scene.at)&&pubRemark.hidden){
   scene.remarked=true;
   showPubRemark(scene.guest,wrongWeizenLine(scene),t,5);
 }
}
function showWrongWeizen(at){
 const scene=weizenMixup(at);
 if(!scene||!readyAt(at))return;
 const choices=[
   ['Gläser zurücktauschen',()=>resolveWrongWeizen(at,'swap')],
   ['Beichten, dass ich das Glas vertauscht hab',()=>resolveWrongWeizen(at,'admit')],
 ];
 if(cashAvailable()>=drinks[scene.other].cost)choices.push(['Ein neues Weizen spendieren · '+mark(drinks[scene.other].cost),()=>resolveWrongWeizen(at,'gift')]);
 speak(scene.guest,wrongWeizenLine(scene),choices);
 actionsMenu.open=true;
}
function resolveWrongWeizen(at,choice){
 const scene=weizenMixup(at);
 if(!scene||!readyAt(at))return;
 if(choice==='gift'){
   if(cashAvailable()<drinks[scene.other].cost)return;
   changeCash(-drinks[scene.other].cost,at,host());
   rememberRoundFor([scene.guest]);
   if(isHere(scene.guest,performance.now()/1000))recordGuestDrink(scene.guest,drinks[scene.other].alcohol);
 }
 scene.resolvedAt=performance.now()/1000;
 storeLedger();
 const replies={swap:'Ah, jetzt hab ich wieder meins.',admit:'Hab ich mir doch gedacht. Gib mal her, wir tauschen zurück.',
   gift:'Ein frisches '+drinks[scene.other].name+'? Na, dann sind wir quitt.'};
 speak(scene.guest,replies[choice],locationActions);
}
function drawOtherWeizen(t){
 const scene=wrongWeizen;
 if(!scene||scene.resolvedAt!==undefined&&t-scene.resolvedAt>=6)return;
 const [x,y]=servingGlassSpot(scene.at,ledger.glassSeats[scene.at]);
 atTableDepth(scene.at,y,()=>drinkSprite(scene.resolvedAt===undefined?scene.key:scene.other,x+9,y-2,scene.resolvedAt===undefined?.82:1));
}
function greetFromIdde(){
 const home=ledger.stories.home;
 if(!home||home.name!=='Idde'||home.mentioned||ledger.day!==home.day+1||playerName()==='Idde')return false;
 if(!evening.arrived.includes('Idde')){
   const route=guestRoutes.find(guest=>guest.name==='Idde').plan;
   const doorway=route.points.find(point=>point.pos===nodes.entry).length;
   streetArrivals.set('Idde',performance.now()/1000-route.duration*doorway/route.length);
 }
 home.mentioned=true;
 storeLedger();
 speak('Idde','Wo war ich gestern stehengeblieben? Ach ja, an der Kreuzung …');
 return true;
}
