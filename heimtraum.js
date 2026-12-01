'use strict';

const homeDream=document.querySelector('#home-dream');
const dreamContinue=document.querySelector('#dream-continue');
const dreamLength=9600;
const dreamCallDelay=2.44;
const dreamCallFile='./lissy-traumruf.mp3';
const dreamMorningLine='Du hattest einen unruhigen Schlaf. Deine Eltern haben gesagt, du sollst weniger trinken.';
let dreamTimer=null,dreamVoice=null;

function playDreamCall(timer){
 const room=prepareRoomAudio();
 if(!room)return;
 const cue=room.currentTime+dreamCallDelay;
 loadRoomSound(dreamCallFile).then(buffer=>{
   if(timer!==dreamTimer||!buffer||room.state!=='running'||room.currentTime>cue+1)return;
   const source=room.createBufferSource();
   source.buffer=buffer;
   source.connect(effectsOutput);
   source.onended=()=>{
     source.disconnect();
     if(dreamVoice===source)dreamVoice=null;
   };
   dreamVoice=source;
   source.start(Math.max(cue,room.currentTime));
 });
}

function startHomeDream(){
 if(homeDream.open)return;
 dreamContinue.textContent=onlineSession?'Zum Hauptmenü':'Zum nächsten Abend';
 homeDream.showModal();
 dreamTimer=setTimeout(finishHomeDream,dreamLength);
 playDreamCall(dreamTimer);
}
function closeHomeDream(){
 if(dreamTimer!==null)clearTimeout(dreamTimer);
 dreamTimer=null;
 if(dreamVoice){
   dreamVoice.stop();
   dreamVoice=null;
 }
 if(homeDream.open)homeDream.close();
}
function finishHomeDream(){
 if(!homeDream.open)return;
 closeHomeDream();
 if(onlineSession)returnToTitle();
 else nextEvening(false,dreamMorningLine);
}
dreamContinue.addEventListener('click',finishHomeDream);
homeDream.addEventListener('cancel',event=>{
 event.preventDefault();
 finishHomeDream();
});
