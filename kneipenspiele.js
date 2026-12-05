'use strict';

const smokePanel=document.querySelector('#smoke-game');
const smokeLauncher=document.querySelector('#smoke-game-launch');
const smokeView=document.querySelector('#smoke-view');
const smokeStatus=document.querySelector('#smoke-status');
const smokeCtx=smokeView.getContext('2d');
const ringCenter=[200,110];
const ringRadius=66;
let smokeSession=null;
let smokePracticeUntil=0;

function offerSmokeGame(){
 smokePracticeUntil=performance.now()/1000+18;
 smokeLauncher.hidden=false;
}
function closeSmokeGame(){
 smokeSession=null;
 smokePanel.hidden=true;
}
function resetPubMinigames(){
 closeSmokeGame();
 resetCornerFlirt();
 smokePracticeUntil=0;
 smokeLauncher.hidden=true;
}
function smokeRingScore(points){
 if(points.length<10)return 0;
 let travel=0,deviation=0;
 let previous=null;
 for(const [x,y] of points){
   const dx=x-ringCenter[0],dy=y-ringCenter[1];
   deviation+=Math.abs(Math.hypot(dx,dy)-ringRadius);
   const angle=Math.atan2(dy,dx);
   if(previous!==null)travel+=Math.atan2(Math.sin(angle-previous),Math.cos(angle-previous));
   previous=angle;
 }
 const [sx,sy]=points[0], [ex,ey]=points.at(-1);
 const arc=Math.abs(travel)/(Math.PI*2);
 const penalty=deviation/points.length*1.8+Math.hypot(sx-ex,sy-ey)*.35+Math.abs(arc-1)*65;
 return Math.round(Math.max(0,100-penalty));
}
function paintSmokeGame(t){
 smokeLauncher.hidden=t>=smokePracticeUntil;
 if(!smokeSession)return;
 if(state.room!==smokeSession.room||state.node!==smokeSession.node||state.trail.length||state.freeTarget||playerAsleep()){
   closeSmokeGame();
   return;
 }
 drawSmokeTable(smokeCtx);
 drawSmokeGuide(smokeCtx);
 if(smokeSession.drawing)drawSmokeTrail(smokeCtx,smokeSession.points);
 if(smokeSession.ring){
   const {at,score}=smokeSession.ring;
   drawSmokePuff(smokeCtx,Math.max(0,t-at),score);
 }
}
function drawSmokeTable(c){
 const fill=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 const glow=c.createRadialGradient(84,46,5,84,46,220);
 glow.addColorStop(0,'#805339');glow.addColorStop(.52,'#493031');glow.addColorStop(1,'#211d2a');
 fill(0,0,400,220,glow);
 for(let y=43;y<183;y+=30){
   fill(0,y,400,2,'#241a25a0');
   for(let x=y%2?34:0;x<400;x+=76)fill(x,y+2,1,28,'#211b25a0');
 }
 fill(56,0,4,22,'#1d1822');
 fill(32,23,53,4,'#35242c');
 fill(25,27,68,12,'#694136');
 fill(20,39,78,4,'#b67c4e');
 fill(27,43,64,3,'#e6b874');
 fill(0,181,400,39,'#754a37');
 fill(0,181,400,3,'#ab7350');
 fill(0,203,400,1,'#4e302d');
 fill(0,215,400,2,'#59352d');
 for(let i=0;i<18;i++)fill((i*73+19)%370,187+i%6*5,12+(i*11)%23,1,i%3?'#946044':'#623b32');
 fill(315,197,58,8,'#3f282b');
 fill(322,185,45,14,'#55525a');
 fill(320,184,49,9,'#817779');
 fill(327,186,34,4,'#302b38');
 fill(338,183,6,5,'#302b38');
 fill(342,184,23,4,'#c7af91');
 fill(357,184,8,4,'#a46342');
 fill(342,184,2,4,'#b05942');
 fill(343,184,1,2,'#ec945c');
}
function smokePixel(c,x,y,size,color){
 const left=Math.round(x/2)*2,top=Math.round(y/2)*2;
 c.fillStyle=color;c.fillRect(left-size/2,top-size/2,size,size);
}
function drawSmokeGuide(c){
 for(let i=0;i<40;i++){
   const angle=i*Math.PI/20;
   smokePixel(c,ringCenter[0]+Math.cos(angle)*ringRadius,ringCenter[1]+Math.sin(angle)*ringRadius,2,
     i%5?'#b9a2a3':'#efd0a7');
 }
}
function drawSmokeTrail(c,points){
 for(const [index,[x,y]] of points.entries()){
   const [px,py]=points[index-1]??points[0];
   const steps=Math.max(1,Math.ceil(Math.hypot(x-px,y-py)/3));
   for(let i=1;i<=steps;i++){
     const sx=px+(x-px)*i/steps,sy=py+(y-py)*i/steps;
     smokePixel(c,sx,sy,7,'#bfb0c122');
     smokePixel(c,sx,sy,3,'#eddccd');
   }
 }
}
function drawSmokePuff(c,age,score){
 const duration=.4+score*.04;
 if(age>=duration)return;
 const [x,y]=ringCenter;
 const rise=Math.min(64,age*18);
 const radius=32+age*7;
 const arc=Math.PI*2*Math.min(1,score/52);
 c.save();
 c.globalAlpha=(1-age/duration)*.86;
 for(let i=0;i<48;i++){
   const angle=-Math.PI*.2+arc*i/47;
   const wave=Math.sin(i*1.7+age*2)*(1+age*1.2);
   const cx=x+Math.cos(angle)*(radius+wave);
   const cy=y-rise+Math.sin(angle)*(radius*.59+wave);
   smokePixel(c,cx,cy,9+(i%3)*2,'#cab6c760');
   smokePixel(c,cx,cy-2,5+(i%2)*2,'#e5d0c6');
   if(i%3===0)smokePixel(c,cx-3,cy+4,3,'#a49dafbb');
 }
 c.restore();
}

function smokePoint(event){
 const rect=smokeView.getBoundingClientRect();
 return [(event.clientX-rect.left)*smokeView.width/rect.width,(event.clientY-rect.top)*smokeView.height/rect.height];
}
smokeLauncher.addEventListener('click',()=>{
 if(!smokingAllowed()||playerAsleep()||state.trail.length||state.freeTarget||dartFocus()||machineGame)return;
 smokeSession={room:state.room,node:state.node,points:[],drawing:false,ring:null};
 smokeStatus.textContent='Zieh mit Finger oder Maus einen Kreis.';
 smokePanel.hidden=false;
});
smokeView.addEventListener('pointerdown',event=>{
 if(!smokeSession||smokeSession.drawing||!event.isPrimary)return;
 smokeView.setPointerCapture(event.pointerId);
 smokeSession.drawing=true;
 smokeSession.points=[smokePoint(event)];
});
smokeView.addEventListener('pointermove',event=>{
 if(smokeSession?.drawing&&event.isPrimary)smokeSession.points.push(smokePoint(event));
});
smokeView.addEventListener('pointerup',event=>{
 if(!smokeSession?.drawing||!event.isPrimary)return;
 smokeSession.points.push(smokePoint(event));
 const score=smokeRingScore(smokeSession.points);
 noteHighScore('rauchringe',score);
 smokeSession.drawing=false;
 smokeSession.ring={at:performance.now()/1000,score};
 smokeStatus.textContent=score>=75?'Sauberer Ring! '+score+' von 100.':score>=40?'Der Kringel hält kurz. '+score+' von 100.':'Nur eine Wolke. '+score+' von 100.';
});
smokeView.addEventListener('pointercancel',()=>{if(smokeSession)smokeSession.drawing=false;});
document.querySelector('#smoke-game-close').addEventListener('click',closeSmokeGame);

const cornerNames={GastBraun:'Sabine',GastPflaume:'Karin'};
const flirtChoices=[
 [['Hi. Ist hier noch frei?',1,'Kommt drauf an. Hast du auch einen Namen?'],
  ['Werner sagt, ihr wartet auf mich.',-1,'Werner sagt viel, wenn der Abend lang ist.'],
  ['Was habt ihr da auf dem Deckel für einen Rekord?',1,'Den verraten wir erst, wenn du uns deinen sagst.']],
 [['Kennst du den Trick, mit dem man bei 301 trotzdem immer verliert?',1,'Spielst du etwa wie der Tim?'],
  ['Habt ihr gestern auch Akte X geguckt?',1,'Klar. Den Abspann lassen wir immer ganz laufen.'],
  ['Ich kann übrigens alles besser als die anderen hier.',-1,'Kannst du auch zuhören?']],
 [['Darf ich mich dazusetzen?',1,'Klar, rück dir einen Stuhl ran.'],
  ['Wollen wir mal eine Runde Dart spielen?',1,'Eine Runde geht. Aber du zählst mit.'],
  ['Ich lass euch wieder erzählen. Schönen Abend!',0,'Dir auch!']]
];
function offerCornerFlirt(name){
 if(!cornerGuestReachable())return;
 state.seat=state.node;
 talkAtTable(name,null,[['Mit '+cornerNames[name]+' flirten',()=>startCornerFlirt(name)]]);
}
function startCornerFlirt(name){
 if(!cornerGuestReachable())return;
 const t=performance.now()/1000;
 focusCornerFlirt(name,t);
 prepareRoomAudio();
 playRoomSound(state.late?'./lissy-kichern.wav':'./werner-lachen.wav');
 const jokes=['Hahaha! Die Flintenweiber haben Besuch!','Ha! Na, du Nabb, jetzt bist du bei den Flintenweibern gelandet!'];
 const joke=jokes[cornerFlirtCount++%jokes.length];
 if(state.late)showPubRemark('Lissy','Guck mal an, die haben Besuch.',t,5);
 else showPubRemark('Werner',joke,t,7);
 if(cornerInvitationReady(name)){offerCornerInvitation(name);return;}
 playCornerFlirt(name,0,0,'Na? Was führt dich an unseren Tisch?');
}
function playCornerFlirt(name,stage,score,line){
 if(!cornerGuestReachable())return;
 focusCornerFlirt(name,performance.now()/1000);
 const options=flirtChoices[stage].map(([words,points,reply])=>[words,()=>{
   if(!cornerGuestReachable())return;
   const next=score+socialGain(points);
   if(stage<2&&next>-2){playCornerFlirt(name,stage+1,next,reply);return;}
   const answer=points===0?reply:next>=2?reply:'Wir bleiben heute lieber unter uns. Schönen Abend dir!';
   speak(cornerNames[name],answer,points>0&&next>=2?[cornerRaceAction(name),['Zurück',endCornerFlirt]]:locationActions);
 }]);
 if(stage===0)options.push(cornerRaceAction(name));
 options.push(['Gespräch beenden',endCornerFlirt]);
 speak(cornerNames[name],line,options);
 actionsMenu.open=true;
}
function endCornerFlirt(){
 cornerFlirtFocus=null;
 if(state.node==='stools')bar();else visitCorner();
}
