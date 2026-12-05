'use strict';

const kerbStartTime=10*60;
const kerbLunchTime=12*60;
const kerbLunchEnd=15*60;
const kerbGrillTime=18*60;
const kerb= {active:false,begin:0,next:0,chant:0,meal:null,chorus:null,starNext:0,starTurn:0};
const kerbButton=document.querySelector('#kerb-evening');
const stereoButton=document.querySelector('#stereo-power');
const gameMusicButton=document.querySelector('#game-music');
const gameAudioStatus=document.querySelector('#game-audio-status');
const songRequest=document.querySelector('#stereo-request');
const stereoPanel=document.querySelector('#stereo-track');
const barbieNow=document.querySelector('#barbie-now');
const ownMusic=document.querySelector('#stereo-files');
let player=new Audio();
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
const spotifyStartButton=document.querySelector('#spotify-start');
const spotifyPlaylist=document.querySelector('#spotify-open').href;
let spotifyController=null,spotifyLoading=false,spotifyReady=false,spotifyTarget=null,spotifyRoom=false,spotifyPlayPending=false;
let spotifyPlaying=false,spotifyResumeOnEntry=false,spotifyStartTimeout=null;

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
const kerbSong='Die Rimmener Kerb, die Rimmener Kerb, die Rimmener Kerb ist da! Heidi heido, heidi heida!';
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
const kerbStarName='Grünewald';
const kerbStarArt=new Image();
kerbStarArt.src='./gruenewald-sprite.png?v=261';
const kerbTableChairs=[2,3,null,1,null,3,null,2,1];
const kerbHands=[
 [[-3,-65],[0,-88]],[[-3,-65],[-1,-86]],[[0,-65],[5,-88]],[[-1,-64],[2,-87]],
 [[-3,-66],[4,-90]],[[-1,-66],[4,-89]],[[2,-66],[2,-89]],[[-3,-66],[2,-92]],
];
const kerbGuests=[
 {name:'Markus aus Seckmauern',occupation:'Schreinerlehrling',kerbCrew:true,wc:'wc1',drinkEvery:142,alcohol:24,drink:20,spot:[298+windowTableShift,133],delay:.6,at:'table4',height:40},
 {name:'Sandra aus Breitenbrunn',occupation:'Bäckergesellin',wc:'wc2',drinkEvery:169,alcohol:38,drink:19,spot:[353+windowTableShift,223],delay:1.9,at:'table2',height:43},
 {name:'Stefan aus Lützelbach',occupation:'Elektrikergeselle',wc:'wc1',drinkEvery:119,alcohol:45,drink:21,spot:[198,123],delay:3.4,at:'stools',height:40},
 {name:'Nicole aus Haingrund',occupation:'Lehrling im Friseursalon',kerbCrew:true,wc:'wc2',drinkEvery:154,alcohol:85,drink:16,spot:[358+windowTableShift,175],delay:5.0,at:'table3',height:45},
 {name:'Andreas aus Höchst',occupation:'Metzgergeselle',wc:'wc1',drinkEvery:131,alcohol:115,drink:24,spot:[292,65],delay:6.4,at:'rear',height:41},
 {name:'Tanja aus Mümling-Grumbach',occupation:'Ausbildung zur Bürokauffrau',wc:'wc2',drinkEvery:159,alcohol:20,drink:17,spot:[357+windowTableShift,265],delay:7.8,at:'table1',height:44},
 {name:'Thomas aus Breitenbrunn',occupation:'Kfz-Mechanikerlehrling',wc:'wc1',drinkEvery:147,alcohol:60,drink:19,spot:[286+windowTableShift,182],delay:9.1,at:'table3',height:41},
 {name:'Claudia aus Seckmauern',occupation:'Schneidergesellin',wc:'wc2',drinkEvery:177,alcohol:32,drink:19,spot:[297+windowTableShift,242],delay:10.7,at:'table1',height:44},
 {name:kerbStarName,occupation:'Legendärer Kerbstecher',wc:'wc1',drinkEvery:163,alcohol:0,drink:0,spot:[319+windowTableShift,124],delay:2.6,at:'table4',height:44},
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
 Object.assign(kerb,{active:false,begin:0,next:0,chant:0,meal:null,chorus:null,starNext:0,starTurn:0});
 kerbButton.setAttribute('aria-pressed','false');
 kerbButton.textContent='Rimmener Kerb';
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
 Object.assign(kerb,{active:true,begin,next:t+9,chant:0,meal:null,chorus:null,starNext:t+6,starTurn:0});
 document.querySelector('#evening-year').textContent='Kerb · 1995';
 kerbButton.setAttribute('aria-pressed','true');
 kerbButton.textContent='Kerb beenden';
 if(withMusic&&!stereo.on&&gameMusicWanted&&!externalGameMusic)startPubPlaylist(t);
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
function resetSpotifyPrompt(){
 clearTimeout(spotifyStartTimeout);
 spotifyStartButton.hidden=true;
}
function waitForSpotifyPlayback(){
 resetSpotifyPrompt();
 if(spotifyPlaying)return;
 spotifyStartTimeout=setTimeout(()=>{
   if(stereo.source==='spotify'&&stereoInside()&&!spotifyPlaying)spotifyStartButton.hidden=false;
 },2400);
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
       resetSpotifyPrompt();
     });
   });
 };
 const script=document.createElement('script');
 script.src='https://open.spotify.com/embed/iframe-api/v1';
 script.async=true;
 script.onerror=()=>{
   spotifyLoading=false;
   script.remove();
   spotifyStatus.textContent='Der Spotify-Player konnte nicht geladen werden. Die Playlist lässt sich über den Link öffnen.';
   spotifyStatus.hidden=false;
 };
 document.head.append(script);
}

function showSpotifyPlaylist(){
 spotifyRoom=true;
 spotifyPanel.hidden=false;
 loadSpotifyPlayer();
 syncSpotifySelection();
 waitForSpotifyPlayback();
}

function connectStereoPlayer(){
 if(!stereoInput&&roomAudio?.createMediaElementSource){
   try{
     stereoInput=roomAudio.createMediaElementSource(player);
     stereoInput.connect(stereoOutput());
   }catch{/* The element can play directly in browsers without media routing. */}
 }
}
function startPubPlaylist(t=performance.now()/1000){
 return startStereo(t,0,null,uploadedTracks.length?null:spotifyPlaylist);
}
function restorePubAudio(){
 const audio=prepareRoomAudio();
 if(externalGameMusic||!gameMusicWanted||pubClosedForNight())return;
 if(!stereo.on){
   startPubPlaylist();
   return;
 }
 if(stereo.source==='spotify'){
   if(!spotifyRoom&&stereoInside())advanceStereo(performance.now()/1000);
   return;
 }
 if(!audio)return;
 stereoOutput();
 roomMixProfile=null;
 updateStereoRoom();
 if(stereo.source==='files'){
   connectStereoPlayer();
   if(player.paused&&!player.ended)player.play().catch(()=>{});
 }
}
function startStereo(t,number,fileIndex=null,spotifyUrl=null){
 if(evening.minutes>=closingTimeFor())return;
 cdSkip=null;
 const generation=++stereo.generation;
 clearStereoPlayback();
 const requested=uploadedTracks.findIndex(file=>file.name.toLowerCase().includes(danceTracks[number].title.toLowerCase()));
 const index=fileIndex??Math.max(0,requested);
 const custom=spotifyUrl?null:uploadedTracks[index];
 Object.assign(stereo,{on:true,source:custom?'files':spotifyUrl?'spotify':'kneipe',spotifyUrl,track:number,step:0,beatAt:0,songUntil:Infinity});
 stereoButton.textContent='Anlage ausmachen';
 stereoButton.setAttribute('aria-pressed','true');
 gameMusicButton.textContent='Musik aus';
 gameMusicButton.setAttribute('aria-pressed','true');
 barbieNow.hidden=true;
 if(stereo.source==='kneipe'){
   resetSpotifyPrompt();
   spotifyController?.pause();
   spotifyPlaying=false;
   spotifyRoom=false;
   spotifyPlayPending=false;
   spotifyPanel.hidden=false;
   spotifyStatus.hidden=true;
   prepareRoomAudio();
   stereoOutput();
   stereo.beatAt=roomAudio?.currentTime??0;
   stereo.songUntil=t+48;
   stereoPanel.textContent='Auf der Anlage: '+danceTracks[number].title+' · Spielmusik';
   updateStereoVolumeControl();
   updateStereoRoom();
   return;
 }
 if(!custom){
   spotifyPlayPending=true;
   spotifyResumeOnEntry=false;
   spotifyStatus.hidden=true;
   updateStereoVolumeControl();
   if(stereoInside())showSpotifyPlaylist();
   else loadSpotifyPlayer();
   return;
 }
 resetSpotifyPrompt();
 spotifyController?.pause();
 spotifyPlaying=false;
 spotifyPanel.hidden=true;
 spotifyRoom=false;
 spotifyResumeOnEntry=false;
 updateStereoVolumeControl();
 prepareRoomAudio();
 stereoPanel.textContent='Auf der Anlage: '+custom.name;
 connectStereoPlayer();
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
 if(lateStereoAt!==null||stereo.source==='wunschzettel')stopStereo();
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
 startPubPlaylist(t);
}
function stopStereo(){
 cdSkip=null;
 ++stereo.generation;
 clearStereoPlayback();
 stereo.on=false;
 stereo.source=null;
 resetSpotifyPrompt();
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
 return !minigameAudioHasFocus()&&state.room==='ground'&&!['outside','bend','turn','outer','stairs'].includes(state.node);
}
function advanceStereo(t){
 if(!stereo.on)return;
 if(stereo.source==='kneipe'){
   if(pubClosedForNight()){stopStereo();return;}
   if(t>=stereo.songUntil){startStereo(t,(stereo.track+1)%danceTracks.length);return;}
   if(roomAudio?.state==='running'){
     const now=roomAudio.currentTime;
     stereo.beatAt=Math.max(now,stereo.beatAt);
     while(stereo.beatAt<now+.12){
       playDanceStep(stereo.beatAt,cdSkip?.step??stereo.step,danceTracks[stereo.track]);
       stereo.step++;
       stereo.beatAt+=.24;
     }
   }
 }
 if(stereo.source==='wunschzettel'){advanceRequestMusic(t);return;}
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
     else spotifyPlayPending=true;
     spotifyPlaying=false;
     resetSpotifyPrompt();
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
 document.querySelector('#evening-year').textContent='Kerb · 1995'+(meal?' · '+labels[meal]:'');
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
const kerbStarFriends=['Idde','Manu','Patrick','Toady','Tim'];
const kerbStarScene=[
 'Grünewald! Da is er ja. Unser legendärer Kerbstecher!',
 'Härd uff.. So wild war des gar net.',
 'Der ganze Hof guckt, und du ziehst dein Ding einfach durch. Seitdem bist du auf de Kerb ’ne Legende!',
 'Ei, ich hab nur gesagt: Macht euch fort! Ihr macht da ’ne Staatsaffär draus.',
 'Eben. Alle gucken, und der Grünewald bleibt ganz cool. Des muss dir erst mal einer nachmache.',
 'Ach, macht euch fort … Hock dich her, bevor du noch Autogramme verteilst.',
];
const kerbStarBanter=[
 ['Grünewald! Heut bleibt die Bank im Hof aber ganz!', 'Ei, die Bank war vorher schon wacklisch.'],
 ['Grünewald! Die Hofbank is heut schon für dich reserviert!', 'Ich hock mich heut lieber hierher. Da hält der Stuhl.'],
 ['Grünewald! Hat die Hofbank die letzte Kerb überlebt?', 'Die Bank schon. Aber die Geschichte werdet ihr nie leid, he?'],
];
function kerbStarCanTalk(){
 if(!kerb.active||!pubEveningOpen()||dartFocus()||hasGuestWcTrip(kerbStarName))return false;
 const position=kerbGuestPosition(kerbGuests.at(-1),performance.now()/1000);
 return Boolean(position&&!position.walking&&sceneSpeechDistance({name:kerbStarName})<=100);
}
function kerbStarFriendAvailable(name){
 return name===playerName()||canJoinTable(name)&&sceneSpeechDistance({name})<=205;
}
function kerbStarFriend(){
 return kerbStarFriends.find(name=>name!==playerName()&&kerbStarFriendAvailable(name));
}
function playKerbStarScene(lines,friend,index=0,onStart=null){
 const nearby=()=>kerbStarCanTalk()&&kerbStarFriendAvailable(friend);
 if(index>=lines.length||!nearby())return;
 showSceneSpeech(index%2?kerbStarName:friend,lines[index],4.2,{
   nearby,
   onStart,
   onComplete:()=>playKerbStarScene(lines,friend,index+1),
 });
}
function advanceKerbStar(t){
 if(t<kerb.starNext||kerb.chorus||evening.order||dialogueIsPending(t)||document.querySelector('dialog[open]'))return;
 const friend=kerbStarFriend();
 if(!friend)return;
 const turn=kerb.starTurn;
 const lines=turn===0?kerbStarScene:kerbStarBanter[(turn-1)%kerbStarBanter.length];
 playKerbStarScene(lines,friend,0,()=>{
   kerb.starTurn++;
   kerb.starNext=performance.now()/1000+46;
 });
}
const kerbStarShirtDialog=document.querySelector('#kerb-star-shirt');
function kerbStarShirtAction(){
 return ['Rückendruck ansehen',()=>{
   if(!kerb.active||kerbStarShirtDialog.open)return;
   kerbStarShirtDialog.showModal();
 }];
}
const kerbStarBenchTalk=[
 'Sag mal, Grünewald: Stimmt des, dass du auf der Hofbank geeselt hast?',
 'Härd uff.. Du jetzt auch noch? So wild war des gar net.',
 'Der ganze Hof hat geguckt, und du bist ganz cool geblieben. Des erzählt heut noch jeder!',
 'Ei, ich hab nur gesagt: Macht euch fort! Ihr habt aus der Bank ’ne Kerblegende gemacht.',
];
function kerbStarBenchAction(){
 const carved=ledger.stories.yardCarvingSeen;
 return [carved?'Nach der eingeritzten Gravur fragen':'Auf die Hofbank ansprechen',()=>{
   const talk=()=>{
     if(kerbStarCanTalk())playKerbStarScene(carved?['Grünewald, hinten auf der Bank steht dein Name. Was war denn da los?',...kerbStarBenchTalk.slice(1)]:kerbStarBenchTalk,playerName());
     else if(pubEveningOpen())speak(playerName(),'Ich frag den Grünewald, wenn er wieder am Tisch sitzt.',locationActions);
   };
   if(kerbStarCanTalk())talk();
   else if(pubEveningOpen())travel('table4',talk);
 }];
}
function talkToKerbStar(){
 if(state.room==='street'){
   speakStreet(kerbStarName,'Gude! Heut bleib ich lieber weit weg von de Hofbank.');
   return;
 }
 if(!pubEveningOpen()||dartFocus())return;
 talkAtTable(kerbStarName,'Gude, {name}! Wart’s ab. Gleich fängt wieder einer mit der Hofbank an.',
   [kerbStarShirtAction(),kerbStarBenchAction(),gruenewaldCoachingAction()]);
}
function advanceKerb(t){
 maybeStartEveningStereo(t);
 advanceStereo(t);
 const inRoom=state.room==='ground'&&!hallwayVisible()&&!dartFocus();
 const on=kerb.active&&evening.minutes<closingTimeFor();
 if(!on||kerb.chorus?.room!==state.room)kerb.chorus=null;
 if(on&&inRoom)advanceKerbStar(t);
 if(on&&inRoom&&!kerb.chorus&&t>=kerb.next&&!evening.order&&!dialogueIsPending(t)){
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
 if(chorus&&t>=chorus.next&&!dialogueIsPending(t)){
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

const bravoDialog=document.querySelector('#bravo-hits');
const bravoTopCover=bravoDialog.querySelector('[data-bravo="95"] img');
function openBravoHits(){
 if(!bravoDialog.open)bravoDialog.showModal();
}
for(const button of bravoDialog.querySelectorAll('[data-bravo]')){
 button.addEventListener('click',()=>{
   const year=button.dataset.bravo;
   openQuestItemDetail('bravo-hits-'+year+'.webp',year==='95'?'Bravo Hits 95':'Bravo Hits · Best of 94',
     year==='95'?'Cool, da ist sogar das neue Rag’n’Bone Man – Human drauf. Ich glaube nicht, dass man jemals schneller an neue Musik kommt als über die Bravo Hits.':'Zwei CDs. Vorne auf der Hülle steht „Best of 94“.');
 });
}
const stereoTopY=52;
function drawStereo(t){
 const y=stereoTopY;
 box(112,y+9,13,2,'#432f2a');
 for(const [x,dy,spine] of [[113,6,'#89723d'],[112,4,'#38496c'],[114,2,'#b88747']]){
   box(x,y+dy,10,3,'#36323b');box(x+1,y+dy,9,1,'#c7bfa6');box(x+2,y+dy+1,7,1,spine);
 }
 if(bravoTopCover.naturalWidth)ctx.drawImage(bravoTopCover,114,y-1,10,4);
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
 const minuteSeconds=eveningClockMinuteSeconds();
 const displayedMinutes=evening.minutes-kerbDanceFrom;
 const clockMinutes=onlineSession?(t-onlineSession.eveningStart)/minuteSeconds+onlineFirstMinute()-kerbDanceFrom:
   (t-evening.clockStart)/minuteSeconds+evening.clockBase-kerbDanceFrom;
 const partyMinutes=displayedMinutes+Math.max(0,Math.min(1,clockMinutes-displayedMinutes));
 const partySeconds=partyMinutes*(onlineSession?eveningMinuteSeconds:soloEveningMinuteSeconds);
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
   const bite=eggBitePhase(t,i*.49,'kerb-'+i);
   if(bite===null)return null;
   const prop=(x,y)=>drawHeldFork(x,y,eggFeast.key==='chicken'?bite>=foodPickupAt&&bite<.67:bite<.50);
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
// Sandra und Stefan verwenden die passenden Figuren aus dem Gästeatlas.
function kerbGuestSpriteIndex(index){return index===1?2:index===2?1:index;}
function kerbGuestCell(index){
 const sprite=kerbGuestSpriteIndex(index);
 return [(sprite%4)*24,Math.floor(sprite/4)*48,24,48];
}
function drawKerbPerson(guest,i,x,y,t,walking,activity='ambient',face=1,seat=null){
 if(guest.name===kerbStarName){
   if(!kerbStarArt.complete||!kerbStarArt.naturalWidth)return;
   const bite=activity==='eggs'?eggBitePhase(t,i*.49,'kerb-'+i):null;
   const gesture=walking?null:guestOrderPose(guest.name,t,seat,x,y)??(bite===null?null:{
     seatGesture:{lift:smooth(bite/.26)*(1-smooth((bite-.68)/.30)),prop:(x,y)=>drawHeldFork(x,y,bite<.5)},
   });
   drawCharacter(kerbStarArt,x,y,guest.height,t,walking,face,null,false,guest.name,gesture,seat);
   return;
 }
 if(!kerbGuestArt.complete||!kerbGuestArt.naturalWidth)return;
 const cell=kerbGuestCell(i);
 const level=kerbOutfitLevel(guest.name,t);
 const gesture=walking?null:guestOrderPose(guest.name,t,seat,x,y)??kerbGesture(kerbGuestSpriteIndex(i),t,activity);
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
 setExternalGameMusic(false);
 prepareRoomAudio();
 setGameMusicPreference(true);
 gameAudioStatus.textContent='';
 if(stereo.on){
   if(stereo.source==='spotify'&&stereoInside()&&!spotifyPlaying){
     spotifyPlayPending=true;
     showSpotifyPlaylist();
   }
   return;
 }
 stereo.volume=.62;
 startPubPlaylist();
}
function updateStereoVolumeControl(){
 stereoVolumeControl.value=String(stereoMaster);
 stereoVolumeDisplay.textContent=stereoMaster+' %';
 const spotify=stereo.source==='spotify';
 stereoVolumeControl.disabled=spotify;
 stereoVolumeHint.textContent=spotify?'Spotify-Lautstärke am Gerät. Für eigene Musikdateien regelt das Spiel die Anlage.':
   'Lautstärke der Anlage in der Kneipe.';
}
function setStereoVolume(value){
 stereoMaster=Math.max(0,Math.min(100,value));
 saveWrite('werner.anlagenlautstaerke',String(stereoMaster));
 updateStereoVolumeControl();
 updateStereoRoom();
}
function wernerVolumeActions(menu=locationActions){
 return [-10,10].map(delta=>[
   'Werner, mach die Anlage '+(delta<0?'leiser':'lauter'),
   ()=>{
     if(stereo.source==='spotify'){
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
   if(state.room==='ground'&&!pubClosedForNight()){
     showPubRemark('Lissy','Wer hat die Musik ausgemacht? Mach die bitte wieder an!',performance.now()/1000,4,true);
     showSceneSpeech(playerName()==='Holger'?'Tim':'Holger','Ich will Barbie Girl hören!',4,{defer:true});
   }
 }else turnOnGameMusic();
}
document.querySelector('#stereo-use-spotify').addEventListener('click',()=>{
 setExternalGameMusic(false);
 setGameMusicPreference(true);
 startStereo(performance.now()/1000,0,null,spotifyPlaylist);
});
spotifyStartButton.addEventListener('click',()=>{
 spotifyPanel.open=true;
 spotifyPlayPending=true;
 showSpotifyPlaylist();
 (spotifyPanel.querySelector('iframe')??spotifyPanel).scrollIntoView({block:'nearest'});
});
stereoButton.addEventListener('click',toggleGameMusic);
gameMusicButton.addEventListener('click',toggleGameMusic);
document.querySelector('#game-sound-test').addEventListener('click',async()=>{
 if(externalGameMusic){
   setExternalGameMusic(false);
   gameMusicButton.textContent=stereo.on?'Musik aus':'Musik an';
 }
 prepareRoomAudio();
 gameAudioStatus.textContent='Spiele Werners Lachen ab …';
 const played=await playRoomSoundDirect('./werner-lachen.wav',0,1.1,1) || await playRoomSound('./werner-lachen.wav',0,1.1);
 gameAudioStatus.textContent=played?'Tonprobe läuft.':'Ton vom Browser blockiert. Tippe erneut auf „Ton testen“.';
});
function requestBarbieGirl(){
 dismissSceneActions();
 dismissActionMenu();
 if(evening.minutes>=closingTimeFor()){
   speak(host(),'Die Anlage ist für heute aus.',locationActions,{immediate:true});
   return;
 }
 setExternalGameMusic(false);
 setGameMusicPreference(true);
 kerbMusicMuted=false;
 const track=danceTracks.findIndex(({title})=>title==='Barbie Girl');
 const fileIndex=uploadedTracks.findIndex(file=>file.name.toLowerCase().includes('barbie girl'));
 startStereo(performance.now()/1000,track,fileIndex);
 barbieNow.hidden=false;
 speak(host(),'Jawohl. Barbie Girl läuft!',locationActions,{immediate:true});
}
songRequest.addEventListener('click',requestBarbieGirl);
function showExternalSpotifyStatus(){
 gameMusicButton.textContent='Musik im Spiel';
 gameAudioStatus.textContent='Externe Musik · Wiedergabe in Spotify steuern';
}
for(const link of document.querySelectorAll('[data-external-music]')){
 link.addEventListener('click',()=>{
   setExternalGameMusic(true);
   stopStereo();
   if(roomAudio?.state==='running'&&!externalAudioCanMix())roomAudio.suspend().catch(()=>{});
   showExternalSpotifyStatus();
 });
}
ownMusic.addEventListener('change',()=>{
 for(const file of ownMusic.files)uploadedTracks.push({name:file.name,url:URL.createObjectURL(file)});
 if(stereo.on&&ownMusic.files.length)startStereo(performance.now()/1000,stereo.track);
 ownMusic.value='';
});
