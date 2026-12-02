'use strict';

const ellegDecorProps={
 cap:{name:'Kronkorken',count:3},
 coaster:{name:'Bierdeckel',count:2},
 crown:{name:'Strohhalmkrone',count:1},
};
const ellegDecorSpots=[
 {label:'Haar',x:129,y:27}, {label:'Schläfe',x:151,y:73},
 {label:'Kragen',x:107,y:118}, {label:'Linke Schulter',x:51,y:137},
 {label:'Rechte Schulter',x:166,y:137}, {label:'Ärmel',x:181,y:178},
];

function paintEllegDecoration(paint,art,items){
 const block=(x,y,w,h,color)=>{paint.fillStyle=color;paint.fillRect(x,y,w,h);};
 block(0,0,224,192,'#241e27');
 paint.imageSmoothingEnabled=false;
 if(art.complete&&art.naturalWidth)paint.drawImage(art,0,0,58,50,5,21,214,184);
 for(let i=0;i<ellegDecorSpots.length;i++){
   const {x,y}=ellegDecorSpots[i];
   const item=items[i];
   if(item==='cap'){
     block(x-7,y-5,14,10,'#c68b44');
     block(x-5,y-7,10,14,'#dcac65');
     block(x-4,y-4,8,8,'#f3d37e');
     block(x-2,y-2,4,4,'#a85e3f');
   }else if(item==='coaster'){
     block(x-13,y-10,26,20,'#8d5745');
     block(x-12,y-11,23,19,'#e1ba7e');
     block(x-8,y-7,15,12,'#b46c52');
     block(x-5,y-4,9,6,'#efca8b');
   }else if(item==='crown'){
     for(const [offset,height,color] of [[-19,12,'#d67571'],[-10,19,'#ddbe72'],[-1,24,'#8bbfb0'],[8,19,'#d67571'],[17,12,'#ddbe72']]){
       block(x+offset,y-height,5,height+6,color);
       block(x+offset+1,y-height,1,height+3,'#f8e6bf');
     }
     block(x-19,y+1,41,6,'#81a99b');
     block(x-19,y+2,41,2,'#bfe0be');
   }
 }
}

const ellegDecorDialog=document.querySelector('#elleg-decor');
const ellegDecorCanvas=document.querySelector('#elleg-decor-canvas');
const ellegDecorSlots=document.querySelector('#elleg-decor-slots');
const ellegDecorTray=document.querySelector('#elleg-decor-tray');
const ellegDecorStatus=document.querySelector('#elleg-decor-status');
const ellegDecorFinish=document.querySelector('#elleg-decor-finish');
const ellegDecorAlarm=document.querySelector('#elleg-decor-alarm');
const ellegDecorBreath=document.querySelector('#elleg-decor-breath');
const ellegDecorAlcohol=document.querySelector('#elleg-decor-alcohol');
const ellegSnoreCycle=2.8;
const ellegSnoreLength=1.5;
let ellegDecorItems=[],selectedEllegDecor=null;
let ellegDecorRound=null,ellegSnoreBuffer=null,ellegSnoreSource=null;

function ellegDecorTiming(elapsed,alcohol){
 const difficulty=Math.min(1,Math.max(0,alcohol)/sleepLevel);
 const phase=Math.max(0,elapsed)%ellegSnoreCycle;
 const carefulWindow=ellegSnoreLength-.93*difficulty;
 return {difficulty,phase,careful:phase<carefulWindow};
}
function ellegDecorNoise(item,{careful,difficulty},removing){
 const weight={coaster:4,cap:7,crown:11}[item];
 const noise=weight+(careful?2+5*difficulty:31+24*difficulty)+(removing?3:0);
 return Math.max(1,Math.round(noise*ellegCareFactor()));
}
function playEllegSnore(offset){
 if(roomAudio?.state!=='running'||!effectsOutput)return false;
 if(!ellegSnoreBuffer){
   ellegSnoreBuffer=roomAudio.createBuffer(1,Math.ceil(roomAudio.sampleRate*ellegSnoreLength),roomAudio.sampleRate);
   const samples=ellegSnoreBuffer.getChannelData(0);
   let phase=0,air=0;
   for(let i=0;i<samples.length;i++){
     const t=i/roomAudio.sampleRate,progress=i/samples.length;
     phase+=2*Math.PI*(53+14*Math.sin(Math.PI*progress)+3*Math.sin(33*t))/roomAudio.sampleRate;
     air=.86*air+.14*(Math.random()*2-1);
     const buzz=Math.sin(phase)*.7+Math.sin(phase*3)*.26+Math.sin(phase*6)*.13;
     const envelope=Math.sin(Math.PI*progress)**.85;
     samples[i]=envelope*(buzz*(.14+.07*Math.sin(58*t))+air*.39);
   }
 }
 stopEllegSnore();
 const source=roomAudio.createBufferSource();
 source.buffer=ellegSnoreBuffer;
 source.connect(effectsOutput);
 source.onended=()=>{
   if(ellegSnoreSource===source)ellegSnoreSource=null;
   source.disconnect();
 };
 source.start(0,offset);
 ellegSnoreSource=source;
 return true;
}
function stopEllegSnore(){
 if(!ellegSnoreSource)return;
 ellegSnoreSource.stop();
 ellegSnoreSource=null;
}

function canDecorateElleg(t=performance.now()/1000){
 return gameStarted&&state.room==='ground'&&!hallwayVisible()&&!dartFocus()&&!playerAsleep()&&!mustUseWc()&&
   playerName()!=='Elleg'&&onlineGuest()?.role!=='Elleg'&&evening.arrived.includes('Elleg')&&
   evening.ellegLeaving===null&&!hasGuestWcTrip('Elleg')&&personAsleep('Elleg',t);
}
function visitEllegForDecoration(){
 if(!canDecorateElleg())return;
 if(readyAt('stools'))openEllegDecoration();
 else travel('stools',()=>{state.seat='stools';openEllegDecoration();});
}
function openEllegDecoration(){
 const t=performance.now()/1000;
 if(!canDecorateElleg(t)||ellegDecorDialog.open)return;
 ellegDecorItems=ellegDecorSpots.map(()=>null);
 selectedEllegDecor=null;
 ellegDecorRound={begin:t,noise:0,failed:false,soundedCycle:-1,careful:null};
 ellegDecorAlcohol.textContent=formatPromille(ledger.alcohol);
 ellegDecorStatus.textContent='Tipp beim grünen Signal auf eine Stelle, um die Deko leise abzulegen.';
 prepareRoomAudio();
 ellegDecorDialog.showModal();
 renderEllegDecoration();
 advanceEllegDecoration(t);
}
function renderEllegDecoration(){
 const paint=ellegDecorCanvas.getContext('2d');
 if(paint)paintEllegDecoration(paint,ellegSleepArt,ellegDecorItems);
 const used=Object.fromEntries(Object.keys(ellegDecorProps).map(key=>[key,ellegDecorItems.filter(item=>item===key).length]));
 for(const button of ellegDecorTray.querySelectorAll('button')){
   const item=button.dataset.prop,prop=ellegDecorProps[item];
   button.textContent=prop.name+' · '+(prop.count-used[item]);
   button.disabled=ellegDecorRound.failed||used[item]>=prop.count;
   button.setAttribute('aria-pressed',String(item===selectedEllegDecor));
 }
 for(const button of ellegDecorSlots.querySelectorAll('button')){
   const i=Number(button.dataset.spot),item=ellegDecorItems[i];
   button.setAttribute('aria-label',ellegDecorSpots[i].label+(item?', '+ellegDecorProps[item].name+' entfernen':', Deko ablegen'));
   button.toggleAttribute('data-filled',Boolean(item));
   button.textContent=item?'':'＋';
   button.disabled=ellegDecorRound.failed;
 }
 ellegDecorAlarm.value=ellegDecorRound.noise;
 ellegDecorFinish.disabled=ellegDecorRound.failed||!ellegDecorItems.some(Boolean);
}
function putEllegDecoration(i){
 const t=performance.now()/1000;
 if(!ellegDecorDialog.open||ellegDecorRound.failed||!canDecorateElleg(t))return;
 const item=ellegDecorItems[i];
 const moving=item??selectedEllegDecor;
 if(!moving)return;
 if(!item&&moving==='crown'&&i!==0){
   ellegDecorStatus.textContent='Die Strohhalmkrone gehört oben aufs Haar.';
   return;
 }
 const timing=ellegDecorTiming(t-ellegDecorRound.begin,ledger.alcohol);
 ellegDecorRound.noise=Math.min(100,ellegDecorRound.noise+ellegDecorNoise(moving,timing,Boolean(item)));
 if(ellegDecorRound.noise===100){
   ellegDecorRound.failed=true;
   evening.ellegWokenUntil=t+15;
   stopEllegSnore();
   ellegDecorDialog.close();
   speak(playerName(),'Mist, Elleg ist wach!',locationActions);
   return;
 }
 if(item){
   ellegDecorItems[i]=null;
 }else{
   const prop=ellegDecorProps[moving];
   ellegDecorItems[i]=moving;
   if(ellegDecorItems.filter(value=>value===selectedEllegDecor).length>=prop.count)selectedEllegDecor=null;
 }
 ellegDecorStatus.textContent=timing.careful?ellegDecorProps[moving].name+
   (item?' leise abgenommen.':' leise abgelegt.'):'Zu laut! Elleg zuckt. Warte auf das nächste grüne Signal.';
 renderEllegDecoration();
}
for(const [item,prop] of Object.entries(ellegDecorProps)){
 const button=addButton(ellegDecorTray,prop.name,()=>{
   selectedEllegDecor=item;
   ellegDecorStatus.textContent=prop.name+' ausgewählt.';
   renderEllegDecoration();
 });
 button.type='button';
 button.dataset.prop=item;
}
for(const [i,{x,y}] of ellegDecorSpots.entries()){
 const button=addButton(ellegDecorSlots,'＋',()=>putEllegDecoration(i));
 button.type='button';
 button.dataset.spot=i;
 button.style.left=x/224*100+'%';
 button.style.top=y/192*100+'%';
}
ellegDecorFinish.addEventListener('click',()=>{
 if(!ellegDecorDialog.open||ellegDecorRound.failed||!canDecorateElleg()||!ellegDecorItems.some(Boolean))return;
 stopEllegSnore();
 ellegDecorDialog.close();
 if(ledger.stories.ellegDecoratedDay!==ledger.day){
   ledger.stories.ellegDecoratedDay=ledger.day;
   progressAchievement('Elleg dekoriert',4);
 }
 if(ellegDecorItems.every(Boolean))unlockSecret('ellegkrone');
 prepareRoomAudio();
 playRoomSound('./werner-lachen.wav',0,1.35);
 showSceneSpeech('Werner','Ei, guck dir den Elleg an. Der merkt gar nix!',5,{defer:true});
});
ellegDecorDialog.addEventListener('close',()=>{
 if(!ellegDecorDialog.open)stopEllegSnore();
});
function advanceEllegDecoration(t){
 if(!ellegDecorDialog.open||ellegDecorRound.failed)return;
 if(!canDecorateElleg(t)){
   stopEllegSnore();
   ellegDecorDialog.close();
   return;
 }
 const elapsed=t-ellegDecorRound.begin;
 const {careful,phase}=ellegDecorTiming(elapsed,ledger.alcohol);
 if(ellegDecorRound.careful!==careful){
   ellegDecorRound.careful=careful;
   ellegDecorBreath.dataset.careful=String(careful);
   ellegDecorBreath.textContent=careful?'Jetzt leise ablegen':'Warten …';
 }
 const cycle=Math.floor(elapsed/ellegSnoreCycle);
 if(phase<ellegSnoreLength&&cycle!==ellegDecorRound.soundedCycle&&playEllegSnore(phase))
   ellegDecorRound.soundedCycle=cycle;
}
