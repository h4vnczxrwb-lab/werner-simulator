'use strict';

const festHallMenu={
 get himbi(){return drinks.himbi;},
 beer:{name:'Bier · 0,4 l',cost:250,ml:400,alcohol:43},
 asbach:{name:'Asbach-Cola',cost:200,ml:200,alcohol:46},
 rotwein:{name:'Rotwein · 0,2 l',cost:250,ml:200,alcohol:45},
 weisswein:{name:'Weißwein · 0,2 l',cost:250,ml:200,alcohol:44},
 bratwurst:{name:'Bratwurst im Brötchen',cost:250},
 fries:{name:'Portion Pommes',cost:150},
};
const mayHallWc=document.querySelector('#village-may-wc');
const mayHallWcPath=[[72,73],[78,62],[74,60],[70,58]];
let mayHallWcTimer=null;
function atMayFestVenue(){
 return gameStarted&&villageDialog.open&&currentVillagePlace===villagePlaces.bushalle&&mayFestUnlocked();
}
function atMayFest(){
 return atMayFestVenue()&&mayHallWcTimer===null&&canVisitVillagePlaces(villagePlaces.bushalle);
}
const mayDrinkButton=document.querySelector('#village-may-drink');
let mayHeldOrder=null,mayFestSip=null,mayFreeWalk=false;
const festivalToasts=new Map(),festivalToastRounds=new Map();
const festivalSektAlcohol=27;
function resetFestivalToast(venue){
 festivalToasts.delete(venue);
 festivalToastRounds.delete(venue);
 if(venue==='kerb'){
   mayGuestOffers.hidden=true;
   mayGuestOffers.dataset.offers='';
   mayGuestOffers.replaceChildren();
   mayBoothStreetCall.hidden=true;
   mayBoothStreetCall.removeAttribute('data-kerb');
   mayRideCall.hidden=true;
   mayRideCall.removeAttribute('data-kerb');
 }
}
function beginFestivalToast(venue,winner,guests,now=performance.now(),limit=3){
 const candidates=guests.filter(guest=>!guest.name&&!guest.playing&&!guest.prize&&guest.sprite!==winner?.sprite);
 if(winner)candidates.sort((a,b)=>Math.hypot(a.x-winner.x,a.y-winner.y)-Math.hypot(b.x-winner.x,b.y-winner.y));
 const people=new Map();
 if(winner)people.set(winner.sprite,winner);
 for(const guest of candidates){
   if(people.size>=limit)break;
   if(!people.has(guest.sprite))people.set(guest.sprite,guest);
 }
 if(!people.size)return;
 festivalToasts.set(venue,{people,winner:winner?.sprite,begin:now,served:false});
 if(winner?.roundId)festivalToastRounds.set(venue,winner.roundId);
}
function updateFestivalToast(venue,visitors,guests,now){
 const winner=visitors.find(guest=>guest.prize==='sekt'&&guest.rest>=.55&&guest.rest<3);
 let toast=festivalToasts.get(venue);
 if(toast&&now-toast.begin>=6100){
   festivalToasts.delete(venue);
   toast=null;
 }
 if(!toast&&winner&&festivalToastRounds.get(venue)!==winner.roundId){
   beginFestivalToast(venue,winner,guests,now);
   toast=festivalToasts.get(venue);
 }
 if(!toast)return;
 const time=(now-toast.begin)/1000;
 if(time>=3.8&&!toast.served){
   toast.served=true;
   for(const sprite of toast.people.keys()){
     const {name}=kerbGuests[sprite];
     recordGuestDrink(name,festivalSektAlcohol);
     recordGuestFluid(name,mayBoothGlassMl);
   }
 }
 for(const [sprite,original] of toast.people){
   const guest=guests.find(actor=>!actor.name&&actor.sprite===sprite&&Math.hypot(actor.x-original.x,actor.y-original.y)<45);
   if(!guest)continue;
   guest.playing=false;
   guest.walking=false;
   guest.x=original.x;
   guest.y=original.y;
   guest.rest=0;
   if(sprite===toast.winner&&time<2.4){
     guest.prize='sekt';
     guest.pour=time>.45&&time<2.05?.90:0;
   }else{
     guest.prize=null;
     guest.drink='sekt';
     guest.toast=time;
   }
 }
}

const mayGuestOffers=document.querySelector('#village-may-winners');
const mayGuestPrizeLines={
 sekt:['Mit dem Sektgewinner anstoßen','Guck mal, eine ganze Flasche! Die trinken wir zusammen. Willst du ein Glas?',
   'Ein Glas nehmen und anstoßen','Auf die Schießbude! Komm, ich schenk den anderen auch noch ein.'],
 baer:['Den Teddy bewundern','Guck, was ich geschossen hab. Der hat sogar eine Schleife. Magst du ihn haben?',
   'Den Teddy annehmen','Hier. Pass auf, dass er dir nicht noch dein Bier wegsäuft.'],
 schraubenzieher:['Auf den Schraubenzieher ansprechen','Eigentlich wollt ich eine Rose. Kannst du den Schraubenzieher gebrauchen?',
   'Den Schraubenzieher annehmen','Hier. Dann muss ich ihn wenigstens nicht den ganzen Heimweg im Schuh suchen.'],
 blume:['Auf die Rose ansprechen','Die Rose hab ich drüben geschossen. Kennst du jemanden, dem du damit eine Freude machen kannst?',
   'Die Rose annehmen','Dann nimm sie mit. Vielleicht freut sich ja jemand.'],
};
const mayBoothStreetCall=document.querySelector('#may-booth-street-call');
const mayRideCall=document.querySelector('#may-ride-call');
const mayRideCalls=[
 'Herbei, herbei! Schiffschaukel, eine Mark die Fahrt!',
 'Noch Plätze frei! Zu zweit kriegt ihr mehr Schwung!',
 'Ei, wer will noch mal? Gleich geht’s wieder los!',
];
const mayBandBeatSeconds=60/122;
let mayBandTrack=null,mayBandLoading=false,mayBandRetry=0;
function mayBandBeatTime(fallback){
 if(!mayBandTrack)return fallback/mayBandBeatSeconds;
 const {source,startedAt}=mayBandTrack;
 return ((source.context.currentTime-startedAt)%source.buffer.duration-.03)/mayBandBeatSeconds;
}
function stopMayBandMusic(){
 if(!mayBandTrack)return;
 mayBandTrack.source.stop();
 mayBandTrack.source.disconnect();
 mayBandTrack.gain.disconnect();
 mayBandTrack=null;
}
function mayBandVolume(){
 return villagePicture.hasAttribute('data-may-hall')?.22:.055;
}
function syncMayBandMusic(){
 if(!atMayFestVenue()||!musicWanted||externalGameMusic){
   stopMayBandMusic();
   return;
 }
 if(mayBandTrack){
   const {gain}=mayBandTrack;
   if(gain.gain.value!==mayBandVolume())gain.gain.value=mayBandVolume();
   return;
 }
 if(mayBandLoading||roomAudio?.state!=='running'||performance.now()<mayBandRetry)return;
 const room=roomAudio;
 mayBandLoading=true;
 loadRoomSound('./maifest-kapelle.mp3').then(buffer=>{
   mayBandLoading=false;
   mayBandRetry=performance.now()+8000;
   if(!buffer||room!==roomAudio||!atMayFestVenue()||!musicWanted||externalGameMusic)return;
   const source=room.createBufferSource(),gain=room.createGain();
   source.buffer=buffer;
   source.loop=true;
   gain.gain.value=mayBandVolume();
   source.connect(gain);
   gain.connect(room.destination);
   source.start();
   mayBandTrack={source,gain,startedAt:room.currentTime};
 });
}
const kerbBoothResults={
 blume:'Getroffen! E Blumme für dich.',
 schraubenzieher:'Getroffen! En Schrauwezieher für dich.',
 sekt:'Getroffen! So e Flasche Rimmener Jahrgangssekt!',
 baer:'Hauptpreis! En schöne Teddy für dich.',
 daneben:'Leider alles denewe.',
};
let kerbBoothAnnouncement;
const kerbBoothPending=[];
const kerbBoothLastRound=new Map();
function resetKerbBoothCalls(){
 kerbBoothAnnouncement=null;
 kerbBoothPending.length=0;
 kerbBoothLastRound.clear();
}
function kerbBoothWords(time,visitors,allowed){
 for(const guest of visitors){
   if(!guest.result||guest.roundAge>=3.8)continue;
   const lane=guest.roundId.split(':')[0];
   if(kerbBoothLastRound.get(lane)===guest.roundId)continue;
   kerbBoothLastRound.set(lane,guest.roundId);
   if(allowed)kerbBoothPending.push(kerbBoothResults[guest.result]);
 }
 if(!allowed){
   kerbBoothAnnouncement=null;
   kerbBoothPending.length=0;
   return '';
 }
 const duration=4.2;
 if(kerbBoothAnnouncement?.start!==null&&time-(kerbBoothAnnouncement?.start??-Infinity)>=duration+.25){
   kerbBoothAnnouncement=null;
 }
 if(!kerbBoothAnnouncement&&kerbBoothPending.length){
   kerbBoothAnnouncement={start:null,words:kerbBoothPending.shift()};
 }
 if(!kerbBoothAnnouncement)return '';
 kerbBoothAnnouncement.start??=time;
 return time-kerbBoothAnnouncement.start<duration?kerbBoothAnnouncement.words:'';
}
function refreshMayFairCalls(time,visitors,kerbYard=false){
 const allowed=(kerbYard?atKerbYardFair():atMayFestVenue())&&!mayElekAtBooth&&!villagePicture.hasAttribute('data-may-hall')&&
   !storyChoiceDialog.open&&!inventoryDialog.open&&!mayFestDialog.open;
 const round=visitors.filter(guest=>guest.result&&guest.roundAge<3.8)
   .sort((a,b)=>a.roundAge-b.roundAge)[0];
 const toast=festivalToasts.get(kerbYard?'kerb':'may');
 const toastAge=toast?(performance.now()-toast.begin)/1000:0;
 const roundWords=kerbYard?kerbBoothWords(time,visitors,allowed):round&&mayBoothPrizeCalls[round.result];
 const boothWords=allowed?(roundWords||(!kerbYard&&toastAge>=2.6&&toastAge<4.3?'Sekt für die Runde. Prost!':'')):'';
 if(mayBoothStreetCall.textContent!==boothWords)mayBoothStreetCall.textContent=boothWords;
 mayBoothStreetCall.hidden=!boothWords;
 mayBoothStreetCall.toggleAttribute('data-kerb',kerbYard);
 const rideBeat=(time+17)%19;
 const rideWords=allowed&&rideBeat<(kerbYard?3.5:4.2)?(kerbYard?'':'Rudi: ')+mayRideCalls[(Math.floor((time+17)/19)-1+mayRideCalls.length)%mayRideCalls.length]:'';
 mayRideCall.toggleAttribute('data-kerb',kerbYard);
 if(mayRideCall.textContent!==rideWords)mayRideCall.textContent=rideWords;
 mayRideCall.hidden=!rideWords;
 syncMayBandMusic();
}
function talkToMayRideOperator(){
 if(!fairgroundVisitAvailable()||mayElekAtBooth)return;
 openStoryChoice('Rudi von der Schiffschaukel','Eine Mark die Fahrt. Setz dich rein und hol Schwung, wenn’s Boot am höchsten Punkt ist!',[
   ['Zur Schiffschaukel',()=>openMayFestGame('swing')],['Noch übers Fest gehen',()=>{}],
 ],villageDialog);
}
mayRideCall.addEventListener('click',talkToMayRideOperator);
document.querySelector('#village-place').addEventListener('click',syncMayBandMusic);
function refreshMayGuestOffers(guests=mayVisibleGuests){
 const inKerb=atKerbYardFair();
 const available=(inKerb||atMayFestVenue())&&!mayElekAtBooth?guests.filter(guest=>guest.offer):[];
 const signature=available.map(({offer,sprite})=>offer+sprite).join(',');
 if(mayGuestOffers.dataset.offers===signature)return;
 mayGuestOffers.dataset.offers=signature;
 mayGuestOffers.replaceChildren();
 for(const {offer} of available){
   addButton(mayGuestOffers,mayGuestPrizeLines[offer][0],()=>{
     const current=inKerb?kerbFairVisibleGuests:mayVisibleGuests;
     const guest=current.find(candidate=>candidate.offer===offer);
     if(guest)openMayGuestOffer(guest);
   });
 }
 mayGuestOffers.hidden=!signature;
}
function openMayGuestOffer(guest){
 if(!fairgroundVisitAvailable()||mayElekAtBooth||!guest.offer)return;
 const name=displayGuestName(kerbGuests[guest.sprite].name);
 const [,line,action]=mayGuestPrizeLines[guest.offer];
 openStoryChoice(name,line,[[action,()=>acceptMayGuestPrize(guest,name)],['Später vielleicht',()=>{}]],villageDialog);
}
function acceptMayGuestPrize(guest,name){
 if(!fairgroundVisitAvailable()||maxPromilleHomeAvailable())return;
 const key=guest.offer,bank=mayBoothSave();
 if(bank.guestPrizeDays[key]===ledger.day)return;
 if(key==='sekt'&&mayFestSip){
   openStoryChoice(name,'Trink ruhig erst aus. Ich heb dir ein Glas auf.',[['Zurück',()=>{}]],villageDialog);
   return;
 }
 bank.guestPrizeDays[key]=ledger.day;
 if(key==='sekt'){
   const venue=atKerbYardFair()?'kerb':'may';
   if(!festivalToasts.has(venue))beginFestivalToast(venue,guest,venue==='kerb'?kerbFairVisibleGuests:mayVisibleGuests);
   drinkMayBoothGlass();
   beginMayFestSip('sekt');
   playActionSound('./glas-abstellen.wav',.5);
 }else bank.prizes[key]++;
 changeFestivalRelationship(kerbGuests[guest.sprite].name,1);
 storeLedger();
 villageSpeech.hidden=false;
 villageDialogue.textContent=mayGuestPrizeLines[key][3];
 villageSpeaker.textContent=name;
}

const mayGuestChatter=document.querySelector('#may-guest-chatter');
const mayChatterLines=[
 {speakers:[3,5],lines:['Unser Bollerwagen hat von Haingrund bis hier gequietscht.', 'Das war eure Musik unterwegs? Na, dann wird’s Zeit für die Kapelle.'],
   action:'Nach der Maitour fragen',reply:'Wir sind vormittags los. Oben am Waldrand gab’s das erste Bier. Danach immer dem Bollerwagen nach.'},
 {speakers:[7,2],lines:['Drinnen spielen sie schon. Kommst du mit tanzen?', 'Gleich. Ich stell erst mein Glas ab, sonst haben wir alle was davon.'],
   action:'Über die Musik reden',reply:'Die Kapelle hat grad einen Walzer gespielt. Jetzt wünschen sie sich vorne einen Schlager. Komm nachher mit rein!'},
 {speakers:[4,6],lines:['Was hast du da an der Schießbude gewonnen?', 'Einen Schraubenzieher. Ich wollte eigentlich die Rose.'],
   action:'Nach der Schießbude fragen',reply:'Gleich links am Eingang. Wenn der Plüschbär noch hängt, probier ich’s nachher noch mal.'},
 {speakers:[3,5],lines:['Bleibt ihr bis zum letzten Lied?', 'Klar. Heim laufen wir erst, wenn das letzte Fass leer ist.'],
   action:'Sich dazustellen',reply:'Hol dir ein Bier und stell dich zu uns. Nachher gehen wir zusammen rüber zur Schiffschaukel.'},
];
let mayCurrentChatter=null;
function refreshMayGuestChatter(time){
 const talkIndex=Math.floor(time/16);
 const beat=time%16;
 const talk=mayChatterLines[talkIndex%mayChatterLines.length];
 const line=beat<5.5?0:1;
 const speaker=talk.speakers[line];
 const guest=mayVisitorHangouts.find(person=>person.sprite===speaker);
 const active=beat<11&&atMayFestVenue()&&!mayElekAtBooth&&!villagePicture.hasAttribute('data-may-hall')&&
   !storyChoiceDialog.open&&!inventoryDialog.open&&!mayFestDialog.open;
 mayGuestChatter.hidden=!active;
 if(!active)return;
 const signature=talkIndex+':'+line;
 if(mayCurrentChatter?.signature===signature)return;
 const name=displayGuestName(kerbGuests[speaker].name);
 mayCurrentChatter={signature,talk,name,line};
 mayGuestChatter.querySelector('strong').textContent=name;
 mayGuestChatter.querySelector('span').textContent=talk.lines[line];
 mayGuestChatter.style.left=Math.max(26,Math.min(74,guest.x*100/660))+'%';
 mayGuestChatter.style.top=(guest.y-mayFestGuestHeight(guest.y)-5)*100/495+'%';
}
mayGuestChatter.addEventListener('click',()=>{
 if(!atMayFest()||!mayCurrentChatter)return;
 const {talk,name,line}=mayCurrentChatter;
 openStoryChoice(name,talk.lines[line],[[talk.action,()=>openStoryChoice(name,talk.reply,[['Weiterfeiern',()=>{}]],villageDialog)],
   ['Weitergehen',()=>{}]],villageDialog);
});

function heldMayOrder(){
 const orders=mayBoothSave().orders;
 return orders[mayHeldOrder]>0?mayHeldOrder:
   Object.keys(festHallMenu).find(key=>festHallMenu[key].ml&&orders[key]>0);
}
function refreshMayDrink(){
 const held=atMayFestVenue()||atKerbYardFair()?heldMayOrder():null;
 mayDrinkButton.hidden=!held&&!mayFestSip;
 mayDrinkButton.disabled=!fairgroundVisitAvailable()||Boolean(mayFestSip)||Boolean(mayElekAtBooth)||maxPromilleHomeAvailable();
 const key=mayFestSip?.key??held;
 if(key)mayDrinkButton.textContent=(key==='sekt'?'Sekt':festHallMenu[key].name.split(' · ')[0])+' trinken';
}
function resetMayFestPlayer(){
 clearTimeout(mayFestSip?.timer);
 mayFestSip=null;
 mayHeldOrder=null;
 mayFreeWalk=false;
 resetFestivalToast('may');
 mayCurrentChatter=null;
 mayGuestChatter.hidden=true;
 mayBoothStreetCall.hidden=true;
 mayRideCall.hidden=true;
 stopMayBandMusic();
 mayGuestOffers.replaceChildren();
 mayGuestOffers.dataset.offers='';
 mayGuestOffers.hidden=true;
 mayDrinkButton.hidden=true;
}
function mayFestGlassDrink(key,age,level,left){
 const drink=glassSip(key,age,[0,0],level,left,true).drink;
 drink.maxLean=.10;
 const type={rotwein:'wine',weisswein:'whiteWine',sekt:'sekt'}[key];
 if(key==='beer'){
   drink.paint=(_x,fill)=>drinkSprite('beer',-2,-4,fill);
   drink.rim=()=>[0,-6];
   drink.tableGrip=[2,4];
   drink.fingerGrip=true;
 }else if(key==='asbach'){
   const scale=.62;
   drink.paint=(x,fill)=>{
     ctx.save();
     ctx.translate(x+2,0);
     ctx.scale(scale,scale);
     drinkSprite('asbach',-2,-3,fill);
     ctx.restore();
   };
   drink.rim=side=>[(side>0?-4:0)+2,-5*scale];
 }else if(type){
   const scale=type==='sekt'?.62:.49;
   const {rim,bowl,foot}=mayStemGlass(type);
   // The midpoint of the stem sits inside the hand in the same local space
   // used to rotate the glass and to bring its rim to the lips.
   const top=-(bowl+(foot-bowl)*.48)*scale;
   drink.paint=(_x,fill)=>paintMayVisitorDrink(ctx,type,0,top,scale,fill);
   drink.rim=()=>[0,top+rim*scale];
   drink.fingerGrip=true;
 }
 return drink;
}
function mayFestHeldDrink(time){
 const sip=mayFestSip;
 const key=sip?.key??heldMayOrder();
 if(!key)return null;
 const frame=sip?servingDrinkFrame(key,time-sip.begin):{age:0,level:1,left:1};
 return mayFestGlassDrink(key,frame.age,frame.level,frame.left);
}
function beginMayFestSip(key){
 const begin=performance.now()/1000;
 const timer=setTimeout(()=>{
   mayFestSip=null;
   refreshMayDrink();
 },(drinkSips[key]??1)*sipDuration*1000);
 mayFestSip={key,begin,timer};
 refreshMayDrink();
}
mayDrinkButton.addEventListener('click',()=>{
 const key=heldMayOrder();
 if(key&&fairgroundVisitAvailable()&&!mayElekAtBooth)consumeFestHallOrder(key);
});

function walkOnMayFestGround(x,y){
 if(!atMayFest()||mayElekAtBooth||villageWalker.hidden||maxPromilleHomeAvailable()||
   (villageWalkFrame!==null&&!mayFreeWalk))return;
 // The booths and the swing frame occupy the left edge. The open ground
 // starts below them, while the central road goes further into the picture.
 const groundEdge=x<270?354:x<445?280:x<595?330:350;
 if(x<82||y<groundEdge)return;
 const [fromX,fromY]=villageWalkerPosition;
 const [toX,toY]=[x*100/mayVisitorCanvas.width,y*100/mayVisitorCanvas.height];
 const path=[];
 if((toX<41&&fromY<72)||(fromX<41&&toY<72))path.push([42,73]);
 if((toX>70&&fromY<66)||(fromX>70&&toY<66)){
   if(fromX>70)path.unshift([69,70]);
   else path.push([69,70]);
 }
 path.push([toX,toY]);
 if(mayFreeWalk)cancelAnimationFrame(villageWalkFrame);
 if(villagePicture.hasAttribute('data-may-hall')&&toY>68){
   villagePicture.removeAttribute('data-may-hall');
   villageTitle.textContent='Bushalle · 1. Mai';
 }
 mayFreeWalk=true;
 walkAtVillagePlace(path,()=>{mayFreeWalk=false;refreshMayHallWc();});
}

function refreshMayHallWc(){
 refreshMayDrink();
 mayHallWc.hidden=!atMayFestVenue()||pubClosedForNight();
 mayHallWc.disabled=!ledger.bladder||mayHallWcTimer!==null||villageWalkFrame!==null||playerAsleep();
 mayHallWc.textContent=mustUseWc()?'Blase voll · Aufs WC in der Halle':'Aufs WC in der Halle';
}
function resetMayHallWc(){
 clearTimeout(mayHallWcTimer);
 mayHallWcTimer=null;
 mayHallWc.hidden=true;
}
function useMayHallWc(){
 if(!atMayFestVenue()||pubClosedForNight()||!ledger.bladder||mayHallWcTimer!==null||
   villageWalkFrame!==null||playerAsleep()||maxPromilleHomeAvailable())return;
 villagePicture.removeAttribute('data-may-hall');
 villageTitle.textContent='Bushalle · 1. Mai';
 setVillageScene(playerName(),'Ich geh kurz in die Halle. Links sind die Toiletten.');
 walkAtVillagePlace(mayHallWcPath,()=>{
   villageWalker.hidden=true;
   mayHallWcTimer=setTimeout(()=>{
     mayHallWcTimer=null;
     if(!atMayFestVenue())return;
     ledger.bladder=0;
     nextBladderWarning=0;
     showVillageWalker(mayHallWcPath.at(-1));
     walkAtVillagePlace(mayHallWcPath.slice(0,-1).reverse(),()=>
       showBushalleMemory('So, wieder draußen. Das musste raus.'));
     progressRoutineAction('wc');
     storeLedger();
   },1200);
   refreshMayHallWc();
 });
 refreshMayHallWc();
}
mayHallWc.addEventListener('click',useMayHallWc);
function mayFestivalDayActive(){
 return gameStarted&&mayBoothSave().festivalDay===ledger.day;
}
function mayFestivalInventoryActive(){
 return atMayFest()||mayFestivalDayActive();
}
function festivalContext(){
 return atMayFest()?'may':kerbTalkAvailable()?'kerb':null;
}
function festivalPeople(mode){
 const guests=kerbGuests.slice(0,8).map(({name})=>({name,flirt:Object.hasOwn(kerbFlirts,name)}));
 const friends=(mode==='may'?mayVisitorFriends.map(([name])=>name):['Idde','Manu','Patrick','Raymundo','Hogan','Holger'])
   .filter(name=>name!==playerName()).map(name=>({name,flirt:false}));
 return mode==='may'?[...friends,...guests]:[...guests,...friends];
}
const mayFriendLines={
 Idde:'So voll war’s doch letztes Jahr um die Zeit noch lange net. Und wenn sich hier einer verguckt, sieht’s hoffentlich mei Mudder net.',
 Patrick:'Guck dir mal an, was hier los ist. Gehen wir nachher noch zum Werner oder bleiben wir bis zum letzten Lied?',
 Manu:'Die Fahne hängt noch. Damit haben weniger Leute gerechnet als mit gutem Wetter.',
 Raymundo:'Die Hälfte kenn ich vom Werner. Die andere Hälfte lern ich halt heut hier kennen.',
 Hogan:'Ich bleib erst mal hier. Beim Werner hör ich doch morgen sowieso, wer heut von der Schaukel gefloge ist.',
 Holger:'So voll war das hier lang net mehr. Ich hol mir gleich noch ’ne Worscht.',
 Kai:'Wir sind doch bloß wegen dem Bollerwagen gekommen. Jetzt stehen wir immer noch hier.',
 Michael:'Die Schießbude hat sogar Schraubenzieher. Kann ich beim Schrauben daheim gebrauchen.',
 Elleg:'Guck mal, hübsche Mädels von auswärts.\n\nToady: „Dass das bloß net dem Idde sei Mudder sieht.“',
 Toady:'Dass das bloß net dem Idde sei Mudder sieht. So schnell kommste sonst zu keiner Ruhe mehr.',
 Tim:'Mit dem Wetter und den ganzen Leuten können wir’s hier noch ’ne ganze Weile aushalten.',
};
function changeFestivalRelationship(name,points){
 const score=Math.max(-10,Math.min(10,conversationScore(name)+points));
 ledger.social[name]={...ledger.social[name],score};
 return score;
}
function openFestivalContacts(mode,gift=null){
 if(festivalContext()!==mode)return;
 if(inventoryDialog.open)inventoryDialog.close();
 if(mayFestDialog.open)mayFestDialog.close();
 if(mayCartDialog.open)mayCartDialog.close();
 const names=festivalPeople(mode);
 openStoryChoice(mode==='may'?'Maifest':'Kerb','Wen willst du ansprechen?',
   [...names.map(person=>[displayGuestName(person.name),()=>openFestivalPerson(mode,person,gift)]),['Zurück',()=>{}]],
   mode==='may'?villageDialog:null);
}
function festivalGift(mode,person,key){
 if(festivalContext()!==mode)return;
 const prizes=mayBoothSave().prizes;
 if(!['blume','schraubenzieher'].includes(key)||!prizes[key])return;
 prizes[key]--;
 const {name,flirt}=person;
 const welcome=key==='blume'?flirt:!flirt;
 changeFestivalRelationship(name,welcome?2:-2);
 storeLedger();
 const line=key==='blume'?(flirt?'Eine Rose von der Schießbude? Die ist schön. Danke dir.':
   'Ei, lieb gemeint, aber bei mir liegt die nachher bloß neben dem Bier.'):
   flirt?'Ein Schraubenzieher? Den hättest du besser einem von deinen Kumpels mitgebracht.':
   'Genau so einer fehlt mir. Den kann ich echt gebrauchen. Danke!';
 openFestivalPerson(mode,person,null,line);
}
function openFestivalPerson(mode,person,gift=null,line=null){
 if(festivalContext()!==mode)return;
 const {name,flirt}=person;
 const prizes=mayBoothSave().prizes;
 const actions=[];
 if(!gift&&mode==='may'&&name==='Elleg'&&!mayCartState().elekBoothSeen)
   actions.push(['Hey Elek, willst du auch mal schießen?',startMayElekBooth]);
 if(!gift&&mode==='may'){
   actions.push(['Nach der Maitour fragen',()=>openFestivalPerson(mode,person,null,
     'Wir sind heute Morgen los. An der Bushalle haben wir den Bollerwagen abgestellt. Erst mal ein Bier, und später gehen wir zum Tanzen rein.')]);
   actions.push(['Was läuft drinnen?',()=>openFestivalPerson(mode,person,null,
     'Die Kapelle spielt schon. Vorne bei der Bühne ist Platz zum Tanzen, hinten wird ausgeschenkt.')]);
 }
 if(!gift&&flirt)actions.push(['Ein bisschen flirten',()=>festivalFlirt(mode,person,0,true)]);
 if(prizes.blume&&(!gift||gift==='blume'))actions.push(['Eine Rose schenken',()=>festivalGift(mode,person,'blume')]);
 if(prizes.schraubenzieher&&(!gift||gift==='schraubenzieher'))
   actions.push(['Schraubenzieher schenken',()=>festivalGift(mode,person,'schraubenzieher')]);
 if(mode==='may'&&(prizes.sekt||mayBoothSave().openSekt))actions.push(['Eine Runde Sekt ausgeben',shareMayBoothSekt]);
 actions.push(['Mit jemand anderem reden',()=>openFestivalContacts(mode)],['Gespräch beenden',()=>{}]);
 const remark=line??(flirt?(mode==='may'?'Wir sind mit der Maitour in Rimhorn gelandet. Warst du schon drinnen tanzen?':kerbFlirts[name].intro):
   mayFriendLines[name]??'Hier ist heut ordentlich was los. Bleibst du nachher noch?');
 openStoryChoice(displayGuestName(name),remark,actions,mode==='may'?villageDialog:null);
}
const festivalFlirtLines=[
 ['Mich vorstellen und fragen, woher sie kommt','Klar, ich erzähl dir, wie wir hier gelandet sind.',
   'Behaupten, alle hätten nur auf mich gewartet','Ei, so wichtig geht’s hier auch wieder net zu.'],
 ['Nach ihrem Lieblingslied fragen und ihr zuhören','Mit dir kann man sich wenigstens unterhalten.',
   'Sie unterbrechen und nur vom Bollerwagen erzählen','Über den Bollerwagen habt ihr heut schon genug geredet.'],
];
function festivalFlirt(mode,person,step,good,line='Na, was hat dich denn heute hergeführt?'){
 if(festivalContext()!==mode)return;
 const {name}=person;
 const choices=[];
 const day=ledger.day;
 if(step<festivalFlirtLines.length){
   const [nice,reply,rude,rejection]=festivalFlirtLines[step];
   choices.push([nice,()=>festivalFlirt(mode,person,step+1,good,reply)],
     [rude,()=>festivalFlirt(mode,person,step+1,false,rejection)]);
 }else{
   if(ledger.social[name]?.day!==day){
     changeFestivalRelationship(name,good?2:-2);
     ledger.social[name].day=day;
     storeLedger();
   }
   if(good&&conversationScore(name)>=4&&mayBoothSave().quietDay[mode]!==day)
     choices.push([mode==='may'?'Fragen, ob sie hinter der Halle weiterreden möchte':'Fragen, ob sie kurz mit rauskommt',
       ()=>finishFestivalFlirt(mode,person)]);
   else if(good&&conversationScore(name)<4)line+=' Lass uns erst noch ein bisschen hier bleiben.';
 }
 choices.push(['Zurück zum Gespräch',()=>openFestivalPerson(mode,person)]);
 openStoryChoice(displayGuestName(name),line,choices,mode==='may'?villageDialog:null);
}
function finishFestivalFlirt(mode,person){
 if(festivalContext()!==mode||conversationScore(person.name)<4||mayBoothSave().quietDay[mode]===ledger.day)return;
 const where=mode==='may'?'Hinter der Halle ist’s ruhiger. Komm, da können wir weiterreden.':
   'Draußen beim Kerbbaum versteht man sich besser. Komm, wir gehen kurz raus.';
 openStoryChoice(displayGuestName(person.name),where,[
   ['Zusammen rübergehen',()=>{
     if(festivalContext()!==mode||mayBoothSave().quietDay[mode]===ledger.day)return;
     mayBoothSave().quietDay[mode]=ledger.day;
     progressAchievement('In Ruhe übers Fest geredet',8,true,false);
     if(mode==='may'){
       walkAtVillagePlace([[82,76],[94,72]],()=>showBushalleMemory('Ihr geht für eine Weile hinter die Halle und quatscht in Ruhe weiter.'));
     }else speak(person.name,'Hier hört man sich wenigstens. Schön, dass du rumgekommen bist.',kerbTalkBack());
   }],
   ['Hier bei den anderen bleiben',()=>openFestivalPerson(mode,person)],
 ],mode==='may'?villageDialog:null);
}

function festivalHallArt(key){
 const item=drinks[key];
 if(item?.art)return item.art;
 return ()=>{
   const canvas=document.createElement('canvas');
   canvas.width=72;canvas.height=84;
   const p=canvas.getContext('2d');
   p.translate(36,38);p.scale(3.2,3.2);
   paintMayVisitorDrink(p,key==='rotwein'?'wine':'whiteWine',0,0,1.08);
   return canvas.toDataURL();
 };
}
function festHallInventoryItems(){
 const orders=mayBoothSave().orders;
 return Object.entries(festHallMenu).flatMap(([key,{name}])=>orders[key]?
   [['',name+(orders[key]>1?' ×'+orders[key]:''),festivalHallArt(key),null,()=>inspectFestHallOrder(key)]]:[]);
}
function inspectFestHallOrder(key){
 const {name,ml}=festHallMenu[key];
 if(!mayBoothSave().orders[key])return;
 openQuestItemDetail(festivalHallArt(key),name,'An der Festtheke geholt.',
   [ml?'Trinken':'Essen',()=>consumeFestHallOrder(key)]);
}
function consumeFestHallOrder(key,fromRound=false){
 if((!mayFestivalInventoryActive()&&!kerb.active)||playerAsleep()||maxPromilleHomeAvailable()||mayFestSip||mayElekAtBooth)return;
 const bank=mayBoothSave();
 if(!fromRound&&!bank.orders[key])return;
 if(!fromRound)bank.orders[key]--;
 const {ml,alcohol}=festHallMenu[key],statsKey='maifest:'+key;
 if(ml){
   if(alcohol)recordPlayerDrink(alcohol);
   recordPlayerFluid(ml);
   if(key==='beer')recordRankingBeer(ml);
   progressConsumption(statsKey,ml);
   if(!fromRound&&(atMayFestVenue()||atKerbYardFair())){
     if(inventoryDialog.open)inventoryDialog.close();
     beginMayFestSip(key);
   }
 }else progressConsumption(statsKey);
 storeLedger();
 if(inventoryDialog.open)renderInventoryItems();
 if(maxPromilleHomeAvailable()){
   if(inventoryDialog.open)inventoryDialog.close();
   updateMaxPromilleHome();
 }
}
function openFestivalHall(){
 if(!atMayFest()||villageWalkFrame!==null)return;
 if(!villagePicture.hasAttribute('data-may-hall')){
   setVillageScene(playerName(),'Ich geh kurz rein zur Theke.');
   walkAtVillagePlace([[74,71],[79,60]],()=>{
     villageTitle.textContent='Bushalle · An der Festtheke';
     villagePicture.toggleAttribute('data-may-hall',true);
     openFestivalHall();
   });
   return;
 }
 openStoryChoice('Theke in der Bushalle','Komm rein! Was darf’s sein?',[
   ['Getränke und Essen bestellen',()=>festivalHallMenu()],
   ['Eine Runde für meine Leute holen',()=>festivalHallMenu(true)],
   ['Eine Runde für alle holen',()=>festivalHallMenu('all')],
   ['Wieder rausgehen',()=>leaveFestivalHall('Du kommst wieder raus auf den Festplatz.')],
 ],villageDialog);
}
function leaveFestivalHall(line){
 villagePicture.removeAttribute('data-may-hall');
 villageTitle.textContent='Bushalle · 1. Mai';
 setVillageScene(playerName(),line);
 walkAtVillagePlace([[76,70],[69,78]],()=>showBushalleMemory(line));
}
function festivalRoundGuests(all=false){
 if(all)return festivalPeople('may');
 const friends=festivalPeople('may').filter(({flirt})=>!flirt);
 return [...friends.slice(0,3),...festivalPeople('may').filter(({flirt})=>flirt).slice(0,2)];
}
function festivalHallMenu(round=false,line=null){
 if(!atMayFest())return;
 const count=round?festivalRoundGuests(round==='all').length+1:1;
 const options=Object.entries(festHallMenu).filter(([,item])=>!round||item.ml)
   .map(([key,{name,cost}])=>[(round?count+' × ':'')+name+' · '+mark(cost*count),()=>buyFestivalHallOrder(key,round)]);
 openStoryChoice('Theke in der Bushalle',line??(round?'Ein Glas für dich und eins für jeden in deiner Runde.':'Was willst du mit rausnehmen?'),
   [...options,['Zurück zur Theke',openFestivalHall],['Wieder rausgehen',()=>leaveFestivalHall('Du kommst wieder raus auf den Festplatz.')]],villageDialog);
}
function buyFestivalHallOrder(key,round){
 if(!atMayFest()||round&&mayFestSip)return;
 const {name,cost,ml}=festHallMenu[key];
 const guests=round?festivalRoundGuests(round==='all'):[];
 const total=cost*(guests.length+1);
 if(orderCashAvailable()<total){festivalHallMenu(round,'Dafür reicht dein Bargeld gerade nicht.');return;}
 changeCash(-total);
 playActionSound('./glas-abstellen.wav',.5);
 if(round){
   for(const {name:guest} of guests)changeFestivalRelationship(guest,1);
   consumeFestHallOrder(key,true);
   if(maxPromilleHomeAvailable())return;
   leaveFestivalHall('Alle stoßen mit an. '+guests.map(({name:guest})=>guest.split(' ')[0]).join(', ')+' sagen Danke für die Runde.');
 }else{
   mayBoothSave().orders[key]++;
   if(ml)mayHeldOrder=key;
   refreshMayDrink();
   storeLedger();
   festivalHallMenu(false,name+' kommt mit raus. Du findest die Bestellung im Maifest-Inventar.');
 }
}
