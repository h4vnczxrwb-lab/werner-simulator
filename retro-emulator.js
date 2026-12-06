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
let stickContact=null,stickBits=0,stickFrames=0;
const directionTaps=[];

let frameDue=0;
let cheatsAvailable=false,infiniteLives=false,canAddGold=false;

// RAM layout of the Western Master System cartridge only.
const wonderBoyRam={round:0xc094,goldDirty:0xc0b8,goldLow:0xc0b9,goldHigh:0xc0ba,
 health:0xc0bc,revivalPotion:0xc1ab};
function wonderBoyCartridge(bytes){
 let crc=0xffffffff;
 for(const byte of bytes){
   crc^=byte;
   for(let bit=0;bit<8;bit++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);
 }
 return ((~crc)>>>0)===0x8cbef0c1;
}
function updateRetroCheats(cpu){
 if(!cheatsAvailable)return;
 const inRound=cpu.getUint8(wonderBoyRam.round)!==0;
 const playing=inRound&&cpu.getUint8(wonderBoyRam.health)>0;
 if(playing!==canAddGold){
   canAddGold=playing;
   reportRetro('retro-gold-ready',{enabled:playing});
 }
 if(infiniteLives&&inRound&&!cpu.getUint8(wonderBoyRam.revivalPotion)){
   cpu.setUint8(wonderBoyRam.revivalPotion,1);
 }
}
function addRetroGold(cpu){
 if(!canAddGold||!cpu.getUint8(wonderBoyRam.health))return;
 const encoded=cpu.getUint8(wonderBoyRam.goldHigh)*256+cpu.getUint8(wonderBoyRam.goldLow);
 const gold=Number(encoded.toString(16));
 if(!Number.isFinite(gold)||gold>=8999)return;
 const updated=parseInt(String(Math.min(8999,gold+100)),16);
 cpu.setUint8(wonderBoyRam.goldLow,updated&255);
 cpu.setUint8(wonderBoyRam.goldHigh,updated>>>8);
 cpu.setUint8(wonderBoyRam.goldDirty,1);
}

function configureRetroCore(sms){
 // The parent plays the samples. The core only needs a PCM buffer allocator here.
 sms.audioContext={createBuffer(_channels,length,sampleRate){
   const samples=new Float32Array(length);
   return {length,sampleRate,getChannelData:()=>samples};
 }};
 sms.audioBuffer=sms.audioContext.createBuffer(1,1,44100);
 sms.soundEnabled=true;
 const cpu=sms.cpu;
 // Words at a page boundary use the mapping of each individual byte.
 cpu.getUint16=address=>cpu.getUint8(address&0xffff)|(cpu.getUint8((address+1)&0xffff)<<8);
 cpu.setUint16=(address,value)=>{
   cpu.setUint8(address&0xffff,value&0xff);
   cpu.setUint8((address+1)&0xffff,value>>>8&0xff);
 };
 const vdp=sms.vdp;
 const drawBackground=vdp.drawBg;
 const runFrame=cpu.frame;
 let verticalScroll=0;
 cpu.frame=function(){
   verticalScroll=vdp.vdpreg[9];
   return runFrame.call(this);
 };
 vdp.drawBg=function(line){
   const scroll=this.vdpreg[9];
   const offset=line<16&&(this.vdpreg[0]&0x40)?0:this.vdpreg[8]&7;
   const palette=(16+(this.vdpreg[7]&15))*3;
   // Fine horizontal scrolling exposes backdrop pixels before the first tile.
   for(let x=0;x<offset;x++){
     const pixel=(line*256+x)*4;
     this.display[pixel]=this.CRAM[palette];
     this.display[pixel+1]=this.CRAM[palette+1];
     this.display[pixel+2]=this.CRAM[palette+2];
     this.bgPriority[x]=false;
   }
   this.vdpreg[9]=verticalScroll;
   drawBackground.call(this,line);
   this.vdpreg[9]=scroll;
 };
 const writeVideo=vdp.dataWrite;
 vdp.dataWrite=function(value){
   if(this.operation===3){writeVideo.call(this,value&63);return;}
   const address=this.location&0x3fff;
   const changed=this.VRAM[address]!==value;
   writeVideo.call(this,value);
   if(!changed)return;
   // A pattern can share an address with the sprite attribute table.
   const tile=address>>>5;
   this.isTileDirty[tile]=1;
   this.minDirty=Math.min(this.minDirty,tile);
   this.maxDirty=Math.max(this.maxDirty,tile);
 };
}

function RetroEmulatorUI(sms){
 // Skip jsSMS's own playback context during construction.
 sms.soundEnabled=false;
 this.canvasImageData=retroImage;
 this.updateStatus=()=>{};
 this.reset=()=>{};
 this.writeFrame=()=>{
   retroContext.putImageData(retroImage,0,0);
   if(directionTaps.length){
     if(--directionTaps[0].frames===0)directionTaps.shift();
     reflectRetroControls();
   }else if(stickBits)stickFrames++;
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
     try{updateRetroCheats(sms.cpu);callback();}
     catch(error){sms.stop();console.error(error);reportRetro('retro-error');}
   },delay);
 };
 this.writeAudio=buffer=>{
   if(!sms.isRunning)return;
   const samples=buffer.getChannelData(0).slice();
   window.parent.postMessage({type:'retro-audio',rate:buffer.sampleRate,samples},'*',[samples.buffer]);
 };
}

function reportRetro(type,details){window.parent.postMessage({type,...details},'*');}

function reflectRetroControls(){
 if(!consoleEmulator)return;
 let active=directionTaps[0]?.bit??stickBits;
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
     reportRetro('retro-ready',{cheatsAvailable});
     return;
   }
   if(frames+8>=160)throw Error('Kein Spielbild vom Emulator.');
   setTimeout(()=>warmRetroEmulator(sms,frames+8),0);
 }catch(error){console.error(error);reportRetro('retro-error');}
}

window.addEventListener('message',event=>{
 if(event.source!==window.parent)return;
 if(event.data?.type==='retro-layout'){
   if(document.body.hasAttribute('data-expanded')!==(event.data.expanded===true)){
     releaseRetroControls();
     document.body.toggleAttribute('data-expanded',event.data.expanded===true);
   }
   return;
 }
 if(cheatsAvailable&&consoleEmulator?.isRunning){
   if(event.data?.type==='retro-lives')infiniteLives=event.data.enabled===true;
   if(event.data?.type==='retro-add-gold')addRetroGold(consoleEmulator.cpu);
 }
 if(event.data?.type==='retro-prepare'&&event.data.rom instanceof ArrayBuffer&&!consoleEmulator){
   try{
     let data='';
     const bytes=new Uint8Array(event.data.rom);
     cheatsAvailable=wonderBoyCartridge(bytes);
     for(let i=0;i<bytes.length;i+=8192)data+=String.fromCharCode(...bytes.subarray(i,i+8192));
     const sms=new JSSMS({ui:RetroEmulatorUI,ENABLE_COMPILER:false});
     configureRetroCore(sms);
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
   if(!event.repeat)reportRetro('retro-input');
   heldKeys.add(event.code);
   if(retroKeys[event.code]>=16&&!event.repeat)actionFrames.set(retroKeys[event.code],8);
 }
 else heldKeys.delete(event.code);
 reflectRetroControls();
});
function resetRetroStick(){
 stickContact=null;
 stickBits=0;
 stickFrames=0;
 joystickKnob.style.transform='';
}
function releaseRetroControls(){
 heldKeys.clear();
 heldPointers.clear();
 actionFrames.clear();
 directionTaps.length=0;
 resetRetroStick();
 reflectRetroControls();
}
window.addEventListener('blur',releaseRetroControls);
window.addEventListener('pagehide',releaseRetroControls);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)releaseRetroControls();
});

function moveRetroStick(point){
 const {left,top,width,height}=joystick.getBoundingClientRect();
 const x=point.clientX-left-width/2,y=point.clientY-top-height/2;
 const distance=Math.hypot(x,y);
 const limit=width*.28;
 const scale=distance>limit?limit/distance:1;
 joystickKnob.style.transform='translate('+x*scale+'px,'+y*scale+'px)';
 let bits=0;
 const horizontal=Math.abs(x),vertical=Math.abs(y);
 if(distance>width*.09){
   if(horizontal>vertical*.66)bits|=x<0?4:8;
   if(vertical>horizontal*.78)bits|=y<0?1:2;
 }
 if(bits!==stickBits)stickFrames=0;
 stickBits=bits;
 reflectRetroControls();
}
function beginRetroContact(target,point,id){
 reportRetro('retro-input');
 if(target===joystick){
   if(stickContact!==null)return;
   stickContact=id;
   moveRetroStick(point);
   return;
 }
 const bit=Number(target.dataset.bit);
 heldPointers.set(id,bit);
 actionFrames.set(bit,8);
 reflectRetroControls();
}
function endRetroContact(id,tap){
 if(stickContact===id){
   if(tap&&(stickBits===4||stickBits===8)&&stickFrames<2&&directionTaps.length<4){
     directionTaps.push({bit:stickBits,frames:2-stickFrames});
   }
   resetRetroStick();
 }
 heldPointers.delete(id);
 reflectRetroControls();
}

// Track iOS touches independently of pointer capture and reconcile with the browser's live touch list.
function syncRetroTouches(touches){
 const live=new Set(Array.from(touches,touch=>'touch:'+touch.identifier));
 if(stickContact?.startsWith('touch:')&&!live.has(stickContact))endRetroContact(stickContact,false);
 for(const id of heldPointers.keys()){
   if(id.startsWith('touch:')&&!live.has(id))endRetroContact(id,false);
 }
}
for(const type of ['touchstart','touchmove','touchend','touchcancel'])window.addEventListener(type,event=>{
 if(type==='touchstart')syncRetroTouches(event.touches);
 for(const touch of event.changedTouches){
   const id='touch:'+touch.identifier;
   if(type==='touchstart'){
     const target=touch.target.closest('.joystick,button[data-bit]');
     if(!target)continue;
     event.preventDefault();
     endRetroContact(id,false);
     beginRetroContact(target,touch,id);
   }else if(stickContact===id||heldPointers.has(id)){
     if(event.cancelable)event.preventDefault();
     if(type==='touchmove'){
       if(stickContact===id)moveRetroStick(touch);
     }else endRetroContact(id,type==='touchend');
   }
 }
 syncRetroTouches(event.touches);
},{capture:true,passive:false});

for(const control of [joystick,...retroTouch])control.addEventListener('pointerdown',event=>{
 if(event.pointerType==='touch'||event.button!==0)return;
 control.setPointerCapture(event.pointerId);
 beginRetroContact(control,event,'pointer:'+event.pointerId);
});
window.addEventListener('pointermove',event=>{
 if(event.pointerType==='touch')return;
 const id='pointer:'+event.pointerId;
 if(event.buttons===0&&(id===stickContact||heldPointers.has(id)))endRetroContact(id,false);
 else if(id===stickContact)moveRetroStick(event);
},true);
for(const type of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,event=>{
 if(event.pointerType!=='touch')endRetroContact('pointer:'+event.pointerId,type==='pointerup');
},true);
for(const button of retroTouch)button.addEventListener('click',event=>{
 if(event.detail!==0)return;
 reportRetro('retro-input');
 actionFrames.set(Number(button.dataset.bit),8);
 reflectRetroControls();
});
