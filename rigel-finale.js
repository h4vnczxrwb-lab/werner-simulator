'use strict';

const finaleDialog=document.querySelector('#rigel-finale');
enableFilmRotation(finaleDialog,turned=>{
 if(!turned||!finaleFromArchive||finaleFilmStart.hidden)return;
 clearTimeout(finaleFilmStartTimer);
 finaleFilmStartTimer=setTimeout(beginRigelFilm,1000);
});
const finaleCanvas=finaleDialog.querySelector('canvas');
const finaleCaption=finaleDialog.querySelector('#finale-caption');
const finaleCredits=finaleDialog.querySelector('#finale-credits');
const finaleExit=finaleDialog.querySelector('#finale-exit');
const finaleClose=finaleExit.querySelector('#finale-close');
const finaleContinue=finaleExit.querySelector('#finale-continue');
const finaleFilmStart=finaleExit.querySelector('#finale-film-start');
const finaleMusicRetry=finaleExit.querySelector('#finale-music-retry');
const finalePaint=finaleCanvas.getContext('2d');
const creditsControls=finaleDialog.querySelector('#credits-menu-controls');
const creditsMusicButton=creditsControls.querySelector('#credits-music');
const creditsPauseButton=creditsControls.querySelector('#credits-roll-pause');
const creditsReplayControls=creditsControls.querySelector('#credits-replay-controls');
const creditsSave=creditsControls.querySelector('#credits-replay-save');
const creditsReplayButton=creditsControls.querySelector('#credits-replay-finale');
const finaleCreditWindow=finaleCredits.querySelector('#finale-credit-window');
const finaleCreditRoll=finaleCreditWindow.querySelector('#finale-credit-roll');
const finaleThanks=finaleCreditRoll.querySelector('footer');
const finaleFilmSound=new Audio();
finaleFilmSound.preload='auto';
const finaleOutro=new Audio();
finaleOutro.preload='none';
finaleOutro.loop=true;
const finaleSoundtrackFile='./rimhorn-abspann.mp3';
let finaleSoundtrack=null;
const finaleLeadIn=3.4;
const finaleFadeInStart=1;
const finaleFadeInEnd=2.15;
const finaleOpeningLine='Lissy: Wännäää, hast du den Kristall?';
const finalePickupLength=5.8,finaleRevealLength=5.4;
const finaleClearingAt=16.3;
const finaleClearingStart={Werner:152,Lissy:116};
const finaleClearingEnd={Werner:208,Lissy:172};
const finaleCrystalAt=finalePickupLength+finaleClearingAt+1.6;
const finaleFilmLength=37.4;
const finaleCreditsAt=finaleFilmLength+finalePickupLength+finaleRevealLength;
const finaleDreamLength=17200;
const finaleDreamHost=finaleCredits.querySelector('#finale-dream');
const finaleDreamTitle=finaleCredits.querySelector('#finale-dream-title');
const finaleBackdrops={
 kneipe:new Image(),
 wohnraum:new Image(),
 anfahrt:new Image(),
 lichtung:new Image(),
};
const finaleCourtyard=new Image();
const finaleHiddenClearing=new Image();
const finaleAliens={Werner:new Image(),Lissy:new Image()};
const finaleHumans={Werner:new Image(),Lissy:new Image()};
const finaleLines=[
 [0,3.8,'Rimhorn · Nach Feierabend'],
 [4.1,7.2,'Lissy: Wännäää, die Luft is rein.'],
 [13.1,15.9,'Oben am Stock'],
 [17.3,20.2,'Werner: Der Tank ist ja immer noch fast leer.'],
 [20.4,22.7,'Lissy: Dafür mache mer doch die Kneip.'],
 [22.7,25.15,'Lissy: Ohne vollen Tank komme mer net heim nach Rigel 7.'],
 [25.2,28.2,'Lissy: Werner, wie lange müssen wir das noch machen?'],
 [28.3,31.9,'Werner: Ach, Lissy. Ich glaub, das müssen wir noch viele, viele Jahre machen.'],
];
let finaleFrame=0,finaleDreamTimer=null;
let finaleFromTitle=false,creditsMusicWanted=false,creditsMusicExplicit=false;
let finaleFromArchive=false,finaleFilmStartTimer=null,finaleResumeArchiveMusic=false;

function finaleAvailable(){
 return !onlineSession&&eveningProgress().xp>=eveningRanks.at(-1)[0];
}
function loadFinaleMedia(){
 if(!finaleCourtyard.getAttribute('src'))finaleCourtyard.src='./werner-hof.webp';
 if(!finaleHiddenClearing.getAttribute('src'))finaleHiddenClearing.src='./rigel-lichtung-getarnt.webp';
 if(!finaleFilmSound.getAttribute('src'))finaleFilmSound.src='./rigel-finale-ton.mp3?v=458';

 for(const [room,art] of Object.entries(finaleBackdrops)){
   if(!art.getAttribute('src'))art.src='./rigel-'+room+'.webp';
 }
 for(const name of Object.keys(finaleAliens)){
   const stem='./rigel-'+name.toLowerCase();
   if(!finaleAliens[name].getAttribute('src'))finaleAliens[name].src=stem+'.webp';
   if(!finaleHumans[name].getAttribute('src'))finaleHumans[name].src=stem+'-mensch.webp';
 }
}
function completedCreditsRuns(){
 return gameCheckpoints().flatMap((game,index)=>{
   const role=[game.role,...roles].find(name=>roles.includes(name)&&
     saveJson(gameLedgerKey(game.id,name),null)?.progress?.finaleSeen===true);
   return role?[{game,role,index}]:[];
 });
}
function renderCreditsReplayOptions(){
 creditsSave.replaceChildren();
 for(const {game,role,index} of completedCreditsRuns()){
   const option=document.createElement('option');
   option.value=game.id;
   const name=typeof game.leaderboardName==='string'?game.leaderboardName.trim():'';
   option.textContent='Spielstand '+(index+1)+' · '+(name?name+' · ':'')+displayGuestName(role)+' · Abend '+game.day;
   creditsSave.append(option);
 }
 creditsReplayControls.hidden=creditsSave.options.length===0;
}
function ensureFinaleMusic(){
 if(!finaleOutro.getAttribute('src'))finaleOutro.src=finaleSoundtrackFile;
}
function finaleMusicEnabled(){
 return finaleFromTitle?creditsMusicWanted&&(creditsMusicExplicit||!externalGameMusic):gameMusicWanted&&!externalGameMusic;
}
function reflectCreditsMusic(){
 const playing=!finaleOutro.paused&&finaleMusicEnabled();
 creditsMusicButton.textContent=playing?'Musik aus':'Musik starten';
 creditsMusicButton.setAttribute('aria-pressed',String(playing));
}
function playCreditsMusic(){
 ensureFinaleMusic();
 if(!finaleMusicEnabled()){finaleOutro.pause();reflectCreditsMusic();return;}
 finaleOutro.muted=false;
 finaleOutro.play().then(reflectCreditsMusic,reflectCreditsMusic);
}
function prepareFinaleSoundtrack(){
 const context=prepareRoomAudio({allowExclusive:true});
 const cue={context,buffer:null,source:null};
 finaleSoundtrack=cue;
 if(context)loadRoomSound(finaleSoundtrackFile).then(buffer=>{cue.buffer=buffer;});
 ensureFinaleMusic();
 finaleOutro.preload='auto';
}
function playFinaleSoundtrack(forceNative=false){
 const cue=finaleSoundtrack;
 if(!cue)return;
 if(!forceNative&&cue.buffer&&cue.context.state==='running'){
   try{
     const source=cue.context.createBufferSource();
     source.buffer=cue.buffer;
     source.loop=true;
     source.connect(cue.context.destination);
     source.start(0,0);
     cue.source=source;
     return;
   }catch{/* Fall back to the media player. */}
 }
 finaleOutro.muted=false;
 if(finaleOutro.readyState)finaleOutro.currentTime=0;
 finaleOutro.play().then(()=>{
   if(finaleSoundtrack!==cue)return;
   finaleMusicRetry.hidden=true;
   if(forceNative)restartFinaleCreditRoll();
 },()=>{
   if(finaleSoundtrack===cue)finaleMusicRetry.hidden=false;
 });
}
function openTitleCredits(){
 if(gameStarted||finaleDialog.open)return;
 finaleFromTitle=true;
 creditsMusicWanted=musicWanted;
 creditsMusicExplicit=false;
 stopTitleMusic();
 renderCreditsReplayOptions();
 finaleDialog.dataset.mode='credits';
 finaleDialog.setAttribute('aria-label','Credits');
 creditsControls.hidden=false;
 creditsPauseButton.hidden=matchMedia('(prefers-reduced-motion: reduce)').matches;
 creditsPauseButton.textContent='Rolltext anhalten';
 creditsPauseButton.setAttribute('aria-pressed','false');
 finaleCredits.hidden=false;
 finaleExit.classList.remove('finale-finished');
 finaleClose.textContent='Schließen';
 finaleContinue.hidden=true;
 finaleDialog.returnValue='';
 finaleDialog.showModal();
 restartFinaleCreditRoll();
 playCreditsMusic();
}
function replayFinaleFromTitle(){
 if(!finaleFromTitle||finaleDialog.dataset.mode!=='credits'||
    !completedCreditsRuns().some(({game})=>game.id===creditsSave.value))return;
 stopObservingFinaleCredits();
 finaleOutro.pause();
 if(finaleOutro.readyState)finaleOutro.currentTime=0;
 startRigelFinale();
}
function openRigelFinale(){
 if(finaleDialog.open||!finaleAvailable())return;
 finaleFromTitle=false;
 startRigelFinale();
}
function openFinaleFromArchive(){
 if(finaleDialog.open)return;
 finaleFromArchive=true;
 startRigelFinale();
}
function startRigelFinale(){
 finaleDialog.dataset.mode='finale';
 finaleDialog.setAttribute('aria-label',finaleFromArchive?'Finale':'Abspann');
 creditsControls.hidden=true;
 loadFinaleMedia();
 if(!finaleFromArchive)stopStereo();
 finaleCredits.hidden=true;
 renderRigelOpening(0,false);
 finaleExit.classList.remove('finale-finished');
 finaleClose.textContent=finaleFromArchive?'Zurück':'Überspringen';
 finaleContinue.hidden=true;
 finaleMusicRetry.hidden=true;
 finaleFilmStart.hidden=!finaleFromArchive;
 finaleDialog.returnValue='';
 if(!finaleDialog.open)finaleDialog.showModal();
 else finaleClose.focus();
 prepareFinaleSoundtrack();
 if(!finaleFromArchive)beginRigelFilm();
}
function beginRigelFilm(){
 clearTimeout(finaleFilmStartTimer);
 finaleFilmStartTimer=null;
 if(!finaleDialog.open)return;
 finaleFilmStart.hidden=true;
 if(finaleFromArchive&&gameStarted&&stereo.on){
   finaleResumeArchiveMusic=true;
   stopStereo();
 }
 if(!externalGameMusic||externalAudioCanMix()){
   finaleFilmSound.play().catch(()=>{});
 }
 const start=performance.now();
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function advance(now){
   if(!finaleDialog.open)return;
   const elapsed=(now-start)/1000;
   if(elapsed<finaleLeadIn)renderRigelOpening(elapsed,reduce);
   else renderRigelFinale(elapsed-finaleLeadIn,reduce);
   if(elapsed<finaleLeadIn+finaleCreditsAt)finaleFrame=requestAnimationFrame(advance);
   else startFinaleCredits();
 }
 finaleFrame=requestAnimationFrame(advance);
}
function stopFinaleFilmSound(){
 finaleFilmSound.pause();
 if(finaleFilmSound.readyState)finaleFilmSound.currentTime=0;
}
function showFinaleDream(index){
 const dream=homeDreams[index%homeDreams.length];
 finaleDreamTitle.textContent=dream.title;
 const stage=homeDream.querySelector('.dream-stage').cloneNode(true);
 prepareDreamStage(stage,dream);
 finaleDreamHost.replaceChildren(stage);
 finaleDreamTimer=setTimeout(()=>showFinaleDream(index+1),finaleDreamLength);
}
function placeFinaleCreditPause(){
 const line=finaleCreditRoll.querySelector('.credit-myself');
 finaleCreditRoll.style.setProperty('--myself-center',(line.offsetTop+line.offsetHeight/2)+'px');
}
const finaleCreditResize=new ResizeObserver(placeFinaleCreditPause);
const finaleThanksFade=typeof IntersectionObserver==='function'?new IntersectionObserver(([entry])=>{
 if(!entry||!finaleDialog.open||finaleCredits.hidden)return;
 const room=Math.max(0,Math.min(1,(entry.intersectionRatio-.42)/.55));
 finaleThanks.style.setProperty('--thanks-opacity',String(room*room));
 finaleThanks.style.setProperty('--thanks-saturation',String(.25+.75*room));
},{root:finaleCreditWindow,threshold:Array.from({length:21},(_,i)=>i/20)}):null;
function restartFinaleCreditRoll(){
 // Apply the animation reset before restoring the stylesheet's roll and delay.
 finaleCreditRoll.style.animationName='none';
 finaleCreditRoll.style.animationPlayState='';
 finaleCreditWindow.scrollTop=0;
 placeFinaleCreditPause();
 finaleCreditRoll.style.removeProperty('animation-name');
 finaleCreditResize.observe(finaleCreditRoll);
 if(finaleThanksFade&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   finaleThanks.style.setProperty('--thanks-opacity','0');
   finaleThanks.style.setProperty('--thanks-saturation','.25');
   finaleThanksFade.observe(finaleThanks);
 }
}
function stopObservingFinaleCredits(){
 finaleCreditResize.disconnect();
 finaleThanksFade?.disconnect();
 finaleThanks.style.removeProperty('--thanks-opacity');
 finaleThanks.style.removeProperty('--thanks-saturation');
}
function startFinaleCredits(){
 stopFinaleFilmSound();
 finaleCredits.hidden=false;
 restartFinaleCreditRoll();
 finaleCaption.textContent='';
 finaleExit.classList.add('finale-finished');
 finaleClose.textContent=finaleFromArchive?'Zurück zu den Videos':'Zum Hauptmenü';
 finaleContinue.hidden=finaleFromTitle||finaleFromArchive;
 playFinaleSoundtrack();
 showFinaleDream(0);
}
function finishClosingRigelFinale(){
 if(finaleDialog.open)return;
 stopObservingFinaleCredits();
 cancelAnimationFrame(finaleFrame);
 clearTimeout(finaleFilmStartTimer);
 finaleFilmStartTimer=null;
 clearTimeout(finaleDreamTimer);
 finaleDreamTimer=null;
 finaleDreamHost.replaceChildren();
 finaleSoundtrack?.source?.stop();
 finaleSoundtrack=null;
 finaleMusicRetry.hidden=true;
 finaleOutro.pause();
 if(finaleOutro.readyState)finaleOutro.currentTime=0;
 stopFinaleFilmSound();
 if(finaleFromArchive){
   finaleFromArchive=false;
   if(finaleResumeArchiveMusic)restorePubAudio();
   finaleResumeArchiveMusic=false;
   return;
 }
 if(finaleFromTitle){
   finaleFromTitle=false;
   if(musicWanted&&!externalGameMusic)startTitleMusic();
   return;
 }
 const continuePlaying=finaleDialog.returnValue==='continue'&&!finaleContinue.hidden;
 eveningProgress().finaleSeen=true;
 nextEvening();
 if(!continuePlaying)returnToTitle();
}
creditsMusicButton.addEventListener('click',()=>{
 creditsMusicWanted=finaleOutro.paused;
 creditsMusicExplicit=creditsMusicWanted;
 playCreditsMusic();
});
creditsPauseButton.addEventListener('click',()=>{
 const paused=finaleCreditRoll.style.animationPlayState!=='paused';
 finaleCreditRoll.style.animationPlayState=paused?'paused':'running';
 creditsPauseButton.textContent=paused?'Rolltext fortsetzen':'Rolltext anhalten';
 creditsPauseButton.setAttribute('aria-pressed',String(paused));
});
creditsReplayButton.addEventListener('click',replayFinaleFromTitle);
finaleFilmStart.addEventListener('click',beginRigelFilm);
finaleMusicRetry.addEventListener('click',()=>playFinaleSoundtrack(true));
finaleDialog.addEventListener('close',finishClosingRigelFinale);
document.querySelector('#replay-rigel-finale').addEventListener('click',()=>{
 if(!eveningSummary.open||!finaleAvailable())return;
 eveningSummary.close();
 openRigelFinale();
});

const wernerCrystalOutline=[[-7,-1],[-5,-6],[0,-9],[4,-6],[4,-3],[7,-2],[7,2],[4,2],[2,7],[-2,8],[-6,4]];
function crystalPath(paint,points){
 paint.beginPath();
 for(const [index,[x,y]] of points.entries()){
   if(index===0)paint.moveTo(x,y);
   else paint.lineTo(x,y);
 }
 paint.closePath();
}
function drawWernerCrystal(paint,x,y,scale=1,glow=1){
 paint.save();
 paint.translate(x,y);
 paint.scale(scale,scale);
 if(glow){
   const halo=paint.createRadialGradient(0,0,1,0,0,13);
   halo.addColorStop(0,'rgba(123,230,200,'+(.34*glow)+')');
   halo.addColorStop(1,'rgba(123,230,200,0)');
   paint.fillStyle=halo;
   paint.fillRect(-13,-13,26,26);
 }
 for(const [color,points] of [
   ['#254e4b',wernerCrystalOutline],
   ['#619e80',[[-6,-1],[-4,-5],[0,-8],[2,-3],[-1,0],[-4,3]]],
   ['#376968',[[2,-3],[4,-5],[4,-2],[6,-1],[6,1],[3,1],[1,6],[-2,7],[-1,0]]],
   ['#a0d4ac',[[0,-7],[2,-3],[-1,0],[-4,-3]]],
   ['#c5e0bb',[[-1,-5],[0,-6],[1,-4],[-1,-2],[-2,-3]]],
 ]){
   paint.fillStyle=color;
   crystalPath(paint,points);
   paint.fill();
 }
 paint.restore();
}
function wernerCrystalCloseup(){
 const art=document.createElement('canvas');
 art.width=320;art.height=230;
 const paint=art.getContext('2d');
 const wall=paint.createLinearGradient(0,0,0,172);
 wall.addColorStop(0,'#1b151c');
 wall.addColorStop(1,'#4e302c');
 paint.fillStyle=wall;
 paint.fillRect(0,0,320,230);
 for(const [x,width] of [[11,48],[72,37],[218,41],[270,40]]){
   paint.fillStyle='#24191d';
   paint.fillRect(x,18,width,140);
   paint.fillStyle='#342321';
   paint.fillRect(x+4,18,3,140);
 }
 paint.fillStyle='#793f29';
 paint.fillRect(0,163,320,49);
 for(const [x,y,width,color] of [[0,164,320,'#975438'],[18,178,100,'#653225'],
   [182,181,98,'#904a32'],[233,195,87,'#5f2b21'],[4,199,154,'#a25936'],
   [0,212,320,'#482622'],[0,216,320,'#321d21']]){
   paint.fillStyle=color;
   paint.fillRect(x,y,width,2);
 }
 const reflection=paint.createRadialGradient(161,167,2,161,167,69);
 reflection.addColorStop(0,'#71b9a255');
 reflection.addColorStop(1,'#71b9a200');
 paint.fillStyle=reflection;
 paint.fillRect(91,163,140,42);
 paint.fillStyle='#2c2223';
 paint.fillRect(124,171,68,6);
 paint.fillRect(136,177,49,4);
 drawWernerCrystal(paint,159,118,7.2,1);
 paint.save();
 paint.translate(159,118);
 paint.scale(7.2,7.2);
 for(const [x,y,width,height,color] of [
   [-4,-5,1,1,'#90bd96'],[-5,-3,1,2,'#adcf9d'],[-6,-1,1,2,'#427e71'],
   [-4,0,1,2,'#74ae8c'],[-2,1,1,2,'#7fba92'],[-3,3,1,2,'#3a6764'],
   [0,-5,1,1,'#e1e9be'],[1,-3,1,1,'#b8e4ba'],[2,-2,2,1,'#6da997'],
   [3,-1,2,1,'#82c4aa'],[5,0,1,1,'#a2ccb1'],[2,2,1,2,'#5b9383'],
   [0,3,1,1,'#80b894'],[-1,5,1,1,'#9cc8a6'],[-2,6,2,1,'#437e70'],
 ]){
   paint.fillStyle=color;
   paint.fillRect(x,y,width,height);
 }
 paint.restore();
 return art.toDataURL();
}
const wernerCrystalWarning=document.querySelector('#werner-crystal-warning');
const wernerCrystalTitle='Ein seltsamer Kristall';
const wernerCrystalWarningLine='Lass bloß den Kristall in Ruhe. Sonst kriegst du Lokalverbot.';
let wernerCrystalWarningTimer=null;
function warnAboutWernerCrystal(){
 if(wernerCrystalWarningTimer===null)return;
 clearTimeout(wernerCrystalWarningTimer);
 wernerCrystalWarningTimer=null;
 if(state.room!=='ground'||hallwayVisible()||playerAsleep()||personAsleep('Lissy'))return;
 if(questItemDetail.open){
   if(questItemDetail.querySelector('#quest-item-title').textContent!==wernerCrystalTitle)return;
   wernerCrystalWarning.hidden=false;
   wernerCrystalWarning.textContent='Lissy: '+wernerCrystalWarningLine;
 }else speak('Lissy',wernerCrystalWarningLine,locationActions);
}
wernerCrystalWarning.closest('dialog').addEventListener('close',()=>{
 if(questItemDetail.open)return;
 wernerCrystalWarning.textContent='';
 wernerCrystalWarning.hidden=true;
 warnAboutWernerCrystal();
});
function inspectWernerCrystal(){
 if(questItemDetail.open||state.room!=='ground'||hallwayVisible()||dartFocus()||playerAsleep()||mustUseWc())return;
 clearTimeout(wernerCrystalWarningTimer);
 wernerCrystalWarning.textContent='';
 wernerCrystalWarning.hidden=true;
 openQuestItemDetail(wernerCrystalCloseup,wernerCrystalTitle,
   'Ein Kristall. Irgendwie gehört der nicht hierher. Mir war, als hätte ich ihn kurz surren gehört.',
   null,'Ein kantiger, grün schimmernder Kristall auf dem hölzernen Regal hinter der Theke.');
 wernerCrystalWarningTimer=setTimeout(warnAboutWernerCrystal,850);
}
function clickWernerCrystal(x,y){
 if(hallwayVisible()||dartFocus()||playerAsleep()||mustUseWc()||!hitRegion([126,55,10,12],x,y))return false;
 inspectWernerCrystal();
 return true;
}

function finaleRect(color,x,y,w,h){
 finalePaint.fillStyle=color;
 finalePaint.fillRect(Math.floor(x),Math.floor(y),w,h);
}
function finalePoly(color,...points){
 finalePaint.fillStyle=color;
 finalePaint.beginPath();
 finalePaint.moveTo(points[0],points[1]);
 for(let i=2;i<points.length;i+=2)finalePaint.lineTo(points[i],points[i+1]);
 finalePaint.closePath();
 finalePaint.fill();
}
function finaleFade(amount){
 if(amount<=0)return;
 finalePaint.globalAlpha=Math.min(amount,1);
 finaleRect('#090911',0,0,320,180);
 finalePaint.globalAlpha=1;
}
function finaleHuman(name,x,feet,{scale=1,stride=0,fold=0,mirror=false,art=finaleHumans[name].naturalWidth?finaleHumans[name]:characterArt[name]}={}){
 const width=art.naturalWidth??art.width,height=art.naturalHeight??art.height;
 if(!width||!height)return;
 const pixel=heightCm[name]/165*43/height*scale;
 const hip=Math.round(height*.58),split=Math.round(width*.53);
 finalePaint.save();
 finalePaint.translate(Math.round(x),Math.round(feet));
 finalePaint.scale(mirror?-pixel:pixel,pixel*(1-.89*fold));
 finalePaint.translate(-Math.floor(width/2),-height);
 if(stride===0){
   finalePaint.drawImage(art,0,0);
 }else{
   // The original trouser legs swing below a shared, unmoving hip line.
   for(const [left,right,direction] of [[0,split,-1],[split,width,1]]){
     finalePaint.save();
     finalePaint.translate(0,hip);
     finalePaint.transform(1,0,direction*stride*.14,1,0,0);
     finalePaint.drawImage(art,left,hip,right-left,height-hip,left,0,right-left,height-hip);
     finalePaint.restore();
   }
   finalePaint.drawImage(art,0,0,width,hip,0,0,width,hip);
 }
 finalePaint.restore();
}
function finaleBackdrop(art){
 finaleRect('#36242a',0,0,320,180);
 if(art.naturalWidth)finalePaint.drawImage(art,0,0,320,180);
}
function finaleGroundShadow(x,y,radius){
 finalePaint.fillStyle='#1b1019a3';
 finalePaint.beginPath();
 finalePaint.ellipse(Math.round(x),Math.round(y),radius,2.4,0,0,Math.PI*2);
 finalePaint.fill();
}
const finaleReachArt=new WeakMap();
function wernerReachArt(art){
 if(!art.naturalWidth)return art;
 if(finaleReachArt.has(art))return finaleReachArt.get(art);
 const cut=document.createElement('canvas');
 cut.width=art.naturalWidth;
 cut.height=art.naturalHeight;
 const paint=cut.getContext('2d');
 paint.drawImage(art,0,0);
 paint.globalCompositeOperation='destination-out';
 // Replace Werner's right arm, on the left of the source sprite, from the shoulder down.
 const contour=[[3,32],[17,32],[17,42],[12,48],[17,59],[19,70],[-1,71],[-1,36]];
 crystalPath(paint,contour);
 paint.fill();
 finaleReachArt.set(art,cut);
 return cut;
}
function drawFinaleReachingArm(shoulder,target,height){
 const {elbow,hand}=fixedArmJoints(shoulder,target,height,1);
 finalePaint.save();
 finalePaint.lineCap='round';
 finalePaint.lineJoin='round';
 for(const [color,width] of [['#504923',6],['#9b8a48',4]]){
   finalePaint.strokeStyle=color;
   finalePaint.lineWidth=width;
   finalePaint.beginPath();
   finalePaint.moveTo(...shoulder);
   finalePaint.lineTo(...elbow);
   finalePaint.lineTo(...hand);
   finalePaint.stroke();
 }
 finalePaint.restore();
 return hand;
}
function drawFinaleGrip([x,y]){
 finaleRect('#b59d55',x-1,y-1,3,3);
}

// Joint and palm positions, measured in rigel-werner-mensch.webp.
const wernerHumanArm={
 shoulder:[9.5,23],
 elbow:[4.8,36.5],
 wrist:[8.3,49],
 palm:[9.9,53],
};
const wernerHumanArmParts=new WeakMap();
function originalWernerHumanArm(art){
 if(wernerHumanArmParts.has(art))return wernerHumanArmParts.get(art);
 const armEdge=[
   [7,21],[13,21],[15,24],[15,27],[13,29],[12,31],[10,33],[8,35],[7,37],
   [8,42],[8,46],[9,48],[12,49],[13,51],[14,53],[13,56],[12,56],[12,59],
   [5,59],[3,54],[2,48],[-1,43],[-1,31],[3,25],
 ];
 function layer(top,bottom,body=false){
   const image=document.createElement('canvas');
   image.width=art.naturalWidth;
   image.height=art.naturalHeight;
   const paint=image.getContext('2d');
   if(body){
     paint.drawImage(art,0,0);
     paint.globalCompositeOperation='destination-out';
     crystalPath(paint,armEdge);
     paint.fill();
   }else{
     crystalPath(paint,armEdge);
     paint.clip();
     paint.beginPath();
     paint.rect(0,top,image.width,bottom-top);
     paint.clip();
     paint.drawImage(art,0,0);
   }
   return image;
 }
 // Overlap one band of original pixels at each joint to keep the silhouette connected.
 const parts={body:layer(0,0,true),upper:layer(20,38),forearm:layer(35,51),hand:layer(48,60)};
 wernerHumanArmParts.set(art,parts);
 return parts;
}
function wernerHumanArmPose(palmTarget,handAngle){
 const {shoulder,elbow,wrist,palm}=wernerHumanArm;
 const upper=Math.hypot(elbow[0]-shoulder[0],elbow[1]-shoulder[1]);
 const lower=Math.hypot(wrist[0]-elbow[0],wrist[1]-elbow[1]);
 const dx=palm[0]-wrist[0],dy=palm[1]-wrist[1];
 const handX=dx*Math.cos(handAngle)-dy*Math.sin(handAngle);
 const handY=dx*Math.sin(handAngle)+dy*Math.cos(handAngle);
 const targetX=palmTarget[0]-handX-shoulder[0],targetY=palmTarget[1]-handY-shoulder[1];
 const direction=Math.atan2(targetY,targetX);
 const reach=Math.max(Math.abs(upper-lower)+.01,Math.min(upper+lower-.01,Math.hypot(targetX,targetY)));
 // Werner's right elbow stays on the left side of the projected shoulder-to-wrist axis.
 const angle=direction+Math.acos((upper**2+reach**2-lower**2)/(2*upper*reach));
 const bentElbow=[shoulder[0]+upper*Math.cos(angle),shoulder[1]+upper*Math.sin(angle)];
 const bentWrist=[shoulder[0]+reach*Math.cos(direction),shoulder[1]+reach*Math.sin(direction)];
 return {
   elbow:bentElbow,wrist:bentWrist,palm:[bentWrist[0]+handX,bentWrist[1]+handY],
   angles:[
     angle-Math.atan2(elbow[1]-shoulder[1],elbow[0]-shoulder[0]),
     Math.atan2(bentWrist[1]-bentElbow[1],bentWrist[0]-bentElbow[0])-
       Math.atan2(wrist[1]-elbow[1],wrist[0]-elbow[0]),
     handAngle,
   ],
 };
}
function drawWernerHumanArm(parts,pose,origin,unit,drawHeldCrystal){
 const {shoulder,elbow,wrist}=wernerHumanArm;
 const layers=[
   [parts.upper,shoulder,shoulder,pose.angles[0]],
   [parts.forearm,elbow,pose.elbow,pose.angles[1]],
   [parts.hand,wrist,pose.wrist,pose.angles[2]],
 ];
 for(const [image,pivot,joint,angle] of layers){
   if(image===parts.hand)drawHeldCrystal?.();
   finalePaint.save();
   finalePaint.translate(...origin);
   finalePaint.scale(unit,unit);
   finalePaint.translate(...joint);
   finalePaint.rotate(angle);
   finalePaint.drawImage(image,-pivot[0],-pivot[1]);
   finalePaint.restore();
 }
}

function finalePickup(t,reduce){
 const art=finaleHumans.Werner;
 const approach=smooth(limit((t-.05)/1.22));
 const leaving=smooth(limit((t-4.92)/.78));
 const x=139-22*approach+22*leaving;
 const feet=129-7*approach+7*leaving;
 const shelf=[97,79];
 const scale=1.79;
 const step=reduce?0:Math.sin(t*11);
 const stride=approach<1?step*Math.sin(approach*Math.PI):leaving<1?step*Math.sin(leaving*Math.PI):0;
 finaleBackdrop(finaleBackdrops.kneipe);
 finaleGroundShadow(x,feet,12);
 finaleGroundShadow(187,134,9);
 finaleHuman('Lissy',187,134,{scale,mirror:t<4.7});

 const reachStart=1.36, pickup=2.24, pocket=4.05, release=4.18, handRest=4.82;
 if(t<pickup)drawWernerCrystal(finalePaint,...shelf,.65,.82);
 if(t>=reachStart&&t<handRest&&art.naturalWidth){
   const bodyHeight=43*scale;
   const unit=bodyHeight/art.naturalHeight;
   const origin=[Math.round(x)-Math.floor(art.naturalWidth/2)*unit,Math.round(feet)-bodyHeight];
   const rest=wernerHumanArm.palm.map((coordinate,index)=>origin[index]+coordinate*unit);
   const grip=[shelf[0]-1,shelf[1]+2];
   const pocketHand=[x-3,feet-32];
   let from=rest,to=grip,progress=smooth(limit((t-reachStart)/(pickup-reachStart)));
   let handAngle=.26*progress;
   if(t>=pickup&&t<pocket){
     from=grip;
     to=pocketHand;
     progress=smooth(limit((t-pickup)/(pocket-pickup)));
     handAngle=.26-.48*progress;
   }else if(t>=pocket){
     from=pocketHand;
     to=rest;
     progress=smooth(limit((t-release)/(handRest-release)));
     handAngle=-.22*(1-progress);
   }
   const target=from.map((coordinate,index)=>(coordinate+(to[index]-coordinate)*progress-origin[index])/unit);
   const pose=wernerHumanArmPose(target,handAngle);
   const parts=originalWernerHumanArm(art);
   finaleHuman('Werner',x,feet,{scale,art:parts.body});
   const holding=t>=pickup&&t<release;
   const drawHeldCrystal=holding?()=>{
     const hand=pose.palm.map((coordinate,index)=>origin[index]+coordinate*unit);
     finalePaint.save();
     if(t>3.78){
       finalePaint.beginPath();
       finalePaint.rect(0,0,320,pocketHand[1]-1);
       finalePaint.clip();
     }
     drawWernerCrystal(finalePaint,hand[0]+1,hand[1]-2,.65,.9);
     finalePaint.restore();
   }:null;
   drawWernerHumanArm(parts,pose,origin,unit,drawHeldCrystal);
 }else{
   finaleHuman('Werner',x,feet,{scale,stride});
 }

 // Redraw the front of the bar in front of Werner's legs when he steps behind it.
 if(x<134&&finaleBackdrops.kneipe.naturalWidth){
   finalePaint.save();
   crystalPath(finalePaint,[[0,88],[97,88],[108,90],[107,94],[103,101],
     [102,126],[99,135],[0,173]]);
   finalePaint.clip();
   finalePaint.drawImage(finaleBackdrops.kneipe,0,0,320,180);
   finalePaint.restore();
 }
}
function finaleKneipe(t,reduce){
 finaleBackdrop(finaleBackdrops.kneipe);
 const travel=t*t/(t+.29);
 const step=reduce?0:Math.sin(t*11)*Math.min(t/.29,1);
 const wernerX=139+travel*32,lissiX=187+travel*26;
 const wernerFeet=129-travel*2,lissiFeet=134-travel*2;
 finaleGroundShadow(wernerX,wernerFeet,12);
 finaleGroundShadow(lissiX,lissiFeet,9);
 finaleHuman('Werner',wernerX,wernerFeet-Math.round(Math.abs(step)),{scale:1.79,stride:step});
 finaleHuman('Lissy',lissiX,lissiFeet-Math.round(Math.abs(step)),{scale:1.79,stride:-step});
 finaleFade(Math.max(0,(t-3.1)/.9)*.92);
}
function finaleAlien(name,x,feet,scale,lean=0,art=finaleAliens[name]){
 const artWidth=art.naturalWidth??art.width,artHeight=art.naturalHeight??art.height;
 if(!artWidth||!artHeight)return;
 const height=(name==='Werner'?45:43)*scale;
 const width=height*artWidth/artHeight;
 finaleGroundShadow(x,feet,Math.round(width*.37));
 finalePaint.save();
 finalePaint.translate(Math.round(x),Math.round(feet));
 finalePaint.transform(1,0,-.055*lean,1,0,0);
 finalePaint.drawImage(art,-Math.round(width/2),-Math.round(height),Math.round(width),Math.round(height));
 finalePaint.restore();
}
function finaleLivingRoom(t){
 finaleBackdrop(finaleBackdrops.wohnraum);
 const peel=Math.max(0,Math.min(1,(t-3)/.78));
 const feet=149,scale=2.06;
 if(peel===0){
   finaleGroundShadow(125,feet,13);
   finaleGroundShadow(191,feet,10);
 }
 if(peel>0){
   finaleAlien('Werner',125,feet,scale);
   finaleAlien('Lissy',191,feet,scale);
 }
 finaleHuman('Werner',125-27*peel,feet+12*peel,{scale,fold:peel});
 finaleHuman('Lissy',191+26*peel,feet+14*peel,{scale,fold:peel});
 finaleFade(Math.max(0,.35-t,(t-6.9)/.7));
}
function finaleCourtyardShot(t,reduce){
 const art=finaleCourtyard;
 finaleRect('#151622',0,0,320,180);
 if(!art.naturalWidth)return;
 const move=reduce?0:Math.min(t/1.45,1);
 const width=art.naturalWidth*(.64-.045*move),height=width*9/16;
 finalePaint.drawImage(art,art.naturalWidth*(.23+.055*move),art.naturalHeight*.44,width,height,0,0,320,180);
}
function finaleRoad(t,reduce){
 if(t<1.46){
   finaleCourtyardShot(t,reduce);
   finaleFade(Math.max(0,.35-t,(t-1.28)*3));
   return;
 }
 const move=reduce?0:Math.min((t-1.46)/3.4,1);
 finalePaint.save();
 finalePaint.translate(218,128);
 const scale=1.13-.13*move;
 finalePaint.scale(scale,scale);
 finalePaint.translate(-218,-128);
 finaleBackdrop(finaleBackdrops.anfahrt);
 finalePaint.restore();
 finaleFade(Math.max(0,(1.8-t)*2,(t-4.1)/.8));
}
function finaleReveal(t,reduce){
 if(t>=5.2){
   finaleShip(0,reduce);
   return;
 }
 const art=finaleAliens.Werner;
 const x=finaleClearingStart.Werner,feet=131,scale=.94;
 const reveal=smooth(limit((t-1.6)/2.75));
 const glow=smooth(limit((t-1.55)/.55))*(1-smooth(limit((t-4.25)/.8)));
 finalePaint.save();
 finalePaint.translate(160,94);
 finalePaint.scale(1.22,1.22);
 finalePaint.translate(-160,-94);
 finaleBackdrop(finaleHiddenClearing.naturalWidth?finaleHiddenClearing:finaleBackdrops.lichtung);
 if(reveal>0&&finaleBackdrops.lichtung.naturalWidth){
   finalePaint.globalAlpha=reveal;
   finalePaint.drawImage(finaleBackdrops.lichtung,0,0,320,180);
   finalePaint.globalAlpha=1;
 }
 finaleAlien('Lissy',finaleClearingStart.Lissy,139,.94);
 if(art.naturalWidth){
   const bodyHeight=45*scale;
   const unit=bodyHeight/art.naturalHeight;
   const shoulder=[x+(13-art.naturalWidth/2)*unit,feet-bodyHeight+32*unit];
   const raised=smooth(limit((t-1.3)/.65))*(1-smooth(limit((t-4.35)/.8)));
   const target=[shoulder[0]+5+6*raised,shoulder[1]+11-12*raised];
   finaleAlien('Werner',x,feet,scale,0,wernerReachArt(art));
   const hand=drawFinaleReachingArm(shoulder,target,bodyHeight);
   const pulse=reduce?1:.9+.1*Math.sin(t*10);
   if(t<5)drawWernerCrystal(finalePaint,hand[0]+1,hand[1]-1,.55,.5+glow*.5*pulse);
   drawFinaleGrip(hand);
 }
 finalePaint.restore();
 finaleFade(Math.max(0,.35-t));
}
function finaleShip(t,reduce){
 const move=reduce?0:limit((t-12.6)/3.3);
 const zoom=1.22-move*.22;
 finalePaint.save();
 finalePaint.translate(160,94);
 finalePaint.scale(zoom,zoom);
 finalePaint.translate(-160,-94);
 finaleBackdrop(finaleBackdrops.lichtung);
 const approach=smooth(limit((t-.05)/.89));
 const wernerX=finaleClearingStart.Werner+(finaleClearingEnd.Werner-finaleClearingStart.Werner)*approach;
 const lissiX=finaleClearingStart.Lissy+(finaleClearingEnd.Lissy-finaleClearingStart.Lissy)*approach;
 const step=reduce?0:Math.sin(approach*Math.PI*4)*Math.sin(approach*Math.PI);
 const look=reduce?0:Math.max(0,Math.min(1,(t-.8)*4,(4.1-t)*3));
 finaleRect(reduce||Math.sin(t*4.5)>.12?'#ed9363':'#9d573c',223,92,4,2);
 const laugh=reduce?0:finaleLaughMotion(t-15.69,2.52,10);
 const giggle=reduce?0:finaleLaughMotion(t-17.33,1.8,14);
 finaleAlien('Werner',wernerX+look*2,131-Math.abs(step)*1.5-laugh*1.6,.94,look+step*.45+laugh*.55);
 finaleAlien('Lissy',lissiX,139-Math.abs(step)*1.5-giggle,.94,-step*.42+giggle*.4);
 finalePaint.restore();
 finaleFade(limit((t-19.35)/.8));
}
function finaleLaughMotion(age,duration,frequency){
 if(age<0||age>=duration)return 0;
 return Math.abs(Math.sin(age*frequency))*smooth(limit(age/.13))*(1-smooth(limit((age-duration+.25)/.25)));
}
function renderRigelOpening(elapsed,reduce){
 finalePaint.imageSmoothingEnabled=false;
 const visibleAt=finaleFadeInEnd;
 if(elapsed<finaleFadeInStart||reduce&&elapsed<visibleAt)finaleRect('#090911',0,0,320,180);
 else{
   finalePickup(0,reduce);
   if(!reduce)finaleFade(1-smooth(limit((elapsed-finaleFadeInStart)/(visibleAt-finaleFadeInStart))));
 }
 setFinaleCaption(elapsed>=visibleAt?finaleOpeningLine:'');
}
function renderRigelFinale(seconds,reduce=false){
 finalePaint.imageSmoothingEnabled=false;
 if(seconds<finalePickupLength){
   finalePickup(seconds,reduce);
   setFinaleCaption(seconds<2.1?finaleOpeningLine:
     seconds<4.45?'Werner: Ja, klaar. Sonst sehe mer doch nix.':'');
   return;
 }
 const afterPickup=seconds-finalePickupLength;
 if(afterPickup>=finaleClearingAt&&afterPickup<finaleClearingAt+finaleRevealLength){
   finaleReveal(afterPickup-finaleClearingAt,reduce);
   setFinaleCaption(afterPickup+finalePickupLength>=finaleCrystalAt&&afterPickup<finaleClearingAt+3.8?'[Leises Surren]':'');
   return;
 }
 seconds=afterPickup-(afterPickup>=finaleClearingAt+finaleRevealLength?finaleRevealLength:0);
 const time=!reduce||seconds<4?seconds:
   seconds<=7?5.3:seconds<11.4?8.7:seconds<12.86?12.3:seconds<16.3?14:seconds;
 if(time<4)finaleKneipe(time,reduce);
 else if(time<11.4)finaleLivingRoom(time-4);
 else if(time<16.3)finaleRoad(time-11.4,reduce);
 else if(time<finaleFilmLength)finaleShip(time-16.3,reduce);
 else finaleRect('#090911',0,0,320,180);
 setFinaleCaption(finaleLines.find(([start,end])=>seconds>=start&&seconds<end)?.[2]??'');
}
function setFinaleCaption(line){
 if(finaleCaption.textContent!==line)finaleCaption.textContent=line;
}
