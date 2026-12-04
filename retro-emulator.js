'use strict';

const retroScreen=document.querySelector('#retro-screen');
const retroContext=retroScreen.getContext('2d',{alpha:false});
const retroImage=retroContext.createImageData(256,192);
const retroKeys={ArrowUp:1,ArrowDown:2,ArrowLeft:4,ArrowRight:8,KeyX:16,KeyZ:32,Digit1:16,Digit2:32,Numpad1:16,Numpad2:32};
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
 this.requestAnimationFrame=callback=>{
   // A sandboxed iframe can have its animation frames throttled independently of the visible game.
   const delay=Math.max(0,frameDue-performance.now());
   setTimeout(()=>{
     if(!sms.isRunning)return;
     const now=performance.now();
     frameDue=Math.max(frameDue+1000/sms.fps,now-1000/sms.fps);
     try{callback();}
     catch(error){sms.stop();console.error(error);reportRetro('retro-error');}
   },delay);
 };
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

function warmRetroEmulator(sms,frames=0){
 try{
   for(let i=0;i<8;i++)sms.nextStep();
   const pixels=retroImage.data;
   let picture=false;
   for(let i=0;i<pixels.length&&!picture;i+=28){
     picture=pixels[i]!==pixels[0]||pixels[i+1]!==pixels[1]||pixels[i+2]!==pixels[2];
   }
   if(picture){
     reportRetro('retro-ready');
     return;
   }
   if(frames+8>=160)throw Error('Kein Spielbild vom Emulator.');
   setTimeout(()=>warmRetroEmulator(sms,frames+8),0);
 }catch(error){console.error(error);reportRetro('retro-error');}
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
     consoleEmulator=sms;
     warmRetroEmulator(sms);
   }catch(error){console.error(error);reportRetro('retro-error');}
 }
 if(event.data?.type==='retro-play'&&consoleEmulator&&!consoleEmulator.isRunning){
   try{
     frameDue=performance.now();
     consoleEmulator.start();
     retroScreen.focus();
   }catch(error){console.error(error);reportRetro('retro-error');}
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
   if(event.button!==0)return;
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
 for(const type of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(type,event=>{
   heldPointers.delete(event.pointerId);
   reflectRetroControls();
 });
}
document.querySelector('#retro-sound').addEventListener('click',async event=>{
 if(!consoleEmulator?.isRunning)return;
 const button=event.currentTarget,audio=consoleEmulator.audioContext;
 try{
   if(audio.state==='running')await audio.suspend();
   else await audio.resume();
 }catch{
   button.textContent='Ton erneut aktivieren';
   return;
 }
 button.textContent=audio.state==='running'?'Ton aus':'Ton an';
});
