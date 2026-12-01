'use strict';

const kerbStartTime=10*60;
const kerbLunchTime=12*60;
const kerbLunchEnd=15*60;
const kerbGrillTime=18*60;
const kerb= {active:false,begin:0,next:0,chant:0,meal:null,chorus:null};
const kerbButton=document.querySelector('#kerb-evening');
const stereoButton=document.querySelector('#stereo-power');
const gameMusicButton=document.querySelector('#game-music');
const gameAudioStatus=document.querySelector('#game-audio-status');
const songRequest=document.querySelector('#stereo-request');
const stereoPanel=document.querySelector('#stereo-track');
const barbieNow=document.querySelector('#barbie-now');
const ownMusic=document.querySelector('#stereo-files');
const player=new Audio();
let stereoInput=null,lateStereoAt=null,lateStereoStarted=false;
let kerbMusicMuted=false;
const danceFloorSpots=[[218,81],[245,79],[270,87],[217,112],[247,115],[272,119]];
const uploadedTracks=[];
const stereoVolumeControl=document.querySelector('#stereo-volume');
const stereoVolumeDisplay=document.querySelector('#stereo-volume-value');
const stereoVolumeHint=document.querySelector('#stereo-volume-hint');
let stereoMaster=60;
const spotifyPanel=document.querySelector('#stereo-embed');
const spotifyStatus=document.querySelector('#spotify-status');
const spotifyPlaylist=document.querySelector('#spotify-open').href;
let spotifyController=null,spotifyLoading=false,spotifyReady=false,spotifyTarget=null,spotifyRoom=false,spotifyPlayPending=false;
let spotifyPlaying=false,spotifyResumeOnEntry=false;

const stereo={volume:.62,on:false,source:null,track:0,step:0,beatAt:0,songUntil:0,generation:0,voices:new Set()};
const danceTracks=[
 {artist:'Haddaway',title:'What Is Love',bass:45,pattern:[0,0,7,3,0,0,5,7]},
 {artist:'Corona',title:'The Rhythm of the Night',bass:43,pattern:[0,3,5,3,0,7,10,5]},
 {artist:'2 Unlimited',title:'No Limit',bass:46,pattern:[0,0,5,7,0,3,0,10]},
 {artist:'Snap!',title:'Rhythm Is a Dancer',bass:44,pattern:[0,7,3,2,0,5,3,7]},
 {artist:'Aqua',title:'Barbie Girl',bass:47,pattern:[0,5,3,10,2,7,5,12]},
];
const kerbCalls=[
 ['Wem is die Kerb?','Unser!','Vom Nawwel bis zum?','Brunser!','Un der is a noch?','Unser!'],
 ['Prost, ihr Säcke!','Prost, du Sack!','Sauft, ihr Säcke!','Sauf, du Sack!'],
];
const kerbChantButton=document.querySelector('#kerb-chant');
const kerbSong='Die Rimhorner Kerb, die Rimhorner Kerb, die Rimhorner Kerb ist da! Heidi heido, heidi heida!';
function startKerbCall(index,speaker,t){
 kerb.chorus={lines:kerbCalls[index],speaker,index:0,next:t,room:state.room};
}
function openKerbCalls(){
 if(!kerbTalkAvailable()||hallwayVisible()||dartFocus())return;
 speak(playerName(),'Was ruf ich?',kerbCalls.map((lines,index)=>[lines[0],()=>{
   startKerbCall(index,playerName(),performance.now()/1000);
   setActionMenu(state.room==='street'?streetOptions:locationActions);
 }]));
 actionsMenu.open=true;
}
kerbChantButton.addEventListener('click',openKerbCalls);
const kerbGuestArt=new Image();
kerbGuestArt.src='./kerb-gaeste.png';
const kerbPoseArt=new Image();
kerbPoseArt.src='./kerb-posen.png';
const kerbTableChairs=[2,3,null,1,null,3,null,2];
const kerbHands=[
 [[-3,-65],[0,-88]],[[-3,-65],[-1,-86]],[[0,-65],[5,-88]],[[-1,-64],[2,-87]],
 [[-3,-66],[4,-90]],[[-1,-66],[4,-89]],[[2,-66],[2,-89]],[[-3,-66],[2,-92]],
];
const kerbGuests=[
 {name:'Markus aus Seckmauern',wc:'wc1',drinkEvery:142,alcohol:24,drink:20,spot:[298+windowTableShift,133],delay:.6,at:'table4',height:40},
 {name:'Sandra aus Breitenbrunn',wc:'wc2',drinkEvery:169,alcohol:38,drink:19,spot:[353+windowTableShift,223],delay:1.9,at:'table2',height:43},
 {name:'Stefan aus Lützelbach',wc:'wc1',drinkEvery:119,alcohol:45,drink:21,spot:[198,123],delay:3.4,at:'stools',height:40},
 {name:'Nicole aus Haingrund',wc:'wc2',drinkEvery:154,alcohol:85,drink:16,spot:[358+windowTableShift,175],delay:5.0,at:'table3',height:45},
 {name:'Andreas aus Höchst',wc:'wc1',drinkEvery:131,alcohol:115,drink:24,spot:[292,65],delay:6.4,at:'rear',height:41},
 {name:'Tanja aus Mümling-Grumbach',wc:'wc2',drinkEvery:159,alcohol:20,drink:17,spot:[357+windowTableShift,265],delay:7.8,at:'table1',height:44},
 {name:'Thomas aus Breitenbrunn',wc:'wc1',drinkEvery:147,alcohol:60,drink:19,spot:[286+windowTableShift,182],delay:9.1,at:'table3',height:41},
 {name:'Claudia aus Seckmauern',wc:'wc2',drinkEvery:177,alcohol:32,drink:19,spot:[297+windowTableShift,242],delay:10.7,at:'table1',height:44},
];

function kerbDrinkInterval(guest){return guest.drinkEvery;}

function initKerb(){
 for(const [i,guest] of kerbGuests.entries()){
   const number=kerbTableChairs[i];
   guest.seat=number===null?null:seating[guest.at][number];
   const home=guest.seat?.pos??guest.spot;
   guest.walk=walkPlan([nodes.entry,...route('entry',guest.at).map(id=>nodes[id]),home],64);
   const spot=danceFloorSpots[i];
   if(spot){
     const path=[home,nodes[guest.at],...route(guest.at,'aisle4').map(id=>nodes[id]),spot];
     guest.toDance=walkPlan(path,68);
     guest.fromDance=walkPlan([...path].reverse(),68);
   }
 }
}

function resetKerb(){
 kerbMusicMuted=false;
 closeKerbCup();
 Object.assign(kerb,{active:false,begin:0,next:0,chant:0,meal:null,chorus:null});
 kerbButton.setAttribute('aria-pressed','false');
 kerbButton.textContent='Rimhorner Kerb';
 document.querySelector('#evening-year').textContent='1995';
}

function switchKerb(){
 if(onlineSession||evening.order)return;
 if(kerb.active){
   resetKerb();
   setLate(false);
   jumpTo(firstEveningMinute);
 }else startKerbDay();
 if(state.room==='street')speakStreet(playerName(),kerb.active?'Endlich Kerb!':'Vor der Kneipe ist es wieder ruhiger.');
 storeLedger();
}
function startKerbDay(){
 startKerb(true);
 setLate(false);
 jumpTo(kerbStartTime);
}
function startKerb(withMusic,t=performance.now()/1000,begin=t){
 Object.assign(kerb,{active:true,begin,next:t+9,chant:0,meal:null,chorus:null});
 document.querySelector('#evening-year').textContent='Kerb · 1997';
 kerbButton.setAttribute('aria-pressed','true');
 kerbButton.textContent='Kerb beenden';
 if(withMusic&&!stereo.on&&gameMusicWanted&&!externalGameMusic)startStereo(t,0);
}

function scheduleTone(frequency,start,length,gain,type){
 const output=stereoOutput();
 const oscillator=roomAudio.createOscillator();
 const volume=roomAudio.createGain();
 oscillator.frequency.value=frequency;
 oscillator.type=type;
 volume.gain.setValueAtTime(.0001,start);
 volume.gain.exponentialRampToValueAtTime(Math.max(.00012,gain*(stereoRoomGain?1:stereo.volume*stereoRoomProfile()[0])),start+.013);
 volume.gain.exponentialRampToValueAtTime(.0001,start+length);
 oscillator.connect(volume);
 volume.connect(output);
 stereo.voices.add(oscillator);
 oscillator.onended=()=>{stereo.voices.delete(oscillator);oscillator.disconnect();volume.disconnect();};
 oscillator.start(start);
 oscillator.stop(start+length+.015);
}
function playDanceStep(at,step,track){
 const frequency=note=>440*2**((note-69)/12);
 const degree=track.pattern[step%track.pattern.length];
 if(step%4===0)scheduleTone(58,at,.125,.041,'sine');
 scheduleTone(frequency(track.bass+(step%16>=8?5:0)),at,.112,.020,'triangle');
 if(step%2===0||step%16===15)scheduleTone(frequency(track.bass+24+degree),at,.145,.013,'triangle');
 if(step%4===2)scheduleTone(286,at,.048,.008,'square');
}
function clearStereoPlayback(){
 player.pause();
 player.onended=null;
 player.onerror=null;
 for(const oscillator of stereo.voices)oscillator.stop();
 stereo.voices.clear();
}
function syncSpotifySelection(){
 if(!spotifyPlayPending||!spotifyReady||!stereo.on||stereo.source!=='spotify')return;
 spotifyPlayPending=false;
 if(spotifyTarget!==stereo.spotifyUrl){
   spotifyController.loadEntity(stereo.spotifyUrl);
   spotifyTarget=stereo.spotifyUrl;
 }
 spotifyController.play();
}

function loadSpotifyPlayer(){
 if(spotifyLoading||spotifyController)return;
 spotifyLoading=true;
 window.onSpotifyIframeApiReady=api=>{
   api.createController(document.querySelector('#spotify-player'),{
     url:stereo.spotifyUrl??spotifyPlaylist,width:'100%',height:352
   },controller=>{
     spotifyController=controller;
     spotifyTarget=stereo.spotifyUrl??spotifyPlaylist;
     controller.addListener('ready',()=>{
       spotifyReady=true;
       if(stereoInside())syncSpotifySelection();
     });
     controller.addListener('playback_update',({data})=>{
       spotifyPlaying=data?.isPaused===false;
     });
     controller.addListener('playback_started',()=>{
       if(!stereo.on||stereo.source!=='spotify'){
         controller.pause();
         return;
       }
       if(!stereoInside()){
         spotifyResumeOnEntry=true;
         controller.pause();
         return;
       }
       spotifyPlaying=true;
       spotifyStatus.hidden=true;
     });
   });
 };
 const script=document.createElement('script');
 script.src='https://open.spotify.com/embed/iframe-api/v1';
 script.async=true;
 script.onerror=()=>{
   spotifyLoading=false;
   script.remove();
   spotifyStatus.textContent='Der Spotify-Player konnte nicht geladen werden. Öffne die Playlist über den Link.';
   spotifyStatus.hidden=false;
 };
 document.head.append(script);
}

function showSpotifyPlaylist(){
 spotifyRoom=true;
 spotifyPanel.hidden=false;
 spotifyPanel.open=true;
 spotifyStatus.textContent='Falls Spotify stumm bleibt, tippe im Player auf Play.';
 spotifyStatus.hidden=false;
 loadSpotifyPlayer();
 syncSpotifySelection();
}

function startStereo(t,number,fileIndex=null,spotifyUrl=spotifyPlaylist){
 if(evening.minutes>=closingTimeFor())return;
 cdSkip=null;
 const generation=++stereo.generation;
 clearStereoPlayback();
 const requested=uploadedTracks.findIndex(file=>file.name.toLowerCase().includes(danceTracks[number].title.toLowerCase()));
 const index=fileIndex??Math.max(0,requested);
 const custom=uploadedTracks[index];
 Object.assign(stereo,{on:true,source:custom?'files':'spotify',spotifyUrl,track:number,step:0,beatAt:0,songUntil:Infinity});
 stereoButton.textContent='Anlage ausmachen';
 stereoButton.setAttribute('aria-pressed','true');
 gameMusicButton.textContent='Musik aus';
 gameMusicButton.setAttribute('aria-pressed','true');
 barbieNow.hidden=true;
 if(!custom){
   spotifyPlayPending=true;
   spotifyResumeOnEntry=false;
   updateStereoVolumeControl();
   if(stereoInside())showSpotifyPlaylist();
   return;
 }
 spotifyController?.pause();
 spotifyPanel.hidden=true;
 spotifyRoom=false;
 spotifyResumeOnEntry=false;
 updateStereoVolumeControl();
 prepareRoomAudio();
 stereoPanel.textContent='Auf der Anlage: '+custom.name;
 if(!stereoInput&&roomAudio?.createMediaElementSource){
   try{
     stereoInput=roomAudio.createMediaElementSource(player);
     stereoInput.connect(stereoOutput());
   }catch{/* The element can play directly in browsers without media routing. */}
 }
 const next=()=>{
   if(stereo.generation===generation)startStereo(performance.now()/1000,number,(index+1)%uploadedTracks.length);
 };
 const fallback=()=>{
   if(stereo.generation!==generation)return;
   stopStereo();
   gameAudioStatus.textContent='Datei konnte nicht abgespielt werden. Tippe auf „Musik an“, um es erneut zu versuchen.';
 };
 player.volume=stereoInput?1:Math.min(1,stereo.volume*stereoRoomProfile()[0]);
 updateStereoRoom();
 player.src=custom.url;
 player.onended=next;
 player.onerror=fallback;
 player.play().catch(fallback);
}
function resetEveningStereo(){
 if(lateStereoAt!==null)stopStereo();
 lateStereoAt=null;lateStereoStarted=false;stereo.volume=.62;updateStereoRoom();
}
function maybeStartEveningStereo(t){
 const startTime=kerb.active?kerbDanceFrom:22*60;
 if(evening.minutes<startTime||evening.minutes>=closingTimeFor()||!kerb.active&&state.room!=='ground'||
   lateStereoStarted||!gameMusicWanted||externalGameMusic||kerbDance&&!kerbDance.done||kerb.active&&kerbMusicMuted)return;
 lateStereoStarted=true;
 if(stereo.on)return;
 lateStereoAt=t;
 stereo.volume=kerb.active?kerbPlaybackLevel():.08;
 startStereo(t,4);
}
function stopStereo(){
 cdSkip=null;
 ++stereo.generation;
 clearStereoPlayback();
 stereo.on=false;
 stereo.source=null;
 spotifyPlayPending=false;
 spotifyController?.pause();
 spotifyPlaying=false;
 spotifyResumeOnEntry=false;
 spotifyPanel.hidden=true;
 spotifyRoom=false;
 updateStereoVolumeControl();
 stereoPanel.hidden=true;
 barbieNow.hidden=true;
 stereoButton.setAttribute('aria-pressed','false');
 stereoButton.textContent='Anlage anmachen';
 gameMusicButton.textContent='Musik an';
 gameMusicButton.setAttribute('aria-pressed','false');
}
function kerbPlaybackLevel(){
 return evening.minutes<kerbDanceFrom?.80:1.04+.16*smooth((evening.minutes-kerbDanceFrom)/(closingTimeFor()-kerbDanceFrom));
}
function stereoInside(){
 return state.room==='ground'&&!['outside','bend','turn','outer','stairs'].includes(state.node);
}
function advanceStereo(t){
 if(!stereo.on)return;
 const inRoom=stereoInside();
 if(stereo.source==='spotify'){
   if(inRoom&&!spotifyRoom){
     const resume=spotifyResumeOnEntry;
     spotifyResumeOnEntry=false;
     showSpotifyPlaylist();
     if(resume&&spotifyReady&&!spotifyPlaying)spotifyController.resume();
   }
   if(!inRoom&&spotifyRoom){
     spotifyResumeOnEntry=spotifyPlaying;
     if(spotifyPlaying)spotifyController?.pause();
     spotifyPlaying=false;
     spotifyPanel.hidden=true;
     spotifyPanel.open=false;
   }
   spotifyRoom=inRoom;
   stereoPanel.hidden=true;
   return;
 }
 const part=smooth((evening.minutes-22*60)/(closingTimeFor()-22*60));
 const fade=lateStereoAt===null?1:.30+.70*smooth((t-lateStereoAt)/18);
 stereo.volume=kerb.active?kerbPlaybackLevel():(.62+.38*part)*fade;
 updateStereoRoom();
 stereoPanel.hidden=!inRoom;
}
function kerbMealAt(minutes=evening.minutes){
 if(!kerb.active||minutes>=closingTimeFor())return null;
 if(minutes>=kerbGrillTime)return 'bratwurst';
 if(minutes>=kerbLunchTime)return minutes<kerbLunchEnd?'hering':null;
 return 'morning';
}
function advanceKerbDay(t){
 if(!kerb.active)return;
 const meal=kerbMealAt();
 if(kerb.meal===meal)return;
 const labels={morning:'Frühschoppen',hering:'Heringsessen',bratwurst:'Bratwurst vom Grill'};
 document.querySelector('#evening-year').textContent='Kerb · 1997'+(meal?' · '+labels[meal]:'');
 const hadMeal=kerb.meal!==null;
 kerb.meal=meal;
 if(!meal||state.room!=='ground')return;
 const lines={
   morning:['Werner','Morsche! Der Frühschoppen geht los.'],
   hering:['Lissy','Zum Mittag gibt’s Hering mit Pellkartoffeln!'],
   bratwurst:['Lissy','Die Bratwurst ist fertig. Wer will eine?'],
 };
 showPubRemark(...lines[meal],t,5);
 if(hadMeal||meal!=='morning')refreshLocationMenu();
}
function advanceKerb(t){
 maybeStartEveningStereo(t);
 advanceStereo(t);
 const inRoom=state.room==='ground'&&!hallwayVisible()&&!dartFocus();
 const on=kerb.active&&evening.minutes<closingTimeFor();
 if(!on||kerb.chorus?.room!==state.room)kerb.chorus=null;
 if(on&&inRoom&&!kerb.chorus&&t>=kerb.next&&!evening.order&&(!timedSpeech||t>=timedSpeech.until)){
   const turn=kerb.chant++%4;
   if(turn===0||turn===2){
     const guests=kerbGuests.filter(guest=>!hasGuestWcTrip(guest.name)&&!kerbGuestPosition(guest,t)?.walking&&
       t>=kerb.begin+guest.delay&&!personAsleep(guest.name,t));
     startKerbCall(turn/2,guests.length?guests[Math.floor(kerb.chant/2)%guests.length].name:host(),t);
   }else{
     const words=turn===1?'Zur Mitte, zur Titte, zum Sack, zum Knie!':kerbSong;
     showSceneAside('Alle',words,5);
     kerb.next=t+24;
   }
 }
 const chorus=kerb.chorus;
 if(chorus&&t>=chorus.next){
   const words=chorus.lines[chorus.index];
   if(words){
     const speaker=chorus.index%2?'Alle':chorus.speaker;
     showSceneSpeech(speaker,words,2.1);
     chorus.index++;
     chorus.next=t+2.18;
   }else{
     kerb.chorus=null;
     kerb.next=t+23+Math.random()*9;
   }
 }
}

const stereoTopY=52;
function drawStereo(t){
 box(125,stereoTopY,24,12,'#26242e');
 for(const x of [125,143]){
   box(x,stereoTopY,6,12,'#44404d');
   box(x+1,stereoTopY+2,4,8,'#242530');
   box(x+2,stereoTopY+3,2,2,'#70717b');
 }
 box(132,stereoTopY+2,10,6,'#545369');
 box(133,stereoTopY+3,4,2,stereo.on?'#b4e184':'#685f62');
 if(!stereo.on)return;
 for(let i=0;i<(kerbDanceFloorOpen()?5:3);i++){
   const rise=(t*12+i*9)%29;
   label(i%2===0?'♪':'♫',140+rise*.52,stereoTopY-1-rise*.60,i===1?'#cba8d0':'#f4cb83',8);
 }
}
function kerbDanceFloorOpen(){
 return kerb.active&&evening.minutes>=kerbDanceFrom&&evening.minutes<closingTimeFor();
}
function kerbGuestPosition(guest,t){
 const i=kerbGuests.indexOf(guest);
 const since=t-kerb.begin-guest.delay;
 if(since<0)return null;
 const feast=eggGuestPosition('kerb-'+i,t);
 if(feast)return {...feast,at:'regulars',activity:'eggs'};
 if(since<guest.walk.duration)return {pos:along(guest.walk,since/guest.walk.duration),walking:true,at:guest.at,activity:'ambient'};
 const seat=guest.seat!==state.seatChoice?guest.seat:null;
 const atSeat={pos:seat?.pos??guest.spot,seat,walking:false,at:guest.at,activity:'ambient'};
 if(!guest.toDance||!kerbDanceFloorOpen()||personAsleep(guest.name,t))return atSeat;
 const minuteStart=(evening.minutes-kerbDanceFrom)*eveningMinuteSeconds;
 const realSeconds=onlineSession?t-onlineSession.eveningStart+(onlineFirstMinute()-kerbDanceFrom)*eveningMinuteSeconds:
   t-evening.clockStart+(evening.clockBase-kerbDanceFrom)*eveningMinuteSeconds;
 const partySeconds=minuteStart+Math.max(0,Math.min(eveningMinuteSeconds,realSeconds-minuteStart));
 const fromStart=partySeconds-i*1.6;
 if(fromStart<0)return atSeat;
 const phase=(fromStart+Math.floor(i/2)*15)%82;
 if(phase<guest.toDance.duration)return {pos:along(guest.toDance,phase/guest.toDance.duration),walking:true,at:'aisle4',activity:'none'};
 if(phase<57)return {pos:danceFloorSpots[i],walking:false,at:'aisle4',activity:'dance'};
 if(phase<57+guest.fromDance.duration){
   return {pos:along(guest.fromDance,(phase-57)/guest.fromDance.duration),walking:true,at:'aisle4',activity:'none'};
 }
 return atSeat;
}
function drawKerbDanceFloor(t){
 if(!kerbDanceFloorOpen())return;
 const frame=Math.floor(t/.48);
 const colors=['#c979914a','#709eaf4a','#d7ad694a','#9981bb4a'];
 for(let row=0;row<5;row++)for(let column=0;column<6;column++){
   box(207+column*13,68+row*12,12,11,colors[(frame+column+row)%colors.length]);
 }
}
function drawKerbCrowd(t){
 if(!kerb.active||dartFocus())return;
 for(const [i,guest] of kerbGuests.entries()){
   if(hasGuestWcTrip(guest.name))continue;
   const position=kerbGuestPosition(guest,t);
   if(!position)continue;
   const [x,y]=position.pos;
   const dancing=position.activity==='dance';
   const phase=t*6+i*.88;
   const step=dancing?Math.sin(phase)*3.3:0;
   const bounce=dancing?Math.max(0,Math.sin(phase*2))*2.2:0;
   drawKerbPerson(guest,i,x+step,y-bounce,t,position.walking,position.activity,
     dancing&&Math.cos(phase*.5)<0?-1:1,position.seat);
 }
}
function kerbGesture(i,t,activity){
 if(activity==='none')return null;
 if(activity==='dance')return kerbPose(i,Math.floor(t*4+i*.7)%2);
 if(activity==='eggs'){
   const bite=eggBitePhase(t,i*.49);
   if(bite===null)return null;
   const prop=(x,y)=>drawHeldFork(x,y,bite<.50);
   return {...kerbPose(i,bite>=.26&&bite<.68?1:0,prop),seatGesture:{lift:smooth(bite/.26)*(1-smooth((bite-.68)/.30)),prop}};
 }
 const age=(t-kerb.begin+i*3.21)%26;
 if(age<6||age>13)return null;
 const since=age-6;
 const smoking=(i+Math.floor((t-kerb.begin+i*3.21)/26))%2===0;
 if(smoking){
   const pose=smokingPose(since,0,false);
   return pose?{...kerbPose(i,pose.row,pose.prop),seatGesture:pose.seatGesture}:null;
 }
 const secondSip=since>=3.05;
 return glassSip('beer',secondSip?since-3.05:since,[0,0],secondSip?.55:1,secondSip?0:.55,true);
}
function kerbPose(i,row,prop){return attachedPose(kerbPoseArt,i,row,48,108,kerbHands[i][row],prop);}
const kerbOutfitCache=new WeakMap();
function kerbOutfitLevel(name,t){
 const alcohol=personAlcohol(name,t);
 return alcohol>=pantsLevel?2:alcohol>=shirtLevel?1:0;
}
function kerbOutfit(art,level,tileW,tileH){
 if(!level)return art;
 const cache=kerbOutfitCache.get(art)??new Map();
 if(cache.has(level))return cache.get(level);
 const outfit=document.createElement('canvas');
 outfit.width=art.naturalWidth;outfit.height=art.naturalHeight;
 const paint=outfit.getContext?.('2d',{willReadFrequently:true});
 if(!paint?.getImageData)return art;
 paint.drawImage(art,0,0);
 const frame=paint.getImageData(0,0,outfit.width,outfit.height);
 const data=frame.data;
 for(let y=0;y<outfit.height;y++){
   const row=(y%tileH)/tileH;
   const top=row>=.27&&row<.49;
   const legs=level===2&&row>=.56&&row<.89;
   if(!top&&!legs)continue;
   for(let x=0;x<outfit.width;x++){
     const column=(x%tileW)/tileW;
     const i=(y*outfit.width+x)*4;
     if(!data[i+3])continue;
     const r=data[i],g=data[i+1],b=data[i+2];
     const skin=r>g+18&&g>b+9&&r>115;
     if(top&&skin)continue;
     const shade=Math.round((r+g+b)/12);
     const undershirt=column>=.28&&column<=.72;
     const colors=top&&undershirt?[142,130,114]:legs&&row<.69?[64,79,91]:[111,73,55];
     data[i]=colors[0]+shade;data[i+1]=colors[1]+shade;data[i+2]=colors[2]+shade;
   }
 }
 paint.putImageData(frame,0,0);
 outfit.complete=true;outfit.naturalWidth=outfit.width;outfit.naturalHeight=outfit.height;
 cache.set(level,outfit);kerbOutfitCache.set(art,cache);
 return outfit;
}
function drawKerbPerson(guest,i,x,y,t,walking,activity='ambient',face=1,seat=null){
 if(!kerbGuestArt.complete||!kerbGuestArt.naturalWidth)return;
 const cell=[(i%4)*24,Math.floor(i/4)*48,24,48];
 const level=kerbOutfitLevel(guest.name,t);
 const gesture=walking?null:guestOrderPose(guest.name,t,seat,x,y)??kerbGesture(i,t,activity);
 if(gesture?.art?.complete)gesture.art=kerbOutfit(gesture.art,level,48,108);
 drawCharacter(kerbOutfit(kerbGuestArt,level,24,48),x,y,guest.height,t+i*.19,walking,face,cell,false,guest.name,gesture,seat);
}

const kerbSeatColors=[
 ['#85342d','#3b4760','#302821','#433025'],
 ['#dfcdb9','#826a49','#aa7757','#51352a'],
 ['#4c2633','#34435e','#302932','#3d2926'],
 ['#374849','#5a3d2c','#332824','#705435'],
 ['#50596b','#29262d','#302822','#3a2a27'],
 ['#5b492d','#334160','#2d2b34','#645037'],
 ['#652e32','#827050','#47342a','#8a8071'],
 ['#30282b','#3e455d','#332728','#554030'],
];

const friendSeatColors={
 Kai:['#283550','#26334b','#272730','#402e23'],Raymundo:['#d9cbc3','#253353','#24212a','#322920'],
 Michael:['#364b6a','#272b39','#211f26','#796047'],Werner:['#796358','#394054','#272730','#292c47'],
 Lissy:['#874942','#44383b','#282028','#6c4632'],Hogan:['#bd7b54','#374047','#2b2629','#b68d5a'],
};
function drawKerbSeated(art,cell,name,height,seat,arm,t,slump=0,bare=false,boxers=false){
 const index=cell?kerbGuests.findIndex(guest=>guest.name===name):-1;
 const rear=seat.direction==='north';
 const front=seat.direction==='south';
 if(index<0&&(seat.kind==='armchair'||seatedRoles.includes(name)||!friendSeatColors[name]))return false;
 const colors=kerbSeatColors[index]??friendSeatColors[name];
 if(!colors)return false;
 const [sx,sy,sw,sh]=cell??[0,0,art.naturalWidth,art.naturalHeight];
 const [top,pants,shoe,hair]=colors;
 const outfit=index>=0?kerbOutfitLevel(name,t):boxers?2:Number(bare||name==='Hogan');
 const skin=friendRig[name]?.skin[1]??'#bd805d';
 const shirt=outfit?skin:top;
 const width=height*.48,lap=-height*(1-torsoFraction);
 const bottom=boxers||outfit===2?'#ddd7c8':pants;
 const drink=arm?.drink;
 const gesture=arm?.seatGesture;
 const action=drink||gesture;
 const side=rear?-1:1;
 const facing=seat.direction==='west'?-1:1;
 const view={...sipView(seat,height,facing),shoulder:[side*width*.275,-height*.71]};
 const mouth=[rear?-width*.21:front?width*.07:width*.10,-height*.815];
 const pose=action?sipArmPose(drink??{age:0,spot:[0,0],held:false},height,view,mouth,gesture):null;
 const artwork=action?seatedArmArtwork(name,Boolean(outfit),shirt):null;
 const bareLegs=boxers||outfit===2||index===1&&outfit===0;
 for(const leg of [-1,1]){
   const x=leg*width*.20;
   const heel=rear?[x*1.35,-height*.18]:[x*(front?1.2:1.55)+(front?0:height*.15),-height*.06];
   const knee=rear?[x*1.6,lap+height*.065]:[x*(front?1.25:1.5)+(front?0:height*.19),lap+height*.13];
   const hip=[x*.65,lap-1];
   const shin=bareLegs?skin:pants;
   const thickness=height*(rear?.108:.133);
   line([hip,knee,heel],shin,thickness);
   line([hip,[mix(hip[0],knee[0],.55),mix(hip[1],knee[1],.55)]],bottom,thickness);
   oval(heel[0]+(rear?0:height*.027),heel[1]+1,height*.065,height*.039,boxers||outfit===2?skin:shoe);
   if(!boxers&&outfit!==2&&!rear)box(heel[0]-1,heel[1]+2,4,1,'#a39486');
 }
 if(rear&&action)drawSippingArm(artwork,height,drink,pose,gesture);
 const drawTorso=()=>{
   if(pose)ctx.transform(...pose.lean);
   if(rear||action||index<0){
     box(-width*.33,-height*.73,width*.66,lap+height*.73+1,shirt);
     box(-width*.36,-height*.69,width*.72,height*.15,shirt);
     box(-width*.28,lap,width*.56,height*.08,bottom);
     box(-width*.16,-height*.80,width*.32,7,skin);
     if(!rear){
       const inset=Math.round(sw*.23),start=Math.round(sh*.28),rows=Math.round(sh*.29);
       ctx.drawImage(art,sx+inset,sy+start,sw-2*inset,rows,-width*.30,-height*.72,width*.60,height*.34);
     }
     for(const edge of [-1,1]){
       if(action&&edge===side)continue;
       line([[edge*width*.29,-height*.70],[edge*width*.36,-height*.51],[edge*width*.32,lap]],shirt,height*.081);
       line([[edge*width*.36,-height*(outfit?.65:.57)],[edge*width*.32,lap]],skin,height*.057);
     }
     if(rear){
       const dark=outfit?'#92583f':seatedSleeves[name]?.[0]??'#392e38';
       line([[-width*.27,-height*.66],[-width*.25,lap]],dark,height*.029);
       line([[width*.24,-height*.66],[width*.26,lap]],dark,height*.025);
       const longHair=[2,5,7].includes(index)||name==='Lissy';
       oval(0,-height*.88,width*.26,height*.102,hair);
       box(-width*.24,-height*.89,width*.48,height*(longHair?.24:.12),hair);
       box(-width*.18,-height*.95,width*.24,1,index===6?'#cec2af':'#977253');
     }else{
       const headRows=Math.round(sh*.30);
       ctx.drawImage(art,sx,sy,sw,headRows,-width/2,-height,width,height*.30);
     }
   }else{
     const [ax,ay,aw,ah]=arm?.art?.naturalWidth?arm.cell:cell;
     ctx.drawImage(arm?.art?.naturalWidth?arm.art:art,ax,ay,aw,Math.round(ah*.52),-width/2,-height,width,height+lap+.6);
   }
 };
 ctx.save();
 if(slump)slumpUpperBody(height,lap,slump,drawTorso);
 else drawTorso();
 ctx.restore();
 if(!rear&&action)drawSippingArm(artwork,height,drink,pose,gesture);
 return true;
}

kerbButton.addEventListener('click',switchKerb);
function setGameMusicPreference(wanted){
 gameMusicWanted=wanted;
 kerbMusicMuted=!wanted&&kerb.active;
 saveWrite(gameMusicKey,wanted?'an':'aus');
}
function turnOnGameMusic(){
 if(evening.minutes>=closingTimeFor()){
   gameAudioStatus.textContent='Die Anlage ist nach Feierabend aus.';
   return;
 }
 externalGameMusic=false;
 setGameMusicPreference(true);
 gameAudioStatus.textContent='';
 if(stereo.on){
   if(stereo.source==='spotify'&&stereoInside()){
     stereo.spotifyUrl=spotifyPlaylist;
     spotifyPlayPending=true;
     showSpotifyPlaylist();
   }else prepareRoomAudio();
   return;
 }
 stereo.volume=.62;
 startStereo(performance.now()/1000,0);
}
function updateStereoVolumeControl(){
 stereoVolumeControl.value=String(stereoMaster);
 stereoVolumeDisplay.textContent=stereoMaster+' %';
 const spotify=stereo.source==='spotify';
 stereoVolumeControl.disabled=spotify;
 stereoVolumeHint.textContent=spotify?'Spotify-Lautstärke am Gerät. Für eigene Musikdateien regelt das Spiel die Anlage.':
   'Nur für die Musikdateien der Anlage.';
}
function setStereoVolume(value){
 stereoMaster=Math.max(0,Math.min(100,value));
 saveWrite('werner.anlagenlautstaerke',String(stereoMaster));
 updateStereoVolumeControl();
 if(stereo.source==='files')updateStereoRoom();
}
function wernerVolumeActions(menu=locationActions){
 return [-10,10].map(delta=>[
   'Werner, mach die Anlage '+(delta<0?'leiser':'lauter'),
   ()=>{
     if(stereo.source==='spotify'||!uploadedTracks.length){
       speak('Werner','Beim Spotify-Player musst du am Gerät drehen.',menu);
       return;
     }
     setStereoVolume(stereoMaster+delta);
     speak('Werner',stereoMaster===(delta<0?0:100)?'Jetzt bin ich am Anschlag.':
       delta<0?'Jawohl, ich dreh sie ein Stück runter.':'Jawohl, ein Stück lauter geht noch.',menu);
   }
 ]);
}
function initStereoVolume(){
 const saved=saveRead('werner.anlagenlautstaerke');
 if(saved!==null&&/^\d{1,3}$/.test(saved))stereoMaster=Math.min(100,Number(saved));
 stereoVolumeControl.addEventListener('input',()=>setStereoVolume(Number(stereoVolumeControl.value)));
 updateStereoVolumeControl();
}
function toggleGameMusic(){
 if(stereo.on){
   setGameMusicPreference(false);
   stopStereo();
 }else turnOnGameMusic();
}
stereoButton.addEventListener('click',toggleGameMusic);
gameMusicButton.addEventListener('click',toggleGameMusic);
document.querySelector('#game-sound-test').addEventListener('click',async()=>{
 externalGameMusic=false;
 prepareRoomAudio();
 gameAudioStatus.textContent='Spiele Werners Lachen ab …';
 const played=await playRoomSound('./werner-lachen.wav',0,1.1);
 gameAudioStatus.textContent=played?'Tonprobe läuft.':'Ton vom Browser blockiert. Tippe erneut auf „Ton testen“.';
});
songRequest.addEventListener('click',()=>{
 if(evening.minutes>=closingTimeFor())return;
 externalGameMusic=false;
 setGameMusicPreference(true);
 speak(host(),host()==='Werner'?'Jawohl, ich mache alles. Die Anlage läuft.':'Ich leg Musik auf.',locationActions);
 startStereo(performance.now()/1000,4,null,barbieNow.href);
});
for(const link of document.querySelectorAll('[data-external-music]')){
 link.addEventListener('click',()=>{
   externalGameMusic=true;
   stopStereo();
   configureAudioMixing();
 });
}
ownMusic.addEventListener('change',()=>{
 for(const file of ownMusic.files)uploadedTracks.push({name:file.name,url:URL.createObjectURL(file)});
 if(stereo.on&&ownMusic.files.length)startStereo(performance.now()/1000,stereo.track);
 ownMusic.value='';
});
