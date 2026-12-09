'use strict';

const frontArt=new Image();
frontArt.src='./kneipenfront.webp';
const chestnutFrontViews={};
function drawChestnutFrontView(scene,x,y,w,h,top,scale){
 const image=chestnutFrontViews[scene]??=new Image();
 if(!image.src)image.src='./blick-kastanie-'+scene+'.webp';
 if(image.naturalWidth)ctx.drawImage(villageSeasonArt(image,w===1536?'front':'treeDetail'),x*scale,top+y*scale,w*scale,h*scale);
}
const homeDayLabel='Nach Hause · Tag beenden';
const frontEntry=document.querySelector('#front-entry');
const kerbSickButton=document.querySelector('#kerb-sick');
let frontDoorAt=null;
let frontDoorFollowup=null;
let streetSince=null;
let streetReturn=false;
let streetChatNames='';
const streetVisitSeen=new Set();
let streetSick=null;
let nextStreetSick=0;
let playerStreetSick=null;
let nextKerbSick=0;
let coldOutsideSince=null;
let playerStreetCold=null;
let coldThisVisit=false;
const coldGuestLines={
 Holger:'Du hast draußen so gezittert, ich hab’s bis hierher gehört!',
 Toady:'Komm, hock dich her. Deine Zähne klappern ja immer noch.',
 Idde:'Dei frische Luft war dieses Mal aber ganz schön frisch, he?',
 Manu:'Beim nächsten Mal sagste Bescheid, dann halten wir dir die Tür auf.',
 Patrick:'Ey, du hast da draußen gewackelt wie der Dartautomat!',
 Tim:'Hock dich erst mal her. Du guckst, als hättste draußen überwintert.',
 Raymundo:'Komm, hier am Tisch is wärmer. Lass dich net ärgern.',
 Kai:'Ei, wir wollten dich schon mit der Jacke draußen abholen!',
};
const streetActors=[];
const streetHomeDepartures=new Set();
const streetArrivals=new Map();
const holgerPaydayLine='Heute hau ich mein gesamtes erstes Lehrlingsgehalt auf den Kopf!';
const streetSchedule=[
 [3,'Elleg',false,role=>role==='Raymundo'?ellegRaymundoGreeting:role==='Tim'&&ledger.day%2?'Timmi! Bist du mit de Maschine da? Geht mich nix an.':'Ich hab nirgends reingespritzt.'],
 [9,'Idde',true,()=> 'Ich muss zwar schaffen, aber kurz zum Werner muss sein.'],
 [14,'Toady',false,role=>'Hey '+role+', komm rein.'],
 [18,'GastBraun',true,()=> 'Komm, oben rechts ist bestimmt noch frei.'],
 [19.3,'GastPflaume',true,null],
 [25,'Holger',false,()=>ledger.day===1?holgerPaydayLine:'Habt ihr drinnen schon bestellt?'],
 [31,'Manu',true,role=>'Na, '+role+'? Halt mir schon mal einen Platz frei.'],
 [38,'Patrick',false,role=>'Kommst du rein, '+role+'?'],
 [45,'Tim',true,role=>'Hey '+role+', komm rein.'],
];

function resetFront(){
 frontDoorAt=null;
 resetWindowKnock();
 frontEntry.textContent='Kneipe betreten';
 frontDoorFollowup=null;
 frontEntry.disabled=false;
 streetSince=null;
 streetReturn=false;
 streetChatNames='';
 streetVisitSeen.clear();
 streetSick=null;
 nextStreetSick=0;
 playerStreetSick=null;
 nextKerbSick=0;
 resetStreetCold();
 streetActors.length=0;
 streetHomeDepartures.clear();
 streetArrivals.clear();
 resetHaschert();
}
function returningFromPub(){return streetReturn;}
function restoreStreetVisit(returning){streetReturn=returning;}
function arrivalDelay(guest){
 return streetArrivals.has(guest.name)?streetArrivals.get(guest.name)-evening.guestStart:guest.delay;
}
function enterPub(after){
 if(state.room!=='street'||frontEntry.disabled||frontDoorAt!==null||playerAsleep())return;
 if(pubClosedForNight()&&!mustUseWc()){
   if(closedDoorStep&&canKnockAfterClosing())knockAfterClosing();
   else inspectClosedPubDoor();
   return;
 }
 restorePubAudio();
 frontEntry.disabled=true;
 frontDoorFollowup=typeof after==='function'?after:null;
 travel('frontDoor',()=>{frontDoorAt=performance.now()/1000;});
}
function hitFrontDoor(x,y){
 if(x>=54&&x<=131&&y>=178&&y<=280)enterPub();
 else if(!frontEntry.disabled)clickFloor(x,y);
}
function walksHomeDownhill(name){
 return name==='Holger';
}
function sendGuestHome(name,begin){
 if(name===playerName()||streetHomeDepartures.has(name))return;
 const downhill=walksHomeDownhill(name);
 const path=walkPlan(downhill?[nodes.frontDoor,[115,274],[225,295],[445,294]]:
   [nodes.frontDoor,[86,269],[45,282],[-16,286]],53);
 streetActors.push({name,path,begin,end:begin+path.duration,greeted:true,fromRight:!downhill});
 streetVisitSeen.add(name);
 streetHomeDepartures.add(name);
}
function sendClosingGuestsHome(t){
 const names=new Set([...evening.arrived,'Kai','Raymundo']);
 if(holgerAtTable(t))names.add('Holger');
 if(evening.minutes>=hoganStart())names.add('Hogan');
 const remote=onlineGuest()?.role;
 [...names].filter(name=>name!==playerName()&&name!==remote&&
   (name!=='Holger'||!holgerWasEscorted())).forEach((name,index)=>sendGuestHome(name,t+.26+index*.8));
}
function leavePub(after,{companion=null,homeward=false,escort=false}={}){
 if(state.room!=='ground'||mustUseWc())return;
 if(evening.order&&!evening.order.guest&&evening.order.payment!=='gift'&&evening.order.phase!=='return'){
   speak(playerName(),'Ich warte noch auf meine Bestellung.',locationActions);
   return;
 }
 travel('frontExit',()=>{
   streetReturn=true;
   streetSince=null;
   const now=performance.now()/1000;
   streetVisitSeen.clear();
   const names=guestRoutes.filter(guest=>canJoinTable(guest.name)).map(guest=>guest.name);
   if(holgerAtTable(now))names.unshift('Holger');
   if(companion)sendGuestHome(companion,now+.26);
   if(pubClosedForNight())sendClosingGuestsHome(now);
   else for(const [i,name] of names.filter(name=>name!==companion).slice(0,2).entries())
     spawnStreetGuest(name,now+2+i*1.1,false,true,true);
   state.room='street';
   offerHaschertFuelQuest();
   eveningStoryNote.hidden=true;
   placeTim('frontDoor');
   state.facing=-1;
   refresh();
   const downhill=escort||homeward&&walksHomeDownhill(playerName());
   travel(downhill?'frontSteps':'frontStreet',()=>{
     speakStreet(playerName(),kerb.active?'Vor der Tür ist schon ordentlich was los.':'Erst mal frische Luft.');
     storeLedger();
     if(typeof after==='function')after();
   });
 });
}
function talkOutside(name){
 if(!streetActors.some(guest=>guest.name===name&&performance.now()/1000<guest.end)&&name!=='Kerbgast')return;
 if(kerbClothing(playerName())==='leader'){
   const speaker=name.startsWith('Gast')?'Gast':name;
   speak(speaker,'Ei, der Kerbvadder! Kommst du gleich mit rein?',[
     ['Als Kerbvadder vorstellen',()=>speak(playerName(),'Ich bin heut de Kerbvadder.',[
       ['Weiter',()=>speakStreet(speaker,'Dann prost, Kerbvadder! Wir sehen uns drinnen.')],
     ])],...streetOptions(),
   ]);
   return;
 }
 if(name==='Kerbgast'){speakStreet(name,'Endlich Kerb! Kommst du mit rein?');return;}
 if(name.startsWith('Gast')){speakStreet('Gast','Wir gehen gleich rein. Kommst du mit?');return;}
 const line=streetSchedule.find(row=>row[1]===name)?.[3];
 speakStreet(name,kerb.active?'Endlich Kerb!':name==='Holger'?'Ich rauch noch eine, dann geh ich wieder rein.':line?.(playerName())??'Kommst du gleich wieder mit rein?');
}
function outdoorChatters(t){
 return streetActors.filter(guest=>guest.pause&&t>=guest.pauseAt&&t<guest.resumeAt);
}
function pubClosedForNight(){return evening.minutes>=closingTimeFor();}
function homeDayAction(){return [homeDayLabel,finishDayHome];}
const peekWindowAction=['Vorsichtig durchs Fenster schauen',peekThroughPubWindow];
function peekThroughPubWindow(){
 if(state.room!=='street'||playerAsleep()||mustUseWc()||eveningScenes.homeward)return;
 openQuestItemDetail('fenster-stammgaeste.webp','Ein Blick durchs Kneipenfenster',
   'Du siehst Elleg, Hogan, Werner und andere bekannte Stammgäste.');
}
function streetOptions(){
 const views=wernerStreetViewActions();
 if(pubClosedForNight()){
   const knock=closedDoorLabel();
   return [peekWindowAction,...haschertStreetAction(),...haschertFuelNightActions(),['Urquell-Plakat ansehen',openUrquellPoster],...(canKnockAfterClosing()&&closedDoorStep?[[knock,knockAfterClosing]]:[]),homeDayAction(),...views];
 }
 const chitChat=outdoorChatters(performance.now()/1000).map(guest=>['Mit '+(displayGuestName(guest.name))+' quatschen',()=>talkOutside(guest.name)]);
 if(kerbPuppetAvailable())chitChat.unshift(['Zur Kerbpuppe',openKerbPuppet]);
 const rumor=kerbRumorStreetAction();
 if(rumor)chitChat.unshift(rumor);
 if(ledger.cigarettes)chitChat.unshift(['Zigarette rauchen · '+ledger.cigarettes,startSmoke]);
 chitChat.push(peekWindowAction,['Urquell-Plakat ansehen',openUrquellPoster],...villageRouteActions());
 return [...views,...marioOutsideActions(),...outsideSoilActions(),...haschertStreetAction(),...haschertFuelNightActions(),...chitChat];
}
function finishDayHome(){
 if(!pubClosedForNight()||eveningScenes.homeward||mustUseWc())return;
 if(evening.order?.phase!=='return')evening.order=null;
 if(playerAsleep()){
   startHomeDream();
   return;
 }
 if(state.room==='street'){
   if(villageRouteDialog.open)villageRouteDialog.close();
   if(villageDialog.open)villageDialog.close();
   walkHomeFromStreet();
 }else if(state.room==='ground'){
   const seat=state.seat??eveningScenes.lastSeat;
   leavePub(()=>{
     recordForgottenItem(seat);
     walkHomeFromStreet();
   },{homeward:true});
 }else if(state.room==='basement'){
   travel('landing',()=>{
     returnToPubYard();
     finishDayHome();
   });
 }
}
function walkHomeFromStreet(){
 if(state.room!=='street'||playerAsleep()||mustUseWc()||frontEntry.disabled||eveningScenes.homeward)return;
 const downhill=walksHomeDownhill(playerName());
 const [x,y]=downhill?villagePlaces.home.walk:[16,288];
 const anchor=downhill?villagePlaces.home.anchor:'frontStreet';
 walkOnFloor(x,y,anchor,()=>{
   if(evening.order?.playerTray){evening.order=null;status('');}
   if(ledger.stories.home?.day!==ledger.day)ledger.stories.home={day:ledger.day,name:null,mentioned:false};
   eveningScenes.homeward=true;
   stopStereo();
   storeLedger();
   startHomeDream();
 });
}
function speakStreet(name,words){
 speak(name,words,streetOptions);
}
function spawnStreetGuest(name,begin,fromRight,pause=false,fromPub=false){
 const at=[name==='Holger'?172:208,293];
 const wayIn=[[142,286],[92,274],nodes.frontDoor];
 const start=fromPub?[nodes.frontDoor,[92,274],[142,286]]:[[fromRight?455:-18,288]];
 const path=walkPlan([...start,...(pause?[at]:wayIn)],fromRight?87:62);
 const pauseAt=begin+path.duration;
 const resumeAt=pauseAt+(pause?(name==='Holger'?9:12):0);
 const finish=pause?walkPlan([at,...wayIn],66):null;
 const end=resumeAt+(finish?.duration??0);
 streetActors.push({name,at,path,finish,begin,pause,pauseAt,resumeAt,end,greeted:false,fromRight});
 streetVisitSeen.add(name);
 return end;
}
function refreshKerbSick(t=performance.now()/1000){
 if(!kerbSickButton)return;
 const available=kerb.active&&state.room==='street'&&!pubClosedForNight()&&ledger.alcohol>=100;
 kerbSickButton.hidden=!available;
 kerbSickButton.disabled=streetPlayerRecovering()||t<nextKerbSick||frontEntry.disabled||frontDoorAt!==null||
   Boolean(state.trail.length||state.freeTarget)||mustUseWc();
 kerbSickButton.textContent=playerStreetSick!==null?'Uff …':'Mich draußen übergeben';
}
function startKerbSick(){
 const t=performance.now()/1000;
 refreshKerbSick(t);
 if(kerbSickButton.hidden||kerbSickButton.disabled)return;
 playerStreetSick=t;
 frontEntry.disabled=true;
 evening.smoke=null;
 speakStreet(playerName(),'Mir ist schlecht …');
 refreshKerbSick(t);
}
function advanceKerbSick(t){
 if(playerStreetSick!==null&&t-playerStreetSick>=2.2){
   playerStreetSick=null;
   nextKerbSick=t+15;
   frontEntry.disabled=false;
   ledger.alcohol-=100;
   evening.sleeping=false;
   evening.autoBoxers=false;
   ledger.stories.kerbSickDay=ledger.day;
   storeLedger();
   const witness=outdoorChatters(t).find(guest=>roles.includes(guest.name))?.name??'Kerbgast';
   speakStreet(witness,'Ei, '+playerName()+', ich hab doch gesehen, wie du gekotzt hast!');
 }
 refreshKerbSick(t);
}
function reactToKerbSick(t){
 if(ledger.stories.kerbSickDay!==ledger.day)return;
 ledger.stories.kerbSickDay=0;
 storeLedger();
 prepareRoomAudio();
 playRoomSound('./werner-lachen.wav',0,.82);
 const lines=['Hahaha! Hast du draußen die Hecke gegossen, '+playerName()+'?',
   'Du Nabb! Schon wieder Farbe im Gesicht? Hahaha!'];
 showPubRemark('Werner',lines[evening.minutes>=tvTime?1:0],t,5);
 const guest=onlineGuest()?.role==='Holger'||playerName()==='Holger'?'Toady':'Holger';
 queuePubReaction(guest,'Jeder hat dich draußen kotzen hören, '+playerName()+'.',t,5.1);
 queuePubReaction('Lissy','Und jetzt tust du, als wär nix gewesen!',t,9.7);
}
function streetPlayerRecovering(){return playerStreetSick!==null||playerStreetCold!==null;}
function resetStreetCold(){
 coldOutsideSince=null;
 playerStreetCold=null;
 coldThisVisit=false;
}
function advanceStreetCold(t){
 if(playerStreetCold!==null){
   if(t-playerStreetCold<3.2)return;
   playerStreetCold=null;
   frontEntry.disabled=false;
   ledger.alcohol=Math.max(0,ledger.alcohol-100);
   ledger.stories.coldReturnDay=ledger.day;
   storeLedger();
   speakStreet(playerName(),'Brrr … meine Zähne klappern noch. Ich geh wieder rein.');
   return;
 }
 if(coldThisVisit||ledger.alcohol<200||playerAsleep()||mustUseWc()||streetPlayerRecovering()||
   frontEntry.disabled||frontDoorAt!==null||eveningScenes.homeward||pubClosedForNight()){
   coldOutsideSince=null;
   return;
 }
 coldOutsideSince??=t;
 if(t-coldOutsideSince<12||state.trail.length||state.freeTarget||document.querySelector('dialog[open]'))return;
 coldThisVisit=true;
 playerStreetCold=t;
 frontEntry.disabled=true;
 evening.smoke=null;
 speakStreet(playerName(),'Brrr … mir is saukalt. Ich spür mei Finger kaum noch.');
}
function advanceColdReturn(t){
 if(ledger.stories.coldReturnDay!==ledger.day||!pubEveningOpen()||dartFocus()||
   dialogueIsPending(t)||document.querySelector('dialog[open]'))return;
 const guests=Object.entries(coldGuestLines).filter(([name])=>isHere(name,t)&&name!==onlineGuest()?.role).slice(0,2);
 const lines=[
   ['Werner','Hahaha! Guckt euch den an. Der klappert ja bis an de Tresen!'],
   ['Lissy','Hast du gekotzt, du Sau? Ei, hock dich erst mal her. Und mach die Tür zu, es zieht!'],
   ...guests,
 ];
 const play=(index)=>{
   if(!pubEveningOpen()||index>=lines.length)return;
   const [name,words]=lines[index];
   if(index>=2&&!isHere(name,performance.now()/1000)){play(index+1);return;}
   showSceneSpeech(name,words,4.5,{
     nearby:()=>pubEveningOpen(),
     onStart:index===0?()=>{
       ledger.stories.coldReturnDay=0;
       storeLedger();
       prepareRoomAudio();
       playRoomSound('./werner-lachen.wav',0,.82);
     }:null,
     onComplete:()=>play(index+1),
   });
 };
 play(0);
}
function advanceFront(t){
 streetSince??=t;
 if(streetReturn||kerb.active||onlineSession||isAfterKerbMorning())advanceClock(t);
 advanceKerbSick(t);
 advanceStreetCold(t);
 advanceWindowKnock(t);
 const entranceLabel=pubClosedForNight()&&!mustUseWc()?'Geschlossen':'Kneipe betreten';
 if(frontEntry.textContent!==entranceLabel)frontEntry.textContent=entranceLabel;
 if(evening.leaving&&t>=evening.leaving.leaveAt+evening.leaving.depart.duration){
   if(t<evening.leaving.leaveAt+evening.leaving.depart.duration+10)sendGuestHome('Idde',t);
   else streetHomeDepartures.add('Idde');
 }
 if(evening.ellegLeaving!==null&&t>=evening.ellegLeaving+ellegExit.duration){
   if(t<evening.ellegLeaving+ellegExit.duration+10)sendGuestHome('Elleg',t);
   else streetHomeDepartures.add('Elleg');
 }
 if(pubClosedForNight()&&frontDoorAt===null)sendClosingGuestsHome(t);
 if(frontDoorAt===null&&(ledger.stories.home?.day===ledger.day||pubClosedForNight()&&!mustUseWc()))return;
 advanceKerb(t);
 advanceKerbRumorOffer();
 if(evening.smoke&&t-evening.smoke.begin>=6.4)evening.smoke=null;
 if(streetReturn&&evening.minutes>=22*60+30&&t>=nextStreetSick&&t>=streetSince+10&&!state.trail.length&&frontDoorAt===null){
   streetSick=t;
   nextStreetSick=t+96;
   speakStreet('Gast','Puh … ich brauch kurz frische Luft.');
 }
 for(const [delay,name,fromRight] of streetSchedule){
   const gone=name==='Holger'&&holgerWasEscorted()||name==='Elleg'&&evening.ellegLeaving!==null||name==='Idde'&&evening.leaving;
   const arrival=name==='Holger'&&!streetReturn&&ledger.day===1?6:delay;
   if(name===playerName()||gone||t<streetSince+arrival||streetVisitSeen.has(name))continue;
   const end=spawnStreetGuest(name,t,fromRight,name==='Holger');
   if(!streetReturn)streetArrivals.set(name,end);
 }
 advancePubRain(t);
 for(const guest of streetActors){
   const greetAt=guest.pause?guest.pauseAt+.6:guest.end-2.1;
   if(!guest.greeted&&t>=greetAt&&t<guest.end){
     if(guest.name==='Holger'&&!streetReturn&&ledger.day===1){
       showSceneSpeech('Holger',holgerPaydayLine,5.5,{
         nearby:()=>!villageDialog.open&&!villageRouteDialog.open&&!frontEntry.disabled&&
           !pubClosedForNight()&&performance.now()/1000<guest.end,
         onStart:()=>{guest.greeted=true;},
       });
       continue;
     }
     guest.greeted=true;
     if(guest.name!=='GastPflaume'&&!state.trail.length&&!state.freeTarget&&frontDoorAt===null){
       if(guest.name==='GastBraun')showSceneAside(guest.name,kerb.active?'Endlich Kerb!':'Komm, oben rechts ist bestimmt noch frei.',5);
       else talkOutside(guest.name);
     }
   }
 }
 const chatNames=outdoorChatters(t).map(guest=>guest.name).join(',');
 if(chatNames!==streetChatNames&&actionMenuSource===streetOptions)setActionMenu(streetOptions);
 streetChatNames=chatNames;
 if(frontDoorAt===null||t-frontDoorAt<.38)return;
 frontDoorAt=null;
 frontEntry.disabled=false;
 if(!streetReturn)for(const guest of streetActors)if(guest.end>t)streetArrivals.delete(guest.name);
 streetActors.length=0;
 streetVisitSeen.clear();
 streetChatNames='';
 streetSick=null;
 resetStreetCold();
 state.room='ground';
 placeTim('foyer');
 restorePubAudio();
 evening.smoke=null;
 if(!streetReturn&&!onlineSession&&!kerb.active){
   evening.guestStart=t;
   jumpTo(evening.minutes);
 }
 streetReturn=false;
 updateCamera(0,true);
 refresh();
 if(!continueForgottenReturn())speakFoyer();
 rainAtFoyer();
 reactToKerbSick(t);
 storeLedger();
 const followup=frontDoorFollowup;
 frontDoorFollowup=null;
 if(followup)travel('entry',followup);
}
function enterTaproom(){
 if(playerAsleep())return;
 restorePubAudio();
 travel('entry',()=>{
   restorePubAudio();
   playRoomSound('./glas-abstellen.wav',0,.35);
   if(isAfterKerbMorning())greetAfterKerb();
   else if(oldTab())tabReminder();
   else if(firstVisitPending())firstVisitAtCounter();
   else if(!greetFromIdde())speak(playerName(),kerb.active?'Endlich Kerb! Auf zum Stammtisch.':'Tür auf. Links der Stammtisch, rechts die Vierertische.');
   greetStammplatz();
   refresh();
   storeLedger();
 });
}
function foyerActions(){
 if(!hallwayVisible()||playerAsleep()||mustUseWc())return [];
 if(pubClosedForNight())return [homeDayAction()];
 const games=[['pinball','Flipper spielen'],['retro','Wonder Boy spielen'],['waldlicht','Rimhorner Heimweg spielen']];
 return [
   ['Schankraum betreten',enterTaproom],
   ...(saschaJacketWaiting()?[['Saschas Jacke untersuchen',inspectSaschaJacket]]:[]),
   ...games.map(([id,label])=>[label,()=>{
     const cabinet=places.find(place=>place.id===id);
     travel(cabinet.id,()=>{
       setActionMenu(foyerActions);
       cabinet.act();
     });
   }]),
   ['Zigarettenautomat ansehen',()=>travel('foe',vending)],
   ['Die Treppe runter in den Hof',leavePubThroughBackDoor],
   ['Vor die Kneipe gehen',leavePub],
 ];
}
function speakFoyer(){
 speak(playerName(),isAfterKerbMorning()?'Es riecht schon nach Hering.':kerb.active?'Endlich Kerb! Drinnen sind sie schon am Feiern.':'Im Vorraum hört man schon die Leute drinnen.',foyerActions);
 actionsMenu.open=true;
}
function drawFront(t){
 if(frontArt.complete&&frontArt.naturalWidth){
   const height=canvas.width*frontArt.naturalHeight/frontArt.naturalWidth;
   ctx.imageSmoothingEnabled=false;
   const top=(canvas.height-height)/2;
   ctx.drawImage(villageSeasonArt(frontArt,'front',!ledger.stories.chestnutDay),0,top,canvas.width,height);
   if(ledger.stories.chestnutDay){
     const age=ledger.day-ledger.stories.chestnutDay,scale=canvas.width/frontArt.naturalWidth;
     const winter=villageSeason()==='Winter';
     drawChestnutFrontView(winter?'schlauch':age>=8?'frucht':age>=5?'laub':'schlauch',0,0,1536,1024,top,scale);
     if(!winter&&age>=2&&age<5)drawChestnutFrontView(age>=3?'blatt':'knospe',445,205,600,400,top,scale);
   }
 }
 if(frontDoorAt!==null){
   const gap=Math.round(15*Math.min(1,(t-frontDoorAt)/.28));
   if(gap>0){
     box(104-gap,193,gap,40,'#32202b');
     box(104-gap,230,gap,3,'#d99448');
     box(104-gap,194,1,37,'#efb557');
   }
 }
 drawKnockWindow(t);
 drawOutsideSoil();
 if(kerb.active){drawStreetKerb(t);drawKerbPuppet(t);}
 drawUrquellBoard();
 if(kerb.active)drawKerbStreetGuests(t);
 if(villageSeason()==='Winter')drawVillageSnow(ctx,t,0,0,canvas.width,canvas.height);
 else drawPubRain(t);
 drawVillageArrows();
 drawHaschertStreet(t);
 for(const guest of streetActors){
   if(guest.name===onlineGuest()?.role||t<guest.begin||t>=guest.end)continue;
   const standing=guest.pause&&t>=guest.pauseAt&&t<guest.resumeAt;
   const returning=guest.pause&&t>=guest.resumeAt;
   const pos=standing?guest.at:returning?along(guest.finish,(t-guest.resumeAt)/guest.finish.duration):along(guest.path,(t-guest.begin)/guest.path.duration);
   let smoking=false;
   if(standing&&guest.name==='Holger'){
     ctx.save();
     ctx.translate(...pos);
     smoking=drawHolgerSmoking(t,guest.pauseAt+.55,false,-1);
     ctx.restore();
   }
   if(!smoking)drawStreetWalker(...pos,guest.name,t,!standing,returning||guest.fromRight?-1:1);
   if(villageSeason()!=='Winter')drawUmbrella(guest.name,...pos,t);
 }
 if(streetSick!==null&&t-streetSick<11)drawStreetSick(t);
 drawOnlineGuest(t);
 if(playerStreetCold!==null){
   const age=t-playerStreetCold;
   const shiver=Math.sin(age*39);
   ctx.save();
   ctx.translate(state.x+shiver*.7,state.y);
   ctx.rotate(shiver*.065);
   const distance=state.y>=274?1:.82+(state.y-232)*.18/42;
   ctx.scale(distance,distance);
   const name=playerName();
   sprite(0,0,name,t,false,null,state.facing);
   ctx.restore();
   const breath=(age*1.6)%1;
   for(let i=0;i<3;i++)oval(state.x+state.facing*(8+breath*8+i*2),state.y-spriteHeight(name)*distance*.79-breath*6-i*(i%2),
     1+breath*2,1.1,'#d7e8ef'+(breath<.6?'8c':'46'));
   return;
 }
 if(playerStreetSick!==null){
   const bend=smooth((t-playerStreetSick)/.4)*(1-smooth((t-playerStreetSick-1.6)/.6));
   ctx.save();
   ctx.translate(state.x,state.y);
   ctx.rotate(state.facing*.34*bend);
   sprite(0,0,playerName(),t,false,null,state.facing);
   ctx.restore();
   if(bend>.65)queueSceneSpeech(playerName(),'Uff …',state.x,state.y-41);
   return;
 }
 const moving=Boolean(state.trail.length||state.freeTarget);
 ctx.save();
 ctx.translate(state.x,state.y);
 const smoking=playerName()==='Holger'&&evening.smoke&&!moving&&drawHolgerSmoking(t,evening.smoke.begin,!state.shirtOn,state.facing);
 ctx.restore();
 const gesture=evening.smoke&&!moving?smokingPose(t,evening.smoke.begin,!state.shirtOn):null;
 if(!smoking)drawStreetWalker(state.x,state.y,playerName(),t,moving,state.facing,gesture);
}
const kerbStreetGuests=[
 {sprite:0,stops:[[72,292,1],[144,291,-1]],via:[[115,298]],delay:0},
 {sprite:1,stops:[[91,304,-1],[177,304,1]],via:[[136,307]],delay:5},
 {sprite:2,stops:[[129,280,1]]},
 {sprite:3,stops:[[209,295,-1],[321,281,1]],via:[[259,297],[278,281]],delay:8},
 {sprite:4,stops:[[196,302,1]]},
 {sprite:5,stops:[[340,282,1],[374,280,-1]],via:[],delay:3},
 {sprite:6,stops:[[358,281,-1]]},
 {sprite:7,stops:[[168,287,1],[220,282,-1]],via:[[193,284]],delay:9},
];
const kerbStreetRest=9;
function kerbStreetGuestAt(guest,time){
 const {stops:[first,second],delay,sprite}=guest;
 if(!second||mayVisitorMotion.matches){
   const [x,y,face]=first;
   return {x,y,face,sprite,walking:false};
 }
 guest.outward??=walkPlan([first.slice(0,2),...guest.via,second.slice(0,2)],23);
 guest.inward??=walkPlan(guest.outward.points.map(point=>point.pos).reverse(),23);
 const leg=kerbStreetRest+guest.outward.duration;
 const phase=(Math.max(0,time)+delay)%(2*leg);
 const returning=phase>=leg;
 const age=phase%leg;
 const [x,y,face]=returning?second:first;
 if(age<kerbStreetRest)return {x,y,face,sprite,walking:false};
 const path=returning?guest.inward:guest.outward;
 const progress=(age-kerbStreetRest)/path.duration;
 const [px,py]=along(path,progress);
 return {x:px,y:py,face:festivalWalkFace(path,progress,face),sprite,walking:true};
}
function drawKerbStreetGuests(t){
 const guests=kerbStreetGuests.filter(({sprite})=>!hasGuestWcTrip(kerbGuests[sprite].name))
   .map(guest=>kerbStreetGuestAt(guest,t-kerb.begin));
 for(const guest of guests.sort((a,b)=>a.y-b.y)){
   const height=festivalProjectedHeight(41+(guest.y-290)*.20,guest);
   paintMayVisitor(ctx,{...guest,height,yardGuest:true},t);
 }
 const star=kerbGuests.at(-1);
 if(!hasGuestWcTrip(star.name))drawKerbPerson(star,kerbGuests.length-1,106,291,t,false,'none');
}
function drawStreetKerb(t){
 const x=356,y=284;
 line([[124,185],[192,201],[267,190],[x,165],[432,184]],'#6d5754');
 for(let i=0;i<19;i++){
   const dx=134+i*16;
   const dy=dx<x?194-((dx-207)/148)**2*23:166+(dx-x)*.25;
   box(dx,dy,3,3,['#f7bd66','#df805c','#9ec7bb'][i%3]);
 }
 drawKerbTree(x,y,t);
}
const kerbTreeArt=new Image();
kerbTreeArt.src='./kerbbaum.png';
function kerbTreeTop(){return 151-Math.round((kerbTreeHeight()-8)*5);}
function isKerbTreeHit(x,y){
 if(!kerb.active)return false;
 const spread=Math.round((284-kerbTreeTop())*Math.sin(kerbTreeAngle()));
 return hitRegion([319,kerbTreeTop(),74+spread,284-kerbTreeTop()],x,y);
}
function drawKerbTree(x,y,t){
 oval(x,y,13,3,'#211d26a0');
 drawKerbTreeArt(ctx,x,y,y-kerbTreeTop(),kerbTreeAngle(t));
}
function drawKerbTreeArt(c,x,y,height,angle){
 c.save();
 c.translate(x,y);
 c.rotate(angle);
 c.imageSmoothingEnabled=false;
 if(kerbTreeArt.complete&&kerbTreeArt.naturalWidth){
   const width=height*kerbTreeArt.naturalWidth/kerbTreeArt.naturalHeight;
   c.drawImage(kerbTreeArt,-width/2,-height,width,height);
 }else{
   c.fillStyle='#775735';c.fillRect(-2,-height,5,height);
   c.fillStyle='#305545';c.fillRect(-17,-height*.72,34,8);
 }
 c.restore();
}
function drawStreetSick(t){
 const age=t-streetSick;
 const x=405+(age<3?46*(1-age/3):age>8?46*(age-8)/3:0);
 ctx.save();
 ctx.translate(x,298);
 if(age>=3&&age<8)ctx.transform(1,0,-.35-.1*Math.sin(t*7),.74,0,0);
 drawKerbPerson(kerbGuests[4],4,0,0,t,age<3||age>8,'none');
 ctx.restore();
 if(age>=3&&age<8)queueSceneSpeech(kerbGuests[4].name,'Uff …',405,256);
}
function drawStreetWalker(x,y,name,t,moving,face,gesture=null){
 ctx.save();
 ctx.translate(x,y);
 const distance=y>=274?1:.82+(y-232)*.18/42;
 ctx.scale(distance,distance);
 sprite(0,0,name,t,moving,null,face,gesture);
 ctx.restore();
}
frontEntry.addEventListener('click',enterPub);
kerbSickButton?.addEventListener('click',startKerbSick);
