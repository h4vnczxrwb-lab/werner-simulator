'use strict';

const haschertName='Haschert';
const haschertHeight=spriteHeight(haschertName);
const haschertArt=Object.fromEntries(['standing','walking','riding','mofa','am-mofa'].map(pose=>{
 const art=new Image();
 art.src='./haschert-'+pose+'.png';
 return [pose,art];
}));
const haschertParking=[209,291];
const haschertFriends=['Idde','Toady','Manu','Patrick','Tim','Holger','Kai','Raymundo','Michael'];
const haschertLines=[
 'Ei Gude, {friend}! Hock dich her, mir babbele e bissje.',
 'Äbbelwoi, Männer! Wer hot denn hier schon en Schobbe?',
 'Ei, {friend}, was macht die Kunst? Setz dich doch zu uns!',
 'Schön, dass de do bist! Erzähl emol, was gibt’s Neies?',
];
const haschertGoodbye=[
 'So, ihr Leut, ich mach wieder heim nach Mömling-Grumbach. Do geh ich noch kurz in die Kneip.',
 'Ei, war schee mit euch! Ich muss zurück nach Mömling-Grumbach. Vielleicht is do die Kneip noch uff.',
];
const haschertMofaLine='Des is e gutes Mofa! Hab’s schön getunt. Des hat Power, des glaubste gar net!';
const haschertMofaBoast='Ja, geil, nicht wahr? Ich habe gerade einen neuen 500-Kubik-Satz drauf.';
const haschertExhaustCooldown=18;
const haschertRideOffer='Wer will heim? Isch … ich fahr euch! Mein Mofa steht noch drauße. Des hat Power!';
const haschertRideReply='Haschert, du hältst dich grad am Tresen fest. Des Mofa bleibt stehe. Mir laafe.';
const haschertRideReplyOutside='Haschert, du hältst dich grad am Mofa fest. Des bleibt stehe. Mir laafe.';
const haschertCounter=[222,126],haschertTable=[236,225];
const haschertBanterReplies=[
 ['Gude, {friend}! Is hier noch en Platz frei?','Ei klar. Bleib beim Tisch, ich rück e bissje.'],
 ['{friend}, hast du mein Mofa draußen gehört?','Gehört? Das hat man bis hinne am Stammtisch gehört.'],
 ['{friend}, erzähl emol. Was gibt’s Neies?','Hock dich her, Haschert. Mir sinn grad erst am Anfang.'],
];
let haschert=null;

function resetHaschert(){
 haschert=null;
}
function haschertVisitMinute(day){
 const week=(day-1)%7;
 if(day===1)return firstEveningMinute;
 if(week===3)return 20*60+45;
 if(week===0)return 21*60+15;
 return null;
}
function createHaschertVisit(t){
 const route=[[466,308],[323,308],[250,305],haschertParking];
 const foot=[[218,291],[151,286],[111,277],nodes.frontDoor];
 return {
   kerb:kerb.active,minute:haschertVisitMinute(ledger.day),phase:'away',line:0,
   ride:walkPlan(route,72),walk:walkPlan(foot,48),
   walkOut:walkPlan([...foot].reverse(),48),rideOut:walkPlan([...route].reverse(),72),
   earliest:t+(ledger.day===1?6:0),arrival:null,leaveAt:null,offerHeard:false,
   insideAt:null,nextBanter:0,nextSip:0,sipAt:null,drinks:0,topic:0,
 };
}
function haschertAlcohol(){
 if(!haschert?.kerb)return Math.min(140,(haschert?.drinks??0)*26);
 const minutesToOffer=closingTimeFor()-40-kerbStartTime;
 return Math.min(280,Math.floor(235*Math.max(0,evening.minutes-kerbStartTime)/minutesToOffer));
}
function haschertTipsy(){
 return haschertAlcohol()>=235;
}
function haschertInside(){
 return ['inside','farewell'].includes(haschert?.phase);
}
function haschertOutside(){
 return ['parked','walking','kerb-outside','fuel'].includes(haschert?.phase);
}
function haschertMofaParked(){
 return ['parked','walking','inside','farewell','outbound','kerb-outside','fuel'].includes(haschert?.phase);
}
function haschertMofaHeat(t){
 if(haschert?.phase==='riding'||haschert?.phase==='departing')return 1;
 if(!haschertMofaParked()||!Number.isFinite(haschert.parked))return 0;
 return 1-smooth((t-haschert.parked)/haschertExhaustCooldown);
}
function haschertPhase(t){
 const visit=haschert;
 if(haschertFuelWaiting())return 'fuel';
 if(villageErrandState('haschertkanister').departureDay===ledger.day)return 'gone';
 if(visit.kerb)return pubClosedForNight()?'kerb-outside':'inside';
 if(visit.arrival===null||pubClosedForNight())return 'away';
 if(t<visit.parked)return 'riding';
 if(t<visit.walking)return 'parked';
 if(t<visit.inside)return 'walking';
 if(visit.leaveAt===null)return 'inside';
 const routeAge=t-visit.leaveAt-9;
 if(routeAge<0)return 'farewell';
 if(routeAge<visit.walkOut.duration)return 'outbound';
 if(routeAge<visit.walkOut.duration+visit.rideOut.duration)return 'departing';
 return 'gone';
}
function haschertFarewell(){
 return haschertGoodbye[ledger.day%haschertGoodbye.length];
}
function advanceHaschert(t){
 if(!haschert||haschert.kerb!==kerb.active)haschert=createHaschertVisit(t);
 const visit=haschert;
 const fuelAfterHours=haschertFuelAfterHours();
 if(visit.fuelAfterHours!==fuelAfterHours){
   visit.fuelAfterHours=fuelAfterHours;
   if(state.room==='street'&&actionMenuSource===streetOptions)setActionMenu(streetOptions);
 }
 if(!haschertFuelWaiting()&&!visit.kerb&&visit.minute!==null&&!isAfterKerbMorning()&&!pubClosedForNight()){
   const minute=evening.minutes;
   if(visit.arrival===null&&t>=visit.earliest&&minute>=visit.minute&&minute<visit.minute+35){
     visit.arrival=t;
     visit.parked=t+visit.ride.duration;
     visit.walking=visit.parked+12;
     visit.inside=visit.walking+visit.walk.duration;
   }
   if(visit.arrival!==null&&visit.leaveAt===null&&t>=visit.inside+16&&minute>=visit.minute+35)visit.leaveAt=t;
 }
 const phase=haschertPhase(t);
 if(phase!==visit.phase){
   visit.phase=phase;
   if(phase==='riding'&&state.room==='street'&&!villageDialog.open)
     playRoomSound('./haschert-mofa-anrollen.wav',0,1.05);
   if(state.room==='street'){
     if(phase==='parked')showSceneAside(haschertName,'Eisatz!');
     if(actionMenuSource===streetOptions)setActionMenu(streetOptions);
   }
   if(phase==='inside'){
     visit.insideAt=t;
     visit.inbound=walkPlan([nodes.entry,nodes.aisle2,nodes.aisle3,nodes.aisle4,haschertCounter],62);
     visit.between=walkPlan([haschertCounter,nodes.aisle4,nodes.aisle3,nodes.aisle2,haschertTable],55);
     visit.nextSip=t+visit.inbound.duration+2;
     visit.nextBanter=visit.nextSip+4;
     if(pubEveningOpen())showSceneAside(haschertName,'Äbbelwoi Männer!');
   }
   if(phase==='farewell'){
     const [x,y]=haschertPubPose(visit,t);
     visit.exit=walkPlan([[x,y],nodes.aisle3,nodes.aisle2,nodes.entry],65);
   }
   if(phase==='farewell'&&pubEveningOpen())showSceneAside(haschertName,haschertFarewell());
 }
 if(phase==='inside'&&t>=visit.nextSip){
   visit.sipAt=t;
   visit.nextSip=t+27;
   visit.drinks++;
 }
 advanceHaschertBanter(t);
}
function haschertPubPose(visit,t){
 const age=t-visit.insideAt;
 if(visit.phase==='farewell'&&visit.exit&&t>=visit.leaveAt+9-visit.exit.duration){
   return [...along(visit.exit,1-(visit.leaveAt+9-t)/visit.exit.duration),true,1];
 }
 if(age<visit.inbound.duration)return [...along(visit.inbound,age/visit.inbound.duration),true,-1];
 const step=(age-visit.inbound.duration)%27;
 const {duration}=visit.between;
 if(step<8)return [...haschertCounter,false,-1];
 if(step<8+duration)return [...along(visit.between,(step-8)/duration),true,1];
 if(step<27-duration)return [...haschertTable,false,-1];
 return [...along(visit.between,(27-step)/duration),true,-1];
}
function haschertCanTalk(){
 if(playerAsleep()||mustUseWc())return false;
 if(state.room==='street')return haschertOutside();
 return haschertInside()&&pubEveningOpen()&&!dartFocus();
}
function haschertStreetAction(){
 const actions=haschertOutside()?[['Mit Haschert quatschen',talkToHaschert],...haschertFuelActions()]:[];
 if(haschertMofaParked())actions.push(['Hascherts Mofa ansehen',inspectHaschertMofa]);
 return actions;
}
function offerHaschertFuelQuest(){
 const quest=villageErrandState('haschertkanister');
 if(quest.offered||villageErrandState('dachball').step!==villageErrandFinished)return;
 quest.offered=true;
 storeLedger();
}
function haschertFuelWaiting(){
 const quest=villageErrandState('haschertkanister');
 return quest.offered&&quest.step<villageErrandFinished;
}
function haschertFuelAfterHours(){
 return haschertFuelWaiting()&&(pubClosedForNight()||personAsleep('Werner'));
}
function haschertFuelNightPitch(){
 const step=villageErrandState('haschertkanister').step;
 return haschertFuelAfterHours()&&step>=2&&!windowKnock;
}
function haschertFuelNightActions(){
 if(!haschertFuelAfterHours())return [];
 if(canKnockForHaschertFuel())return [['Wegen Hascherts Mofa ans Fenster klopfen',knockForHaschertFuel]];
 if(haschertFuelNightPitch()&&villageErrandState('haschertkanister').step===2)
   return [['Noch mal runter zum Sportplatz',()=>walkToVillagePlace(villagePlaces.pitch)]];
 return [];
}
function haschertFuelActions(){
 if(haschert?.phase!=='fuel'||!haschertFuelWaiting())return [];
 const step=villageErrandState('haschertkanister').step;
 if(step===0)return [['Nach dem stotternden Mofa fragen',checkHaschertFuel]];
 if(step===3)return [['Haschert den Kanister geben',returnHaschertFuel]];
 return [];
}
function checkHaschertFuel(){
 if(state.room!=='street'||!haschertCanTalk()||!haschertFuelWaiting()||
    villageErrandState('haschertkanister').step!==0)return;
 openQuestItemDetail('haschert-mofa-nah.png','Hascherts Mofa',
   'Das Mofa ist kurz angesprungen und gleich wieder ausgegangen.',
   ['Benzinhahn auf Reserve drehen',()=>{
     if(!haschertFuelWaiting()||!moveVillageErrand('haschertkanister',0,1))return;
     showHaschertTalk('Auch auf Reserve nix. Mein Kanister steht bestimmt noch unne am Sportheim. '+
       'De Werner war doch grad am Gehe, wie ich nachgefüllt hab. Frag en mal.');
   }]);
}
function returnHaschertFuel(){
 if(state.room!=='street'||!haschertCanTalk()||!haschertFuelWaiting()||
    villageErrandState('haschertkanister').step!==3)return;
 openStoryFilm('haschertabfahrt');
}
function finishHaschertFuelDeparture(){
 const quest=villageErrandState('haschertkanister');
 if(quest.step===3){
   quest.departureDay=ledger.day;
   moveVillageErrand('haschertkanister',3,villageErrandFinished);
   if(haschert)haschert.phase='gone';
   if(state.room==='street')setActionMenu(streetOptions);
 }
 if(marioFilm.open&&marioFilm.dataset.story==='haschertabfahrt')marioFilm.close();
}
function inspectHaschertMofa(){
 if(state.room!=='street'||!haschertMofaParked()||playerAsleep()||mustUseWc()||questItemDetail.open)return;
 if(haschert?.phase==='fuel'&&haschertFuelWaiting()&&villageErrandState('haschertkanister').step===0){
   checkHaschertFuel();return;
 }
 const hot=haschertMofaHeat(performance.now()/1000)>.16;
 openQuestItemDetail(hot?'haschert-mofa-heiss.png':'haschert-mofa-nah.png','Hascherts Mofa',hot?
   'Der Auspuff ist noch heiß. Am Krümmer sieht man die Glut.' : 'Dicker Krümmer, riesiger Auspuff. Haschert hat am Mofa getunt.', ['Hinterrad und Auspuff ansehen',inspectExhaust]);
}
function clickHaschertMofa(x,y){
 const [left,feet]=haschertParking;
 if(!haschertMofaParked()||!hitRegion([left-27,feet-33,54,34],x,y))return false;
 inspectHaschertMofa();
 return true;
}
function haschertFriendNearby(){
 return haschertFriends.find(name=>name!==playerName()&&sceneSpeechDistance({name})<=145);
}
function advanceHaschertBanter(t){
 if(!haschertCanTalk()||sceneSpeechDistance({name:haschertName})>105||
   dialogueIsPending(t)||document.querySelector('dialog[open]'))return;
 const friend=haschertFriendNearby();
 if(haschertTipsy()){
   if(!haschert.offerHeard)offerHaschertRide(false);
   return;
 }
 if(!friend||haschert.phase!=='inside'||t<haschert.nextBanter)return;
 const visit=haschert;
 const [words,reply]=haschertBanterReplies[visit.topic%haschertBanterReplies.length];
 visit.nextBanter=t+8;
 showSceneSpeech(haschertName,words.replace('{friend}',displayGuestName(friend)),4.5,{
   ambient:true,
   onStart:()=>{visit.topic++;visit.nextBanter=performance.now()/1000+18;},
   nearby:()=>haschertCanTalk()&&sceneSpeechDistance({name:friend})<=145,
   onComplete:()=>showSceneAside(friend,reply),
 });
}
function haschertBackActions(){
 return state.room==='street'?streetOptions:locationActions;
}
function haschertTalkOptions(){
 const options=[['Weiterquatschen',talkToHaschert],[ledger.stories.haschertMofaSeen?'Nach dem dicken Auspuff fragen':'Nach dem Mofa fragen',askHaschertMofa]];
 if(state.room==='street')options.push(...haschertFuelActions());
 if(haschertTipsy())options.push(['Was meinst du mit Heimfahren?',()=>offerHaschertRide(true)]);
 options.push(['Gespräch beenden',()=>setActionMenu(haschertBackActions())]);
 return options;
}
function showHaschertTalk(words){
 speak(haschertName,words,haschertTalkOptions);
 actionsMenu.open=true;
}
function talkToHaschert(){
 if(!haschertCanTalk())return;
 if(haschert.phase==='fuel'&&haschertFuelWaiting()){
   const step=villageErrandState('haschertkanister').step;
   showHaschertTalk(step===3?'Is des mei Kanister?':step===0?
     'Fünfhunnert Kubik hab ich da drauf. Eben isse noch angesprunge. Jetzt geht se gleich widder aus.':
     'Mein Kanister muss noch unne am Sportheim stehe.');
   return;
 }
 if(haschert.phase==='farewell'){showHaschertTalk(haschertFarewell());return;}
 const name=haschertFriends.includes(playerName())?displayGuestName(playerName()):'Kumpel';
 const words=haschertLines[haschert.line++%haschertLines.length].replace('{friend}',name);
 showHaschertTalk(words);
}
function askHaschertMofa(){
 if(haschertCanTalk())showHaschertTalk(ledger.stories.haschertMofaSeen?haschertMofaBoast:haschertMofaLine);
}
function offerHaschertRide(clicked){
 if(!haschertCanTalk()||!haschertTipsy())return;
 const visit=haschert,friend=haschertFriendNearby(),outside=state.room==='street';
 const nearby=()=>haschert===visit&&haschertCanTalk()&&sceneSpeechDistance({name:haschertName})<=130;
 const speechOptions={onStart:()=>{visit.offerHeard=true;},onComplete:()=>{
   const words=outside?haschertRideReplyOutside:haschertRideReply;
   if(friend&&sceneSpeechDistance({name:friend})<=145)showSceneSpeech(friend,words,5,{nearby});
   else if(clicked)showSceneAside(haschertName,'Wart … wie rum muss ich mich eigentlich draufsetze?');
 }};
 if(clicked){
   speak(haschertName,haschertRideOffer,()=>[
     ['Wir laufen heim',()=>speak(playerName(),outside?haschertRideReplyOutside:haschertRideReply,haschertBackActions())],
     [ledger.stories.haschertMofaSeen?'Nach dem dicken Auspuff fragen':'Nach dem Mofa fragen',askHaschertMofa],
     ['Gespräch beenden',()=>setActionMenu(haschertBackActions())],
   ],speechOptions);
   actionsMenu.open=true;
 }else{
   showSceneSpeech(haschertName,haschertRideOffer,5,{...speechOptions,nearby});
 }
}
function drawHaschertRider(x,y,opacity=1,face=-1){
 const art=haschertArt.riding;
 if(!art.complete||!art.naturalWidth)return;
 ctx.save();
 ctx.translate(x,y);
 ctx.scale(face,1);
 ctx.globalAlpha*=opacity;
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(art,-14,-56,25,46);
 ctx.restore();
}
function drawHaschertMofa(x,y,t,moving,face=-1){
 const bike=haschertArt.mofa;
 if(!bike.complete||!bike.naturalWidth)return;
 oval(x,y,24,3,'#211b22a0');
 ctx.save();
 ctx.translate(x,y);
 ctx.scale(face,1);
 ctx.imageSmoothingEnabled=false;
 const bob=moving?Math.round(Math.sin(t*23)*.55):0;
 ctx.drawImage(bike,-28,-35+bob,56,35);
 const heat=haschertMofaHeat(t);
 if(heat>0){
   ctx.save();
   ctx.translate(0,bob);
   ctx.globalAlpha*=heat*(.9+.1*Math.sin(t*21));
   oval(-12,-7,11,3.8,'#ea47274d');
   line([[-22,-7],[-12,-7],[-4,-8],[1,-10]],'#dc4f2e',2.2);
   line([[-19,-7],[-11,-7],[-4,-8]],'#ffc168',.85);
   ctx.restore();
 }
 if(!moving){
   ctx.strokeStyle='#85878b';
   ctx.lineWidth=1;
   ctx.beginPath();
   ctx.moveTo(2,-7);
   ctx.lineTo(-2,0);
   ctx.stroke();
 }
 ctx.restore();
 if(moving)drawHaschertRider(x,y+bob,1,face);
}
function drawHaschertStreet(t){
 const visit=haschert;
 const phase=visit?.phase;
 if(!phase||phase==='away'||phase==='gone')return;
 if(phase==='riding'||phase==='departing'){
   const inbound=phase==='riding';
   const plan=inbound?visit.ride:visit.rideOut;
   const start=inbound?visit.arrival:visit.leaveAt+9+visit.walkOut.duration;
   drawHaschertMofa(...along(plan,(t-start)/plan.duration),t,true,inbound?-1:1);
   return;
 }
 drawHaschertMofa(...haschertParking,t,false);
 if(phase==='fuel'){
   const art=haschertArt['am-mofa'];
   if(art.complete&&art.naturalWidth)drawCharacter(art,187,292,haschertHeight,t,false,1,null,false,haschertName);
   return;
 }
 if(phase==='kerb-outside'){
   drawHaschertStanding(228,291,t,-1);
   return;
 }
 if(phase==='parked'&&haschertArt.standing.complete&&haschertArt.standing.naturalWidth){
   const dismount=smooth((t-visit.parked)/.38);
   if(dismount<1)drawHaschertRider(...haschertParking,1-dismount);
   if(dismount>0){
     ctx.save();
     ctx.globalAlpha*=dismount;
     drawHaschertStanding(209+9*dismount,283+8*dismount,t,-1);
     ctx.restore();
   }
 }
 const art=haschertArt.walking;
 if((phase==='walking'||phase==='outbound')&&art.complete&&art.naturalWidth){
   const inbound=phase==='walking';
   const plan=inbound?visit.walk:visit.walkOut;
   const start=inbound?visit.walking:visit.leaveAt+9;
   drawCharacter(art,...along(plan,(t-start)/plan.duration),haschertHeight,t,true,inbound?-1:1,null,false,haschertName);
 }
}
function drawHaschertStanding(x,y,t,face){
 const art=haschertArt.standing;
 if(!art.complete||!art.naturalWidth)return;
 if(!haschertTipsy()){drawCharacter(art,x,y,haschertHeight,t,false,face,null,false,haschertName);return;}
 ctx.save();
 ctx.translate(x,y);
 ctx.rotate(Math.sin(t*2.7)*.14);
 drawCharacter(art,0,0,haschertHeight,t,false,face,null,false,haschertName);
 ctx.restore();
}
function drawHaschertInside(t){
 if(!haschertInside())return;
 const [x,y,walking,face]=haschertPubPose(haschert,t);
 const art=walking?haschertArt.walking:haschertArt.standing;
 if(!art.complete||!art.naturalWidth)return;
 const age=haschert.sipAt===null?Infinity:t-haschert.sipAt;
 const sip=!walking&&age<glassOnTable?glassSip('beer',age,[0,0],.85,.22,true):null;
 drawCharacter(art,x,y,haschertHeight,t,walking,face,null,false,haschertName,sip);
}
