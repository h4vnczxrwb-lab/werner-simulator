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
const waldlichtDistance=document.querySelector('#waldlicht-distance');
const waldlichtBattery=document.querySelector('#waldlicht-battery');
const waldlichtStatus=document.querySelector('#waldlicht-status');
const waldlichtMusicButton=document.querySelector('#waldlicht-music');
const waldlichtMusic=new Audio();
waldlichtMusic.loop=true;
waldlichtMusic.volume=.46;
let waldlichtMusicWanted=null;
const waldlichtStart=document.querySelector('#waldlicht-start');
const waldlichtControls=[...waldlichtPanel.querySelectorAll('[data-waldlicht]')];
const heimwegLevels=[
 {name:'Beim Werner',sign:'WERNER',dogs:[[286,389]],stations:[28,248,494],lamps:[735],goal:836,elleg:117,
   calls:[[174,'Merle','Hooolger …'],[684,'Petra','Maaaarkuuuuuss …']],pits:[[550,582]]},
 {name:'Die dunkle Dorfstraße',sign:'RIMHORN',dogs:[[262,393],[744,862]],stations:[28,245,518],lamps:[727],goal:895,
   calls:[[159,'Kais Oma','Kaiiiiiii …'],[690,'Lupita','Raymuuuuuuundoooo …']],humps:[593],car:430},
 {name:'Hinter den Gärten',sign:'GÄRTEN',dogs:[[259,339],[498,621],[754,862]],stations:[28,245,709,985],lamps:[480],goal:1060,
   calls:[[160,'Lotte','Michaeeeeeeel …'],[922,'Leo','Tim? …']],boars:[428]},
 {name:'Am Ortsrand',sign:'ORTSRAND',dogs:[[234,326],[496,605],[737,822],[1032,1118]],stations:[28,212,665,1003],lamps:[477,900],goal:1128,
   calls:[[163,'Ronny','Paddrigg? Manuel? …']],boars:[900],pits:[[391,425]]},
 {name:'Bis zur Haustür',sign:'ZU HAUSE',dogs:[[260,365],[512,602],[750,869],[1017,1118],[1289,1358]],
   stations:[28,228,685,978,1237],lamps:[504,1164],goal:1370,
   calls:[[907,'Gerd','Tobias? Kommst du endlich heim?']],pits:[[416,450]],humps:[655],boars:[1180]},
];
const heimwegTails=[
 {length:418,stations:[45,246],lamps:[131,342],dogs:[[162,224]],pits:[[284,318]]},
 {length:474,stations:[43,268],lamps:[151,381],dogs:[[311,367]],humps:[165]},
 {length:440,stations:[41,270],lamps:[142,366],dogs:[[321,384]],boars:[203]},
];
const heimwegMaxHearts=5;

function makeHeimwegStage(level){
 const lap=Math.floor(level/heimwegLevels.length);
 const slot=level%heimwegLevels.length;
 const course=heimwegLevels[(slot+lap)%heimwegLevels.length];
 const tail=heimwegTails[(slot+lap*2)%heimwegTails.length];
 const start=course.goal;
 return {
   ...course,lap,difficulty:slot+Math.min(lap,3),goal:start+tail.length,
   stations:[...course.stations,...tail.stations.map(x=>start+x)],
   lamps:[...course.lamps,...tail.lamps.map(x=>start+x)],
   dogs:[...course.dogs,...tail.dogs.map(pair=>pair.map(x=>start+x))],
   pits:[...(course.pits??[]),...(tail.pits??[]).map(pair=>pair.map(x=>start+x))],
   humps:[...(course.humps??[]),...(tail.humps??[]).map(x=>start+x)],
   boars:[...(course.boars??[]),...(tail.boars??[]).map(x=>start+x)],
 };
}

const heimwegManu=new Image();
heimwegManu.src='./manu-portrait.png';
const heimwegElleg=new Image();
heimwegElleg.src='./elleg-sleep.png';
const heimwegJumpTime=.67;
const heimwegHumpLength=42;
const heimwegBoarTime=1.42;
const heimwegScoreBase=10000;
const heimwegBeamRange=75;
const heimwegBattery=1.55;
const heimwegChargeRange=16;
function heimwegScore(level){return heimwegScoreBase+level;}

const waldlichtKeys={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'light',KeyX:'light',ArrowUp:'jump',KeyJ:'jump',KeyB:'boost'};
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
 const title=game?'Level '+(game.level+1)+' · '+game.stage.name+' · Leben '+game.hearts+'/'+heimwegMaxHearts:'';
 waldlichtStatus.textContent=title&&message?title+' · '+message:title||message;
 waldlichtDistance.hidden=!game;
 waldlichtBattery.parentElement.hidden=!game;
}
function waldlichtMusicPlaying(){
 return Boolean(waldlicht?.running&&!waldlichtMusic.paused);
}
function syncWaldlichtMusic(){
 const enabled=(waldlichtMusicWanted??gameMusicWanted)&&!externalGameMusic;
 waldlichtMusicButton.textContent=enabled?'Spielmusik aus':'Spielmusik an';
 waldlichtMusicButton.setAttribute('aria-pressed',String(enabled));
 if(!enabled||!waldlicht?.running){
   waldlichtMusic.pause();
   return;
 }
 if(!waldlichtMusic.getAttribute('src'))waldlichtMusic.src=roomSoundUrl('./heimweg-musik.mp3');
 waldlichtMusic.play().catch(()=>{
   if(!waldlicht?.running)return;
   waldlichtMusicButton.textContent='Spielmusik starten';
   waldlichtMusicButton.setAttribute('aria-pressed','false');
 });
}
function openWaldlicht(){
 if(state.room!=='ground'||state.node!=='waldlicht'||mustUseWc()||playerAsleep()||waldlichtPanel.open)return;
 waldlichtStart.hidden=false;
 syncWaldlichtMusic();
 showWaldlichtStatus('Fünf Leben. Fahr mit dem Treppenlift so weit du kommst. Halte die Lampe kurz auf Hunde. Nimm bei großen Hunden den Finger vom Fahrknopf. Halte am goldenen Ladezeichen zum Laden. Spring über Löcher und tippe am Buckel schnell auf „Schub“.');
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
 waldlichtMusic.pause();
 if(waldlichtPanel.open)waldlichtPanel.close();
}
function setHeimwegLevel(game,level){
 const stage=makeHeimwegStage(level);
 Object.assign(game,{level,stage,x:28,vx:0,face:1,checkpoint:28,light:false,battery:heimwegBattery,charging:false,
   invincible:.8,intro:level===0?.35:.85,jump:0,push:0,climb:null,warning:null,
   calls:new Set(),bubble:null,manuLaughAt:null,boars:(stage.boars??[]).map(x=>({x,start:null})),
   dogs:stage.dogs.map(([left,right],i)=>({left,right,x:i%2?left+18:right-15,face:i%2?1:-1,stunned:0,glare:0,big:level>0&&i%2===1}))});
 waldlichtDistance.max=stage.goal;
 waldlichtDistance.value=game.x;
 waldlichtBattery.max=heimwegBattery;
 waldlichtBattery.value=game.battery;
 showWaldlichtStatus();
}
function startWaldlicht(){
 if(!waldlichtPanel.open||waldlicht?.running)return;
 if(!payArcadeCredit('waldlicht')){showWaldlichtStatus('Du brauchst 1 DM Bargeld.');return;}
 waldlicht={hearts:heimwegMaxHearts,input:new Map(),running:true,clock:0,remainder:0,completed:0};
 prepareRoomAudio();
 setHeimwegLevel(waldlicht,0);
 waldlichtStart.hidden=true;
 if(waldlichtMusic.readyState)waldlichtMusic.currentTime=0;
 syncWaldlichtMusic();
 waldlichtBoard.focus({preventScroll:true});
}
function finishWaldlicht(message){
 waldlicht.running=false;
 waldlichtMusic.pause();
 waldlicht.light=false;
 clearWaldlichtControls();
 showWaldlichtStatus(message);
 waldlichtStart.hidden=false;
 waldlichtStart.focus({preventScroll:true});
}
function waldlichtAction(action,source,active){
 const game=waldlicht;
 if(!game?.running)return;
 const firstPress=active&&!game.input.has(source);
 if(active)game.input.set(source,action);
 else game.input.delete(source);
 if(firstPress&&!game.intro)actOnHeimweg(game,action);
 const held=[...game.input.values()].includes(action);
 const button=waldlichtControls.find(control=>control.dataset.waldlicht===action);
 button?.setAttribute('aria-pressed',String(held));
}
function actOnHeimweg(game,action){
 if(action==='jump'&&!game.jump&&!game.climb){
   game.jump=heimwegJumpTime;
 }
 if(action!=='boost'||game.jump||game.climb)return;
 const hump=game.stage.humps.find(x=>Math.abs(x-game.x)<12||Math.abs(x+heimwegHumpLength-game.x)<12);
 if(hump===undefined)return;
 game.push=Math.min(1,game.push+.28);
 if(game.push===1){
   const fromLeft=game.x<hump+heimwegHumpLength/2;
   game.climb={from:game.x,to:fromLeft?hump+heimwegHumpLength+5:hump-5,start:game.clock};
   game.push=0;
   showWaldlichtStatus('Über den Buckel geschafft!');
 }
}
function heimwegRailHeight(stage,x){
 const hump=(stage.humps??[]).find(left=>x>left&&x<left+heimwegHumpLength);
 return heimwegRailY(x)-(hump===undefined?0:Math.sin(Math.PI*(x-hump)/heimwegHumpLength)*13);
}
function warnHeimweg(game,key,message){
 if(game.warning===key)return;
 game.warning=key;
 showWaldlichtStatus(message);
}
function stepHeimwegObstacles(game,stage,previous){
 for(const [left,right] of stage.pits??[]){
   if(Math.abs(game.x-left)<48||Math.abs(game.x-right)<38)warnHeimweg(game,left,'Loch voraus. Beim Fahren springen!');
   if(game.x>left+2&&game.x<right-2&&!game.jump){
     hurtWaldlicht(game,'Im Loch gelandet.');
     return true;
   }
 }
 for(const boar of game.boars){
   if(boar.start===null&&Math.abs(game.x-boar.x)<78){
     boar.start=game.clock;
     warnHeimweg(game,boar.x,'Wildschwein kreuzt! Fahrknopf loslassen und warten.');
   }
   if(boar.start===null)continue;
   const age=game.clock-boar.start;
   if(age>.38&&age<1.02&&Math.abs(game.x-boar.x)<19&&!game.invincible){
     hurtWaldlicht(game,'Das Wildschwein hat dich erwischt.');
     return true;
   }
   if(age>=heimwegBoarTime&&age<heimwegBoarTime+.025&&Math.abs(game.x-boar.x)<100){
     showWaldlichtStatus('Das Wildschwein ist durch. Weiter!');
   }
 }
 for(const [x,name,line] of stage.calls){
   if(game.calls.has(x)||Math.min(previous,game.x)>x||Math.max(previous,game.x)<x)continue;
   game.calls.add(x);
   game.bubble={x,name,line,until:game.clock+2.55};
 }
 if(stage.car&&Math.abs(game.x-stage.car)<67&&!game.calls.has(stage.car)){
   game.calls.add(stage.car);
   game.manuLaughAt=game.clock;
   game.bubble={x:stage.car-62,name:'Manu',line:'HAHAHA! Sascha, die Lampe hab ich noch!',until:game.clock+3.1};
   playRoomSound('./manu-arcade-lachen.wav',0,1.45);
 }
 if(stage.elleg&&Math.abs(game.x-stage.elleg)<78&&!game.calls.has(stage.elleg)){
   game.calls.add(stage.elleg);
   game.bubble={x:stage.elleg,name:'Elleg',line:'… ich lieg noch gut.',until:game.clock+2.55};
 }
 return false;
}
function heimwegRailY(x){
 return 170-18*(.5-.5*Math.cos(x*.012));
}
function hurtWaldlicht(game,reason){
 game.hearts--;
 if(!game.hearts){
   finishWaldlicht(game.completed?'Keine Leben mehr. Level '+game.completed+' geschafft.':'Keine Leben mehr. Du bist bis Level 1 gekommen.');
   return;
 }
 game.invincible=1.25;
 game.x=game.checkpoint;
 game.vx=0;
 game.battery=heimwegBattery;
 game.light=false;
 game.charging=false;
 game.jump=0;
 game.push=0;
 game.climb=null;
 showWaldlichtStatus(reason+' Weiter ab der letzten Laterne.');
}
function stepWaldlicht(game,dt){
 game.clock+=dt;
 game.intro=Math.max(0,game.intro-dt);
 game.invincible=Math.max(0,game.invincible-dt);
 game.jump=Math.max(0,game.jump-dt);
 game.push=Math.max(0,game.push-dt*.72);
 if(game.intro>0)return;
 const stage=game.stage;
 const inputs=[...game.input.values()];
 const direction=Number(inputs.includes('right'))-Number(inputs.includes('left'));
 if(direction)game.face=direction;
 const previous=game.x;
 if(game.climb){
   const progress=limit((game.clock-game.climb.start)/.48);
   game.x=game.climb.from+(game.climb.to-game.climb.from)*progress;
   game.vx=0;
   if(progress===1)game.climb=null;
 }else{
   if(direction||!game.jump)game.vx+=(direction*132-game.vx)*Math.min(1,dt*17);
   game.x=Math.max(9,Math.min(stage.goal+12,game.x+game.vx*dt));
   for(const left of stage.humps??[]){
     const right=left+heimwegHumpLength;
     if(previous<=left&&game.x>left||previous>=right&&game.x<right){
       game.x=previous<=left?left:right;
       game.vx=0;
       warnHeimweg(game,left,'Buckel! Tipp schnell mehrmals auf „Schub“.');
     }
   }
 }
 if(stepHeimwegObstacles(game,stage,previous))return;

 const station=stage.stations.find(position=>Math.abs(position-game.x)<=heimwegChargeRange);
 if(station!==undefined)game.checkpoint=station;
 const oldBattery=game.battery;
 const lightRequested=inputs.includes('light');
 game.light=lightRequested&&game.battery>0;
 if(game.light){
   game.battery=Math.max(0,game.battery-dt);
   if(!game.battery)showWaldlichtStatus('Akku leer. Halt am goldenen Ladezeichen und lass die Lampe los.');
 }
 const charging=station!==undefined&&!direction&&Math.abs(game.vx)<13&&!lightRequested&&game.battery<heimwegBattery;
 if(charging){
   game.battery=Math.min(heimwegBattery,game.battery+1.25*dt);
   if(!game.charging)showWaldlichtStatus('Akku lädt …');
   if(oldBattery<heimwegBattery&&game.battery===heimwegBattery)showWaldlichtStatus('Akku voll. Weiter geht’s!');
 }
 game.charging=charging;
 waldlichtDistance.value=game.x;
 waldlichtBattery.value=game.battery;

 for(const dog of game.dogs){
   dog.stunned=Math.max(0,dog.stunned-dt);
   if(dog.stunned)continue;
   const beam=(dog.x-game.x)*game.face;
   const lit=game.light&&beam>=-4&&beam<=heimwegBeamRange;
   dog.glare=Math.max(0,dog.glare+(lit?dt:-dt*2));
   if(dog.glare>=(dog.big?.52:.17)){
     dog.stunned=dog.big?1.18:.95;
     dog.glare=0;
     showWaldlichtStatus('Der Hund hält inne. Fahr vorbei!');
     continue;
   }
   const near=Math.abs(game.x-dog.x);
   const spotting=near<43&&(game.x-dog.x)*dog.face>0;
   if(!lit){
     dog.x+=dog.face*(32+stage.difficulty*8+(spotting?26:0))*dt;
     if(dog.x<=dog.left||dog.x>=dog.right){
       dog.x=Math.max(dog.left,Math.min(dog.right,dog.x));
       dog.face*=-1;
     }
   }
   if(!game.invincible&&station===undefined&&Math.abs(game.x-dog.x)<12){
     hurtWaldlicht(game,'Der Hund hat dich erwischt.');
     if(!game.running)return;
   }
 }
 if(game.x>=stage.goal){
   game.completed=game.level+1;
   noteHighScore('waldlicht',heimwegScore(game.completed));
   if(game.completed===heimwegLevels.length)rankVictory();
   setHeimwegLevel(game,game.completed);
   if(game.stage.lap>0&&game.level%heimwegLevels.length===0){
     showWaldlichtStatus('Runde '+(game.stage.lap+1)+'. Die Fahrt geht weiter!');
   }
 }
}

function drawHeimwegRail(rect,stage,start,end,camera){
 const left=Math.max(start,Math.floor(camera)-4),right=Math.min(end,Math.ceil(camera)+364);
 for(let x=left;x<right;x+=2){
   const y=heimwegRailHeight(stage,x);
   rect(x,y,2,4,'#474455');
   rect(x,y,2,1,'#a7a5aa');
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
function drawHeimwegElleg(g,rect,x){
 pinballPath(g,[[x-46,190],[x-36,177],[x-28,175],[x-20,168],[x-9,169],[x+2,163],
   [x+17,165],[x+23,171],[x+34,173],[x+47,187],[x+41,192],[x-35,194]],'#9aaac7');
 pinballPath(g,[[x-39,185],[x-28,177],[x-19,171],[x-7,173],[x+2,166],
   [x+16,168],[x+22,174],[x+34,176],[x+40,185]],'#d6deed');
 if(heimwegElleg.naturalWidth){
   g.save();
   g.imageSmoothingEnabled=false;
   g.translate(x,177);
   g.rotate(-Math.PI*.40);
   g.drawImage(heimwegElleg,-12,-23,24,45);
   g.restore();
 }
 pinballPath(g,[[x-40,188],[x-28,182],[x-18,186],[x-8,181],[x+2,184],[x+12,177],
   [x+24,175],[x+35,180],[x+44,187],[x+37,192],[x-33,193]],'#c3cfe4');
 rect(x-33,187,13,1,'#e1e9f4');
 rect(x+16,181,13,1,'#e1e9f4');
 rect(x-6,191,18,1,'#a8b8d2');
}

function drawHeimwegHouse(g,rect,x,active){
 const glow=g.createRadialGradient(x,112,3,x,112,24);
 glow.addColorStop(0,'#e6b95168');glow.addColorStop(1,'#e6b95100');
 rect(x-24,88,48,48,glow);
 rect(x-26,103,52,48,'#635054');
 pinballPath(g,[[x-31,105],[x-10,81],[x+13,81],[x+30,105]],'#302635');
 rect(x-25,105,50,2,'#947269');
 for(const dx of [-16,6]){
   rect(x+dx,112,10,13,'#362c3a');
   rect(x+dx+1,113,8,11,active?'#ffe9a7':'#ce9e63');
   rect(x+dx+4,113,1,11,'#64505a');
   rect(x+dx+1,118,8,1,'#64505a');
 }
 rect(x-4,132,9,19,'#3b2b35');
 rect(x-2,134,5,7,'#ad7f54');
}
function drawHeimwegCar(g,rect,x){
 g.save();g.translate(x,165);g.scale(1.37,1.37);g.translate(-x,-165);
 const light=g.createLinearGradient(x-72,147,x-29,147);
 light.addColorStop(0,'#ffe5a200');light.addColorStop(1,'#ffe1a078');
 pinballPath(g,[[x-29,146],[x-72,136],[x-72,157],[x-29,149]],light);
 rect(x+25,162,65,3,'#222431');
 pinballPath(g,[[x+24,154],[x+36,147],[x+44,140],[x+63,139],[x+76,149],[x+86,151],[x+89,162],[x+24,161]],'#50646c');
 pinballPath(g,[[x+40,148],[x+46,142],[x+60,142],[x+68,148]],'#88979c');
 rect(x+50,142,2,7,'#40505c');rect(x+74,152,8,2,'#82949a');
 rect(x+25,151,7,5,'#2d323e');
 for(const dx of [40,76]){
   pinballDisc(g,x+dx,161,5,'#242633');
   pinballDisc(g,x+dx,161,2,'#768087');
 }
 rect(x-34,161,70,4,'#282936');
 pinballPath(g,[[x-31,149],[x-17,145],[x-10,132],[x+12,131],[x+23,143],[x+31,146],[x+25,151],[x+34,155],[x+27,158],[x+29,161],[x-32,161]],'#a76a57');
 pinballPath(g,[[x-16,145],[x-8,135],[x+2,134],[x+2,144]],'#9ba2a4');
 pinballPath(g,[[x+5,134],[x+11,134],[x+20,143],[x+5,144]],'#596276');
 rect(x-25,153,13,1,'#bd856e');rect(x-9,152,29,1,'#d09875');
 rect(x-32,146,5,3,'#fff0bb');
 rect(x-32,152,6,5,'#302b39');rect(x-31,152,5,1,'#d89477');
 pinballPath(g,[[x-29,155],[x-32,158],[x-35,158],[x-37,161]],'#c99059',1);
 rect(x+24,148,4,3,'#f5785e');
 pinballPath(g,[[x+20,151],[x+25,150],[x+23,153],[x+31,155],[x+26,158],[x+19,158]],'#4e3540');
 rect(x+28,157,8,2,'#9b9091');
 for(const dx of [-19,18]){
   pinballDisc(g,x+dx,162,5,'#1b1b25');
   pinballDisc(g,x+dx,162,2,'#938282');
 }
 g.restore();
}
function drawHeimwegManu(g,rect,x,laughAge){
 const laughing=laughAge>=0&&laughAge<1.78;
 const bounce=laughing?Math.round(Math.sin(laughAge*28)*1.3):0;
 const y=141+bounce;
 rect(x-18,154,32,8,'#625965');rect(x-18,153,32,2,'#af9b93');
 rect(x-7,158,1,3,'#514956');
 pinballPath(g,[[x-13,y+1],[x+1,y+1],[x+4,151],[x-11,155]],'#d2ad71');
 pinballPath(g,[[x-10,151],[x+2,151],[x+10,156],[x+8,162],[x+4,161],[x+5,157],[x-9,156]],'#5b464a');
 rect(x+5,161,8,2,'#292734');rect(x-4,161,7,2,'#292734');
 if(heimwegManu.complete&&heimwegManu.naturalWidth){
   g.drawImage(heimwegManu,16,2,43,56,x-12,y-17,16,20);
 }else{
   rect(x-11,y-15,13,15,'#c99476');
   rect(x-11,y-15,12,4,'#503539');
 }
 if(laughing){rect(x-5,y-3,5,3,'#633338');rect(x-4,y-3,3,1,'#eaddba');}
 pinballPath(g,[[x-11,y+4],[x-7,y+9],[x+2,y+7],[x+3,y+10],[x-8,y+13],[x-13,y+8]],'#e5bd93');
 pinballPath(g,[[x+1,y+2],[x+7,y+6],[x+13,y+4],[x+15,y+7],[x+7,y+10],[x+1,y+7]],'#c89c77');
 rect(x+2,y+5,13,9,'#3b3b48');rect(x+3,y+4,11,8,'#a9a9a0');
 rect(x+5,y+5,8,6,'#dcd7b5');rect(x+6,y+6,3,2,'#fff0c1');
 rect(x+2,y+7,2,3,'#f0c4a0');rect(x+13,y+6,3,3,'#e9b38c');
 pinballPath(g,[[x+14,y+13],[x+19,y+15],[x+17,y+18]],'#9c6a51',1);
}
function drawHeimwegBoar(g,rect,boar,clock){
 if(boar.start===null)return;
 const t=(clock-boar.start)/heimwegBoarTime;
 if(t>=1)return;
 const x=boar.x-25+t*50,y=114+t*82;
 const stride=Math.round(Math.sin(clock*28)*3);
 pinballPath(g,[[x-15,y],[x-10,y-10],[x+5,y-12],[x+12,y-7],[x+18,y-5],[x+19,y+1],[x+7,y+4],[x-11,y+4]],'#6b4d52');
 rect(x-12,y-7,18,3,'#967666');
 rect(x+8,y-10,5,5,'#594751');rect(x+13,y-4,2,2,'#e9ad72');
 rect(x+17,y+1,4,2,'#c9b394');
 rect(x-8+stride,y+3,3,6,'#332832');rect(x+7-stride,y+3,4,6,'#332832');
 rect(x-19,y-2,4,2,'#5d4853');
}
function drawHeimwegSpeech(g,rect,bubble,camera,clock){
 if(!bubble||clock>=bubble.until)return;
 const {x,name,line}=bubble;
 g.font='bold 8px monospace';
 const width=Math.ceil(Math.max(g.measureText(name).width,g.measureText(line).width))+14;
 const left=Math.max(5,Math.min(355-width,x-camera-width/2));
 const roof=name==='Elleg'?113:name==='Manu'?80:60;
 const tail=Math.max(left+8,Math.min(left+width-8,x-camera));
 rect(left,roof,width,28,'#242334');
 rect(left+1,roof+1,width-2,26,'#f1deb3');
 pinballPath(g,[[tail-5,roof+27],[tail+5,roof+27],[tail,roof+35]],'#f1deb3');
 g.textAlign='left';g.textBaseline='alphabetic';
 g.fillStyle='#755046';g.fillText(name,left+7,roof+11);
 g.fillStyle='#352634';g.fillText(line,left+7,roof+22);
}

function paintWaldlicht(){
 const g=waldlichtCtx,game=waldlicht;
 const level=game?.level??0,stage=game?.stage??heimwegLevels[0];
 const camera=Math.max(0,Math.min(stage.goal-307,(game?.x??28)-132));
 const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),w,h);};
 const sky=g.createLinearGradient(0,0,0,173);
 sky.addColorStop(0,'#101831');sky.addColorStop(.63,'#302e49');sky.addColorStop(1,'#584655');
 rect(0,0,360,200,sky);
 for(const [x,y] of [[32,22],[69,43],[127,19],[152,37],[267,29],[314,51],[337,26]])rect(x,y,1,1,'#dfc9a7');
 const moonX=278-camera*.05;
 const moonlight=g.createRadialGradient(moonX,39,8,moonX,39,34);
 moonlight.addColorStop(0,'#f1cb884f');moonlight.addColorStop(1,'#f1cb8800');
 rect(moonX-34,5,68,68,moonlight);
 pinballDisc(g,moonX,39,11,'#e4c78d');
 rect(moonX-5,36,3,2,'#c8af7b');rect(moonX+2,43,5,2,'#c8af7b');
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
     for(let j=0;j<2;j++){
       const wx=j?x+width-12:x+8,lit=(i+j)%3===0;
       rect(wx-1,y+12,7,9,'#292337');
       rect(wx,y+13,5,7,lit?'#dca766':'#69534d');
       rect(wx+2,y+13,1,7,'#453243');
       rect(wx,y+16,5,1,'#453243');
       if(lit)rect(wx-3,y+22,11,1,'#b484655a');
     }
     rect(x+width-7,y-14,4,13,'#282337');
     rect(x+width*.50,y+30,8,19,'#222337');
   }else{
     rect(x+12,y+14,6,54,'#26293b');
     pinballPath(g,[[x-4,y+33],[x+14,y-11],[x+33,y+33]],'#292e40');
   }
 }
 g.save();g.translate(-Math.round(camera),0);
 rect(0,173,stage.goal+24,27,'#373447');
 rect(0,173,stage.goal+24,3,'#807170');
 rect(0,177,stage.goal+24,2,'#514c5d');
 for(let x=Math.floor(camera/24)*24;x<camera+370;x+=24){
   rect(x+12,185,9,1,'#79716a');
   rect(x+15,194,4,1,'#695566');
 }
 for(const [x] of stage.calls){
   if(x>camera-40&&x<camera+400)drawHeimwegHouse(g,rect,x,game?.bubble?.x===x&&game.clock<game.bubble.until);
 }
 if(stage.car&&Math.abs(stage.car-camera-180)<260){
   const signX=stage.car-86;
   rect(signX,119,2,34,'#5d515d');
   rect(signX-25,109,53,11,'#ded4b6');
   rect(signX-24,110,51,9,'#35465c');
   g.font='bold 6px monospace';g.textAlign='center';g.fillStyle='#ffefd2';
   g.fillText('FURTHSTR.',signX+1,117);
   drawHeimwegCar(g,rect,stage.car);
   drawHeimwegManu(g,rect,stage.car-66,(game?.clock??0)-(game?.manuLaughAt??Infinity));
 }
 for(const x of [...stage.stations,...stage.lamps]){
   if(x<camera-45||x>camera+405)continue;
   const glow=g.createRadialGradient(x,135,2,x,135,53);
   const charger=stage.stations.includes(x);
   const reached=x===game?.checkpoint;
   glow.addColorStop(0,reached?'#ffe19579':'#e1ab593f');glow.addColorStop(1,'#d58d4300');
   rect(x-53,82,106,108,glow);
   rect(x-1,132,2,41,'#282638');rect(x-4,171,8,2,'#282638');
   rect(x-6,130,12,3,'#342b35');
   rect(x-3,133,6,3,reached?'#fff2b0':'#e8b871');
   rect(x-8,174,16,1,reached?'#eabb7799':'#b981525b');
   if(charger){
     rect(x+3,144,11,12,'#ba834f');rect(x+4,145,9,10,'#3b3040');
     rect(x+8,146,2,4,'#ffe29a');rect(x+7,149,4,2,'#ffe29a');rect(x+8,151,1,3,'#ffe29a');
     if(reached&&game?.charging)rect(x+5,158,7,2,'#a5e1ab');
   }
 }
 g.font='bold 6px monospace';g.textAlign='center';g.fillStyle='#ddc49b';
 g.fillText(stage.sign,49,121);
 const end=stage.goal+3;
 rect(end-10,149,20,24,'#514050');
 rect(end-13,147,26,3,'#996c56');
 rect(end-5,153,10,20,'#a67144');
 rect(end+2,162,2,2,'#f1cd86');
 for(const dog of game?.dogs??[]){
   const {x,face,stunned,big,glare}=dog;
   const stride=stunned?0:Math.round(Math.sin(game.clock*16+x)*3);
   const coat=stunned?'#66647a':'#96664d';
   rect(x-(big?12:8),big?159:161,big?17:13,big?9:7,coat);
   rect(x+face*5-3,158,8,6,coat);
   rect(x+face*4-1,155,3,4,'#65464b');
   rect(x-face*9-1,158,4,2,coat);
   rect(x-6+stride,167,2,5,'#5f4550');rect(x+3-stride,166,2,6,'#5f4550');
   rect(x+face*8,159,1,1,'#edc28a');
   if(stunned){rect(x-5,149,3,2,'#e5bf74');rect(x+4,147,2,2,'#e5bf74');}
   if(glare){rect(x-8,151,16,2,'#312731');rect(x-8,151,16*limit(glare/(big?.52:.17)),2,'#ffd57d');}
 }
 let railStart=0;
 for(const [left,right] of stage.pits??[]){
   drawHeimwegRail(rect,stage,railStart,left,camera);
   railStart=right;
   rect(left,173,right-left,27,'#1b1b2b');
   pinballPath(g,[[left,173],[left+5,186],[right-5,185],[right,173]],'#281f35');
   rect(left-2,heimwegRailHeight(stage,left),3,5,'#d49a66');
   rect(right,heimwegRailHeight(stage,right),3,5,'#d49a66');
 }
 drawHeimwegRail(rect,stage,railStart,stage.goal+24,camera);
 if(stage.elleg&&Math.abs(stage.elleg-camera-180)<230)drawHeimwegElleg(g,rect,stage.elleg);
 for(const left of stage.humps??[]){
   if(!game?.push||Math.abs(left-game.x)>55)continue;
   rect(left-1,123,44,5,'#282334');rect(left,124,42*game.push,3,'#efbd76');
 }
 for(const boar of game?.boars??[])drawHeimwegBoar(g,rect,boar,game.clock);
 const {x,face}=game??{x:28,face:1};
 const phase=game?.jump?1-game.jump/heimwegJumpTime:0;
 const y=heimwegRailHeight(stage,x)-31*4*phase*(1-phase);
 if(game?.light){
   const beam=g.createLinearGradient(x,y-14,x+face*heimwegBeamRange,y-14);
   beam.addColorStop(0,'#ffe1a477');beam.addColorStop(1,'#ffe1a400');
   pinballPath(g,[[x+face*5,y-14],[x+face*heimwegBeamRange,y-34],[x+face*heimwegBeamRange,y+16]],beam);
 }
 drawHeimwegLift(rect,x,y,face,!game?.invincible||Math.floor(game.clock*13)%2===0);
 g.restore();
 if(game)drawHeimwegSpeech(g,rect,game.bubble,camera,game.clock);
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
waldlichtMusicButton.addEventListener('click',()=>{
 waldlichtMusicWanted=waldlichtMusicButton.getAttribute('aria-pressed')!=='true';
 syncWaldlichtMusic();
});
document.querySelector('#waldlicht-close').addEventListener('click',closeWaldlicht);
waldlichtPanel.addEventListener('cancel',event=>{event.preventDefault();closeWaldlicht();});
waldlichtPanel.addEventListener('keydown',event=>{
 const action=waldlichtKeys[event.code];
 if(!action||!waldlicht?.running||event.code==='Space'&&event.target.closest('button'))return;
 event.preventDefault();
 waldlichtAction(action,event.code,true);
});
window.addEventListener('keyup',event=>{
 if(waldlichtPanel.open&&waldlichtKeys[event.code])waldlichtAction(waldlichtKeys[event.code],event.code,false);
});
window.addEventListener('blur',clearWaldlichtControls);
waldlichtControls.forEach(button=>{
 const action=button.dataset.waldlicht;
 button.addEventListener('pointerdown',event=>{
   if(event.button!==0)return;
   button.setPointerCapture(event.pointerId);
   waldlichtAction(action,event.pointerId,true);
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture']){
   button.addEventListener(type,event=>waldlichtAction(action,event.pointerId,false));
 }
 button.addEventListener('click',event=>{
   if(event.detail!==0)return;
   const game=waldlicht;
   waldlichtAction(action,button,true);
   window.setTimeout(()=>{
     if(waldlicht===game)waldlichtAction(action,button,false);
   },150);
 });
});
