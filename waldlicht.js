'use strict';

const arcadeCredit=100;

function payArcadeCredit(at){
 if(cashAvailable()<arcadeCredit)return false;
 changeCash(-arcadeCredit,at);
 storeLedger();
 return true;
}

const waldlichtPanel=document.querySelector('#waldlicht');
const waldlichtBoard=document.querySelector('#waldlicht-board');
const waldlichtCtx=waldlichtBoard.getContext('2d');
const waldlichtStatus=document.querySelector('#waldlicht-status');
const waldlichtStart=document.querySelector('#waldlicht-start');
const waldlichtControls=[...waldlichtPanel.querySelectorAll('[data-waldlicht]')];
const waldlichtPlatforms=[
 [0,184,174],[224,204,174],[469,147,174],[660,218,174],
 [98,60,130],[300,83,130],[521,75,129],[690,70,131],
];
const waldlichtEmbers=[[134,116],[354,116],[569,115]];
const waldlichtPatrols=[[71,164],[248,410],[489,608],[692,811]];
const waldlichtCheckpoints=[28,234,480,671];
const waldlichtKeys={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'jump',ArrowUp:'jump',KeyX:'light'};
let waldlicht=null;

function drawWaldlichtCabinet(t){
 const x=nodes.waldlicht[0];
 oval(x,299,14,2,'#382d39');
 box(x-11,257,22,41,'#29212c');box(x-10,258,20,39,'#75445a');
 box(x-9,260,18,4,'#ce9270');box(x-7,261,14,1,'#ffe7a7');
 box(x-8,266,16,12,'#201c2b');box(x-7,267,14,10,'#3b3e50');
 line([[x-6,275],[x-3,270],[x+1,275],[x+4,270],[x+7,275]],'#66817e');
 box(x,271,2,3,Math.floor(t*4)%2?'#f8ce81':'#c38366');
 box(x-11,280,22,4,'#4e324b');box(x-9,280,18,1,'#b47677');
 box(x-5,278,1,3,'#9b9091');box(x-6,277,3,2,'#cb6d72');box(x+4,281,3,1,'#edc586');
 box(x-5,287,8,7,'#332832');box(x-3,288,4,1,'#bb9181');
 label('WALDLICHT',x,254,'#eac48b',5.5);
}

function showWaldlichtStatus(message){
 const stateText=waldlicht ? 'Herzen '+waldlicht.hearts+'/3 · Funken '+waldlicht.embers.size+'/3' : '';
 waldlichtStatus.textContent=message?(stateText?stateText+' · '+message:message):stateText;
}

function openWaldlicht(){
 if(state.room!=='ground'||state.node!=='waldlicht'||mustUseWc()||playerAsleep()||waldlichtPanel.open)return;
 waldlichtStart.hidden=false;
 showWaldlichtStatus('Sammle drei Funken und öffne das Waldtor.');
 paintWaldlicht();
 waldlichtPanel.showModal();
}

function clearWaldlichtControls(){
 if(waldlicht)waldlicht.input=new Set();
 for(const button of waldlichtControls)button.setAttribute('aria-pressed','false');
}

function closeWaldlicht(){
 clearWaldlichtControls();
 waldlicht=null;
 if(waldlichtPanel.open)waldlichtPanel.close();
}

function startWaldlicht(){
 if(!waldlichtPanel.open||waldlicht?.running)return;
 if(!payArcadeCredit('waldlicht')){showWaldlichtStatus('Du brauchst 1 DM Bargeld.');return;}
 const monsters=waldlichtPatrols.map(([left,right],i)=>({left,right,x:left+18,face:i%2?-1:1,stunned:0}));
 waldlicht={x:28,y:174,vx:0,vy:0,face:1,grounded:true,hearts:3,
   embers:new Set(),input:new Set(),monsters,running:true,invincible:0,light:0,clock:0,remainder:0};
 waldlichtStart.hidden=true;
 showWaldlichtStatus();
 waldlichtBoard.focus();
}

function finishWaldlicht(message){
 waldlicht.running=false;
 clearWaldlichtControls();
 showWaldlichtStatus(message);
 waldlichtStart.hidden=false;
 waldlichtStart.focus();
}

function waldlichtAction(action,active){
 const game=waldlicht;
 if(!game?.running)return;
 if(active&&!game.input.has(action)){
   if(action==='jump'&&game.grounded){game.vy=-315;game.grounded=false;}
   if(action==='light'&&!game.light){
     game.light=.32;
     for(const monster of game.monsters){
       const dx=(monster.x-game.x)*game.face;
       if(dx>=-4&&dx<=37&&Math.abs(game.y-174)<29)monster.stunned=2.2;
     }
   }
 }
 if(active)game.input.add(action);
 else game.input.delete(action);
}

function hurtWaldlicht(game,fallen){
 game.hearts--;
 if(!game.hearts){finishWaldlicht('Spiel vorbei.');return;}
 game.invincible=1.15;
 if(fallen){
   game.x=waldlichtCheckpoints.findLast(x=>x<=game.x)??28;
   game.y=174;game.vx=0;game.vy=0;
 }else{
   game.vx=-game.face*120;
   game.vy=-158;
 }
 showWaldlichtStatus();
}

function stepWaldlicht(game,dt){
 game.clock+=dt;
 game.light=Math.max(0,game.light-dt);
 game.invincible=Math.max(0,game.invincible-dt);
 const direction=Number(game.input.has('right'))-Number(game.input.has('left'));
 if(direction)game.face=direction;
 game.vx+=(direction*126-game.vx)*Math.min(1,dt*15);
 game.x=Math.max(9,Math.min(869,game.x+game.vx*dt));
 const before=game.y;
 game.vy+=780*dt;
 game.y+=game.vy*dt;
 game.grounded=false;
 for(const [x,width,y] of waldlichtPlatforms){
   if(game.x+5<=x||game.x-5>=x+width||before>y||game.y<y)continue;
   game.y=y;game.vy=0;game.grounded=true;
   break;
 }
 if(game.y>212){hurtWaldlicht(game,true);return;}
 for(const [i,[x,y]] of waldlichtEmbers.entries()){
   if(!game.embers.has(i)&&Math.abs(game.x-x)<12&&Math.abs(game.y-10-y)<13){
     game.embers.add(i);
     showWaldlichtStatus();
   }
 }
 for(const monster of game.monsters){
   monster.stunned=Math.max(0,monster.stunned-dt);
   if(monster.stunned)continue;
   monster.x+=monster.face*33*dt;
   if(monster.x<monster.left||monster.x>monster.right)monster.face*=-1;
   if(!game.invincible&&Math.abs(game.x-monster.x)<13&&game.y>163)hurtWaldlicht(game,false);
   if(!game.running)return;
 }
 if(game.x>837&&game.y>=153){
   if(game.embers.size===3){
     rankVictory('waldlicht');
     finishWaldlicht('Geschafft! Das Waldtor leuchtet wieder.');
   }
   else if(game.x<=840)showWaldlichtStatus('Das Tor braucht alle drei Funken.');
 }
}

function paintWaldlicht(){
 const g=waldlichtCtx,game=waldlicht;
 const camera=game?Math.max(0,Math.min(518,game.x-135)):0;
 const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),w,h);};
 const sky=g.createLinearGradient(0,0,0,170);
 sky.addColorStop(0,'#1c203b');sky.addColorStop(1,'#51435d');
 rect(0,0,360,200,sky);
 for(const [x,y] of [[32,22],[69,43],[127,19],[152,37],[267,29],[314,51],[337,26]]){
   rect(x,y,1,1,'#d7c09a');
 }
 pinballDisc(g,235-camera*.08,43,15,'#edc996');
 for(let i=0;i<17;i++){
   const x=i*39-48-camera*.28;
   const height=26+(i*19)%72;
   pinballPath(g,[[x-31,175],[x,154-height],[x+33,175]],i%2?'#2d3e50':'#34465b');
 }
 for(let i=0;i<21;i++){
   const x=i*37-54-camera*.50;
   const y=151-(i*17)%65;
   rect(x-2,y+22,4,35,'#253349');
   for(let j=0;j<3;j++)pinballPath(g,[[x-11-j*3,y+22+j*11],[x,y+j*10],[x+11+j*3,y+22+j*11]],'#253349');
 }
 g.save();g.translate(-Math.round(camera),0);
 for(const [x,width,y] of waldlichtPlatforms){
   if(x+width<camera||x>camera+360)continue;
   rect(x,y,width,y===174?27:13,'#504657');rect(x,y,width,4,'#86a390');
   rect(x,y+4,width,3,'#5b756e');
   for(let j=3;j<width-3;j+=12)rect(x+j,y+8+(j%3)*3,7,2,'#68596c');
 }
 for(const [i,[x,y]] of waldlichtEmbers.entries()){
   if(game?.embers.has(i))continue;
   const pulse=game?Math.sin(game.clock*5+i)*2:0;
   pinballDisc(g,x,y+pulse,9,'#f8b45730');
   pinballPath(g,[[x,y-6+pulse],[x+4,y+pulse],[x,y+5+pulse],[x-4,y+pulse]],'#f7b762');
   rect(x-1,y-2+pulse,2,4,'#fff0ae');
 }
 rect(834,142,24,32,'#332c42');rect(837,136,18,4,'#ba9274');
 rect(834,141,3,32,'#b28574');rect(855,141,3,32,'#b28574');
 rect(840,146,12,25,game?.embers.size===3?'#dca969':'#5f485d');
 for(const monster of game?.monsters??[]){
   const x=monster.x,bob=monster.stunned?0:Math.sin(game.clock*8+x)*1.5;
   rect(x-6,164+bob,12,9,monster.stunned?'#6d8797':'#9a697e');
   rect(x-4,161+bob,8,4,monster.stunned?'#aab8bf':'#c89291');
   rect(x-3,165+bob,2,2,'#ffe8b1');rect(x+2,165+bob,2,2,'#ffe8b1');
 }
 const {x,y,face}=game??{x:28,y:174,face:1};
 if(!game?.invincible||Math.floor(game.clock*12)%2===0){
   const stride=game?.grounded&&Math.abs(game.vx)>10?Math.round(Math.sin(game.clock*18)*2):0;
   rect(x-5,y-3-stride,4,3,'#272638');rect(x+1,y-3+stride,4,3,'#272638');
   rect(x-5,y-13,10,10,'#cc775d');rect(x-face*4,y-15,7,4,'#ebb07c');
   rect(x-5,y-19,9,5,'#435593');rect(x-6,y-16,12,2,'#7182af');
   rect(x+face*4,y-11,2,7,'#bd9869');rect(x+face*6-1,y-13,3,4,'#f7cd79');
 }
 if(game?.light){
   const glow=g.createRadialGradient(x+face*10,y-12,1,x+face*15,y-12,31);
   glow.addColorStop(0,'#fff4a8cc');glow.addColorStop(1,'#eab85500');
   rect(x-22,y-45,54,55,glow);
 }
 g.restore();
}

function advanceWaldlicht(dt){
 const game=waldlicht;
 if(!waldlichtPanel.open||!game?.running)return;
 const step=1/120;
 game.remainder+=Math.min(.06,dt);
 while(game.remainder>=step&&game.running){
   game.remainder-=step;
   stepWaldlicht(game,step);
 }
 paintWaldlicht();
}

waldlichtStart.addEventListener('click',startWaldlicht);
document.querySelector('#waldlicht-close').addEventListener('click',closeWaldlicht);
waldlichtPanel.addEventListener('cancel',event=>{event.preventDefault();closeWaldlicht();});
waldlichtPanel.addEventListener('keydown',event=>{
 const action=waldlichtKeys[event.code];
 if(!action||!waldlicht?.running||event.code==='Space'&&event.target.closest('button'))return;
 event.preventDefault();
 waldlichtAction(action,true);
});
window.addEventListener('keyup',event=>{
 if(waldlichtPanel.open&&waldlichtKeys[event.code])waldlichtAction(waldlichtKeys[event.code],false);
});
window.addEventListener('blur',clearWaldlichtControls);
waldlichtControls.forEach(button=>{
 const action=button.dataset.waldlicht;
 button.addEventListener('pointerdown',event=>{
   button.setPointerCapture(event.pointerId);
   button.setAttribute('aria-pressed','true');
   waldlichtAction(action,true);
 });
 button.addEventListener('lostpointercapture',()=>{
   button.setAttribute('aria-pressed','false');
   waldlichtAction(action,false);
 });
 button.addEventListener('click',event=>{
   if(event.detail!==0)return;
   waldlichtAction(action,true);
   window.setTimeout(()=>waldlichtAction(action,false),150);
 });
});
