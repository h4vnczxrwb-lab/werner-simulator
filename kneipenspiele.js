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
 const c=smokeCtx;
 c.fillStyle='#2b2330';c.fillRect(0,0,400,220);
 c.strokeStyle='#ae9692';c.lineWidth=2;c.setLineDash([4,7]);
 c.beginPath();c.arc(...ringCenter,ringRadius,0,Math.PI*2);c.stroke();c.setLineDash([]);
 if(smokeSession.drawing){
   c.strokeStyle='#f3e4d1';c.lineWidth=4;
   c.beginPath();
   for(const [i,[x,y]] of smokeSession.points.entries()){if(i===0)c.moveTo(x,y);else c.lineTo(x,y);}
   c.stroke();
 }
 if(smokeSession.ring){
   const {at,score}=smokeSession.ring;
   const age=t-at,duration=.4+score*.04;
   if(age<duration){
     const rise=age*15;
     c.globalAlpha=(1-age/duration)*.9;
     c.strokeStyle='#e8dcca';c.lineWidth=4;
     c.beginPath();c.ellipse(ringCenter[0],ringCenter[1]-rise,36+age*9,27+age*6,0,0,Math.PI*2);c.stroke();
     c.globalAlpha=1;
   }
 }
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
 speak(cornerNames[name],'Na, '+playerName()+'?',[['Mit '+cornerNames[name]+' flirten',()=>startCornerFlirt(name)],['Zurück',()=>state.node==='stools'?bar():visitCorner()]]);
 actionsMenu.open=true;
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
 playCornerFlirt(name,0,0,'Na? Was führt dich an unseren Tisch?');
}
function playCornerFlirt(name,stage,score,line){
 if(!cornerGuestReachable())return;
 focusCornerFlirt(name,performance.now()/1000);
 const options=flirtChoices[stage].map(([words,points,reply])=>[words,()=>{
   if(!cornerGuestReachable())return;
   const next=score+points;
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
