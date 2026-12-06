'use strict';

const plansForTomorrow=[
 {title:'Videothek',proposal:'Morgen zur Videothek? Ich guck, ob Speed wieder da ist.',reply:'Und? Warst du gestern noch in der Videothek? Ich hab vorm Laden gewartet.',answer:'Beim nächsten Mal leih ich den Film aus.'},
 {title:'PlayStation',proposal:'Morgen bei mir eine Runde PlayStation? Ich hab Ridge Racer da.',reply:'Wo warst du gestern? Ich hatte Ridge Racer schon drin.',answer:'Heute nach der Schule kriegst du deine Revanche.'},
 {title:'Kerb im Nachbarort',proposal:'Fährst du morgen mit zur Kerb im Nachbarort?',reply:'Wo bist du gestern geblieben? Ich hab dich auf der Kerb gesucht.',answer:'Nächstes Mal fahren wir zusammen los.'},
];
const eveningStoryNote=document.querySelector('#evening-story-note');
const wrongCoaster=document.querySelector('#wrong-coaster');
const closingPosition=[137,69];
const tvViewerSeat=makeSeat('hall',302,39,'east','chair');
const flipPanel=document.querySelector('#coaster-game');
const flipView=document.querySelector('#coaster-view');
const flipCtx=flipView.getContext?.('2d');
const flipStatus=document.querySelector('#coaster-status');
const flipButton=document.querySelector('#coaster-flip');
let flips=null;
const eveningScenes={};

const lissyParentNames={
 Holger:'em Seppel',Kai:'em Andreas',Michael:'de Lotte',Raymundo:'de Lupita',
 Tim:'em Leo',Patrick:'em Ronny',Manu:'em Ronny',Toady:'em Gerd',Idde:'de Petra',
};
const lissyGreeting={player:false,michael:false,next:0};

function resetLissyGreeting(){
 Object.assign(lissyGreeting,{player:false,michael:false,next:0});
}
function advanceLissyGreeting(t){
 const here=state.room==='ground'&&!hallwayVisible()&&!dartFocus()&&!playerAsleep()&&!phoneActor('Lissy');
 const lissy=here?sceneSpeechActor('Lissy'):null;
 if(!lissy){
   lissyGreeting.player=false;
   lissyGreeting.michael=false;
   return;
 }
 const role=playerName();
 const distance=sceneSpeechDistance({name:'Lissy'});
 const michael=role==='Michael'?null:sceneSpeechActor('Michael');
 const michaelDistance=michael?Math.hypot(
   (michael.left+michael.right-lissy.left-lissy.right)/2,michael.bottom-lissy.bottom)/camera.scale:Infinity;
 if(distance>41)lissyGreeting.player=false;
 if(michaelDistance>39||distance>78)lissyGreeting.michael=false;
 if(t<lissyGreeting.next||dialogueIsPending(t)||document.querySelector('dialog[open]'))return;
 const target=distance<=28&&!lissyGreeting.player?'player':
   michaelDistance<=25&&distance<=69&&!lissyGreeting.michael&&!personAsleep('Michael',t)?'michael':null;
 if(!target)return;
 const name=target==='player'?role:'Michael';
 const {day,stories}=ledger;
 const history=stories.lissyParents??={};
 const lastDay=history[name];
 const parent=lissyParentNames[name];
 const aboutParent=parent&&(!lastDay||day-lastDay>=4);
 const words='Hi, '+displayGuestName(name)+'! '+(aboutParent?'Wie geht’s '+parent+'?':'Wie gäiders donn?');
 showSceneSpeech('Lissy',words,5,{onStart:()=>{
   lissyGreeting[target]=true;
   lissyGreeting.next=t+45;
   if(aboutParent){
     history[name]=day;
     storeLedger();
   }
 }});
}

function firstVisitPending(){
 return ledger.day===1&&!ledger.stories.introduced;
}
function firstVisitOpening(){
 return 'Du bist das erste Mal in der Kneipe beim Werner. Deine Freunde haben dich eingeladen. '+
   (playerName()==='Holger'?'Deine Eltern wissen, du trinkst keinen Alkohol.':
     'Deine Eltern haben dich gebeten, nicht so viel zu trinken.');
}
function firstVisitAtCounter(){
 if(!firstVisitPending()||!storyChoiceAvailable())return;
 const role=playerName(),name=displayGuestName(role);
 const family=lissyParentNames[role]?.slice(3);
 const relation=role==='Idde'||role==='Raymundo'?'von de ':'vom ';
 const introduction='Gude, ich bin de '+name+(family?', '+relation+family:'')+'. Die Jungs kenn ich schon.';
 openStoryChoice('Lissy','Ei, gude! Die anderen kenn ich alle. Wie heißt du denn?',[
   ['Bei Lissy und Werner vorstellen',()=>{
     placeTim('stools');state.seat='stools';updateCamera(0,true);refresh();
     openStoryChoice(role,introduction,[['Weiter',()=>{
       openStoryChoice('Werner','Gude, '+name+'! Schön, dass du da bist. Was magste trinken?',[
         ['Getränk auswählen',()=>finishIntroduction(true)],['Erst mal nichts, danke',()=>finishIntroduction(false)],
       ]);
     }]]);
   }],
 ]);
}
function finishIntroduction(order){
 ledger.stories.introduced=true;
 storeLedger();
 if(order)drinkMenu('stools',false);
 else bar();
}
function checkedEveningStories(source,day){
 const name=value=>roles.includes(value);
 const validDay=value=>Number.isInteger(value)&&value>=1&&value<=day;
 const plan=source?.plan,deck=source?.deck,home=source?.home,lost=source?.lost;
 const matches=source?.matches??{};
 const lastDart=source?.lastDart;
 return {
   edwin:checkedEdwinQuest(source?.edwin,day),
   lissyAdvice:checkedLissyAdvice(source?.lissyAdvice),
   plan:plan&&name(plan.name)&&validDay(plan.day)&&Number.isInteger(plan.kind)&&Object.hasOwn(plansForTomorrow,plan.kind)
     ?{name:plan.name,day:plan.day,kind:plan.kind,asked:plan.asked===true}:null,
   deck:deck&&validDay(deck.day)&&['corrected','called','gift'].includes(deck.answer)
     ?{day:deck.day,answer:deck.answer,mentioned:deck.mentioned===true}:null,
   home:home&&validDay(home.day)&&(home.name===null||name(home.name))?{day:home.day,name:home.name,mentioned:home.mentioned===true}:null,
   lost:lost&&validDay(lost.day)&&Object.hasOwn(seats,lost.at)&&Object.hasOwn(lostItemNames,lost.item)
     ?{day:lost.day,at:lost.at,item:lost.item,cigarettes:lost.item==='cigarettes'&&Number.isSafeInteger(lost.cigarettes)&&lost.cigarettes>0?lost.cigarettes:0}:null,
   lissyParents:Object.fromEntries(Object.keys(lissyParentNames).filter(person=>validDay(source?.lissyParents?.[person]))
     .map(person=>[person,source.lissyParents[person]])),
   photoClues:Object.fromEntries(['taubenlissy','fassrabatt','marcofoto'].filter(id=>
     ['active','done'].includes(source?.photoClues?.[id])).map(id=>[id,source.photoClues[id]])),
   gralleInvoiceDiscount:source?.gralleInvoiceDiscount===500?500:0,
   gralleBeerDue:source?.gralleBeerDue===true,
   pubFinds:checkedPubFinds(source?.pubFinds,day),
   rewardedFilms:checkedStoryFilmKeys(source?.rewardedFilms),
   seenStoryFilms:checkedSeenStoryFilms(source),
   holgerEscortedDay:source?.holgerEscortedDay===day?day:0,
   fireStationWallet:source?.fireStationWallet===true,
   beerSupply:checkedBeerSupply(source?.beerSupply,day,source?.gralleErrand),
   gralleBriefed:source?.gralleBriefed===true||['fass','erledigt'].includes(source?.gralleErrand),
   gralleErrand:['aufgabe','fass','erledigt'].includes(source?.gralleErrand)?source.gralleErrand:null,
   introduced:source?.introduced===true,
   heardWernerStories:Array.isArray(source?.heardWernerStories)?
     [...new Set(source.heardWernerStories.filter(id=>Number.isInteger(id)&&Object.hasOwn(wernerStories,id)))]:[],
   stammplatz:source?.stammplatz?.day===day&&name(source.stammplatz.friend)&&source.stammplatz.at!=='stools'&&
     Number.isInteger(source.stammplatz.seat)&&seating[source.stammplatz.at]?.[source.stammplatz.seat]?
     {day,at:source.stammplatz.at,seat:source.stammplatz.seat,friend:source.stammplatz.friend}:null,
   stammplatzGreeting:validDay(source?.stammplatzGreeting)?source.stammplatzGreeting:0,
   busyShiftOfferDay:validDay(source?.busyShiftOfferDay)?source.busyShiftOfferDay:0,
   lissyFirstDrinkRemark:source?.lissyFirstDrinkRemark===true,
   knockDay:validDay(source?.knockDay)?source.knockDay:0,
   knockStory:Number.isInteger(source?.knockStory)&&source.knockStory>=0&&source.knockStory<knockStories.length?
     source.knockStory:0,
   flipperEcho:{
     last:Number.isSafeInteger(source?.flipperEcho?.last)&&source.flipperEcho.last>0?source.flipperEcho.last:0,
     free:source?.flipperEcho?.free===true,
     wonDay:validDay(source?.flipperEcho?.wonDay)?source.flipperEcho.wonDay:0,
     told:source?.flipperEcho?.told===true,
   },
   forgotDay:validDay(source?.forgotDay)?source.forgotDay:0,
   coinDay:validDay(source?.coinDay)?source.coinDay:0,
   quizDay:validDay(source?.quizDay)?source.quizDay:0,
   rounds:Object.fromEntries(roles.filter(person=>validDay(source?.rounds?.[person])).map(person=>[person,source.rounds[person]])),
   dartDoubleDay:validDay(source?.dartDoubleDay)?source.dartDoubleDay:0,
   kerbRumor:readKerbRumor(source?.kerbRumor,day),
   villageStories:readVillageStories(source?.villageStories,day),
   pubEvenings:readPubEvenings(source?.pubEvenings,day),
   pubScenes:readPubScenes(source?.pubScenes,day),
   lastDart:lastDart&&validDay(lastDart.day)&&Array.isArray(lastDart.players)&&lastDart.players.length===2&&
     lastDart.players.every(name)&&lastDart.players.includes(lastDart.winner)
     ?{day:lastDart.day,players:lastDart.players,winner:lastDart.winner}:null,
   kitchenDay:validDay(source?.kitchenDay)?source.kitchenDay:0,
   lastChicken:checkedLastChicken(source?.lastChicken,day),
   deckSlip:checkedDeckSlip(source?.deckSlip,day),
   kerbActivities:readKerbActivities(source?.kerbActivities,day),
   gruenewaldComplete:source?.gruenewaldComplete===true,
   kerbPuppet:readKerbPuppet(source?.kerbPuppet,day),
   ellegDecoratedDay:validDay(source?.ellegDecoratedDay)?source.ellegDecoratedDay:0,
   kerbDate:readKerbDate(source?.kerbDate,day),
   kerbNote:readKerbNote(source?.kerbNote,day),
   kerbWingDay:validDay(source?.kerbWingDay)?source.kerbWingDay:0,
   bananaDay:validDay(source?.bananaDay)?source.bananaDay:0,
   iddeWeizenDay:validDay(source?.iddeWeizenDay)?source.iddeWeizenDay:0,
   guestWeizenDay:validDay(source?.guestWeizenDay)?source.guestWeizenDay:0,
   kerbSickDay:validDay(source?.kerbSickDay)?source.kerbSickDay:0,
   coldReturnDay:validDay(source?.coldReturnDay)?source.coldReturnDay:0,
   chestnutStep:['baum','werner','rinne','korken','glanz','fund','griff','montiert','fertig'].includes(source?.chestnutStep)?source.chestnutStep:null,
   chestnutDay:validDay(source?.chestnutDay)?source.chestnutDay:0,
   marioShirtRead:source?.marioShirtRead===true,
   wageUntil:Number.isFinite(source?.wageUntil)?source.wageUntil:0,
   fireBoardRead:source?.fireBoardRead===true,
   yardCarvingSeen:source?.yardCarvingSeen===true,
   haschertMofaSeen:source?.haschertMofaSeen===true,
   lampSpoonDay:validDay(source?.lampSpoonDay)?source.lampSpoonDay:0,
   kegCheckDay:validDay(source?.kegCheckDay)?source.kegCheckDay:0,
   onlineCardResult:Number.isSafeInteger(source?.onlineCardResult)&&source.onlineCardResult>0?source.onlineCardResult:0,
   weizenDay:validDay(source?.weizenDay)?source.weizenDay:0,
   matches:Object.fromEntries(['dart','blasen'].flatMap(kind=>{
     const match=matches[kind];
     return match&&name(match.name)&&validDay(match.day)&&typeof match.won==='boolean'
       ?[[kind,{name:match.name,day:match.day,won:match.won,announced:match.announced===true}]]:[];
   })),
   flipBest:Number.isSafeInteger(source?.flipBest)&&source.flipBest>0?source.flipBest:0,
   cardFlipBest:Number.isSafeInteger(source?.cardFlipBest)&&source.cardFlipBest>0?source.cardFlipBest:0,
 };
}
function resetEveningScenes(){
 Object.assign(eveningScenes,{company:new Map(),last:null,lastSeat:null,closingTalk:0,homeward:false,tvSeated:false,tvSnoozed:false,roundAnnounced:null});
 eveningStoryNote.hidden=true;
 wrongCoaster.hidden=true;
 closeCoasterFlip();
}
function lastRoundOpen(){
 return evening.minutes>=lastCallFor()&&evening.minutes<closingTimeFor();
}
function canFinishEvening(){
 return evening.minutes>=lastCallFor()&&ledger.stories.home?.day!==ledger.day;
}
function isHere(name,t){
 return name&&name!==playerName()&&(name==='Holger'?holgerAtTable(t)&&!hasGuestWcTrip(name)&&!personAsleep(name,t):canJoinTable(name));
}
function companyTonight(t){
 return [...eveningScenes.company].filter(([name])=>isHere(name,t)).sort((a,b)=>b[1]-a[1]).map(([name])=>name);
}
function advanceClosingScene(t){
 const {company,last}=eveningScenes;
 const dt=Math.min(.25,t-(last??t));
 eveningScenes.last=t;
 if(state.room!=='ground'){
   eveningStoryNote.hidden=true;
   return;
 }
 if(state.seat&&readyAt(state.seat)){
   if(Object.hasOwn(seats,state.seat))eveningScenes.lastSeat=state.seat;
   for(const name of cardGroup(state.seat))company.set(name,(company.get(name)??0)+dt);
 }
 const closing=canFinishEvening();
 if(eveningScenes.homeward&&!state.trail.length)eveningScenes.homeward=false;
 eveningStoryNote.hidden=!closing||dartFocus()||Boolean(cardBlow||flips);
 if(closing){
   const title=lastRoundOpen()?'Letzte Runde':'Feierabend';
   document.querySelector('#closing-button').textContent=title;
 }
 const minute=evening.minutes;
 if(!closing||dartFocus()||cardBlow||flips)return;
 const names=companyTonight(t);
 const guest=names[0]??roles.find(name=>isHere(name,t));
 if(lastRoundOpen()&&minute>=lastCallFor()+4&&eveningScenes.closingTalk===0&&guest){
   eveningScenes.closingTalk=1;
   showPubRemark(guest,'Lissy, eins geht noch, oder?',t,4);
 }else if(lastRoundOpen()&&minute>=lastCallFor()+9&&eveningScenes.closingTalk===1){
   eveningScenes.closingTalk=2;
   showPubRemark(names[1]??guest??'Lissy',guest?'Moment, wer schuldet hier wem noch ein Bier?':'Jetzt brauch ich erst mal die Deckel.',t,4);
 }else if(lastRoundOpen()&&minute>=closingTimeFor()-2&&eveningScenes.closingTalk===2&&guest&&ledger.day%3!==0){
   eveningScenes.closingTalk=3;
   showPubRemark(guest,stairliftLine,t,5);
 }
}
function showLastRound(){
 if(state.room!=='ground'||!canFinishEvening()||playerAsleep()||dartFocus()||cardBlow||flips)return;
 const t=performance.now()/1000;
 const choices=[...ellegClosingActions(),...groupPhotoActions()];
 if(storyNight('feierabend')&&lastRoundOpen()&&!pubEvenings().elleg&&playerName()!=='Elleg'&&evening.arrived.includes('Elleg')&&evening.ellegLeaving===null)
   choices.unshift(['Hinhören, was Elleg murmelt',hearEllegClosingLine]);
 const at=Object.hasOwn(seats,state.seat)&&readyAt(state.seat)?state.seat:'stools';
 if(lastRoundOpen()&&!evening.order&&!ledger.servings[at])choices.push(['Letztes Bier · '+mark(drinks.beer.cost),()=>{
   const order=()=>{state.seat=at;if(lastRoundOpen())choosePayment('beer',at,at!=='stools');else showLastRound();};
   if(readyAt(at))order();else travel(at,order);
 }]);
 if(ledger.tab&&cashAvailable())choices.push(['Deckel begleichen',()=>travel('stools',()=>{
   state.seat='stools';settle();
 })]);
 const friends=companyTonight(t);
 const companion=friends[0]??roles.find(name=>isHere(name,t));
 if(pubClosedForNight()){
   if(companion)choices.push(['Mit '+companion+' heimlaufen',()=>finishEveningWith(companion)]);
   choices.push(['Allein heimlaufen',()=>finishEveningWith(null)]);
 }
 speak('Lissy',lastRoundOpen()?'Letzte Runde. Wer läuft nachher mit wem heim?':'Musik ist aus. Macht euch heim!',choices);
 actionsMenu.open=true;
}
function finishEveningWith(name){
 if(!pubClosedForNight()||eveningScenes.homeward||state.room!=='ground'||!canFinishEvening()&&!canLeaveWithIdde(name))return;
 if(evening.order&&evening.order.payment!=='gift'&&evening.order.phase!=='return'){
   speak(playerName(),'Ich warte noch auf meine Bestellung.',[['Zur letzten Runde',showLastRound]]);
   return;
 }
 if(mustUseWc())return;
 if(evening.minutes>=closingTimeFor()){
   stopStereo();
   nightProgress.closed=true;
 }
 eveningScenes.homeward=true;
 const lastSeat=state.seat??eveningScenes.lastSeat;
 leavePub(()=>{
   ledger.stories.home={day:ledger.day,name,mentioned:false};
   recordForgottenItem(lastSeat);
   storeLedger();
   const line=name==='Idde'?iddeHomeLine+' Aber bis zur Kreuzung erzähl ich dir die Geschichte noch fertig.':
     name==='Holger'?'Wart am Zigarettenautomaten. Da fass ich diesmal nix mehr an.':
     name?'Komm, wir laufen zusammen. Ich hätt da noch eine Geschichte.':'Na dann. Bis morgen beim Werner.';
   const back=forgottenReturnActions();
   const note=back.length?' Wart mal, ich hab meine '+lostItemNames[ledger.stories.lost.item]+' liegen lassen.':'';
   speak(name??playerName(),line+note,[...back,['Nächster Abend',startHomeDream]]);
   actionsMenu.open=true;
 },name);
}
function canLeaveWithIdde(name,t=performance.now()/1000){
 return pubClosedForNight()&&name==='Idde'&&evening.leaving&&state.node==='entry'&&
   t<evening.leaving.leaveAt&&ledger.stories.home?.day!==ledger.day;
}
function lissyAtStereo(){
 return state.room==='ground'&&evening.minutes>=closingTimeFor()-3&&evening.minutes<=closingTimeFor()+2&&
   !evening.order&&!cleanupJob&&!sockScene&&!phoneActor('Lissy');
}
function offerWrongCoaster(){
 if(!readyAt('stools')||ledger.day%3!==1||ledger.stories.deck?.day===ledger.day||playerName()==='Toady')return;
 wrongCoaster.hidden=false;
 deckSlipPanel.hidden=true;
 const actions=[['Werner, da steht Toady drauf',()=>resolveWrongCoaster('corrected')]];
 if(isHere('Toady',performance.now()/1000))actions.push(['Toady dazurufen',()=>resolveWrongCoaster('called')]);
 if(cashAvailable()>=drinks.beer.cost)actions.push(['Toady ein Bier spendieren · '+mark(drinks.beer.cost),()=>resolveWrongCoaster('gift')]);
 actions.push(['Zurück zum Tresen',()=>{wrongCoaster.hidden=true;bar();}]);
 villagePubScene(host(),'Hier ist dein Deckel. Zwölf Striche, zähl nach.',actions);
 actionsMenu.open=true;
}
function resolveWrongCoaster(answer){
 if(!readyAt('stools')||wrongCoaster.hidden||ledger.stories.deck?.day===ledger.day)return;
 if(answer==='gift'){
   if(cashAvailable()<drinks.beer.cost)return;
   changeCash(-drinks.beer.cost,'stools',host());
   rememberRoundFor(['Toady']);
   if(isHere('Toady',performance.now()/1000))recordGuestDrink('Toady',32);
 }
 ledger.stories.deck={day:ledger.day,answer,mentioned:false};
 wrongCoaster.hidden=true;
 storeLedger();
 if(answer==='called')speak('Toady','Ei, das ist meiner. Bei zwölf Strichen hör ich auf zu zählen.',locationActions);
 else speak(host(),answer==='gift'?'Ein Bier für den Toady. Den großen Deckel darf er trotzdem behalten.':'Ach, der Toady. Zeig her, du Nabb, deiner liegt hier.',locationActions);
}
function tomorrowOptions(at){
 if(!readyAt(at)||state.seat!==at||!cardGroup(at).length||ledger.stories.plan?.day===ledger.day||
   ledger.stories.plan&&!ledger.stories.plan.asked&&ledger.day-ledger.stories.plan.day<=1)return [];
 return [['Was machen wir morgen?',()=>talkAboutTomorrow(at)]];
}
function talkAboutTomorrow(at){
 if(!tomorrowOptions(at).length)return;
 const names=cardGroup(at);
 const name=names[(ledger.day-1)%names.length];
 const kind=(ledger.day-1)%plansForTomorrow.length;
 const plan=plansForTomorrow[kind];
 speak(name,plan.proposal,[
   ['Zusagen · '+plan.title,()=>{
     if(!tomorrowOptions(at).length)return;
     ledger.stories.plan={name,kind,day:ledger.day,asked:false};
     storeLedger();
     speak(name,'Abgemacht. Ich zähl auf dich.',locationActions);
   }],
   ['Mal schauen',()=>speak(playerName(),'Mal schauen, wie lang’s heut noch geht.',locationActions)],
 ]);
}
function advanceStoryFollowup(t){
 if(state.room!=='ground'||state.trail.length||!pubRemark.hidden||dartFocus()||cardBlow||flips||evening.minutes>=lastCallFor())return;
 const {plan,deck,home,matches}=ledger.stories;
 if(plan&&ledger.day>plan.day&&!plan.asked&&isHere(plan.name,t)){
   plan.asked=true;
   storeLedger();
   const words=plansForTomorrow[plan.kind];
   showPubRemark(plan.name,words.reply,t,7);
   if(state.seat&&readyAt(state.seat)&&actionMenuSource===locationActions){
     const at=state.seat;
     speak(plan.name,words.reply,[['Antworten',()=>speak(playerName(),words.answer,locationActions)],['Zurück zum Tisch',()=>tableVisit(at)]]);
   }
   return;
 }
 if(deck&&ledger.day>deck.day&&!deck.mentioned&&isHere('Toady',t)){
   deck.mentioned=true;
   storeLedger();
   const lines={gift:'Das Bier gestern ging auf dich. Eins hab ich gut bei dir – nee, du bei mir.',
     called:'Mein Deckel ist heut bei mir. Ich hab meinen Namen extra größer draufgeschrieben.',
     corrected:'Heute hat Werner meinen Deckel gleich gefunden. Den mit den zwölf Strichen.'};
   showPubRemark('Toady',lines[deck.answer],t,6);
   return;
 }
 if(home&&ledger.day>home.day&&!home.mentioned&&isHere(home.name,t)){
   home.mentioned=true;
   storeLedger();
   showPubRemark(home.name,home.name==='Idde'?'Wo war ich gestern stehengeblieben? Ach ja, an der Kreuzung …':
     'Sind wir gestern wirklich den ganzen Heimweg noch am Quatschen gewesen?',t,6);
   return;
 }
 for(const [kind,match] of Object.entries(matches)){
   if(ledger.day<=match.day||match.announced||!isHere(match.name,t))continue;
   match.announced=true;
   storeLedger();
   showPubRemark(match.name,kind==='dart'?'Heut spielst du noch mal gegen mich. Ich hab andere Pfeile dabei.':
     'Eine Rückrunde Kartenblasen! Diesmal stell ich die Flasche hin.',t,6);
   break;
 }
}
function rememberRematch(kind,name,won){
 if(!roles.includes(name)||name===playerName()||kind==='dart'&&name==='Idde')return;
 ledger.stories.matches[kind]={name,won,day:ledger.day,announced:false};
}
function rematchFor(kind){
 const match=ledger.stories.matches[kind];
 return match&&ledger.day>match.day?match:null;
}
function wernerStarTrekAction(){
 const topic='werner.starTrek';
 const label=ledger.stories.lissyAdvice.topics.includes(topic)?
   repeatConversationLabel('Star Trek und der kleine Bildschirm'):'Mit Werner über Star Trek reden';
 return [label,()=>villagePubScene(playerName(),
   'Bei Star Trek laufen die mit so einem kleinen Bildschirm rum. Den halten die einfach in der Hand.',[
     ['Was hältst du davon, Werner?',()=>{
       rememberLissyAdvice('topics',topic);
       villagePubScene('Werner','Ach, des is doch Humbug. Stell dir vor, du müsstest den ganzen Fernseher mit dir rumtrage. Der is viel zu schwer! Sowas is technisch gar net möglich.',tvActions);
     }],
   ])];
}
function tvActions(){
 const t=performance.now()/1000;
 const options=[['Fernseher ansehen',visitWernerTelevision],...pubFindAction('kerbfoto'),...fireKeyChairActions(),...groupPhotoActions(),...keepsakeTvActions()];
 if(wernerAtTv(t)){
   if(!eveningScenes.tvSeated)options.push(['Zu Werner setzen',()=>{
     eveningScenes.tvSeated=true;
     speak(playerName(),wernerSleepAtTv(performance.now()/1000)?'Ich setz mich leise dazu.':'Was läuft denn da?',tvActions);
   }]);
   options.push(['Auf den Fernseher klopfen',()=>{
     speak(wernerSleepAtTv(performance.now()/1000)?playerName():'Werner',
       wernerSleepAtTv(performance.now()/1000)?'Das Bild grisselt weiter. Werner schnarcht.':'Vorsicht, ich guck doch gerade!',tvActions);
   }]);
   if(!wernerSleepAtTv(t))options.push(['Mit Werner unterhalten',talkToWerner],wernerStarTrekAction(),...openVillageErrandActions('Werner'),...wernerKerbTreeActions(tvActions),...wernerVolumeActions(tvActions),...wernerSecretTrade(tvActions),...pubFindTalkOptions('Werner'),
     ...gralleErrandActions().filter(([,action])=>action===deliverGralleKeg),
     ...asbachCounterActions('Werner').slice(0,-1),...wernerMemoryActions());
 }
 return [...repeatedTopicsLast(options),['Zurück zum Stammtisch',()=>travel('regulars',regulars)]];
}
function advanceTvScene(t){
 if(state.node!=='chair'||state.room!=='ground'||!eveningScenes.tvSeated||eveningScenes.tvSnoozed||!wernerSleepAtTv(t))return;
 eveningScenes.tvSnoozed=true;
 showPubRemark('Werner','Chrrrr …',t,5);
}

function openCoasterFlip(at,withCards=false){
 if(!readyAt(at)||state.seat!==at||cardBlow||activities.cards||tableSideGame)return;
 const group=cardGroup(at);
 closeCardTable();
 flips={at,count:1,phase:'ready',start:0,pack:withCards?shuffleCards():null};
 document.querySelector('#coaster-heading').textContent=withCards?'Kartenschnipsen':'Bierdeckelschnippen';
 document.querySelector('#coaster-view').setAttribute('aria-label',withCards?
   'Spielkarten an der Tischkante. Die goldene Markierung zeigt den Fangzeitpunkt.':
   'Bierdeckel an der Tischkante. Die goldene Markierung zeigt den Fangzeitpunkt.');
 document.querySelector('#coaster-hint').textContent=withCards?
   'Schnipp die Karten hoch und fang sie im goldenen Zeitfenster. Nach jedem Fang kommt eine Karte auf den Stapel.':
   'Schnipp die Deckel hoch und fang sie, wenn der Zeiger im goldenen Feld steht.';
 flipPanel.hidden=false;
 updateCoasterFlip(withCards?'Eine Spielkarte liegt am Tischrand.':group.includes('Holger')?
   'Holger: „Fünf übereinander schaff ich locker.“':'Leg einen Deckel an den Tischrand.');
}
function closeCoasterFlip(){
 flips=null;
 flipPanel.hidden=true;
}
function flipTiming(game){
 const difficulty=1-Math.exp(-(game.count-1)/7);
 const duration=1.26+.32*difficulty;
 const target=.78+.12*difficulty;
 const soberWindow=.014+.195*Math.exp(-(game.count-1)/6);
 const window=soberWindow*(1-.48*limit(ledger.alcohol/300))/duration;
 return {duration,target,window};
}
function flipObjects(game,count){
 return count+(game.pack?(count===1?' Karte':' Karten'):' Deckel');
}
function updateCoasterFlip(words){
 const record=ledger.stories[flips.pack?'cardFlipBest':'flipBest'];
 flipStatus.textContent=words+' Rekord: '+flipObjects(flips,record)+'.';
 flipButton.textContent=flips.phase==='airborne'?'Fangen!':flips.phase==='done'?'Neue Runde':'Schnippen';
}
function useCoasterButton(t){
 const game=flips;
 if(!game)return;
 if(game.phase==='done'){
   openCoasterFlip(game.at,Boolean(game.pack));
 }else if(game.phase==='ready'){
   game.phase='airborne';game.start=t;
   updateCoasterFlip(flipObjects(game,game.count)+' in der Luft.');
 }else{
   const {duration,target,window}=flipTiming(game);
   const progress=(t-game.start)/duration;
   finishCoasterCatch(Math.abs(progress-target)<=window);
 }
}
function finishCoasterCatch(caught){
 const game=flips;
 if(!caught){
   game.phase='done';
   updateCoasterFlip(game.count===1?'Daneben.':'Daneben. Gefangen: '+flipObjects(game,game.count-1)+'.');
   return;
 }
 const recordKey=game.pack?'cardFlipBest':'flipBest';
 if(!game.pack)noteHighScore('deckelschnippen',game.count);
 const newRecord=game.count>ledger.stories[recordKey];
 if(newRecord){
   ledger.stories[recordKey]=game.count;
   storeLedger();
 }
 game.count++;
 if(game.pack&&game.count>game.pack.length)game.pack.push(...shuffleCards());
 game.phase='ready';
 updateCoasterFlip((newRecord?'Neuer Rekord!':'Gefangen!')+' Jetzt '+flipObjects(game,game.count)+' übereinander.');
}
const rimhornerCoasterArt=new Image();
rimhornerCoasterArt.src='./alter-bierdeckel.png';
function paintRimhornerCoaster(c,x,y,width,tilt){
 c.save();
 c.translate(x,y);
 c.scale(1,tilt);
 c.fillStyle='#956942';
 c.beginPath();
 c.arc(0,0,width/2,0,Math.PI*2);
 c.fill();
 if(rimhornerCoasterArt.complete&&rimhornerCoasterArt.naturalWidth){
   c.clip();
   c.drawImage(rimhornerCoasterArt,-width/2,-width/2,width,width);
 }
 c.fillStyle='#5e3827';
 c.textAlign='center';
 c.font='bold '+Math.round(width*.17)+'px serif';
 c.fillText('Rimhorner',0,-1);
 c.fillText('Stube',0,width*.16);
 c.restore();
}
function paintCoasterFlip(t){
 const game=flips;
 if(!game)return;
 if(!readyAt(game.at)||state.seat!==game.at){closeCoasterFlip();return;}
 const {duration,target,window}=flipTiming(game);
 const airborne=game.phase==='airborne';
 const progress=airborne?limit((t-game.start)/duration):0;
 if(airborne&&progress>=1)finishCoasterCatch(false);
 if(!flipCtx)return;
 const c=flipCtx,r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 r(0,0,400,220,'#211d27');r(0,162,400,58,'#714637');r(0,162,400,3,'#c1855c');
 const flying=airborne&&game.phase==='airborne';
 const height=flying?Math.sin(progress*Math.PI)*93:0;
 const x=flying?125+progress*93:125;
 const count=game.phase==='done'?game.count-1:game.count;
 const visible=Math.min(count,24);
 const depth=count?Math.min(1.35,29/visible):0;
 if(game.pack){
   if(flying){
     const fan=Math.min(5,visible);
     const stackY=148-height-(visible-fan)*depth;
     if(visible>fan)paintCardStack(c,x,stackY+visible*depth,60,visible-fan,{depth,lip:11});
     for(let i=fan-1;i>=0;i--){
       paintCardFlight(c,game.pack[count-1-i],x+i*4,stackY-i*3,36,Math.PI*2*progress);
     }
   }else paintCardStack(c,x,158-visible*depth,69,visible,{depth,lip:21});
 }else if(visible){
   const tilt=flying?Math.max(.18,Math.abs(Math.cos(progress*Math.PI*2))*.92):.42;
   const layersY=151-height;
   for(let i=0;i<visible;i++){
     c.fillStyle=i%2?'#976d46':'#d7b17b';
     c.beginPath();
     c.ellipse(x,layersY-i*depth,33,33*tilt,0,0,Math.PI*2);
     c.fill();
   }
   paintRimhornerCoaster(c,x,layersY-(visible-1)*depth,66,tilt);
 }
 if(airborne){
   r(71,190,258,6,'#3c2d37');r(71+258*(target-window),189,516*window,8,'#c09d60');r(71+258*progress,186,3,14,'#f6e2bb');
 }
}
document.querySelector('#closing-button').addEventListener('click',showLastRound);
flipButton.addEventListener('click',()=>useCoasterButton(performance.now()/1000));
document.querySelector('#coaster-back').addEventListener('click',()=>{
 const at=flips?.at;closeCoasterFlip();if(at&&readyAt(at))tableVisit(at);
});

