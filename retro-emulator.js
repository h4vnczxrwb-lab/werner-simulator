'use strict';

const retroScreen=document.querySelector('#retro-screen');
const retroContext=retroScreen.getContext('2d',{alpha:false});
const retroImage=retroContext.createImageData(256,192);
const retroKeys={ArrowUp:1,ArrowDown:2,ArrowLeft:4,ArrowRight:8,KeyX:16,KeyZ:32,Digit1:16,Digit2:32,Numpad1:16,Numpad2:32};
const retroTouch=[...document.querySelectorAll('[data-bit]')];
const joystick=document.querySelector('.joystick');
const joystickKnob=joystick.querySelector('.joystick-knob');
const heldKeys=new Set();
const heldPointers=new Map();
const actionFrames=new Map();
let consoleEmulator=null;
let stickPointer=null,stickBits=0;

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
   if(!sms.isRunning)return;
   const samples=buffer.getChannelData(0).slice();
   window.parent.postMessage({type:'retro-audio',rate:buffer.sampleRate,samples},'*',[samples.buffer]);
 };
}

function reportRetro(type){window.parent.postMessage({type},'*');}

function reflectRetroControls(){
 if(!consoleEmulator)return;
 let active=stickBits;
 for(const code of heldKeys)active|=retroKeys[code];
 for(const bit of heldPointers.values())active|=bit;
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
 if(event.data?.type==='retro-layout'){
   document.body.toggleAttribute('data-expanded',event.data.expanded===true);
   return;
 }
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
 if(event.code==='Escape'){
   event.preventDefault();
   if(type==='keydown'&&!event.repeat)reportRetro('retro-close');
   return;
 }
 if(!retroKeys[event.code])return;
 event.preventDefault();
 if(type==='keydown'){
   heldKeys.add(event.code);
   if(retroKeys[event.code]>=16&&!event.repeat)actionFrames.set(retroKeys[event.code],8);
 }
 else heldKeys.delete(event.code);
 reflectRetroControls();
});
function resetRetroStick(){
 stickPointer=null;
 stickBits=0;
 joystickKnob.style.transform='';
}
function releaseRetroControls(){
 heldKeys.clear();
 heldPointers.clear();
 actionFrames.clear();
 resetRetroStick();
 reflectRetroControls();
}
window.addEventListener('blur',releaseRetroControls);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)releaseRetroControls();
});
function moveRetroStick(event){
 if(event.pointerId!==stickPointer)return;
 const {left,top,width,height}=joystick.getBoundingClientRect();
 const x=event.clientX-left-width/2,y=event.clientY-top-height/2;
 const distance=Math.hypot(x,y);
 const limit=width*.28;
 const scale=distance>limit?limit/distance:1;
 joystickKnob.style.transform='translate('+x*scale+'px,'+y*scale+'px)';
 stickBits=0;
 if(distance>width*.13){
   if(Math.abs(x)>distance*.43)stickBits|=x<0?4:8;
   if(Math.abs(y)>distance*.43)stickBits|=y<0?1:2;
 }
 reflectRetroControls();
}
joystick.addEventListener('pointerdown',event=>{
 if(event.button!==0||stickPointer!==null)return;
 joystick.setPointerCapture(event.pointerId);
 stickPointer=event.pointerId;
 moveRetroStick(event);
});
joystick.addEventListener('pointermove',moveRetroStick);
for(const type of ['pointerup','pointercancel','lostpointercapture'])joystick.addEventListener(type,event=>{
 if(event.pointerId!==stickPointer)return;
 resetRetroStick();
 reflectRetroControls();
});
for(const button of retroTouch){
 const bit=Number(button.dataset.bit);
 button.addEventListener('pointerdown',event=>{
   if(event.button!==0)return;
   button.setPointerCapture(event.pointerId);
   heldPointers.set(event.pointerId,bit);
   actionFrames.set(bit,8);
   reflectRetroControls();
 });
 button.addEventListener('click',event=>{
   if(event.detail!==0)return;
   actionFrames.set(bit,8);
   reflectRetroControls();
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(type,event=>{
   heldPointers.delete(event.pointerId);
   reflectRetroControls();
 });
}
