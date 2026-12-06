'use strict';

const finaleDialog=document.querySelector('#rigel-finale');
const finaleCanvas=finaleDialog.querySelector('canvas');
const finaleCaption=finaleDialog.querySelector('#finale-caption');
const finaleCredits=finaleDialog.querySelector('#finale-credits');
const finaleExit=finaleDialog.querySelector('#finale-exit');
const finaleClose=finaleExit.querySelector('#finale-close');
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
const finaleLaugh=new Audio();
const finaleOutro=new Audio();
finaleOutro.preload='none';
finaleOutro.loop=true;
const finalePickupLength=5.8,finaleUnlockLength=5.4;
const finaleCreditsAt=33+finalePickupLength+finaleUnlockLength;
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
const finaleAliens={Werner:new Image(),Lissy:new Image()};
const finaleHumans={Werner:new Image(),Lissy:new Image()};
const finaleLaughAt=29+finalePickupLength+finaleUnlockLength;
const finaleLines=[
 [0,3.8,'Rimhorn · Nach Feierabend'],
 [4.1,7.2,'Lissy: Wännäää, die Luft is rein.'],
 [13.1,15.9,'Oben am Stock'],
 [17.3,20.2,'Werner: Der Tank ist ja immer noch fast leer.'],
 [20.4,22.7,'Lissy: Dafür mache mer doch die Kneip.'],
 [22.7,25.15,'Lissy: Ohne vollen Tank komme mer net heim nach Rigel 7.'],
 [25.15,29.3,'Werner: Ach, Lissy. Ich glaub, das müssen wir noch viele, viele Jahre machen.'],
];
let finaleFrame=0,finaleSound=null,finaleStarted=0,finaleDreamTimer=null;
let finaleFromTitle=false,creditsMusicWanted=false,creditsMusicExplicit=false;

function finaleAvailable(){
 return !onlineSession&&eveningProgress().xp>=eveningRanks.at(-1)[0];
}
function loadFinaleMedia(){
 if(!finaleCourtyard.getAttribute('src'))finaleCourtyard.src='./werner-hof.webp';
 if(!finaleLaugh.getAttribute('src'))finaleLaugh.src='./werner-lachen.wav';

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
 if(!finaleOutro.getAttribute('src'))finaleOutro.src='./rimhorn-abspann.mp3';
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
 finaleCreditRoll.style.animationPlayState='';
 finaleCredits.hidden=false;
 finaleExit.classList.remove('finale-finished');
 finaleClose.textContent='Schließen';
 finaleDialog.showModal();
 finaleCreditWindow.scrollTop=0;
 observeFinaleCreditRoll();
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
function startRigelFinale(){
 finaleDialog.dataset.mode='finale';
 finaleDialog.setAttribute('aria-label','Abspann');
 creditsControls.hidden=true;
 finaleCreditRoll.style.animationPlayState='';
 loadFinaleMedia();
 stopStereo();
 const audio=prepareRoomAudio();
 const laugh=audio&&loadRoomSound('./werner-lachen.wav');
 finaleCredits.hidden=true;
 finaleCaption.textContent='';
 finaleExit.classList.remove('finale-finished');
 finaleClose.textContent='Überspringen';
 if(!finaleDialog.open)finaleDialog.showModal();
 else finaleClose.focus();
 if(finaleMusicEnabled()){
   // Prime playback in the same gesture that opened the film. The cue starts at the credits.
   ensureFinaleMusic();
   finaleOutro.muted=true;
   finaleOutro.play().catch(()=>{});
 }
 const start=finaleStarted=performance.now();
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let laughed=false;
 function advance(now){
   if(!finaleDialog.open)return;
   const seconds=(now-start)/1000;
   renderRigelFinale(seconds,reduce);
   if(seconds>=finaleLaughAt&&!laughed){
     laughed=true;
     playFinaleLaugh(audio,laugh);
   }
   if(seconds<finaleCreditsAt)finaleFrame=requestAnimationFrame(advance);
   else startFinaleCredits();
 }
 finaleFrame=requestAnimationFrame(advance);
}
async function playFinaleLaugh(audio,laugh){
 const started=finaleStarted;
 const buffer=await laugh;
 if(!finaleDialog.open||finaleStarted!==started||externalGameMusic&&!externalAudioCanMix())return;
 if(audio?.state==='running'&&buffer){
   const source=audio.createBufferSource();
   source.buffer=buffer;
   source.connect(effectsOutput);
   finaleSound=source;
   source.onended=()=>{
     source.disconnect();
     if(finaleSound===source)finaleSound=null;
   };
   source.start();
 }else if(!externalGameMusic){
   finaleLaugh.volume=.65;
   finaleLaugh.play().catch(()=>{});
 }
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
function observeFinaleCreditRoll(){
 placeFinaleCreditPause();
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
 finaleCredits.hidden=false;
 observeFinaleCreditRoll();
 finaleCaption.textContent='';
 finaleExit.classList.add('finale-finished');
 finaleClose.textContent='Zum Hauptmenü';
 if(finaleOutro.readyState)finaleOutro.currentTime=0;
 playCreditsMusic();
 showFinaleDream(0);
}
function finishClosingRigelFinale(){
 if(finaleDialog.open)return;
 stopObservingFinaleCredits();
 cancelAnimationFrame(finaleFrame);
 clearTimeout(finaleDreamTimer);
 finaleDreamTimer=null;
 finaleDreamHost.replaceChildren();
 finaleOutro.pause();
 if(finaleOutro.readyState)finaleOutro.currentTime=0;
 if(finaleSound){
   finaleSound.stop();
   finaleSound=null;
 }
 finaleLaugh.pause();
 if(finaleLaugh.readyState)finaleLaugh.currentTime=0;
 if(finaleFromTitle){
   finaleFromTitle=false;
   if(musicWanted&&!externalGameMusic)startTitleMusic();
   return;
 }
 eveningProgress().finaleSeen=true;
 returnToTitle();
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
 paint.fillStyle='#272025';
 paint.fillRect(0,0,320,230);
 paint.fillStyle='#543a30';
 paint.fillRect(0,161,320,69);
 paint.fillStyle='#35262a';
 paint.beginPath();
 paint.ellipse(159,175,59,12,0,0,Math.PI*2);
 paint.fill();
 drawWernerCrystal(paint,160,119,6.6,1);
 return art.toDataURL();
}
function inspectWernerCrystal(){
 if(state.room!=='ground'||hallwayVisible()||dartFocus()||playerAsleep()||mustUseWc())return;
 openQuestItemDetail(wernerCrystalCloseup,'Ein seltsamer Kristall',
   'Der Stein schimmert grün und ist handwarm. An einer Seite hat er eine auffällig glatte Kerbe.');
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
function finaleHuman(name,x,feet,{scale=1,stride=0,fold=0,art=finaleHumans[name].naturalWidth?finaleHumans[name]:characterArt[name]}={}){
 const width=art.naturalWidth??art.width,height=art.naturalHeight??art.height;
 if(!width||!height)return;
 const pixel=heightCm[name]/165*43/height*scale;
 const hip=Math.round(height*.58),split=Math.round(width*.53);
 finalePaint.save();
 finalePaint.translate(Math.round(x),Math.round(feet));
 finalePaint.scale(pixel,pixel*(1-.89*fold));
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
function wernerReachArt(art,alien=false){
 if(!art.naturalWidth)return art;
 if(finaleReachArt.has(art))return finaleReachArt.get(art);
 const cut=document.createElement('canvas');
 cut.width=art.naturalWidth;
 cut.height=art.naturalHeight;
 const paint=cut.getContext('2d');
 paint.drawImage(art,0,0);
 paint.globalCompositeOperation='destination-out';
 // Replace Werner's right arm, on the left of the source sprite, from the shoulder down.
 const contour=alien?[[3,32],[17,32],[17,42],[12,48],[17,59],[19,70],[-1,71],[-1,36]]:
   [[0,22],[12,22],[13,30],[10,37],[9,44],[14,57],[11,61],[-1,60],[-1,23]];
 crystalPath(paint,contour);
 paint.fill();
 finaleReachArt.set(art,cut);
 return cut;
}
function drawFinaleReachingArm(shoulder,target,height,alien){
 const {elbow,hand}=fixedArmJoints(shoulder,target,height,1);
 const shade=alien?'#504923':'#854329';
 const skin=alien?'#9b8a48':'#c47d54';
 finalePaint.save();
 finalePaint.lineCap='round';
 finalePaint.lineJoin='round';
 for(const [color,width] of [[shade,alien?6:5],[skin,alien?4:3]]){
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
function drawFinaleGrip([x,y],alien){
 finaleRect(alien?'#b59d55':'#dd9365',x-1,y-1,3,3);
}

function finalePickup(t,reduce){
 finaleBackdrop(finaleBackdrops.kneipe);
 const art=finaleHumans.Werner;
 const approach=reduce?Number(t>=2.3):smooth(limit((t-1.6)/1.15));
 const x=52+31*approach, feet=126;
 const reach=smooth(limit((t-2.85)/.64)),lift=smooth(limit((t-3.49)/.72));
 const moving=!reduce&&t>1.6&&t<2.75;
 finaleGroundShadow(x,feet,10);
 finaleGroundShadow(251,127,10);
 finaleHuman('Lissy',251,127,{scale:1.28});
 if(reach>0&&art.naturalWidth){
   const scale=1.35;
   const bodyHeight=43*scale;
   const unit=bodyHeight/art.naturalHeight;
   const shoulder=[x+(9-art.naturalWidth/2)*unit,feet-bodyHeight+26*unit];
   const start=[shoulder[0]+1,shoulder[1]+13];
   const target=t<3.49?[start[0]+(87-start[0])*reach,start[1]+(90-start[1])*reach]:
     [87+5*lift,90-6*lift];
   finaleHuman('Werner',x,feet,{scale,art:wernerReachArt(art)});
   const hand=drawFinaleReachingArm(shoulder,target,bodyHeight,false);
   if(t<3.49)drawWernerCrystal(finalePaint,88,92,.68,.77);
   else drawWernerCrystal(finalePaint,hand[0]+1,hand[1]+2,.68,1);
   drawFinaleGrip(hand,false);
 }else{
   finaleHuman('Werner',x,feet,{scale:1.35,stride:moving?Math.sin(t*12):0});
   drawWernerCrystal(finalePaint,88,92,.68,.77);
 }
 finaleFade(Math.max(0,(t-5.22)/.58));
}
function finaleKneipe(t){
 finaleBackdrop(finaleBackdrops.kneipe);
 const step=Math.sin(t*11);
 const wernerX=139+t*32,lissiX=92+t*32;
 const wernerFeet=129-t*2,lissiFeet=134-t*2;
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
function drawRigelHatch(open){
 finaleRect('#5c5347',215,88,25,19);
 finaleRect('#28252a',216,89,23,17);
 const split=Math.round(open*9);
 finaleRect('#575153',217-split,91,9,13);
 finaleRect('#635d59',229+split,91,9,13);
 if(open){
   finaleRect('#a8c5a6',218,89,20,1);
   finaleRect('#83b59b',220,105,16,1);
   finaleRect('#9b8456',223,105,10,Math.round(open*5));
 }
}
function finaleUnlock(t,reduce){
 const art=finaleAliens.Werner;
 const progress=reduce?Number(t>=1.55):smooth(limit((t-.35)/1.2));
 const x=195+28*progress,feet=130,scale=1.02;
 const reach=smooth(limit((t-1.57)/.76));
 const open=smooth(limit((t-2.65)/1.55));
 finaleBackdrop(finaleBackdrops.lichtung);
 finalePaint.save();
 finalePaint.translate(225,103);
 finalePaint.scale(1.32,1.32);
 finalePaint.translate(-225,-103);
 drawRigelHatch(open);
 if(t<2.34){
   finalePaint.save();
   finalePaint.translate(226,95);
   finalePaint.scale(.57,.57);
   finalePaint.fillStyle='#151f22';
   crystalPath(finalePaint,wernerCrystalOutline);
   finalePaint.fill();
   finalePaint.restore();
 }else drawWernerCrystal(finalePaint,(226+9*open),95,.55,1);
 finaleAlien('Lissy',180,134,.94);
 if(art.naturalWidth){
   const bodyHeight=45*scale;
   const unit=bodyHeight/art.naturalHeight;
   const shoulder=[x+(13-art.naturalWidth/2)*unit,feet-bodyHeight+32*unit];
   const rest=[shoulder[0]+6,shoulder[1]+9];
   const returnAmount=smooth(limit((t-2.47)/.64));
   const aimed=reach*(1-returnAmount);
   const target=[rest[0]+(225-rest[0])*aimed,rest[1]+(95-rest[1])*aimed];
   finaleAlien('Werner',x,feet,scale,0,wernerReachArt(art,true));
   const hand=drawFinaleReachingArm(shoulder,target,bodyHeight,true);
   if(t<2.34)drawWernerCrystal(finalePaint,hand[0]+1,hand[1],.55,1);
   drawFinaleGrip(hand,true);
 }
 finalePaint.restore();
 finaleFade(Math.max(0,.35-t,(t-4.95)/.45));
}
function finaleShip(t,reduce){
 const move=reduce?1:Math.max(0,Math.min(1,(t-12.6)/3.3));
 const zoom=1.22-move*.22;
 finalePaint.save();
 finalePaint.translate(160,94);
 finalePaint.scale(zoom,zoom);
 finalePaint.translate(-160,-94);
 finaleBackdrop(finaleBackdrops.lichtung);
 const approach=reduce?1:Math.min(t/.9,1);
 const wernerX=173+35*approach,lissiX=137+35*approach;
 const look=reduce?0:Math.max(0,Math.min(1,(t-.8)*4,(4.1-t)*3));
 drawRigelHatch(1);
 drawWernerCrystal(finalePaint,235,95,.55,1);
 finaleAlien('Werner',wernerX+look*2,131,.94,look);
 finaleAlien('Lissy',lissiX,139,.94);
 finalePaint.restore();
 finaleFade(Math.max(0,.4-t,(t-14.4)/2.3));
}
function renderRigelFinale(seconds,reduce=false){
 finalePaint.imageSmoothingEnabled=false;
 if(seconds<finalePickupLength){
   finalePickup(seconds,reduce);
   setFinaleCaption(seconds<.5?'':seconds<1.6?'Lissy: Hast du den Schlüssel?':
     seconds<3.33?'Werner: Ja, ja, ich bring ihn ja schon.':'');
   return;
 }
 const afterPickup=seconds-finalePickupLength;
 if(afterPickup>=16.3&&afterPickup<16.3+finaleUnlockLength){
   finaleUnlock(afterPickup-16.3,reduce);
   setFinaleCaption('');
   return;
 }
 seconds=afterPickup-(afterPickup>=16.3+finaleUnlockLength?finaleUnlockLength:0);
 const time=reduce?seconds<4?1.8:seconds<=7?5.3:seconds<11.4?8.7:seconds<12.86?12.3:seconds<16.3?14:seconds<32.3?22:seconds:seconds;
 if(time<4)finaleKneipe(time);
 else if(time<11.4)finaleLivingRoom(time-4);
 else if(time<16.3)finaleRoad(time-11.4,reduce);
 else if(time<33)finaleShip(time-16.3,reduce);
 else finaleRect('#090911',0,0,320,180);
 setFinaleCaption(finaleLines.find(([start,end])=>seconds>=start&&seconds<end)?.[2]??'');
}
function setFinaleCaption(line){
 if(finaleCaption.textContent!==line)finaleCaption.textContent=line;
}
