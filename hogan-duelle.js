'use strict';

const hoganDuels={
 arm:{
   title:'Armdrücken gegen Hogan',action:'Schnell tippen',
   challenge:'Leg den Arm hin. Ich drück dich weg, du Labbing.',
   hint:'Tippe schnell und gleichmäßig auf die große Fläche oder drücke wiederholt die Leertaste. Wenn du nachlässt, drückt Hogan dich zurück. Jeder Skillpunkt in Kraft hilft dir dabei.',
 },
 beer:{
   title:'Bier exen gegen Hogan',action:'Schluck',period:.84,
   challenge:'Heb dei Maß. Die is leer, bevor du überhaupt anfängst, du Labbing.',
   targets:[.43,.57,.48,.62,.49,.59],perfect:.044,good:.095,
   hint:'Trink den Maßkrug vor Hogan leer. Tipp für jeden Schluck ins goldene Zeitfenster. Nur saubere Treffer leeren den Krug schnell genug.',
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
const hoganBeerCanvas=document.querySelector('#hogan-beer-duel');
const hoganDuelZone=hoganDuelTrack.querySelector('i');
const hoganDuelMarker=hoganDuelTrack.querySelector('b');
const hoganDuelScores=['player','rival'].map(side=>document.querySelector('#hogan-duel-'+side+'-score'));
const hoganArmTapPower=.18;
const hoganArmPowerDecay=.86;
const hoganArmBaseStrength=.88;
const hoganArmStrengthPerSkill=.16;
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
 hoganDuelPanel.dataset.duel=kind;
 hoganDuel={kind,config,phase:'ready',player:0,rival:0,turn:0,playedTurn:-1,feedback:''};
 hoganDuelIntro.hidden=false;
 hoganDuelMatch.hidden=true;
 hoganDuelChallenge.textContent=config.challenge;
 document.querySelector('#hogan-duel-heading').textContent=config.title;
 document.querySelector('#hogan-duel-hint').textContent=config.hint;
 document.querySelector('#hogan-duel-player').textContent=displayGuestName(playerName());
 document.querySelector('#hogan-duel-player-face').src='./'+playerName().toLowerCase()+'-portrait.png';
 hoganBeerCanvas.hidden=kind!=='beer';
 if(kind==='beer'){
   hoganDuel.render=createDrinkDuelScene(hoganBeerCanvas,playerName(),'Hogan','mass');
   hoganDuel.ends=[Infinity,Infinity];
 }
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
 if(kind==='arm'){
   hoganDuel.armPosition=0;
   hoganDuel.armPower=0;
   hoganDuel.armStrength=hoganArmBaseStrength+playerStrengthSkill()*hoganArmStrengthPerSkill;
   drawHoganArmMatch(0);
 }
 hoganDuelPanel.showModal();
 hoganDuelStart.focus();
}
function showHoganDuelScores(run){
 const beer=run.kind==='beer',volume=drinks.massbier.ml;
 for(const [index,value] of [run.player,run.rival].entries()){
   const score=hoganDuelScores[index];
   const words=beer?Math.ceil(volume-value)+' ml im Krug':value+' Kraftpunkte';
   if(score.textContent!==words)score.textContent=words;
 }
}
function hoganDuelBeat(run,t){
 const elapsed=Math.max(0,t-run.start);
 const turn=Math.min(run.config.targets.length-1,Math.floor(elapsed/run.config.period));
 const phase=limit(elapsed/run.config.period-turn);
 return {turn,position:phase,target:run.config.targets[turn]};
}
function duelBeerSip(run,amount){
 const beer=drinks.massbier,old=run.player;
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
 if(run.kind==='beer'){
   const first=won?0:1;
   run.ends[first]=t;
   run.ends[1-first]=t+.22;
   playRoomSound('./glas-abstellen.wav',.49,.85);
   playRoomSound('./glas-abstellen.wav',.71,.70,.91);
 }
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
function advanceHoganArm(run,t){
 const elapsed=t-run.start;
 if(elapsed<0){
   hoganDuelStatus.textContent='Mach dich bereit.';
   return;
 }
 const dt=Math.max(0,Math.min(.1,t-(run.armTick??run.start)));
 run.armTick=t;
 run.armPower=Math.max(0,run.armPower-hoganArmPowerDecay*dt);
 const playerForce=run.armPower*run.armStrength;
 const hoganForce=.95+.032*Math.sin(elapsed*1.6);
 const difference=playerForce-hoganForce;
 run.armPosition=Math.max(-1,Math.min(1,run.armPosition+difference*.47*dt));
 run.player=Math.round(playerForce*100);
 run.rival=Math.round(hoganForce*100);
 hoganDuelHit.setAttribute('aria-disabled','false');
 const text=difference>.025?'Du drückst Hogan zurück. Weiter tippen!':
   difference<-.09?'Hogan drückt dich zurück. Tipp schneller!':'Du hältst dagegen. Bleib dran!';
 if(hoganDuelStatus.textContent!==text)hoganDuelStatus.textContent=text;
 showHoganDuelScores(run);
 if(Math.abs(run.armPosition)>=1)finishHoganDuel(run.armPosition>0,false,t);
 animateHoganArms(run,t);
}

function advanceHoganDuel(t){
 const run=hoganDuel;
 const volume=drinks.massbier.ml;
 if(run?.render&&run.phase!=='ready')
   run.render(t,run.start,[run.player/volume,run.rival/volume],run.ends);
 if(run?.kind==='arm'){
   if(run.phase==='playing')advanceHoganArm(run,t);
   else if(run.phase==='done')animateHoganArms(run,t);
   return;
 }
 if(run?.phase!=='playing')return;
 const {config}=run;
 const total=config.period*config.targets.length;
 const elapsed=Math.max(0,t-run.start);
 run.rival=Math.min(volume,elapsed/total*volume);
 if(elapsed>=total){
   finishHoganDuel(false,false,t);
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
 const words='Schluck '+(beat.turn+1)+' von '+config.targets.length+' · '+run.feedback;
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
 hoganDuelTrack.hidden=run.kind==='arm';
 hoganDuelHit.focus();
});
function tapHoganArm(t){
 const run=hoganDuel;
 if(run?.kind!=='arm'||run.phase!=='playing'||t<run.start)return;
 advanceHoganArm(run,t);
 if(run.phase==='playing')run.armPower=Math.min(1,run.armPower+hoganArmTapPower);
}

hoganDuelHit.addEventListener('pointerdown',event=>{
 if(hoganDuel?.kind==='arm'&&event.button===0)tapHoganArm(performance.now()/1000);
});
hoganDuelHit.addEventListener('keydown',event=>{
 if(hoganDuel?.kind!=='arm'||![' ','Enter'].includes(event.key))return;
 event.preventDefault();
 if(!event.repeat)tapHoganArm(performance.now()/1000);
});
hoganDuelHit.addEventListener('click',event=>{
 const run=hoganDuel,t=performance.now()/1000;
 if(run?.kind==='arm'){
   if(event.detail===0)tapHoganArm(t);
   return;
 }
 if(run?.phase!=='playing'||t<run.start||t-run.start>=run.config.period*run.config.targets.length)return;
 const {turn,position,target}=hoganDuelBeat(run,t);
 if(run.playedTurn===turn)return;
 run.playedTurn=turn;
 const distance=Math.abs(position-target);
 const perfect=distance<=run.config.perfect;
 const good=distance<=run.config.good;
 run.feedback=perfect?'Volltreffer!':good?'Knapp daneben.':'Zu weit daneben!';
 if(good){
   const volume=drinks.massbier.ml;
   duelBeerSip(run,Math.ceil(volume*(perfect?52:40)/drinks.beer.ml));
   if(run.player===volume){finishHoganDuel(true,false,t);return;}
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
