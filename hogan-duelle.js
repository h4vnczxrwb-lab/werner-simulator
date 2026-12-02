'use strict';

const hoganDuels={
 arm:{
   title:'Armdrücken gegen Hogan',action:'Drücken',period:1.04,
   challenge:'Leg den Arm hin. Ich drück dich weg, du Labbing.',
   targets:[.54,.65,.42,.60,.48,.68],perfect:.052,good:.105,
   hint:'Drück, wenn der Zeiger im goldenen Feld ist. Er wechselt nach jedem Versuch die Richtung. Hogan hält sechs Mal dagegen.',
 },
 beer:{
   title:'Bier exen gegen Hogan',action:'Schluck',period:.84,
   challenge:'Heb dei Glas. Des is leer, bevor du überhaupt anfängst, du Labbing.',
   targets:[.43,.57,.48,.62,.49,.59],perfect:.044,good:.095,
   hint:'Trink das Glas vor Hogan leer. Tipp für jeden Schluck ins goldene Zeitfenster. Nur saubere Treffer leeren das Glas schnell genug.',
 },
};
const hoganDuelPanel=document.querySelector('#hogan-duel');
const hoganDuelIntro=document.querySelector('#hogan-duel-intro');
const hoganDuelMatch=document.querySelector('#hogan-duel-match');
const hoganDuelChallenge=document.querySelector('#hogan-duel-challenge');
const hoganDuelStart=document.querySelector('#hogan-duel-start');
const hoganDuelHit=document.querySelector('#hogan-duel-hit');
const hoganDuelBack=document.querySelector('#hogan-duel-back');
const hoganDuelStatus=document.querySelector('#hogan-duel-status');
const hoganDuelAnswer=document.querySelector('#hogan-duel-answer');
const hoganDuelCrowd=document.querySelector('#hogan-duel-crowd');
const hoganDuelTrack=document.querySelector('#hogan-duel-track');
const hoganArmTable=document.querySelector('#hogan-arm-table');
const hoganArmCanvas=hoganArmTable.getContext('2d');
const hoganDuelZone=hoganDuelTrack.querySelector('i');
const hoganDuelMarker=hoganDuelTrack.querySelector('b');
const hoganDuelSides=['player','rival'].map(side=>({
 score:document.querySelector('#hogan-duel-'+side+'-score'),
 glass:document.querySelector('#hogan-duel-'+side+'-glass'),
}));
const hoganArmForce=550;
let hoganDuel=null;
let hoganDuelLaughUntil=0;

function resetHoganDuels(){
 hoganDuel=null;
 hoganDuelLaughUntil=0;
 if(hoganDuelPanel.open)hoganDuelPanel.close();
}
function openHoganDuel(kind){
 if(hoganDuel||state.room!=='ground'||!hoganVisible()||playerAsleep()||mustUseWc()||dartFocus())return;
 const config=hoganDuels[kind];
 hoganDuel={kind,config,phase:'ready',player:0,rival:0,turn:0,playedTurn:-1,feedback:''};
 hoganDuelIntro.hidden=false;
 hoganDuelMatch.hidden=true;
 hoganDuelChallenge.textContent=config.challenge;
 document.querySelector('#hogan-duel-heading').textContent=config.title;
 document.querySelector('#hogan-duel-hint').textContent=config.hint;
 document.querySelector('#hogan-duel-player').textContent=displayGuestName(playerName());
 document.querySelector('#hogan-duel-player-face').src='./'+playerName().toLowerCase()+'-portrait.png';
 for(const side of hoganDuelSides)side.glass.hidden=kind!=='beer';
 hoganArmTable.hidden=kind!=='arm';
 hoganDuelStart.hidden=false;
 hoganDuelHit.hidden=true;
 hoganDuelHit.textContent=config.action;
 hoganDuelBack.textContent='Zurück in die Kneipe';
 hoganDuelTrack.hidden=true;
 hoganDuelAnswer.hidden=true;
 hoganDuelCrowd.hidden=true;
 hoganDuelStatus.textContent='Hogan wartet auf dich.';
 showHoganDuelScores(hoganDuel);
 hoganDuelPanel.showModal();
 hoganDuelStart.focus();
}
function showHoganDuelScores(run){
 const beer=run.kind==='beer',volume=drinks.beer.ml;
 for(const [index,value] of [run.player,run.rival].entries()){
   const {score,glass}=hoganDuelSides[index];
   const words=beer?Math.ceil(volume-value)+' ml im Glas':value+' Kraftpunkte';
   if(score.textContent!==words)score.textContent=words;
   if(beer)glass.firstElementChild.style.height=(100-value/volume*100)+'%';
 }
 if(!beer){
   const lean=run.phase==='done'?(run.won?1:-1):.72*Math.max(-1,Math.min(1,(run.player-run.rival)/135));
   if(lean!==run.armLean){
     run.armLean=lean;
     drawHoganArmMatch(lean);
   }
 }
}
function hoganDuelBeat(run,t){
 const elapsed=Math.max(0,t-run.start);
 const turn=Math.min(run.config.targets.length-1,Math.floor(elapsed/run.config.period));
 const phase=limit(elapsed/run.config.period-turn);
 const reverse=run.kind==='arm'&&turn%2===1;
 return {turn,position:reverse?1-phase:phase,target:run.config.targets[turn]};
}
function duelBeerSip(run,amount){
 const beer=drinks.beer,old=run.player;
 run.player=Math.min(beer.ml,old+amount);
 const alcohol=volume=>Math.round(volume/beer.ml*beer.alcohol);
 progressConsumption('duel',run.player-old);
 recordPlayerFluid(run.player-old);
 recordRankingBeer(run.player-old);
 recordPlayerDrink(alcohol(run.player)-alcohol(old));
 reflectPromille();
 reflectBladder();
 storeLedger();
}
function finishHoganDuel(won,forfeit,t){
 const run=hoganDuel;
 if(run?.phase!=='playing')return;
 run.phase='done';
 run.won=won;
 if(won)rankVictory(run.kind==='beer'?'exen':'arm',run.kind==='beer'?'hoganBeer':'hoganArm');
 hoganDuelHit.hidden=true;
 hoganDuelTrack.hidden=true;
 hoganDuelStatus.textContent=won?'Du hast Hogan knapp geschlagen!':forfeit?'Du hast aufgegeben. Hogan gewinnt.':
   run.kind==='beer'?'Hogan war schneller.':'Hogan drückt deinen Arm auf den Tisch.';
 hoganDuelAnswer.hidden=false;
 hoganDuelCrowd.hidden=won;
 hoganDuelBack.textContent='Zurück in die Kneipe';
 showHoganDuelScores(run);
 speak('Hogan','Du Labbing!',hoganTalkActions());
 if(!won){
   hoganDuelLaughUntil=t+6;
   playRoomSound('./werner-lachen.wav',0,1.15);
   playRoomSound('./lissy-kichern.wav',.5,.9);
   playTableLaughter(6);
 }
 hoganDuelBack.focus();
}
function drawHoganDuelLaughter(t){
 if(t>=hoganDuelLaughUntil)return;
 const {a:scale,e:shiftX,f:shiftY}=ctx.getTransform();
 for(const {name,left,right,top} of visiblePeople){
   if(personAsleep(name,t))continue;
   const x=(left+right)/2;
   if(x<12||x>canvas.width-12||top<15||top>canvas.height)continue;
   const rise=2*Math.sin(t*16+x*.03);
   label('Ha! Ha!',(x-shiftX)/scale,(top-shiftY)/scale-3-rise,'#ffd294',7);
 }
}
function advanceHoganDuel(t){
 const run=hoganDuel;
 if(run?.phase!=='playing')return;
 const {config}=run,beer=run.kind==='beer';
 const total=config.period*config.targets.length;
 const elapsed=Math.max(0,t-run.start);
 run.rival=beer?Math.min(drinks.beer.ml,elapsed/total*drinks.beer.ml):
   Math.min(hoganArmForce,Math.round(elapsed/total*hoganArmForce));
 if(elapsed>=total){
   finishHoganDuel(!beer&&run.player>hoganArmForce,false,t);
   return;
 }
 const beat=hoganDuelBeat(run,t);
 if(beat.turn!==run.turn){
   if(run.playedTurn!==run.turn)run.feedback='Verpasst.';
   run.turn=beat.turn;
 }
 hoganDuelZone.style.left=(beat.target-config.perfect)*100+'%';
 hoganDuelZone.style.width=config.perfect*200+'%';
 hoganDuelMarker.style.left=beat.position*100+'%';
 hoganDuelHit.setAttribute('aria-disabled',t<run.start||run.playedTurn===beat.turn);
 const words=(beer?'Schluck ':'Kraftprobe ')+(beat.turn+1)+' von '+config.targets.length+' · '+run.feedback;
 if(hoganDuelStatus.textContent!==words)hoganDuelStatus.textContent=words;
 showHoganDuelScores(run);
}
hoganDuelStart.addEventListener('click',()=>{
 const run=hoganDuel;
 if(run?.phase!=='ready')return;
 prepareRoomAudio();
 run.start=performance.now()/1000+.65;
 run.phase='playing';
 run.feedback='Mach dich bereit.';
 hoganDuelIntro.hidden=true;
 hoganDuelMatch.hidden=false;
 hoganDuelStart.hidden=true;
 hoganDuelHit.hidden=false;
 hoganDuelHit.setAttribute('aria-disabled','true');
 hoganDuelBack.textContent='Aufgeben';
 hoganDuelTrack.hidden=false;
 hoganDuelHit.focus();
});
hoganDuelHit.addEventListener('click',()=>{
 const run=hoganDuel,t=performance.now()/1000;
 if(run?.phase!=='playing'||t<run.start||t-run.start>=run.config.period*run.config.targets.length)return;
 const {turn,position,target}=hoganDuelBeat(run,t);
 if(run.playedTurn===turn)return;
 run.playedTurn=turn;
 const distance=Math.abs(position-target);
 const perfect=distance<=run.config.perfect;
 const good=distance<=run.config.good;
 run.feedback=perfect?'Volltreffer!':good?'Knapp daneben.':'Zu weit daneben!';
 if(run.kind==='arm'){
   run.player+=perfect?100:good?65:0;
 }else if(good){
   duelBeerSip(run,perfect?52:40);
   if(run.player===drinks.beer.ml){finishHoganDuel(true,false,t);return;}
 }
 advanceHoganDuel(t);
});
function leaveHoganDuel(){
 if(hoganDuel?.phase==='playing'){
   finishHoganDuel(false,true,performance.now()/1000);
   return;
 }
 const lost=hoganDuel?.phase==='done'&&!hoganDuel.won;
 hoganDuel=null;
 hoganDuelPanel.close();
 if(lost){
   const t=performance.now()/1000;
   hoganDuelLaughUntil=Math.max(hoganDuelLaughUntil,t+3.5);
   showPubRemark('Werner und die Gäste','Ha! Ha! Ha!',t,4);
 }
 actionsMenu.open=true;
}
hoganDuelBack.addEventListener('click',leaveHoganDuel);
hoganDuelPanel.addEventListener('cancel',event=>{
 event.preventDefault();
 leaveHoganDuel();
});

function drawDuelArm(c,from,to,mass,wrist,colors){
 const dx=to[0]-from[0],dy=to[1]-from[1],length=Math.hypot(dx,dy);
 c.save();
 c.translate(...from);
 c.rotate(Math.atan2(dy,dx));
 const skin=c.createLinearGradient(0,-mass,0,mass);
 skin.addColorStop(0,colors[0]);
 skin.addColorStop(.42,colors[1]);
 skin.addColorStop(1,colors[2]);
 c.fillStyle=skin;
 c.strokeStyle='#4b2d2b';
 c.lineWidth=2;
 c.beginPath();
 c.moveTo(-mass*.45,0);
 c.bezierCurveTo(-mass*.63,-mass*.76,length*.13,-mass*1.14,length*.34,-mass*.85);
 c.bezierCurveTo(length*.57,-mass*.76,length*.83,-wrist*.94,length,-wrist);
 c.quadraticCurveTo(length+wrist*.56,0,length,wrist);
 c.bezierCurveTo(length*.77,wrist*.85,length*.54,mass*.61,length*.32,mass*.69);
 c.bezierCurveTo(length*.07,mass*.84,-mass*.56,mass*.76,-mass*.45,0);
 c.closePath();
 c.fill();
 c.stroke();
 c.strokeStyle=colors[2]+'aa';
 c.lineWidth=mass>=20?2:1.2;
 c.beginPath();
 c.moveTo(length*.09,mass*.44);
 c.bezierCurveTo(length*.24,mass*.54,length*.42,mass*.38,length*.64,wrist*.58);
 c.moveTo(length*.36,-mass*.54);
 c.quadraticCurveTo(length*.60,-mass*.41,length*.84,-wrist*.43);
 c.stroke();
 c.restore();
}
function drawHoganArmMatch(lean){
 const c=hoganArmCanvas;
 if(!c)return;
 const thin=['#ffdbab','#d99e75','#a5604c'];
 const thick=['#f3bf8a','#c4875e','#854937'];
 const elbow=[117,126],hoganElbow=[318,126];
 const grip=[218+lean*72,45+Math.abs(lean)**1.55*73];
 const light=c.createLinearGradient(0,0,0,174);
 light.addColorStop(0,'#2e212b');
 light.addColorStop(.72,'#594031');
 light.addColorStop(1,'#2c1e26');
 c.fillStyle=light;
 c.fillRect(0,0,440,174);
 c.fillStyle='#986343';
 c.fillRect(0,124,440,45);
 c.fillStyle='#724631';
 for(const y of [134,151,167])c.fillRect(0,y,440,2);
 c.fillStyle='#513329';
 c.fillRect(0,169,440,5);
 c.fillStyle='#39242a65';
 for(const [x,y] of [elbow,hoganElbow]){
   c.beginPath();
   c.ellipse(x,y+5,35,7,0,0,Math.PI*2);
   c.fill();
 }
 drawDuelArm(c,[-12,117],elbow,13,9,thin);
 drawDuelArm(c,[452,91],hoganElbow,37,23,thick);
 drawDuelArm(c,elbow,[grip[0]-7,grip[1]+4],12,5.6,thin);
 drawDuelArm(c,hoganElbow,[grip[0]+7,grip[1]+4],27,12,thick);
 c.save();
 c.translate(...grip);
 c.rotate(lean*.53);
 c.fillStyle=thick[1];
 c.strokeStyle='#4b2d2b';
 c.lineWidth=1.7;
 c.beginPath();
 c.moveTo(15,9);
 c.bezierCurveTo(16,0,12,-9,5,-12);
 c.bezierCurveTo(0,-15,-6,-12,-12,-7);
 c.quadraticCurveTo(-21,1,-13,9);
 c.quadraticCurveTo(-1,14,15,9);
 c.closePath();
 c.fill();
 c.stroke();
 for(let i=0;i<4;i++){
   const y=-8+i*4.5;
   c.beginPath();
   c.moveTo(-12+i*.8,y);
   c.bezierCurveTo(-17,y-2,-19,y+2,-15,y+4);
   c.quadraticCurveTo(-10,y+6,-4+i*.7,y+3);
   c.quadraticCurveTo(-2,y+2,-5,y);
   c.closePath();
   c.fillStyle=thin[1];
   c.fill();
   c.stroke();
 }
 c.fillStyle=thick[0];
 c.beginPath();
 c.moveTo(8,-7);
 c.quadraticCurveTo(6,-14,0,-13);
 c.quadraticCurveTo(-8,-11,-13,-6);
 c.quadraticCurveTo(-12,0,-6,-3);
 c.quadraticCurveTo(0,-6,5,-3);
 c.fill();
 c.stroke();
 c.restore();
}
