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
const heimwegLevels=[
 {name:'Beim Werner',sign:'WERNER',road:[[0,188],[228,197],[473,178],[702,166]],dogs:[[286,389]],
   checkpoints:[28,248,494],lamps:[58,255,484,735],goal:836},
 {name:'Die dunkle Dorfstraße',sign:'RIMHORN',road:[[0,167],[222,210],[492,146],[706,219]],dogs:[[262,393],[744,862]],
   checkpoints:[28,245,518,727],lamps:[50,269,541,756],goal:895},
 {name:'Hinter den Gärten',sign:'GÄRTEN',road:[[0,156],[220,162],[455,193],[720,170],[960,128]],dogs:[[259,339],[498,621],[754,862]],
   checkpoints:[28,245,480,745,985],lamps:[63,238,473,740,990],goal:1060},
 {name:'Am Ortsrand',sign:'ORTSRAND',road:[[0,142],[218,181],[477,150],[708,206],[997,157]],dogs:[[234,326],[496,605],[737,822],[1032,1118]],
   checkpoints:[28,244,499,732,1023],lamps:[36,268,523,756,1102],goal:1128},
 {name:'Bis zur Haustür',sign:'ZU HAUSE',road:[[0,136],[222,165],[475,161],[722,178],[985,193],[1268,126]],
   dogs:[[260,365],[512,602],[750,869],[1017,1118],[1289,1358]],checkpoints:[28,247,500,746,1011,1291],
   lamps:[72,290,555,799,1070,1364],goal:1370},
].map(stage=>({
 ...stage,
 gaps:stage.road.slice(1).map(([right],index)=>{
   const [start,width]=stage.road[index];
   return [start+width,right];
 }),
}));
const heimwegScoreBase=10000;
function heimwegScore(level){return heimwegScoreBase+level;}

const waldlichtKeys={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'rail',ArrowUp:'rail',KeyX:'light'};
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
 label('RIMHORNER HEIMWEG',x,254,'#eac48b',4.4);
}

function showWaldlichtStatus(message){
 const game=waldlicht;
 const title=game?'Level '+(game.level+1)+' · '+heimwegLevels[game.level].name+' · Herzen '+game.hearts+'/3':'';
 waldlichtStatus.textContent=title&&message?title+' · '+message:title||message;
}
function openWaldlicht(){
 if(state.room!=='ground'||state.node!=='waldlicht'||mustUseWc()||playerAsleep()||waldlichtPanel.open)return;
 waldlichtStart.hidden=false;
 showWaldlichtStatus('Fahr mit dem Treppenlift vom Werner heim. Klapp die Schiene an den Lücken aus und leuchte, wenn ein Hund kommt.');
 paintWaldlicht();
 waldlichtPanel.showModal();
}
function clearWaldlichtControls(){
 if(waldlicht)waldlicht.input.clear();
 for(const button of waldlichtControls)button.setAttribute('aria-pressed','false');
}
function closeWaldlicht(){
 clearWaldlichtControls();
 waldlicht=null;
 if(waldlichtPanel.open)waldlichtPanel.close();
}
function setHeimwegLevel(game,level){
 const stage=heimwegLevels[level];
 Object.assign(game,{level,x:28,vx:0,face:1,checkpoint:28,light:0,bridges:new Set(),blockedGap:-1,
   invincible:.8,intro:level===0?.35:.85,
   dogs:stage.dogs.map(([left,right],i)=>({left,right,x:i%2?left+18:right-15,face:i%2?1:-1,stunned:0}))});
 showWaldlichtStatus();
}
function startWaldlicht(){
 if(!waldlichtPanel.open||waldlicht?.running)return;
 if(!payArcadeCredit('waldlicht')){showWaldlichtStatus('Du brauchst 1 DM Bargeld.');return;}
 waldlicht={hearts:3,input:new Set(),running:true,clock:0,remainder:0,completed:0};
 setHeimwegLevel(waldlicht,0);
 waldlichtStart.hidden=true;
 waldlichtBoard.focus({preventScroll:true});
}
function finishWaldlicht(message){
 waldlicht.running=false;
 clearWaldlichtControls();
 showWaldlichtStatus(message);
 waldlichtStart.hidden=false;
 waldlichtStart.focus({preventScroll:true});
}
function waldlichtAction(action,active){
 const game=waldlicht;
 if(!game?.running)return;
 if(active&&!game.input.has(action)){
   if(action==='rail'&&!game.intro)extendHeimwegRail(game);
   if(action==='light'&&!game.light)game.light=.78;
 }
 if(active)game.input.add(action);
 else game.input.delete(action);
}
function extendHeimwegRail(game){
 const gap=heimwegLevels[game.level].gaps.findIndex(([left,right],index)=>
   !game.bridges.has(index)&&game.x>=left-34&&game.x<=right+34);
 if(gap<0)return;
 game.bridges.add(gap);
 game.blockedGap=-1;
 showWaldlichtStatus('Schiene eingerastet. Weiter geht’s!');
}
function heimwegRailY(x){
 return 170-18*(.5-.5*Math.cos(x*.012));
}
function hurtWaldlicht(game){
 game.hearts--;
 if(!game.hearts){
   finishWaldlicht(game.completed?'Level '+game.completed+' geschafft.':'Spiel vorbei. Du bist bis Level 1 gekommen.');
   return;
 }
 game.invincible=1.25;
 game.x=game.checkpoint;
 game.vx=0;
 game.blockedGap=-1;
 showWaldlichtStatus('Der Hund hat dich erwischt. Weiter ab der letzten Laterne.');
}
function stepWaldlicht(game,dt){
 game.clock+=dt;
 game.intro=Math.max(0,game.intro-dt);
 game.light=Math.max(0,game.light-dt);
 game.invincible=Math.max(0,game.invincible-dt);
 if(game.intro>0)return;
 const stage=heimwegLevels[game.level];
 const direction=Number(game.input.has('right'))-Number(game.input.has('left'));
 if(direction)game.face=direction;
 game.vx+=(direction*132-game.vx)*Math.min(1,dt*17);
 const nextX=Math.max(9,Math.min(stage.goal+12,game.x+game.vx*dt));
 const gap=stage.gaps.findIndex(([left,right],index)=>nextX>left&&nextX<right&&!game.bridges.has(index));
 if(gap>=0){
   game.x=stage.gaps[gap][game.vx>0?0:1];
   game.vx=0;
   if(game.blockedGap!==gap){
     game.blockedGap=gap;
     showWaldlichtStatus('Schienenlücke. Klapp das nächste Stück aus.');
   }
 }else{
   game.x=nextX;
   if(game.blockedGap>=0&&direction)game.blockedGap=-1;
 }
 game.checkpoint=stage.checkpoints.findLast(position=>position<=game.x)??28;
 for(const dog of game.dogs){
   dog.stunned=Math.max(0,dog.stunned-dt);
   const beam=(dog.x-game.x)*game.face;
   if(game.light>.12&&beam>=-5&&beam<=69)dog.stunned=Math.max(dog.stunned,1.10);
   if(dog.stunned)continue;
   const near=Math.abs(game.x-dog.x);
   const spotting=near<43&&(game.x-dog.x)*dog.face>0;
   dog.x+=dog.face*(32+game.level*8+(spotting?26:0))*dt;
   if(dog.x<=dog.left||dog.x>=dog.right){
     dog.x=Math.max(dog.left,Math.min(dog.right,dog.x));
     dog.face*=-1;
   }
   if(!game.invincible&&Math.abs(game.x-dog.x)<12){
     hurtWaldlicht(game);
     if(!game.running)return;
   }
 }
 if(game.x>=stage.goal){
   game.completed=game.level+1;
   noteHighScore('waldlicht',heimwegScore(game.completed));
   if(game.completed<heimwegLevels.length){
     game.hearts=Math.min(3,game.hearts+1);
     setHeimwegLevel(game,game.completed);
   }
   else{
     rankVictory();
     finishWaldlicht('Zu Hause! Alle '+game.completed+' Level geschafft.');
   }
 }
}

function drawHeimwegRail(rect,start,end,camera,added=false){
 const left=Math.max(start,Math.floor(camera)-4),right=Math.min(end,Math.ceil(camera)+364);
 for(let x=left;x<right;x+=2){
   const y=heimwegRailY(x);
   rect(x,y,2,4,added?'#92705f':'#474455');
   rect(x,y,2,1,added?'#edc589':'#a7a5aa');
   if(x%12<2)rect(x,y+3,2,173-y,'#494353');
 }
}
function drawHeimwegLift(rect,x,y,face,rider){
 rect(x-9,y-4,17,5,'#292736');
 rect(x-7,y-3,13,2,'#ac805e');
 rect(x-face*7-1,y-20,3,14,'#5b3e40');
 rect(x-7,y-9,13,3,'#b17f65');
 rect(x+face*6-2,y-5,6,2,'#867076');
 if(!rider)return;
 rect(x-4,y-17,8,8,'#a6645a');
 rect(x-3,y-9,8,3,'#4e5474');
 rect(x+face*4-1,y-8,3,4,'#4e5474');
 rect(x+face*5-1,y-5,4,2,'#222336');
 rect(x-face*3-1,y-22,7,5,'#ebb07c');
 rect(x-5,y-25,10,4,'#46578d');
 rect(x-6,y-22,12,2,'#7182af');
 rect(x+face*2,y-15,5,2,'#c89b68');
 rect(x+face*6-1,y-16,3,3,'#f7cd79');
}

function paintWaldlicht(){
 const g=waldlichtCtx,game=waldlicht;
 const level=game?.level??0,stage=heimwegLevels[level];
 const camera=Math.max(0,Math.min(stage.goal-307,(game?.x??28)-132));
 const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),w,h);};
 const sky=g.createLinearGradient(0,0,0,173);
 sky.addColorStop(0,'#141a32');sky.addColorStop(1,'#4e4256');
 rect(0,0,360,200,sky);
 for(const [x,y] of [[32,22],[69,43],[127,19],[152,37],[267,29],[314,51],[337,26]])rect(x,y,1,1,'#dfc9a7');
 pinballDisc(g,278-camera*.05,39,12,'#e4c78d');
 for(let i=0;i<17;i++){
   const x=i*45-55-camera*.18;
   const height=26+(i*19+level*13)%65;
   pinballPath(g,[[x-46,155],[x,143-height],[x+52,155]],i%2?'#283449':'#35374b');
 }
 for(let i=0;i<29;i++){
   const x=i*46-70-camera*.48;
   if(x<-54||x>410)continue;
   const y=114-((i*19+level*11)%23),width=31+i%3*9;
   const house=level<2||((i+level)%4)<2;
   if(house){
     rect(x,y,width,58,i%2?'#333347':'#393244');
     pinballPath(g,[[x-5,y+2],[x+width*.48,y-18],[x+width+4,y+2]],'#23283b');
     rect(x+8,y+13,5,7,i%3?'#6c534a':'#d7a262');
     rect(x+width-12,y+13,5,7,i%2?'#62504c':'#9e7c56');
     rect(x+width*.50,y+30,8,19,'#222337');
   }else{
     rect(x+12,y+14,6,54,'#26293b');
     pinballPath(g,[[x-4,y+33],[x+14,y-11],[x+33,y+33]],'#292e40');
   }
 }
 g.save();g.translate(-Math.round(camera),0);
 for(const [x,width] of stage.road){
   if(x+width<camera||x>camera+360)continue;
   rect(x,173,width,27,'#373447');
   rect(x,173,width,3,'#807170');
   rect(x,177,width,2,'#514c5d');
   for(let j=12;j<width-10;j+=24)rect(x+j,184,9,1,'#79716a');
   rect(x,177,3,23,'#262436');
   rect(x+width-3,177,3,23,'#262436');
 }
 for(const x of stage.lamps){
   if(x<camera-45||x>camera+405)continue;
   const glow=g.createRadialGradient(x,135,2,x,135,53);
   glow.addColorStop(0,'#e1ab592b');glow.addColorStop(1,'#d58d4300');
   rect(x-53,82,106,108,glow);
   rect(x-1,132,2,41,'#282638');rect(x-4,171,8,2,'#282638');
   rect(x-6,130,12,3,'#342b35');
   rect(x-3,133,6,3,'#e8b871');
 }
 g.font='bold 6px monospace';g.textAlign='center';g.fillStyle='#ddc49b';
 g.fillText(stage.sign,49,121);
 const end=stage.goal+3;
 rect(end-10,149,20,24,'#514050');
 rect(end-13,147,26,3,'#996c56');
 rect(end-5,153,10,20,'#a67144');
 rect(end+2,162,2,2,'#f1cd86');
 for(const dog of game?.dogs??[]){
   const {x,face,stunned}=dog;
   const stride=stunned?0:Math.round(Math.sin(game.clock*16+x)*3);
   const coat=stunned?'#66647a':'#96664d';
   rect(x-8,161,13,7,coat);
   rect(x+face*5-3,158,8,6,coat);
   rect(x+face*4-1,155,3,4,'#65464b');
   rect(x-face*9-1,158,4,2,coat);
   rect(x-6+stride,167,2,5,'#5f4550');rect(x+3-stride,166,2,6,'#5f4550');
   rect(x+face*8,159,1,1,'#edc28a');
 }
 for(const [x,width] of stage.road)drawHeimwegRail(rect,x,x+width,camera);
 for(const [i,[left,right]] of stage.gaps.entries()){
   if(right<camera||left>camera+360)continue;
   if(game?.bridges.has(i))drawHeimwegRail(rect,left,right,camera,true);
   else{
     rect(left-2,heimwegRailY(left)-1,3,5,'#c8835f');
     rect(right,heimwegRailY(right)-1,3,5,'#c8835f');
   }
 }
 const {x,face}=game??{x:28,face:1};
 const y=heimwegRailY(x);
 if(game?.light){
   const beam=g.createLinearGradient(x,y-14,x+face*105,y-14);
   beam.addColorStop(0,'#ffe1a477');beam.addColorStop(1,'#ffe1a400');
   pinballPath(g,[[x+face*5,y-14],[x+face*106,y-34],[x+face*106,y+16]],beam);
 }
 drawHeimwegLift(rect,x,y,face,!game?.invincible||Math.floor(game.clock*13)%2===0);
 g.restore();
 if(game?.intro>0&&level>0){
   rect(85,57,190,42,'#17192ae8');
   g.textAlign='center';g.font='bold 12px monospace';g.fillStyle='#f6d79d';
   g.fillText('LEVEL '+(level+1),180,74);
   g.font='8px monospace';g.fillText(stage.name,180,90);
 }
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
