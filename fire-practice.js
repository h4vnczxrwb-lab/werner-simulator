'use strict';

const firePracticeXp=20;
const firePracticeSeconds=40;
const firePracticeBeat=500;
const firePracticePressureTime=3900;
const firePracticeAimTime=1100;
const firePracticeLoadedAimTime=2800;
const firePracticeDialog=document.querySelector('#fire-practice');
const firePracticeCanvas=document.querySelector('#fire-practice-stage');
const firePracticeStatus=document.querySelector('#fire-practice-status');
const firePracticePump=document.querySelector('#fire-practice-pump');
const firePracticeTime=document.querySelector('#fire-practice-time');
const firePracticeTimeLabel=document.querySelector('#fire-practice-time-label');
const firePracticePressure=document.querySelector('#fire-practice-pressure');
const firePracticeEdwinSpeech=document.querySelector('#fire-practice-edwin-speech');
const firePracticePaint=firePracticeCanvas.getContext('2d');
const firePracticeBackground=new Image();
firePracticeBackground.src='./feuerwehr-uebung.webp';
const firePracticeWinter=new Image();
firePracticeWinter.src='./feuerwehr-uebung-winter.webp';
const firePracticeTargets=[
 {x:306,y:349,supports:[]},{x:330,y:349,supports:[]},{x:354,y:349,supports:[]},
 {x:318,y:326,supports:[0,1]},{x:342,y:326,supports:[1,2]},
 {x:330,y:303,supports:[3,4]},
];
const firePracticeNozzle=[118,418];
const firePracticeEdwinLine=['Siehste. Geht aach','ohne Pissoir.'];
let firePractice=null;
let firePracticeFrame=0;
let firePracticeOutput=null;
let firePracticeWater=null;
let firePracticeMutedRoom=null;

function freshFirePractice(){
 return {x:170,y:371,cans:firePracticeTargets.map(()=>null),pointer:null,space:false,phase:'ready',start:0,lastBeat:-1,nextNote:0,
   pumps:0,sprayUntil:0,finishAt:null,heldCan:-1,heldSince:0,nextWater:0};
}
function openFirePractice(){
 if(ledger.stories.edwin.practice!=='invited'||firePracticeDialog.open)return;
 firePractice=freshFirePractice();
 firePracticeStatus.textContent='Edwin · Räum die Dosenpyramide vom Tisch.';
 firePracticeEdwinSpeech.textContent='';
 firePracticeDialog.showModal();
 prepareFirePracticeAudio();
 firePracticeCanvas.focus();
 firePracticeFrame=requestAnimationFrame(drawFirePractice);
}
function viewFirePracticeTruck(){
 if(!firePracticeBackground.naturalWidth)return;
 openQuestItemDetail(()=>{
   const image=document.createElement('canvas');
   image.width=640;
   image.height=475;
   const c=image.getContext('2d');
   c.imageSmoothingEnabled=false;
   const {naturalWidth:w,naturalHeight:h}=firePracticeBackground;
   c.drawImage(firePracticeBackground,.407*w,.319*h,.387*w,.386*h,0,0,image.width,image.height);
   return image.toDataURL();
 },'TSF-W der Feuerwehr Rimhorn','Das Tragkraftspritzenfahrzeug mit Wasser steht in der offenen Fahrzeughalle.');
}
document.querySelector('#fire-practice-truck').addEventListener('click',viewFirePracticeTruck);

function firePracticeAim(event){
 const bounds=firePracticeCanvas.getBoundingClientRect();
 firePractice.x=limit((event.clientX-bounds.left)/bounds.width)*firePracticeCanvas.width;
 firePractice.y=limit((event.clientY-bounds.top)/bounds.height)*firePracticeCanvas.height;
}

function pumpFirePractice(){
 const game=firePractice;
 if(!game||!['ready','pump','lost'].includes(game.phase))return;
 const t=performance.now();
 prepareFirePracticeAudio();
 if(game.phase==='ready'||game.phase==='lost'){
   firePractice={...freshFirePractice(),phase:'pump',start:t,lastBeat:0,pumps:1};
   firePracticeStatus.textContent='Druck aufbauen · 1 von 4 Pumpstößen.';
   firePracticeTone(74,.10,.10,'triangle');
   return;
 }
 const beat=Math.round((t-game.start)/firePracticeBeat);
 if(beat<=game.lastBeat||Math.abs(t-game.start-beat*firePracticeBeat)>185)return;
 game.lastBeat=beat;
 game.pumps++;
 firePracticeTone(74+game.pumps*5,.10,.10,'triangle');
 if(game.pumps===4){
   game.phase='spray';
   game.sprayUntil=t+firePracticePressureTime;
   firePracticeStatus.textContent='Wasser marsch! Halte den Strahl auf eine Dose.';
   firePracticeCanvas.focus({preventScroll:true});
 }else firePracticeStatus.textContent='Druck aufbauen · '+game.pumps+' von 4 Pumpstößen.';
}
firePracticePump.addEventListener('click',pumpFirePractice);

function prepareFirePracticeAudio(){
 const audio=prepareRoomAudio();
 if(!audio||firePracticeOutput?.context===audio)return;
 firePracticeOutput=audio.createGain();
 firePracticeOutput.gain.value=.65;
 firePracticeOutput.connect(audio.destination);
 firePracticeMutedRoom={gain:effectsOutput.gain,level:effectsOutput.gain.value};
 effectsOutput.gain.value=0;
 firePracticeWater=audio.createBuffer(1,Math.floor(audio.sampleRate*.38),audio.sampleRate);
 const samples=firePracticeWater.getChannelData(0);
 for(let i=0;i<samples.length;i++){
   const envelope=Math.min(1,i/320,(samples.length-i)/320);
   samples[i]=(Math.random()*2-1)*envelope;
 }
}

function playFirePracticeWater(){
 if(!firePracticeOutput||roomAudio?.state!=='running'||externalGameMusic&&!externalAudioCanMix())return;
 const source=roomAudio.createBufferSource();
 const filter=roomAudio.createBiquadFilter(),gain=roomAudio.createGain();
 source.buffer=firePracticeWater;
 filter.type='bandpass';
 filter.frequency.value=1700;
 filter.Q.value=.72;
 gain.gain.value=.105;
 source.connect(filter).connect(gain).connect(firePracticeOutput);
 source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();};
 source.start();
}

function firePracticeTone(note,length,volume,wave,delay=0){
 if(!firePracticeOutput||roomAudio?.state!=='running'||externalGameMusic&&!externalAudioCanMix())return;
 const t=roomAudio.currentTime+delay+.01;
 const oscillator=roomAudio.createOscillator(),gain=roomAudio.createGain();
 oscillator.type=wave;
 oscillator.frequency.value=note;
 gain.gain.setValueAtTime(.0001,t);
 gain.gain.linearRampToValueAtTime(volume,t+.012);
 gain.gain.exponentialRampToValueAtTime(.0001,t+length);
 oscillator.connect(gain).connect(firePracticeOutput);
 oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();};
 oscillator.start(t);
 oscillator.stop(t+length+.02);
}
const firePracticeTune=[
 [67,null,43],[70,72,50],[74,72,43],[70,null,50],
 [65,69,41],[72,69,48],[67,null,43],[null,62,50],
 [67,70,43],[74,77,50],[76,null,48],[72,69,55],
 [70,69,41],[67,62,48],[66,null,38],[67,null,43],
];
function playFirePracticeBeat(game,t){
 const beat=Math.floor((t-game.start)/firePracticeBeat);
 if(beat<game.nextNote)return;
 game.nextNote=beat+1;
 const [lead,answer,bass]=firePracticeTune[beat%firePracticeTune.length];
 const frequency=key=>440*2**((key-69)/12);
 if(lead!==null){
   firePracticeTone(frequency(lead),.135,.059,'sawtooth');
   firePracticeTone(frequency(lead)/2,.145,.045,'triangle');
 }
 if(answer!==null){
   firePracticeTone(frequency(answer),.105,.050,'sawtooth',.25);
   firePracticeTone(frequency(answer)/2,.12,.038,'triangle',.25);
 }
 firePracticeTone(frequency(bass),.24,.099,'triangle');
 firePracticeTone(beat%2===0?120:212,.046,.043,'square');
 firePracticeTone(580,.033,.02,'square',.25);
}

firePracticeCanvas.addEventListener('pointerdown',event=>{
 if(firePractice?.phase!=='spray'||firePractice.pointer!==null||event.button!==0)return;
 firePracticeCanvas.focus();
 firePractice.pointer=event.pointerId;
 firePracticeCanvas.setPointerCapture(event.pointerId);
 firePracticeAim(event);
});
firePracticeCanvas.addEventListener('pointermove',event=>{
 if(!firePractice||firePractice.pointer!==null&&event.pointerId!==firePractice.pointer)return;
 if(event.pointerType==='mouse'||event.pointerId===firePractice.pointer)firePracticeAim(event);
});
for(const name of ['pointerup','pointercancel','lostpointercapture']){
 firePracticeCanvas.addEventListener(name,event=>{
   if(firePractice?.pointer===event.pointerId)firePractice.pointer=null;
 });
}
firePracticeCanvas.addEventListener('keydown',event=>{
 if(!firePractice||firePractice.finishAt!==null)return;
 const step=event.shiftKey?24:8;
 const move={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[event.key];
 if(move){
   firePractice.x=Math.max(0,Math.min(firePracticeCanvas.width,firePractice.x+move[0]));
   firePractice.y=Math.max(0,Math.min(firePracticeCanvas.height,firePractice.y+move[1]));
 }else if(event.code==='Space'){
   if(firePractice.phase==='spray')firePractice.space=true;
   else if(!event.repeat)pumpFirePractice();
 }
 else return;
 event.preventDefault();
});
firePracticeCanvas.addEventListener('keyup',event=>{
 if(firePractice&&event.code==='Space')firePractice.space=false;
});
firePracticeCanvas.addEventListener('blur',()=>{
 if(firePractice)firePractice.space=false;
});
firePracticeDialog.addEventListener('close',()=>{
 if(firePracticeDialog.open)return;
 cancelAnimationFrame(firePracticeFrame);
 firePractice=null;
 firePracticeOutput?.disconnect();
 firePracticeOutput=null;
 firePracticeWater=null;
 if(firePracticeMutedRoom)firePracticeMutedRoom.gain.value=firePracticeMutedRoom.level;
 firePracticeMutedRoom=null;
 if(villageDialog.open&&currentVillagePlace===villagePlaces.fire&&ledger.stories.edwin.practice==='done')visitFireStation();
});

function drawFirePracticeCan(x,y,angle){
 const c=firePracticePaint;
 c.save();
 c.translate(Math.round(x),Math.round(y));
 c.rotate(angle);
 c.fillStyle='#504c47';
 c.fillRect(-8,0,16,4);
 c.fillRect(-8,-22,16,23);
 c.fillStyle='#acb4b1';
 c.fillRect(-6,-21,12,22);
 c.fillStyle='#d2d7cf';
 c.fillRect(-5,-19,4,18);
 c.fillStyle='#686f6b';
 for(let row=-16;row<=-4;row+=4)c.fillRect(-6,row,12,1);
 c.fillStyle='#c2c7ba';
 c.fillRect(-8,-23,16,3);
 c.fillStyle='#777b70';
 c.fillRect(-6,-22,12,1);
 c.restore();
}

function drawFirePracticeHose(game,spraying,t){
 const c=firePracticePaint;
 const [x,y]=firePracticeNozzle;
 c.save();
 c.lineCap='round';
 const hose=()=>{
   c.beginPath();
   c.moveTo(-20,458);
   c.bezierCurveTo(59,477,147,475,110,449);
   c.bezierCurveTo(94,439,64,430,x,y);
   c.stroke();
 };
 c.strokeStyle='#4b3920';
 c.lineWidth=16;
 hose();
 c.strokeStyle='#a28853';
 c.lineWidth=12;
 hose();
 c.strokeStyle='#c6aa72';
 c.lineWidth=4;
 hose();
 const angle=Math.atan2(game.y-y,game.x-x);
 c.translate(x,y);
 c.rotate(angle);
 c.fillStyle='#4c4a48';
 c.fillRect(-9,-7,35,14);
 c.fillStyle='#989e9f';
 c.fillRect(-7,-5,31,9);
 c.fillStyle='#ced3cb';
 c.fillRect(-6,-5,25,3);
 c.fillStyle='#723631';
 c.fillRect(6,-6,9,12);
 c.fillStyle='#303c43';
 c.fillRect(23,-7,6,14);
 c.restore();
 if(!spraying)return;
 const startX=x+29*Math.cos(angle),startY=y+29*Math.sin(angle);
 c.save();
 c.lineCap='round';
 for(let i=0;i<5;i++){
   const wav=Math.sin(t*.038+i*1.6);
   c.strokeStyle=i===0?'#e4f7f5':'rgba(145,207,231,.7)';
   c.lineWidth=i===0?2:1.5;
   c.beginPath();
   c.moveTo(startX,startY);
   c.quadraticCurveTo((startX+game.x)/2,(startY+game.y)/2-12+wav*6,game.x+wav*7,game.y+wav*6);
   c.stroke();
 }
 c.fillStyle='#d0eff1';
 for(let i=0;i<7;i++){
   const frame=(t/32+i*3)%18;
   c.fillRect(game.x+Math.cos(i*2.39)*frame,game.y+Math.sin(i*2.39)*frame,2,2);
 }
 c.restore();
}

function knockFirePracticeCan(game,index,t){
 game.cans[index]=t;
 // A can tips when a can under one side is removed. Process from bottom to top.
 for(const [above,{supports}] of firePracticeTargets.entries()){
   if(game.cans[above]===null&&supports.some(support=>game.cans[support]!==null)){
     const first=Math.min(...supports.map(support=>game.cans[support]??Infinity));
     game.cans[above]=first+115;
   }
 }
 const hits=game.cans.filter(hit=>hit!==null).length;
 firePracticeStatus.textContent=hits+' von '+game.cans.length+' Dosen gefallen.';
 firePracticeTone(215,.16,.10,'triangle');
 firePracticeTone(670,.085,.044,'square',.07);
 if(hits!==game.cans.length)return;
 game.phase='won';
 game.finishAt=t+1020;
 ledger.stories.edwin.practice='done';
 addEveningXp(firePracticeXp,{workBonus:false});
 storeLedger();
 firePracticeTone(523,.16,.082,'triangle',.17);
 firePracticeTone(659,.16,.082,'triangle',.32);
 firePracticeTone(784,.35,.082,'triangle',.47);
}

function drawFirePracticeEdwin(elapsed){
 const c=firePracticePaint;
 const art=characterArt.Edwin;
 const progress=limit(elapsed/1450);
 const x=Math.round(mix(678,571,progress));
 // His soles line up with the table's front feet. The tabletop sits near his waist.
 const feet=Math.round(mix(433,445,progress));
 if(art.naturalWidth){
   c.save();
   c.fillStyle='#2c22228c';
   c.beginPath();
   c.ellipse(x,feet,29,6,0,0,Math.PI*2);
   c.fill();
   c.translate(x,feet);
   // Edwin's profile looks right in the original sprite. He enters from the right.
   c.scale(-1,1);
   const strideAmount=1-smooth((progress-.84)/.16);
   paintEveningVisitorWalk(art,'Edwin',205,elapsed/1000,c,strideAmount);
   c.restore();
 }
 if(progress<1)return false;
 c.save();
 c.fillStyle='#fff0d3';
 c.strokeStyle='#6a4538';
 c.lineWidth=2;
 c.beginPath();
 c.moveTo(425,163);
 c.lineTo(629,163);
 c.lineTo(629,231);
 c.lineTo(580,231);
 c.lineTo(568,245);
 c.lineTo(567,231);
 c.lineTo(425,231);
 c.closePath();
 c.fill();
 c.stroke();
 c.fillStyle='#734322';
 c.font='bold 17px monospace';
 c.fillText('Edwin',437,182);
 c.fillStyle='#2d1f24';
 c.font='17px monospace';
 firePracticeEdwinLine.forEach((line,index)=>c.fillText(line,437,203+index*20));
 c.restore();
 return true;
}

function drawFirePractice(t){
 const game=firePractice;
 if(!game||!firePracticeDialog.open)return;
 const c=firePracticePaint;
 const {width,height}=firePracticeCanvas;
 if(game.phase==='spray'&&t>=game.sprayUntil){
   Object.assign(game,{phase:'pump',pumps:0,space:false,pointer:null,heldCan:-1});
   firePracticeStatus.textContent='Der Druck ist weg. Pumpe noch einmal im Takt.';
 }
 const active=game.phase==='pump'||game.phase==='spray';
 const remaining=game.phase==='ready'?firePracticeSeconds:Math.max(0,firePracticeSeconds-(t-game.start)/1000);
 if(active&&remaining<=0){
   game.phase='lost';
   firePracticeStatus.textContent='Edwin · Zeit um. Komm, stell die Dosen noch mal hin.';
 }else if(active)playFirePracticeBeat(game,t);
 updateFirePracticeHud(game,t,remaining);
 c.imageSmoothingEnabled=false;
 c.fillStyle='#322930';
 c.fillRect(0,0,width,height);
 const winter=villageSeason()==='Winter'&&firePracticeWinter.naturalWidth;
 const background=winter?firePracticeWinter:firePracticeBackground;
 if(background.naturalWidth)c.drawImage(background,0,0,width,height);
 const spraying=game.phase==='spray'&&(game.pointer!==null||game.space);
 if(spraying&&t>=game.nextWater){
   playFirePracticeWater();
   game.nextWater=t+350;
 }
 const aimedCan=spraying?firePracticeTargets.findIndex(({x,y},index)=>
   game.cans[index]===null&&((game.x-x)/11)**2+((game.y-(y-11))/14)**2<=1):-1;
 if(aimedCan!==game.heldCan){
   game.heldCan=aimedCan;
   game.heldSince=t;
 }
 if(aimedCan!==-1){
   const loaded=firePracticeTargets.some(({supports},index)=>game.cans[index]===null&&supports.includes(aimedCan));
   const required=loaded?firePracticeLoadedAimTime:firePracticeAimTime;
   if(t-game.heldSince>=required)knockFirePracticeCan(game,aimedCan,t);
 }
 for(const [index,{x,y}] of firePracticeTargets.entries()){
   const held=index===aimedCan?t-game.heldSince:0;
   const hit=game.cans[index];
   const fall=hit===null?0:limit((t-hit)/720);
   const wobble=hit===null&&held>0?Math.sin(held/19)*.12*limit(held/firePracticeAimTime):0;
   const landingX=[279,327,374,297,395,350][index];
   const landingY=[424,442,429,449,443,414][index];
   drawFirePracticeCan(mix(x,landingX,fall),y-fall*12+fall*fall*(landingY-y+12),fall*(4.4+index*.17)+wobble);
 }
 drawFirePracticeHose(game,spraying,t);
 if(game.finishAt!==null&&t>=game.finishAt){
   if(drawFirePracticeEdwin(t-game.finishAt)){
     firePracticeStatus.textContent='+'+firePracticeXp+' XP';
     firePracticeEdwinSpeech.textContent='Edwin: '+firePracticeEdwinLine.join(' ');
     return;
   }
 }
 if(game.phase==='spray'&&!spraying){
   c.strokeStyle='#fae1a1';
   c.lineWidth=1;
   c.strokeRect(Math.round(game.x)-6.5,Math.round(game.y)-6.5,13,13);
 }
 firePracticeFrame=requestAnimationFrame(drawFirePractice);
}

function updateFirePracticeHud(game,t,remaining){
 if(game.phase!=='won'){
   firePracticeTime.value=remaining;
   const timeLabel='Zeit · '+Math.ceil(remaining)+' s';
   if(firePracticeTimeLabel.textContent!==timeLabel)firePracticeTimeLabel.textContent=timeLabel;
 }
 const pressure=game.phase==='spray'?limit((game.sprayUntil-t)/firePracticePressureTime):
   game.phase==='pump'?game.pumps/4:0;
 firePracticePressure.value=pressure;
 const labels={ready:'Pumpe starten',pump:'Pumpen',spray:'Wasserdruck da',won:'Übung geschafft',lost:'Noch mal versuchen'};
 const label=labels[game.phase];
 if(firePracticePump.textContent!==label)firePracticePump.textContent=label;
 firePracticePump.disabled=game.phase==='spray'||game.phase==='won';
 firePracticePump.dataset.beat=String(game.phase==='pump'&&(t-game.start)%firePracticeBeat<150);
}
