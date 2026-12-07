'use strict';

let roomAudio=null;
let effectsOutput=null;
const externalMusicKey='werner.spotify-extern';
let externalGameMusic=false;
try{externalGameMusic=sessionStorage.getItem(externalMusicKey)==='an';}catch{/* Session storage is optional. */}
function setExternalGameMusic(enabled){
 externalGameMusic=enabled;
 try{
   if(enabled)sessionStorage.setItem(externalMusicKey,'an');
   else sessionStorage.removeItem(externalMusicKey);
 }catch{/* Session storage is optional. */}
 configureAudioMixing();
}
function externalAudioCanMix(){
 try{return navigator.audioSession?.type==='ambient';}catch{return false;}
}
const roomSounds=new Map();
const activeRoomMedia=new Set();
document.addEventListener('click',()=>{
 if(!externalGameMusic&&roomAudio?.state!=='running')prepareRoomAudio();
},true);

function configureAudioMixing(){
 try{
   const session=navigator.audioSession;
   const type=externalGameMusic?'ambient':'playback';
   if(session&&session.type!==type)session.type=type;
 }catch{/* AudioSession is optional. */}
}
function prepareRoomAudio({allowExclusive=false}={}){
 const AudioContext=window.AudioContext||window.webkitAudioContext;
 configureAudioMixing();
 if(!AudioContext||externalGameMusic&&!externalAudioCanMix()&&!allowExclusive)return;
 try{
   if(roomAudio?.state==='closed'){
     roomAudio=null;
     stereoRoomGain=null;
     stereoRoomFilter=null;
     roomMixProfile=null;
     stereo.beatAt=0;
     if(stereoInput){
       const oldPlayer=player;
       player=new Audio();
       player.src=oldPlayer.currentSrc||oldPlayer.src;
       player.onended=oldPlayer.onended;
       player.onerror=oldPlayer.onerror;
       oldPlayer.onended=oldPlayer.onerror=null;
       oldPlayer.pause();
       stereoInput=null;
     }
   }
   if(!roomAudio){
     roomAudio=new AudioContext();
     effectsOutput=roomAudio.createGain();
     effectsOutput.gain.value=.65;
     effectsOutput.connect(roomAudio.destination);
   }
   if(roomAudio.state!=='running')roomAudio.resume().catch(()=>{});
   loadRoomSound('./werner-servieren.wav');
   loadRoomSound('./werner-wandtelefon.wav');
   loadRoomSound('./werner-lachen.wav');
   loadRoomSound('./lissy-kichern.wav');
   loadRoomSound('./haschert-mofa-anrollen.wav');
 }catch{/* Recorded effects can still use the browser's audio player. */}
 return roomAudio;
}
function loadRoomSound(file){
 const room=roomAudio;
 if(!room)return Promise.resolve(null);
 if(!roomSounds.has(file)){
   const audio=fetch(roomSoundUrl(file)).then(reply=>{
     if(!reply.ok)throw new Error('Ton nicht verfügbar');
     return reply.arrayBuffer();
   }).then(bytes=>room.decodeAudioData(bytes)).catch(()=>{
     roomSounds.delete(file);
     return null;
   });
   roomSounds.set(file,audio);
 }
 return roomSounds.get(file);
}
const roomSoundUrl=file=>typeof standaloneAsset==='function'?standaloneAsset(file):file;
async function playRoomSound(file,delay=0,volume=1,rate=1,duration){
 const room=roomAudio;
 const output=effectsOutput;
 const startAt=(room?.currentTime??0)+delay;
 const buffer=room?await loadRoomSound(file):null;
 if(externalGameMusic&&!externalAudioCanMix())return false;
 if(!buffer||room!==roomAudio||room.state!=='running')return playRoomSoundDirect(file,delay,volume,rate,duration);
 try{
   const player=room.createBufferSource();
   player.buffer=buffer;
   player.playbackRate.value=rate;
   const level=room.createGain();
   level.gain.value=volume;
   player.connect(level);
   level.connect(output);
   player.onended=()=>{player.disconnect();level.disconnect();};
   const when=Math.max(startAt,room.currentTime+.005);
   if(duration)player.start(when,0,duration);
   else player.start(when);
   return true;
 }catch{return playRoomSoundDirect(file,delay,volume,rate,duration);}
}
async function playRoomSoundDirect(file,delay,volume,rate,duration){
 let media;
 try{
   if(delay)await new Promise(resolve=>setTimeout(resolve,delay*1000));
   if(externalGameMusic&&!externalAudioCanMix()||document.querySelector('#fire-practice[open]'))return false;
   media=new Audio(roomSoundUrl(file));
   activeRoomMedia.add(media);
   const release=()=>activeRoomMedia.delete(media);
   for(const event of ['ended','pause','error'])media.addEventListener(event,release,{once:true});
   media.volume=Math.min(1,.65*volume);
   media.playbackRate=rate;
   await media.play();
   if(duration)setTimeout(()=>media.pause(),duration*1000);
   return true;
 }catch{
   if(media)activeRoomMedia.delete(media);
   return false;
 }
}
async function playActionSound(file,volume=1){
 const room=prepareRoomAudio();
 if(room?.state==='running')return playRoomSound(file,0,volume);
 // Start the fallback during the click while the room audio context is resuming.
 return await playRoomSoundDirect(file,0,volume,1)||playRoomSound(file,0,volume);
}
function playWallPhoneRing(){
 prepareRoomAudio();
 playRoomSound('./werner-wandtelefon.wav',0,.62);
}
function playDoorbell(volume=1){
 playActionSound('./holger-klingel.wav',volume);
}
function playDoorKnock(){
 prepareRoomAudio();
 playRoomSound('./tuerklopfen.wav');
}
function playServingSound(){
 playRoomSound('./werner-servieren.wav');
}
function playTableLaughter(count=2,delay=0){
 prepareRoomAudio();
 playRoomSound('./werner-dann-stammtisch.wav',delay,count>2?1:.82);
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
 if(minigameAudioHasFocus())return [0,740];
 if(state.room==='basement')return [.13,340];
 if(state.room==='street')return kerbDanceFloorOpen()?[.32,890]:[.21,620];
 if(hallwayVisible()||['outside','bend','turn','outer','stairs'].includes(state.node))return [.27,740];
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
 const level=Math.min(1,gain*stereo.volume*stereoMaster/60);
 if(!stereoInput)player.volume=level;
 if(!stereoRoomGain||!stereoRoomFilter)return;
 if(roomMixProfile&&(level>0||roomMixProfile[0]===0)&&Math.abs(roomMixProfile[0]-level)<.009&&Math.abs(roomMixProfile[1]-cutoff)<50)return;
 const now=roomAudio.currentTime;
 stereoRoomGain.gain.setTargetAtTime(level,now,.10);
 stereoRoomFilter.frequency.setTargetAtTime(cutoff,now,.13);
 roomMixProfile=[level,cutoff];
}
function playGlassClink(x,y){
 if(!roomAudio||roomAudio.state!=='running'||state.room!=='ground')return;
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
