'use strict';

const minigameTracks=new Map([
 [machinePanel,'saufmaschine'],
 [smokePanel,'rauchkringel'],
 [cardTablePanel,'karten'],
 [cardBlowPanel,'kartenblasen'],
 [tapPanel,'zapfen'],
 [kegPanel,'fasswechsel'],
 [document.querySelector('#kerb-grill'),'bratwurst'],
]);
const minigameMusic={file:null,source:null};
const minigameWater={file:null,source:null};
const minigameGameScreen=document.querySelector('#game-screen');

function selectedMinigameTrack(){
 if(wernerTvDialog.open||waldlichtPanel.open||retroPanel.open||lampRhythmDialog.open||
   !dancePanel.hidden)return null;
 if(urinalGame)return urinalGame.start!==null&&!urinalRecords.open?'pissoir':null;
 if(pinballPanel.open)return pinball?.paid&&pinball.balls?'flipper':null;
 if(hoganDuelPanel.open)return hoganDuel?.phase==='playing'?(hoganDuel.kind==='arm'?'armdruecken':'hogan-exen'):null;
 if(ellegDecorDialog.open)return 'elleg';
 if(!cupPanel.hidden||!dart3dPanel.hidden)return !cupPanel.hidden||activities.dart?.cupRound?'kerbdart':'dart';
 if(!racePanel.hidden)return 'ecktisch';
 if(!flipPanel.hidden)return flips?.pack?'kartenschnipsen':'bierdeckel';
 if(tableSideGame?.kind==='dice'&&!tableSidePanel.hidden)return 'wuerfel';
 for(const [panel,track] of minigameTracks){
   if(!panel.hidden)return track;
 }
 return null;
}

function stopMinigameLoop(channel){
 const source=channel.source;
 channel.file=null;
 channel.source=null;
 if(!source)return;
 const now=source.context.currentTime;
 channel.gain.gain.setTargetAtTime(0,now,.022);
 source.stop(now+.10);
}

function syncMinigameLoop(channel,file,volume,output){
 const audio=roomAudio;
 if(!audio||audio.state!=='running')file=null;
 if(channel.file===file)return;
 stopMinigameLoop(channel);
 if(!file)return;
 channel.file=file;
 // A round can end and another can start while its track is still decoding.
 const request=Symbol(file);
 channel.request=request;
 loadRoomSound(file).then(buffer=>{
   if(!buffer||channel.file!==file||channel.request!==request||audio!==roomAudio)return;
   const source=audio.createBufferSource(),gain=audio.createGain();
   source.buffer=buffer;
   source.loop=true;
   gain.gain.value=0;
   source.connect(gain);
   gain.connect(output);
   source.onended=()=>{source.disconnect();gain.disconnect();};
   gain.gain.setTargetAtTime(volume,audio.currentTime,.065);
   source.start();
   channel.source=source;
   channel.gain=gain;
 });
}

function syncMinigameAudio(){
 const visible=gameStarted&&!document.hidden&&!minigameGameScreen.hidden&&!homeDream.open&&!eveningSummary.open;
 const music=visible&&gameMusicWanted&&!externalGameMusic?selectedMinigameTrack():null;
 const water=visible&&urinalGame?.start!=null&&!urinalRecords.open&&
   (!externalGameMusic||externalAudioCanMix());
 syncMinigameLoop(minigameMusic,music?'./minigame-'+music+'.mp3':null,.41,roomAudio?.destination);
 syncMinigameLoop(minigameWater,water?'./pissoir-strahl.wav':null,.30,effectsOutput);
}

function minigameAudioHasFocus(){
 return Boolean(minigameMusic.source||waldlichtMusicPlaying()||lampRhythm?.phase==='playing'||
   kerbDance&&!kerbDance.done||retroPanel.open&&retroSession?.started||
   wernerTvDialog.open&&wernerTvAd);
}

document.addEventListener('visibilitychange',syncMinigameAudio);
