'use strict';

const tableSidePanel=document.querySelector('#table-side-game');
const tableSideTitle=document.querySelector('#table-side-title');
const tableSideStatus=document.querySelector('#table-side-status');
const tableSideView=document.querySelector('#table-side-view');
const tableSideButtons=document.querySelector('#table-side-actions');
const diceCountField=document.querySelector('#dice-count-field');
const diceCountSelect=document.querySelector('#dice-count');
const tableSideCtx=tableSideView.getContext?.('2d');
const diceCupArt=new Image();
diceCupArt.src='./leder-wuerfelbecher.png';
const diceCupMotion=matchMedia('(prefers-reduced-motion: reduce)');
const diceRollDuration=.78;
const diceOpponentDelay=1.15;
const dicePips=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
const diceSideFaces=[0,3,1,2,6,4,5];
let tableSideGame=null;
let lostCoin=null;

function resetTableSideGames(){
 lostCoin=null;
 closeTableSideGame();
}
function closeTableSideGame(){
 tableSideGame=null;
 tableSidePanel.hidden=true;
 diceCountField.hidden=true;
}
function canOpenTableSide(at){
 return state.seat===at&&readyAt(at)&&!tableSideGame&&!cardBlow&&!flips&&!activities.cards&&!tapGame;
}
function rollAwayCoin(at,payment){
 if(payment<500||ledger.day%3===0||ledger.stories.coinDay===ledger.day||lostCoin)return;
 ledger.stories.coinDay=ledger.day;
 lostCoin={at:at==='stools'?'regulars':at,x:77+Math.random()*245,y:143+Math.random()*44};
 queuePubReaction(host(),'Das Fünfmarkstück! Das ist unterm Tisch weggerollt.',performance.now()/1000,1.35);
}
function openCoinSearch(){
 const coin=lostCoin;
 if(!coin)return;
 const open=()=>{
   if(!canOpenTableSide(coin.at)||lostCoin!==coin)return;
   tableSideGame={kind:'coin',at:coin.at,aim:[200,95],found:false,hint:false,start:performance.now()/1000};
   tableSideTitle.textContent='Fünf Mark unterm Tisch';
   tableSidePanel.hidden=false;
   drawCoinActions();
 };
 if(readyAt(coin.at)&&state.seat===coin.at)open();
 else travel(coin.at,()=>{state.seat=coin.at;open();});
}
function drawCoinActions(){
 const game=tableSideGame;
 tableSideButtons.replaceChildren();
 tableSideStatus.textContent=game.found?'„Das war meins!“ – Auf einmal melden sich alle.':
   'Such zwischen Stuhlbeinen und Schuhen. Tippe auf das Fünfmarkstück, wenn du es glitzern siehst.';
 if(game.found){
   addButton(tableSideButtons,'Fünfmarkstück ansehen',()=>openFiveMarkDetail());
   addButton(tableSideButtons,'Werner das Geld zurückgeben',()=>finishCoinSearch(false));
   addButton(tableSideButtons,'Fragen, wem es gehört',()=>finishCoinSearch(true));
 }else if(game.hint)addButton(tableSideButtons,'Münze aufnehmen',()=>touchCoin(...game.aim));
 else addButton(tableSideButtons,'Unter den Tisch leuchten',()=>{
   if(tableSideGame!==game)return;
   game.aim=[lostCoin.x,lostCoin.y];
   game.hint=true;drawCoinActions();
   tableSideStatus.textContent='Da glänzt etwas zwischen den Schuhen.';
 });
}
function touchCoin(x,y){
 const game=tableSideGame;
 const coin=lostCoin;
 if(game?.kind!=='coin'||game.found||!coin)return;
 game.aim=[x,y];
 if(Math.hypot(x-coin.x,y-coin.y)<15){game.found=true;drawCoinActions();openFiveMarkDetail();}
}
function finishCoinSearch(ask){
 const game=tableSideGame;
 if(game?.kind!=='coin'||!game.found||!lostCoin)return;
 lostCoin=null;
 closeTableSideGame();
 const [guest]=cardGroup(game.at);
 if(ask&&guest){
   speak(guest,'Das sind meine fünf Mark! … Na gut. Werner hat gesehen, von wem sie kamen.',locationActions);
   queuePubReaction(host(),'Danke, die Zahlung ist doch schon gebucht.',performance.now()/1000,1.8);
 }else speak(host(),'Danke. Die fünf Mark sind schon mit abgerechnet.',locationActions);
}
function drawCoinSearch(c,game,t){
 const [x,y]=game.aim;
 const block=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 const beam=c.createRadialGradient?.(x,y,1,x,y,100);
 if(beam){beam.addColorStop(0,'#aa8054');beam.addColorStop(1,'#30242b');}
 block(0,0,400,220,beam??'#604831');
 for(let row=111;row<220;row+=16)block(0,row,400,1,'#3f2a28');
 const sway=Math.sin((t-game.start)*2.8)*10;
 for(const [leg,depth] of [[48,177],[105+sway,191],[258,178],[341-sway,200]]){
   block(leg,29,9,depth-29,'#422a29');block(leg,29,3,depth-29,'#b67d50');
   block(leg-3,depth-1,18,6,'#27202a');
 }
 block(21,3,360,29,'#5d3830');block(21,26,360,4,'#a37047');
 const coin=lostCoin;
 const lit=Math.hypot(x-coin.x,y-coin.y)<92;
 c.fillStyle=lit||game.found?'#ddd0a0':'#766b56';
 c.beginPath();c.ellipse(coin.x,coin.y,7,3.8,0,0,Math.PI*2);c.fill();
 if(lit||game.found){block(coin.x-2,coin.y-2,4,1,'#fff0c1');block(coin.x+5,coin.y-6,1,3,'#f8e6ab');}
}

function diceHand(count){
 return Array.from({length:count},()=>1+Math.floor(Math.random()*6)).sort((a,b)=>a-b);
}
function diceRank(hand){
 const counts=Array(7).fill(0);
 for(const pip of hand)counts[pip]++;
 let matches=0,straight=0,run=0;
 for(let pip=1;pip<=6;pip++){
   const count=counts[pip];
   if(count>=3)matches=Math.max(matches,100+(count-3)*10+pip);
   run=count?run+1:0;
   if(run>=3)straight=Math.max(straight,60+(run-3)*10+pip);
 }
 return matches||straight||hand.reduce((sum,pip)=>sum+pip,0);
}
function openDiceCup(at){
 const names=cardGroup(at);
 if(!canOpenTableSide(at)||!names.length)return;
 const opponent=names.includes('Holger')?'Holger':names[0];
 const count=Number(diceCountSelect.value);
 tableSideGame={kind:'dice',at,opponent,count,rolls:0,hand:null,other:null,rollAt:null,showAt:null,result:null};
 tableSideTitle.textContent='Würfeln mit dem Lederbecher';
 tableSidePanel.hidden=false;
 diceCountField.hidden=false;
 drawDiceActions();
}
function drawDiceActions(){
 const game=tableSideGame;
 tableSideButtons.replaceChildren();
 diceCountSelect.disabled=game.rolls>0;
 if(game.result){
   tableSideStatus.textContent=game.result;
   addButton(tableSideButtons,'Noch eine Runde würfeln',()=>{const at=game.at;closeTableSideGame();openDiceCup(at);});
 }else if(game.rollAt!==null){
   tableSideStatus.textContent='Der Lederbecher wird geschüttelt …';
 }else if(game.showAt!==null){
   tableSideStatus.textContent=game.opponent==='Holger'?'Holger grinst und lässt den Becher kurz stehen …':game.opponent+' hebt gleich den Becher.';
 }else{
   tableSideStatus.textContent=game.hand?'Dein Wurf: '+game.hand.join(' · ')+' · noch '+(3-game.rolls)+' Versuche.':
     game.count===3?'Bis zu drei Würfe. Drei gleiche schlagen eine Straße, sonst zählt die Summe.':
       'Bis zu drei Würfe. Größere Pasche schlagen kleinere und gehen vor Straßen. Sonst zählt die Summe.';
   addButton(tableSideButtons,game.rolls?'Noch mal riskieren':'Mit dem Becher würfeln',()=>{
     if(tableSideGame!==game||game.rollAt!==null||game.showAt!==null||game.rolls>=3)return;
     game.hand=diceHand(game.count);
     game.rolls++;
     game.rollAt=performance.now()/1000;
     drawDiceActions();
   });
   if(game.hand)addButton(tableSideButtons,'Wurf stehen lassen',()=>standDice(performance.now()/1000));
 }
}
diceCountSelect.addEventListener('change',()=>{
 if(tableSideGame?.kind!=='dice'||tableSideGame.rolls)return;
 tableSideGame.count=Number(diceCountSelect.value);
 drawDiceActions();
});
function standDice(t){
 const game=tableSideGame;
 if(game?.kind!=='dice'||!game.hand||game.rollAt!==null||game.showAt!==null)return;
 let roll=diceHand(game.count);
 for(let tries=1;tries<3&&diceRank(roll)<game.count*5;tries++)roll=diceHand(game.count);
 game.other=roll;
 game.showAt=t+diceOpponentDelay;
 drawDiceActions();
}
function drawDiceCup(c,game,t){
 const wood=c.createLinearGradient(0,0,0,220);
 wood.addColorStop(0,'#422832');
 wood.addColorStop(.31,'#81553e');
 wood.addColorStop(1,'#563231');
 c.fillStyle=wood;
 c.fillRect(0,0,400,220);
 for(let i=0;i<18;i++){
   const y=30+i*10;
   c.beginPath();
   c.moveTo(0,y);
   c.bezierCurveTo(100,y-7,270,y+7,400,y-2);
   c.strokeStyle=i%3?'#462a2860':'#edb68138';
   c.lineWidth=i%3?.7:1.6;
   c.stroke();
 }
 drawDiceArea(c,100,'Dein Wurf',game.hand,game.rollAt,diceRollDuration,t,game.rolls>1);
 drawDiceArea(c,300,displayGuestName(game.opponent),game.result?game.other:null,
   game.showAt===null?null:game.showAt-diceOpponentDelay,diceOpponentDelay,t);
}

function drawDiceArea(c,x,name,hand,start,duration,t,parked=false){
 const progress=start===null?1:limit((t-start)/duration);
 const moving=progress<1&&!diceCupMotion.matches;
 const reveal=hand&&progress>=.76;
 c.fillStyle='#f6d29a';
 c.font='700 14px sans-serif';
 c.textAlign='center';
 c.fillText(name,x,25);

 c.beginPath();
 c.roundRect(x-86,116,172,90,9);
 c.fillStyle='#334740';
 c.fill();
 c.strokeStyle='#a98b5f';
 c.lineWidth=1.5;
 c.stroke();
 c.setLineDash([2,4]);
 c.beginPath();
 c.roundRect(x-81,121,162,80,7);
 c.strokeStyle='#b5aa7d77';
 c.lineWidth=1;
 c.stroke();
 c.setLineDash([]);

 const turn=moving?smooth(progress/.22):1;
 const slide=moving?smooth((progress-.58)/.42):1;
 const tilted=moving?turn*(1-slide):0;
 const sign=x<200?-1:1;
 const offCenter=hand||start!==null?sign*29:0;
 const shaking=Math.sin(progress*36)*tilted;
 const park=parked&&moving?1-turn:0;
 const cupX=x+offCenter*(slide+park)+shaking*9;
 const cupY=88+tilted*43;
 const angle=sign*.24-sign*(Math.PI+.24)*tilted+shaking*.15;
 if(reveal){
   const fan=moving?Math.max(.25,limit((progress-.72)/.28)):1;
   const rows=hand.length>4?2:1,columns=rows===2?3:hand.length;
   for(const [index,value] of hand.entries()){
     const row=Math.floor(index/columns),column=index%columns;
     const rowLength=Math.min(columns,hand.length-row*columns);
     const side=column-(rowLength-1)/2;
     const dieX=x+side*(columns===4?34:39)*fan;
     const dieY=(rows===2?146+row*35:163)-(1-fan)*10;
     drawCupDie(c,dieX,dieY,value,side*.075,rows===2?.79:.86);
   }
 }
 // The upside-down cup crosses in front of the dice until it is lifted.
 c.save();
 c.fillStyle='#23171c64';
 c.beginPath();
 c.ellipse(cupX,cupY+40,30,6,0,0,Math.PI*2);
 c.fill();
 c.translate(cupX,cupY);
 c.rotate(angle);
 if(diceCupArt.naturalWidth){
   c.imageSmoothingEnabled=false;
   c.drawImage(diceCupArt,-33,-43,66,86);
 }else{
   const leather=c.createLinearGradient(-30,0,30,0);
   leather.addColorStop(0,'#25161a');leather.addColorStop(.4,'#613c31');leather.addColorStop(1,'#2d1c20');
   c.fillStyle=leather;
   c.beginPath();c.roundRect(-29,-35,58,68,11);c.fill();
   c.fillStyle='#372125';
   c.strokeStyle='#bd8961';
   c.lineWidth=3;
   c.beginPath();c.ellipse(0,-35,29,8,0,0,Math.PI*2);c.fill();c.stroke();
 }
 c.restore();
}

function drawCupDie(c,x,y,value,angle,scale){
 c.save();
 c.translate(x,y);
 c.scale(scale,scale);
 c.fillStyle='#14282288';
 c.beginPath();c.ellipse(2,23,20,6,0,0,Math.PI*2);c.fill();
 c.rotate(angle);
 c.fillStyle='#ad8861';
 c.beginPath();c.roundRect(-16,-11,32,35,5);c.fill();
 c.fillStyle='#755b4d';
 c.fillRect(-12,18,24,4);
 const ivory=c.createLinearGradient(-15,-16,16,15);
 ivory.addColorStop(0,'#fff0c1');
 ivory.addColorStop(1,'#e1c592');
 c.fillStyle=ivory;
 c.beginPath();c.roundRect(-16,-15,32,32,5);c.fill();
 c.strokeStyle='#ffedc5';
 c.lineWidth=1;
 c.stroke();
 c.fillStyle='#3e292b';
 for(const pip of dicePips[value]){
   c.beginPath();
   c.arc((pip%3-1)*8,(Math.floor(pip/3)-1)*8+.5,2.1,0,Math.PI*2);
   c.fill();
 }
 c.fillStyle='#583e36';
 for(const pip of dicePips[diceSideFaces[value]]){
   c.beginPath();c.ellipse((pip%3-1)*7,19+Math.floor(pip/3)*1.25,1.3,.54,0,0,Math.PI*2);c.fill();
 }
 c.restore();
}
function paintTableSideGame(t){
 const game=tableSideGame;
 if(!game)return;
 if(!readyAt(game.at)||state.seat!==game.at){closeTableSideGame();return;}
 if(game.kind==='dice'&&game.rollAt!==null&&t>=game.rollAt+diceRollDuration){
   game.rollAt=null;
   if(game.rolls===3)standDice(t);
   else drawDiceActions();
 }
 if(game.kind==='dice'&&game.showAt!==null&&t>=game.showAt&&!game.result){
   const diff=diceRank(game.hand)-diceRank(game.other);
   if(diff>0)rankVictory('wuerfel');
   game.result=game.opponent+': '+game.other.join(' · ')+'. '+(diff>0?
     (game.opponent==='Holger'?'„Ich hab doch bloß gegrinst!“ Du gewinnst.':'Du gewinnst.'):
     diff<0?game.opponent+' gewinnt.':'Gleichstand.');
   drawDiceActions();
 }
 if(!tableSideCtx)return;
 if(game.kind==='coin')drawCoinSearch(tableSideCtx,game,t);
 else drawDiceCup(tableSideCtx,game,t);
}
tableSideView.addEventListener('pointermove',event=>{
 if(tableSideGame?.kind!=='coin'||tableSideGame.found)return;
 const r=tableSideView.getBoundingClientRect();
 tableSideGame.aim=[(event.clientX-r.left)*400/r.width,(event.clientY-r.top)*220/r.height];
});
tableSideView.addEventListener('click',event=>{
 const r=tableSideView.getBoundingClientRect();
 touchCoin((event.clientX-r.left)*400/r.width,(event.clientY-r.top)*220/r.height);
});
document.querySelector('#table-side-close').addEventListener('click',()=>{
 const at=tableSideGame?.at;
 closeTableSideGame();
 if(at&&readyAt(at))tableVisit(at);
});
