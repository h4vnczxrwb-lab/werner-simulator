'use strict';

const retroPanel=document.querySelector('#retro-automat');
const retroPreview=document.querySelector('#retro-preview');
const retroView=document.querySelector('#retro-view');
const retroStart=document.querySelector('#retro-start');
const retroRetry=document.querySelector('#retro-retry');
const retroStatus=document.querySelector('#retro-status');
const retroHouseRecords=document.querySelector('#retro-house-records');
const retroAudioButton=document.querySelector('#retro-audio');
const retroExpandButton=document.querySelector('#retro-expand');
const retroLivesButton=document.querySelector('#retro-lives');
const retroGoldButton=document.querySelector('#retro-gold');
let retroSession=null;

function setRetroExpanded(expanded){
 retroPanel.toggleAttribute('data-expanded',expanded);
 retroExpandButton.textContent=expanded?'Normale Ansicht':'Vollansicht';
 retroExpandButton.setAttribute('aria-expanded',String(expanded));
 retroSession?.frame?.contentWindow?.postMessage({type:'retro-layout',expanded},'*');
}
function retroBack(){
 if(retroPanel.hasAttribute('data-expanded'))setRetroExpanded(false);
 else closeRetroCabinet();
}
retroExpandButton.addEventListener('click',()=>setRetroExpanded(!retroPanel.hasAttribute('data-expanded')));

function updateRetroAudioButton(token){
 if(retroSession!==token)return;
 retroAudioButton.textContent=!token.soundWanted?'Ton an':
   token.audio?.state==='running'&&token.output?'Ton aus':'Ton aktivieren';
}
function detachRetroOutput(token){
 token.output?.disconnect();
 token.output=null;
 token.nextSample=0;
}
function attachRetroOutput(token){
 if(token.audio?.state!=='running'||token.output)return;
 token.output=token.audio.createGain();
 token.output.connect(effectsOutput);
}
function setRetroSound(token,enabled){
 token.soundWanted=enabled;
 if(!enabled){
   detachRetroOutput(token);
   updateRetroAudioButton(token);
   return;
 }
 token.lastAudioAttempt=performance.now();
 const audio=prepareRoomAudio({allowExclusive:true});
 if(audio&&token.audio!==audio){
   detachRetroOutput(token);
   token.audio?.removeEventListener('statechange',token.onAudioState);
   token.audio=audio;
   token.onAudioState=()=>{
     if(retroSession!==token||!token.soundWanted)return;
     // Queued PCM belongs to the old playback clock after an interruption.
     if(audio.state==='running')attachRetroOutput(token);
     else detachRetroOutput(token);
     updateRetroAudioButton(token);
   };
   audio.addEventListener('statechange',token.onAudioState);
 }
 attachRetroOutput(token);
 updateRetroAudioButton(token);
}
retroAudioButton.addEventListener('click',()=>{
 if(retroSession?.started)setRetroSound(retroSession,!retroSession.output||retroSession.audio?.state!=='running');
});
function resumeRetroSound(fromInteraction=false){
 const token=retroSession;
 if(!retroPanel.open||!token?.started||token.controller.signal.aborted||!token.soundWanted||document.hidden)return;
 if(token.audio?.state==='running'&&token.output)return;
 if(!fromInteraction&&performance.now()-(token.lastAudioAttempt??-Infinity)<600)return;
 setRetroSound(token,true);
}
retroPanel.addEventListener('click',event=>{
 if(event.target!==retroAudioButton)resumeRetroSound(true);
});
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden)resumeRetroSound();
});
window.addEventListener('focus',()=>resumeRetroSound());
window.addEventListener('pageshow',()=>resumeRetroSound());
function playRetroSamples(token,data){
 if(!(data.samples instanceof Float32Array)||!data.samples.length||data.samples.length>2048||data.rate!==44100)return;
 if(document.hidden||!token.soundWanted)return;
 if(token.audio?.state!=='running'||!token.output)resumeRetroSound();
 const audio=token.audio;
 if(audio?.state!=='running'||!token.output)return;
 const time=audio.currentTime;
 if(token.nextSample>time+.22)return;
 const buffer=audio.createBuffer(1,data.samples.length,data.rate);
 buffer.getChannelData(0).set(data.samples);
 const source=audio.createBufferSource();
 source.buffer=buffer;
 source.connect(token.output);
 source.onended=()=>source.disconnect();
 const start=Math.max(time+.012,token.nextSample);
 source.start(start);
 token.nextSample=start+buffer.duration;
}

function drawRetroCabinet(t){
 const x=nodes.retro[0];
 oval(x,299,14,2,'#382d39');
 box(x-11,253,22,44,'#1b2437');
 box(x-11,253,2,44,'#d4a654');box(x+9,253,2,44,'#d4a654');
 const bright=Math.floor(t*4)%2===0;
 box(x-8,254,16,6,bright?'#356c8f':'#244766');box(x-7,256,14,1,bright?'#fff3aa':'#a07e49');
 box(x-8,262,16,12,'#334d79');box(x-6,263,12,10,bright?'#5c849a':'#203646');
 line([[x-5,270],[x-1,266],[x+2,269],[x+5,267]],bright?'#b8d7a9':'#89a592');
 box(x-11,275,22,5,'#2f3445');box(x-5,274,2,3,'#da6860');box(x+5,277,2,1,'#f2cd7e');
 box(x-8,281,16,13,'#2d4d69');box(x-4,285,8,7,'#252938');box(x-3,286,2,2,'#df8053');
 label('WONDER BOY',x,250,'#eac48b',6);
}

function openRetroCabinet(){
 if(!readyAt('retro')||retroPanel.open)return;

 const scores=readHouseScores().filter(row=>row.category==='wonderboy').sort((a,b)=>b.score-a.score).slice(0,5);
 retroHouseRecords.hidden=!scores.length;
 retroHouseRecords.querySelector('ol').replaceChildren(...scores.map(({role,score})=>{
   const row=document.createElement('li');
   const points=document.createElement('strong');
   points.textContent=pinballFormat.format(score);
   row.append(displayGuestName(role),points);
   return row;
 }));
 retroPanel.showModal();
 loadRetroCabinet();
}

function stopRetroLoading(token){
 if(!token)return;
 clearTimeout(token.timer);
 token.controller.abort();
 token.audio?.removeEventListener('statechange',token.onAudioState);
 detachRetroOutput(token);
 if(token.audio?.state==='running'&&externalGameMusic&&!externalAudioCanMix())token.audio.suspend().catch(()=>{});
 retroAudioButton.hidden=true;
 retroLivesButton.hidden=retroGoldButton.hidden=true;
 retroGoldButton.disabled=true;
 retroLivesButton.setAttribute('aria-pressed','false');
 retroLivesButton.textContent='Unendlich Leben: aus';
}

function failRetroLoad(token,message){
 if(retroSession!==token)return;
 stopRetroLoading(token);
 token.ready=false;
 setRetroExpanded(false);
 retroExpandButton.hidden=true;
 retroStart.disabled=true;
 retroRetry.hidden=false;
 retroStart.hidden=true;
 retroSession.frame?.remove();
 retroStatus.textContent=message;
}

async function loadRetroCabinet(paid=false){
 stopRetroLoading(retroSession);
 setRetroExpanded(false);
 retroExpandButton.hidden=true;
 const token={controller:new AbortController(),ready:false,paid,started:false};
 retroSession=token;
 retroView.replaceChildren();
 retroPreview.hidden=false;
 retroStart.hidden=false;
 retroStart.textContent=paid?'Spiel starten':'1 DM einwerfen';
 retroStart.disabled=true;
 retroRetry.hidden=true;
 retroPanel.removeAttribute('data-playing');
 retroStatus.textContent='Spiel wird geladen …';
 token.timer=setTimeout(()=>failRetroLoad(token,'Der Automat antwortet gerade nicht.'),15000);
 try{
   const retroResource=path=>typeof standaloneSite==='string'?new URL(path,standaloneSite).href:path;
   const response=await fetch(retroResource('./retro/master-system.sms'),{signal:token.controller.signal});
   if(!response.ok)throw Error('Das Spielmodul fehlt.');
   const rom=await response.arrayBuffer();
   if(retroSession!==token||token.controller.signal.aborted)return;
   const bytes=new Uint8Array(rom);
   const segaHeader=[0x1ff0,0x3ff0,0x7ff0].some(offset=>
     'TMR SEGA'.split('').every((c,i)=>bytes[offset+i]===c.charCodeAt(0)));
   if(!segaHeader)throw Error('Das Spielmodul hat kein Master-System-Format.');
   token.rom=rom;
   const frame=document.createElement('iframe');
   token.frame=frame;
   frame.title='Master-System-Spiel';
   frame.hidden=true;
   frame.sandbox='allow-scripts';
   frame.src=retroResource('./retro-emulator.html?v=454');
   frame.addEventListener('load',()=>{
     if(retroSession!==token||token.controller.signal.aborted||!token.rom)return;
     frame.contentWindow.postMessage({type:'retro-prepare',rom:token.rom},'*',[token.rom]);
     token.rom=null;
   },{once:true});
   retroView.replaceChildren(frame);
 }catch(error){
   if(error.name!=='AbortError')failRetroLoad(token,error instanceof TypeError?'Das Spiel konnte nicht geladen werden.':error.message);
 }
}

function closeRetroCabinet(){
 const resumeStereo=retroSession?.started&&stereo.on;
 stopRetroLoading(retroSession);
 setRetroExpanded(false);
 retroExpandButton.hidden=true;
 retroSession=null;
 retroView.replaceChildren();
 if(retroPanel.open)retroPanel.close();
 if(resumeStereo)restorePubAudio();
}

window.addEventListener('message',event=>{
 if(!retroSession?.frame||retroSession.controller.signal.aborted||event.source!==retroSession.frame.contentWindow)return;
 if(event.data?.type==='retro-input'){resumeRetroSound(true);return;}
 if(event.data?.type==='retro-audio'&&retroSession.started){playRetroSamples(retroSession,event.data);return;}
 if(event.data?.type==='retro-ready'){
   if(retroSession.controller.signal.aborted)return;
   clearTimeout(retroSession.timer);
   retroSession.ready=true;
   retroSession.cheatsAvailable=event.data.cheatsAvailable===true;
   retroStart.disabled=false;
   retroStatus.textContent=retroSession.paid?'Dein Spiel ist schon bezahlt.':'1 DM Spielgeld pro Start.';
 }
 if(event.data?.type==='retro-gold-ready'&&retroSession.started)retroGoldButton.disabled=event.data.enabled!==true;
 if(event.data?.type==='retro-error')failRetroLoad(retroSession,'Der Emulator konnte das Spiel nicht starten.');
 if(event.data?.type==='retro-close')retroBack();
});
retroStart.addEventListener('click',()=>{
 if(!retroSession?.ready||retroSession.started)return;
 if(!retroSession.paid&&!payArcadeCredit('retro')){retroStatus.textContent='Du brauchst 1 DM Bargeld.';return;}
 retroSession.paid=true;
 retroSession.started=true;
 setRetroSound(retroSession,true);
 retroAudioButton.hidden=false;
 retroExpandButton.hidden=false;
 retroLivesButton.hidden=retroGoldButton.hidden=!retroSession.cheatsAvailable;
 retroStart.hidden=true;
 retroPanel.setAttribute('data-playing','');
 retroStatus.textContent='Am Titelbild mit 1 oder X starten. Steuern mit dem Joystick oder den Pfeiltasten.';
 retroPreview.hidden=true;
 retroSession.frame.hidden=false;
 retroSession.frame.contentWindow.postMessage({type:'retro-play'},'*');
 retroSession.frame.focus();
});
retroLivesButton.addEventListener('click',()=>{
 if(!retroSession?.started||!retroSession.cheatsAvailable)return;
 retroSession.infiniteLives=!retroSession.infiniteLives;
 retroLivesButton.setAttribute('aria-pressed',String(retroSession.infiniteLives));
 retroLivesButton.textContent=retroSession.infiniteLives?'Unendlich Leben: an':'Unendlich Leben: aus';
 retroSession.frame.contentWindow.postMessage({type:'retro-lives',enabled:retroSession.infiniteLives},'*');
});
retroGoldButton.addEventListener('click',()=>{
 if(!retroSession?.started||retroGoldButton.disabled)return;
 retroSession.frame.contentWindow.postMessage({type:'retro-add-gold'},'*');
});
retroRetry.addEventListener('click',()=>{
 if(retroPanel.open&&retroSession?.controller.signal.aborted)loadRetroCabinet(retroSession.paid);
});
document.querySelector('#retro-close').addEventListener('click',closeRetroCabinet);
retroPanel.addEventListener('cancel',event=>{event.preventDefault();retroBack();});
