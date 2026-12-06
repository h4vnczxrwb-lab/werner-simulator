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
const finaleCreditsAt=33;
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
const finaleLaughAt=29;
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
function finaleHuman(name,x,feet,{scale=1,stride=0,fold=0}={}){
 const art=finaleHumans[name].naturalWidth?finaleHumans[name]:characterArt[name];
 if(!art.naturalWidth)return;
 const width=art.naturalWidth,height=art.naturalHeight;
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
function finaleAlien(name,x,feet,scale,lean=0){
 const art=finaleAliens[name];
 if(!art.naturalWidth)return;
 const height=(name==='Werner'?45:43)*scale;
 const width=height*art.naturalWidth/art.naturalHeight;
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
 finaleRect(reduce||Math.sin(t*4.5)>.12?'#ed9363':'#9d573c',223,92,4,2);
 finaleAlien('Werner',wernerX+look*2,131,.94,look);
 finaleAlien('Lissy',lissiX,139,.94);
 finalePaint.restore();
 finaleFade(Math.max(0,.4-t,(t-14.4)/2.3));
}
function renderRigelFinale(seconds,reduce=false){
 finalePaint.imageSmoothingEnabled=false;
 const time=reduce?seconds<4?1.8:seconds<=7?5.3:seconds<11.4?8.7:seconds<12.86?12.3:seconds<16.3?14:seconds<32.3?22:seconds:seconds;
 if(time<4)finaleKneipe(time);
 else if(time<11.4)finaleLivingRoom(time-4);
 else if(time<16.3)finaleRoad(time-11.4,reduce);
 else if(time<33)finaleShip(time-16.3,reduce);
 else finaleRect('#090911',0,0,320,180);
 const line=finaleLines.find(([start,end])=>seconds>=start&&seconds<end)?.[2]??'';
 if(finaleCaption.textContent!==line)finaleCaption.textContent=line;
}
