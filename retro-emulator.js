'use strict';

const retroScreen=document.querySelector('#retro-screen');
const retroContext=retroScreen.getContext('2d',{alpha:false});
const retroImage=retroContext.createImageData(256,192);
const retroKeys={ArrowUp:1,ArrowDown:2,ArrowLeft:4,ArrowRight:8,KeyX:16,KeyZ:32};
const retroTouch=[...document.querySelectorAll('[data-bit]')];
const directionPad=document.querySelector('.direction-pad');
const heldKeys=new Set();
const heldPointers=new Map();
const actionFrames=new Map();
let consoleEmulator=null;
let nextAudioTime=0;
let frameDue=0;

function RetroEmulatorUI(sms){
 this.canvasImageData=retroImage;
 this.updateStatus=()=>{};
 this.reset=()=>{};
 this.writeFrame=()=>{
   retroContext.putImageData(retroImage,0,0);
   for(const [bit,remaining] of actionFrames){
     if(remaining>1)actionFrames.set(bit,remaining-1);
     else{
       actionFrames.delete(bit);
       reflectRetroControls();
     }
   }
 };
 this.requestAnimationFrame=callback=>requestAnimationFrame(function tick(now){
   if(!sms.isRunning)return;
   if(now+.5<frameDue){requestAnimationFrame(tick);return;}
   frameDue=Math.max(frameDue+1000/sms.fps,now-1000/sms.fps);
   callback();
 });
 this.writeAudio=buffer=>{
   const audio=sms.audioContext;
   if(audio.state!=='running')return;
   const copy=audio.createBuffer(1,buffer.length,buffer.sampleRate);
   copy.copyToChannel(buffer.getChannelData(0),0);
   const source=audio.createBufferSource();
   source.buffer=copy;
   source.connect(audio.destination);
   source.onended=()=>source.disconnect();
   nextAudioTime=Math.max(audio.currentTime+.018,Math.min(nextAudioTime,audio.currentTime+.12));
   source.start(nextAudioTime);
   nextAudioTime+=copy.duration;
 };
}

function reportRetro(type){window.parent.postMessage({type},'*');}

function reflectRetroControls(){
 if(!consoleEmulator)return;
 let active=0;
 for(const code of heldKeys)active|=retroKeys[code];
 for(const button of heldPointers.values())active|=Number(button.dataset.bit);
 for(const bit of actionFrames.keys())active|=bit;
 consoleEmulator.keyboard.controller1=255&~active;
 for(const button of retroTouch)button.setAttribute('aria-pressed',String(Boolean(active&Number(button.dataset.bit))));
}

window.addEventListener('message',event=>{
 if(event.source!==window.parent)return;
 if(event.data?.type==='retro-prepare'&&event.data.rom instanceof ArrayBuffer&&!consoleEmulator){
   try{
     let data='';
     const bytes=new Uint8Array(event.data.rom);
     for(let i=0;i<bytes.length;i+=8192)data+=String.fromCharCode(...bytes.subarray(i,i+8192));
     const sms=new JSSMS({ui:RetroEmulatorUI,ENABLE_COMPILER:false});
     // A Z80 word can straddle two independently mapped cartridge pages.
     const cpu=sms.cpu;
     cpu.getUint16=address=>cpu.getUint8(address&0xffff)|(cpu.getUint8((address+1)&0xffff)<<8);
     if(!sms.readRomDirectly(data,'cartridge.sms'))throw Error('ROM');
     sms.reset();
     sms.nextStep();
     consoleEmulator=sms;
     reportRetro('retro-ready');
   }catch(error){console.error(error);reportRetro('retro-error');}
 }
 if(event.data?.type==='retro-play'&&consoleEmulator&&!consoleEmulator.isRunning){
   frameDue=performance.now();
   consoleEmulator.start();
   retroScreen.focus();
 }
});

for(const type of ['keydown','keyup'])window.addEventListener(type,event=>{
 if(type==='keydown'&&event.code==='Escape'){reportRetro('retro-close');return;}
 if(!retroKeys[event.code])return;
 event.preventDefault();
 if(type==='keydown'){
   heldKeys.add(event.code);
   if(retroKeys[event.code]>=16&&!event.repeat)actionFrames.set(retroKeys[event.code],8);
 }
 else heldKeys.delete(event.code);
 reflectRetroControls();
});
window.addEventListener('blur',()=>{
 heldKeys.clear();heldPointers.clear();actionFrames.clear();reflectRetroControls();
});
for(const button of retroTouch){
 button.addEventListener('pointerdown',event=>{
   button.setPointerCapture(event.pointerId);
   heldPointers.set(event.pointerId,button);
   const bit=Number(button.dataset.bit);
   if(bit>=16)actionFrames.set(bit,8);
   reflectRetroControls();
 });
 if(directionPad.contains(button))button.addEventListener('pointermove',event=>{
   if(!button.hasPointerCapture(event.pointerId))return;
   const next=document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-bit]');
   if(next&&directionPad.contains(next))heldPointers.set(event.pointerId,next);
   else{
     const {left,right,top,bottom}=directionPad.getBoundingClientRect();
     if(event.clientX>=left&&event.clientX<=right&&event.clientY>=top&&event.clientY<=bottom)return;
     heldPointers.delete(event.pointerId);
   }
   reflectRetroControls();
 });
 button.addEventListener('click',event=>{
   if(event.detail!==0)return;
   actionFrames.set(Number(button.dataset.bit),8);
   reflectRetroControls();
 });
 button.addEventListener('lostpointercapture',event=>{
   heldPointers.delete(event.pointerId);
   reflectRetroControls();
 });
}
document.querySelector('#retro-sound').addEventListener('click',async event=>{
 if(!consoleEmulator?.isRunning)return;
 const button=event.currentTarget,audio=consoleEmulator.audioContext;
 if(audio.state==='running')await audio.suspend();
 else await audio.resume();
 button.textContent=audio.state==='running'?'Ton aus':'Ton an';
});
