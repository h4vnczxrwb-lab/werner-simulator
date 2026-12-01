'use strict';

let roomAudio=null;
let effectsOutput=null;
let spotifyChosen=false;
const roomSounds=new Map();

function configureAudioMixing(){
 try{
   const session=navigator.audioSession;
   if(!session)return false;
   const type=spotifyChosen?'ambient':'playback';
   if(session.type!==type)session.type=type;
   return session.type===type;
 }catch{return false;}
}
function canPlayAlongsideSpotify(){
 const mixing=configureAudioMixing();
 const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||
   (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 return !spotifyChosen||mixing||!ios;
}
function prepareRoomAudio(){
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio||!canPlayAlongsideSpotify())return;
 try{
   if(!roomAudio){
     roomAudio=new Audio();
     effectsOutput=roomAudio.createGain();
     effectsOutput.gain.value=.65;
     effectsOutput.connect(roomAudio.destination);
   }
   if(roomAudio.state!=='running')roomAudio.resume().catch(()=>{});
   loadRoomSound('./werner-servieren.wav');
   loadRoomSound('./werner-lachen.wav');
   loadRoomSound('./lissy-kichern.wav');
   return roomAudio;
 }catch{/* The animation still works without audio. */}
}
function loadRoomSound(file){
 if(!roomSounds.has(file)){
   const audio=fetch(file).then(reply=>{
     if(!reply.ok)throw new Error('Ton nicht verfügbar');
     return reply.arrayBuffer();
   }).then(bytes=>roomAudio.decodeAudioData(bytes)).catch(()=>{
     roomSounds.delete(file);
     return null;
   });
   roomSounds.set(file,audio);
 }
 return roomSounds.get(file);
}
function playRoomSound(file,delay=0,volume=1,rate=1,duration){
 const room=roomAudio;
 if(!room||!canPlayAlongsideSpotify())return;
 const startAt=room.currentTime+delay;
 loadRoomSound(file).then(buffer=>{
   if(!buffer||room.state!=='running'||!canPlayAlongsideSpotify())return;
   const player=room.createBufferSource();
   player.buffer=buffer;
   player.playbackRate.value=rate;
   if(volume===1)player.connect(effectsOutput);
   else{
     const level=room.createGain();
     level.gain.value=volume;
     player.connect(level);
     level.connect(effectsOutput);
     player.onended=()=>level.disconnect();
   }
   const when=Math.max(startAt,room.currentTime+.005);
   if(duration)player.start(when,0,duration);
   else player.start(when);
 }).catch(()=>{});
}
function playServingSound(){
 playRoomSound('./werner-servieren.wav');
}
function playTableLaughter(count=2){
 prepareRoomAudio();
 playRoomSound('./werner-lachen.wav',0,.40,1.25);
 playRoomSound('./werner-lachen.wav',.15,.35,1.08);
 if(count>2)playRoomSound('./werner-lachen.wav',.28,.27,.95);
}
function reactionPanel(){
 return document.querySelector('#room-reaction');
}
function reactFromTheBar(t){
 prepareRoomAudio();
 if(!state.late)playRoomSound('./werner-lachen.wav');
 playRoomSound('./lissy-kichern.wav',state.late?0:1.06);
 evening.laughAt=t;
 if(!state.late)state.maskUntil=Math.max(state.maskUntil,t+7);
 reactionPanel().hidden=false;
 document.querySelector('#room-reaction-text').textContent=state.late?'Lissy kichert hinter der Theke.':'Werner setzt die Schweinsmaske auf und lacht. Lissy kichert.';
}
function expireRoomReaction(t){
 if(evening.laughAt!==null&&t-evening.laughAt>=5.8)clearRoomReaction();
}
function clearRoomReaction(){
 evening.laughAt=null;
 reactionPanel().hidden=true;
}
function drawLaughs(t){
 if(!state.late&&nightProgress.laughAt!==null&&t-nightProgress.laughAt<3.7)label('Ha! Ha! Ha!',137,64,'#ffd294',8);
 if(evening.laughAt===null||evening.order&&evening.order.phase!=='return')return;
 const elapsed=t-evening.laughAt;
 if(!state.late&&elapsed<4.9)label('Ha! Ha! Ha!',135,66,'#ffd294',8);
 if(elapsed>1.04&&elapsed<4.8)label('hihi',state.late?132:82,state.late?70:109,'#eebbc0',7);
}

let stereoRoomGain=null;
let stereoRoomFilter=null;
let roomMixProfile=null;
function stereoRoomProfile(){
 if(state.room==='basement')return [.13,340];
 if(state.room==='street')return kerbDanceFloorOpen()?[.32,890]:[.21,620];
 if(['foyer','foe','outside','bend','turn','outer','stairs'].includes(state.node))return [.27,740];
 const distance=Math.hypot(state.x-138,state.y-57);
 return [Math.max(.44,1-distance/420),Math.max(2500,6000-distance*15)];
}
function stereoOutput(){
 if(!roomAudio)return null;
 if(!stereoRoomGain&&roomAudio.createBiquadFilter){
   stereoRoomGain=roomAudio.createGain();
   stereoRoomFilter=roomAudio.createBiquadFilter();
   stereoRoomFilter.type='lowpass';
   stereoRoomFilter.Q.value=.4;
   stereoRoomFilter.connect(stereoRoomGain);
   stereoRoomGain.connect(roomAudio.destination);
   updateStereoRoom();
 }
 return stereoRoomFilter??roomAudio.destination;
}
function updateStereoRoom(){
 const [gain,cutoff]=stereoRoomProfile();
 const volume=kerb.active&&stereo.songUntil===Infinity?Math.min(stereo.volume,1.05):stereo.volume;
 const level=gain*volume;
 if(!stereoRoomGain||!stereoRoomFilter){
   player.volume=Math.min(1,level);
   return;
 }
 if(roomMixProfile&&Math.abs(roomMixProfile[0]-level)<.009&&Math.abs(roomMixProfile[1]-cutoff)<50)return;
 const now=roomAudio.currentTime;
 stereoRoomGain.gain.setTargetAtTime(level,now,.10);
 stereoRoomFilter.frequency.setTargetAtTime(cutoff,now,.13);
 roomMixProfile=[level,cutoff];
}
function playGlassClink(x=state.x,y=state.y,preview=false){
 if(!roomAudio||roomAudio.state!=='running'||(!preview&&state.room!=='ground')||!canPlayAlongsideSpotify())return;
 const distance=Math.hypot(state.x-x,state.y-y);
 if(distance>155)return;
 const now=roomAudio.currentTime;
 const volume=Math.max(.012,.062-distance*.00031);
 for(const [pitch,length] of [[1570,.14],[2430,.09]]){
   const oscillator=roomAudio.createOscillator(),amp=roomAudio.createGain();
   oscillator.frequency.value=pitch;
   amp.gain.setValueAtTime(volume,now);
   amp.gain.exponentialRampToValueAtTime(.0001,now+length);
   oscillator.connect(amp);
   amp.connect(effectsOutput);
   oscillator.onended=()=>{oscillator.disconnect();amp.disconnect();};
   oscillator.start(now);
   oscillator.stop(now+length+.01);
 }
}
