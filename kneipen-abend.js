'use strict';

const pubLamps=[
 {x:169,y:197,name:'Am Stammtisch',tilt:0,hitAt:-Infinity},
 {x:284,y:62,name:'Vor dem Festsaal',tilt:0,hitAt:-Infinity},
 {x:185,y:152,name:'Am Tresen',tilt:0,hitAt:-Infinity},
 {x:347,y:193,name:'An den Vierertischen',tilt:0,hitAt:-Infinity}
];
let lampMenuAvailable=false;
let pepperPortions=0;
let guestPepper=null;
let asbachServed=0;

function resetPubEveningExtras(){
 pepperPortions=0;
 guestPepper=null;
 asbachServed=0;
 lampMenuAvailable=false;
 for(const shade of pubLamps){shade.tilt=0;shade.hitAt=-Infinity;}
 closePinball();
 closeWaldlicht();
 closeRetroCabinet();
}

function pepperStemJoke(at,t){
 if(++pepperPortions%3!==1)return;
 const guest=clubAt(at).find(({name})=>name!==playerName())?.name;
 queuePepperLines(guest??'Lissy',t);
}

function queuePepperLines(speaker,t){
 queuePubReaction(speaker,'Hast du den Stiel jetzt mitgegessen?',t,3);
 queuePubReaction(speaker,'Werner! Ein Sack Stiele bitte!!!',t,7.8);
}

function advanceGuestPepper(t){
 if(guestPepper||pepperPortions||ledger.day%2||state.late||evening.minutes<21*60||!pubRemark.hidden||
    state.seat!=='regulars'||!readyAt('regulars')||evening.order||evening.sip||evening.group)return;
 const guests=clubAt('regulars').filter(({name})=>
   evening.arrived.includes(name)&&!['Elleg','Toady',playerName()].includes(name)&&canJoinTable(name)&&!hasGuestWcTrip(name));
 if(guests.length<2)return;
 guestPepper={name:guests[0].name,begin:t};
 queuePepperLines(guests[1].name,t);
}

function guestPepperPose(name,t){
 if(guestPepper?.name!==name)return null;
 const age=t-guestPepper.begin;
 if(age<.2||age>2.3)return null;
 return {row:age>=.7&&age<1.6?1:0,prop:(x,y)=>{
   if(age>1.8)return;
   line([[x,y-1],[x+2,y-3],[x+4,y-4]],'#87a244',2);
 }};
}

function asbachSoldOut(){
 return ledger.day%3===0?asbachServed>=1:asbachServed>=3;
}

function offerMariacron(at,payment,call){
 speak('Werner','Asbach ist alle. Ich hab nur noch Mariacron. Willste den mit Cola?',[
   ['Mariacron-Cola nehmen',()=>startOrder('mariacron',at,payment,call)],
   ['Was anderes bestellen',()=>drinkMenu(at,call)]
 ]);
 actionsMenu.open=true;
}

function wernerTvProgram(){
 return (ledger.day+Math.floor((evening.minutes-tvTime)/40))%3;
}

function wernerTvLine(){
 return [
   'Psst, da läuft grad Beate Uhse. Setz dich, wenn du willst!',
   'Ich zapp mal weiter. Irgendwo läuft doch bestimmt noch so ein Schmuddelfilm.',
   'Der Schmuddelkanal rauscht schon wieder. Da war eben noch Beate Uhse!'
 ][wernerTvProgram()];
}

function drawWernerLateTv(t){
 if(!wernerAtTv(t)||!state.late)return;
 const channel=wernerTvProgram();
 if(channel===2&&t>=eveningScenes.tvClearUntil)return;
 box(264,20,13,8,channel===0?'#693453':'#4c416a');
 box(265,21,11,1,'#b77393');
 box(265,26,10,1,'#a35878');
 label(channel===0?'BU':'18+',270,25,'#f1bfd5',4);
}

function canPlayLamps(){
 return state.room==='ground'&&state.late&&ledger.alcohol>=100&&!playerAsleep()&&!mustUseWc();
}

function syncLampMenu(){
 const available=canPlayLamps();
 if(lampMenuAvailable!==available){
   lampMenuAvailable=available;
   refresh();
   refreshLocationMenu();
 }
}

function lampAction(){
 return ['Lampenschirme',openLampPicker];
}

function openLampPicker(){
 if(!canPlayLamps())return;
 speak(playerName(),'Welchen Lampenschirm nehme ich?',pubLamps.map(shade=>[shade.name,()=>openLampActions(shade)]));
 actionsMenu.open=true;
}

function openLampActions(shade){
 if(!canPlayLamps())return;
 speak(playerName(),'Der Lampenschirm: '+shade.name+'.',[
   ['Lampenschirm verbiegen',()=>playWithLamp(shade,false)],
   ['Mit Kochlöffeln draufhauen',()=>playWithLamp(shade,true)],
   ['Andere Lampe',openLampPicker]
 ]);
 actionsMenu.open=true;
}

function clickLamp(x,y){
 if(!canPlayLamps())return false;
 const shade=pubLamps.find(lamp=>Math.abs(x-lamp.x)<=10&&Math.abs(y-lamp.y)<=6);
 if(!shade)return false;
 openLampActions(shade);
 return true;
}

function playWithLamp(shade,drum){
 if(!canPlayLamps())return;
 const t=performance.now()/1000;
 const audio=prepareRoomAudio();
 if(drum){
   shade.hitAt=t;
   if(audio){
     for(const [delay,frequency] of [[0,615],[.18,515],[.36,725]]){
       const start=audio.currentTime+delay+.015;
       const tone=audio.createOscillator(), gain=audio.createGain();
       tone.type='triangle';
       tone.frequency.setValueAtTime(frequency,start);
       tone.frequency.exponentialRampToValueAtTime(frequency*.68,start+.09);
       gain.gain.setValueAtTime(.22,start);
       gain.gain.exponentialRampToValueAtTime(.001,start+.2);
       tone.connect(gain);gain.connect(effectsOutput);
       tone.onended=()=>{tone.disconnect();gain.disconnect();};
       tone.start(start);tone.stop(start+.21);
     }
   }
 }else{
   shade.tilt=shade.tilt>0?-.32:.32;
 }
 playRoomSound('./werner-lachen.wav',drum ? .48 : .12,1.4);
 speak('Werner',drum?'HAHAHAHA! Jetzt trommelt der auch noch mit Kochlöffeln!':'HAHAHAHA! Guckt euch den Lampenschirm an!',[
   ['Noch mal',()=>openLampActions(shade)],
   lampAction(),
   ['Weiter',()=>setActionMenu(locationActions)]
 ]);
}

function drawPubLamps(t){
 for(const shade of pubLamps){
   const {x,y,tilt,hitAt}=shade, age=t-hitAt;
   if(!tilt&&age>.64){lamp(x,y);continue;}
   light(x,y+4,32,16);
   ctx.save();
   ctx.translate(x,y);
   ctx.rotate(tilt+(age<.64?Math.sin(age*55)*(.64-age)*.55:0));
   box(-10,-3,20,4,'#6b4132');box(-8,-4,16,4,'#e6a454');box(-5,-1,10,2,'#ffd688');
   ctx.restore();
   if(age<.64){
     const beat=Math.abs(Math.sin(age*18))*5;
     line([[x-12,y+11],[x-5,y+1+beat]],'#c6925c',2);
     line([[x+12,y+11],[x+5,y+6-beat]],'#edba7a',2);
   }
 }
}
