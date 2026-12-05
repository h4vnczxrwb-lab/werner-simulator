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
const diceRollDuration=1.08;
const diceOpponentDelay=1.2;
const diceCupSound='./lederbecher-wuerfeln.wav';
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
 tableSideView.setAttribute('aria-label','Ansicht des Tischspiels');
 tableSidePanel.hidden=true;
 delete tableSidePanel.dataset.game;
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
const coinFloor=new Image(),coinProps=new Image(),fiveMarkArt=new Image();
coinFloor.src='./muenzsuche-boden.webp';
coinProps.src='./muenzsuche-requisiten.webp';
fiveMarkArt.src='./fuenf-mark.png';
// Outlines in the approved illustration's original 1672 × 941 coordinates.
const coasterOutline=[[324,742],[338,707],[392,673],[475,630],[579,601],[647,586],[700,596],[733,617],[743,648],[739,678],[720,709],[680,744],[608,779],[529,808],[453,821],[389,816],[351,800],[326,779]];
const lighterOutline=[[1200,470],[1212,495],[1231,544],[1229,590],[1218,623],[1249,612],[1250,599],[1329,560],[1353,552],[1384,556],[1414,583],[1431,610],[1468,622],[1483,647],[1537,655],[1563,675],[1587,720],[1617,786],[1669,792],[1672,941],[1201,941],[1201,916],[1176,895],[1164,867],[1166,833],[1144,815],[1134,787],[1138,752],[1151,731],[1190,708],[1193,694],[1176,678],[1174,645],[1183,636],[1169,620],[1158,589],[1159,548],[1177,511]];
function drawCoinProp(c,outline,x,y,scale,origin){
 if(!coinProps.naturalWidth)return;
 c.save();c.translate(x,y);c.scale(scale,scale);c.translate(-origin[0],-origin[1]);
 c.beginPath();outline.forEach(([px,py],i)=>i?c.lineTo(px,py):c.moveTo(px,py));c.closePath();c.clip();
 c.drawImage(coinProps,0,0,1672,941);c.restore();
}
function openCoinSearch(underChair=false){
 const coin=underChair?null:lostCoin;
 if(!underChair&&!coin)return;
 const at=underChair?'table3':coin.at;
 const open=()=>{
   if(!canOpenTableSide(at)||(!underChair&&lostCoin!==coin))return;
   const rehearsal=underChair&&foundSecrets().found.includes('stuhlmuenze');
   const cx=85+Math.floor(Math.random()*134),cy=157+Math.floor(Math.random()*34);
   tableSideGame={kind:'coin',at,underChair,rehearsal,cx,cy,aim:[290,142],slide:0,opened:false,found:false};
   tableSideTitle.textContent='Fünf Mark unterm Tisch';
   tableSidePanel.hidden=false;
   tableSidePanel.dataset.game='coin';
   tableSideView.setAttribute('aria-label','Unter den Stühlen leuchten und Gegenstände untersuchen');
   drawCoinActions();
   tableSideView.focus({preventScroll:true});
   paintTableSideGame(performance.now()/1000);
 };
 if(readyAt(at)&&state.seat===at)open();
 else travel(at,()=>{state.seat=at;open();});
}
function drawCoinActions(){
 const game=tableSideGame;
 tableSideButtons.replaceChildren();
 tableSideStatus.textContent=game.found?'Ein Fünfmarkstück!':game.message??
   'Führe das Feuerzeug über den Boden. Wo blitzt etwas unter dem Bierdeckel?';
 if(game.found){
   if(game.rehearsal)return;
   else if(game.underChair)addButton(tableSideButtons,'Fünfer einstecken',()=>{closeTableSideGame();takeTableCoin();});
   else{
     addButton(tableSideButtons,'Werner das Geld zurückgeben',()=>finishCoinSearch(false));
     addButton(tableSideButtons,'Fragen, wem es gehört',()=>finishCoinSearch(true));
   }
 }
}
function touchCoin(x,y){
 const game=tableSideGame;
 if(game?.kind!=='coin'||game.found)return;
 game.aim=[x,y];
 if(!game.opened&&Math.abs(x-game.cx)<47&&Math.abs(y-game.cy)<24){
   game.opened=true;
   game.message='Ein Fünfer! Tippe auf die Münze, um sie aufzuheben.';
 }else if(game.opened&&Math.abs(x-game.cx-18)<21&&Math.abs(y-game.cy-3)<15){
   game.found=true;
 }else game.message=game.opened?'Der Fünfer liegt neben dem Bierdeckel.':'Leuchte an den Rand des Bierdeckels.';
 drawCoinActions();
}
function finishCoinSearch(ask){
 const game=tableSideGame;
 if(game?.kind!=='coin'||game.underChair||!game.found||!lostCoin)return;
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
 c.imageSmoothingEnabled=false;
 c.fillStyle='#513830';c.fillRect(0,0,400,220);
 if(coinFloor.naturalWidth)c.drawImage(coinFloor,0,0,400,220);
 const mx=game.cx+18,my=game.cy+3;
 const near=Math.hypot(x-mx,y-my)<65;
 if(!game.found&&(game.opened||near)){
   c.fillStyle='#b9ac86';c.beginPath();c.ellipse(mx,my,17,9,0,0,Math.PI*2);c.fill();
   if(fiveMarkArt.naturalWidth)c.drawImage(fiveMarkArt,mx-17,my-10,34,20);
 }
 if(game.opened)game.slide=Math.min(1,game.slide+.1);
 drawCoinProp(c,coasterOutline,game.cx-43*game.slide,game.cy-14*game.slide,.185,[529,707]);
 const flicker=Math.sin(t*13)*2+Math.sin(t*21);
 const glow=c.createRadialGradient(x,y,5,x,y,87+flicker);
 glow.addColorStop(0,'rgba(255,162,63,.29)');glow.addColorStop(.46,'rgba(227,136,51,.10)');glow.addColorStop(1,'rgba(18,13,22,.58)');
 c.fillStyle=glow;c.fillRect(0,0,400,220);
 if(near&&!game.found){
   const shine=.45+.45*Math.sin(t*5);
   c.fillStyle='rgba(255,238,172,'+shine+')';
   c.fillRect(mx+14,my-4,4,1);c.fillRect(mx+16,my-6,1,4);
 }
 // The wrist leaves the lower edge so the hand stays attached while searching.
 drawCoinProp(c,lighterOutline,x+4,y+12,Math.max(.22,(220-y)/400),[1200,520]);
}

function diceHand(count){
 return Array.from({length:count},()=>1+Math.floor(Math.random()*6)).sort((a,b)=>a-b);
}
function diceHandValue(hand){
 const counts=Array(7).fill(0);
 for(const pip of hand)counts[pip]++;
 const sum=hand.reduce((total,pip)=>total+pip,0);
 let best={score:sum,label:'Summe '+sum};
 let run=0;
 for(let pip=1;pip<=6;pip++){
   const count=counts[pip];
   run=count?run+1:0;
   if(run>=3){
     const score=60+(run-3)*10+pip;
     if(score>best.score)best={score,label:'Straße '+(pip-run+1)+'–'+pip};
   }
   if(count>=3){
     const score=100+(count-3)*10+pip;
     if(score>best.score)best={score,label:count+' gleiche '+pip+'er'};
   }
 }
 return best;
}
function openDiceCup(at){
 const names=cardGroup(at);
 if(!canOpenTableSide(at)||!names.length)return;
 const opponent=names.includes('Holger')?'Holger':names[0];
 const count=Number(diceCountSelect.value);
 tableSidePanel.dataset.game='dice';
 tableSideGame={kind:'dice',at,opponent,count,rolls:0,hand:null,other:null,rollAt:null,showAt:null,otherSound:false,result:null};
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
   tableSideStatus.textContent=diceHandValue(game.hand).label+' für dich. '+displayGuestName(game.opponent)+' würfelt …';
 }else{
   tableSideStatus.textContent=game.hand?'Dein Wurf: '+game.hand.join(' · ')+' · '+diceHandValue(game.hand).label+'. Wurf '+game.rolls+' von 3.':
     game.count===3?'Bis zu drei Würfe. Drei gleiche schlagen eine Straße, sonst zählt die Summe.':
       'Bis zu drei Würfe. Größere Pasche schlagen kleinere und gehen vor Straßen. Sonst zählt die Summe.';
   addButton(tableSideButtons,game.rolls?'Noch mal würfeln':'Becher schütteln',()=>{
     if(tableSideGame!==game||game.rollAt!==null||game.showAt!==null||game.rolls>=3)return;
     prepareRoomAudio();
     playRoomSound(diceCupSound,0,.92);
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
function standDice(t,after=0){
 const game=tableSideGame;
 if(game?.kind!=='dice'||!game.hand||game.rollAt!==null||game.showAt!==null)return;
 let roll=diceHand(game.count);
 for(let tries=1;tries<3&&diceHandValue(roll).score<game.count*5;tries++)roll=diceHand(game.count);
 game.other=roll;
 game.showAt=t+after+diceOpponentDelay;
 drawDiceActions();
}
function drawDiceCup(c,game,t){
 const wood=c.createLinearGradient(0,0,0,220);
 wood.addColorStop(0,'#302229');
 wood.addColorStop(.39,'#9b6749');
 wood.addColorStop(1,'#563231');
 c.fillStyle=wood;
 c.fillRect(0,0,400,220);
 const glow=c.createRadialGradient(199,109,20,199,109,190);
 glow.addColorStop(0,'#eec18f43');glow.addColorStop(1,'#eec18f00');
 c.fillStyle=glow;c.fillRect(0,0,400,220);
 for(let i=0;i<18;i++){
   const y=30+i*10;
   c.beginPath();
   c.moveTo(0,y);
   c.bezierCurveTo(100,y-7,270,y+7,400,y-2);
   c.strokeStyle=i%3?'#462a2860':'#edb68138';
   c.lineWidth=i%3?.7:1.6;
   c.stroke();
 }
 c.fillStyle='#322122';
 c.fillRect(0,0,400,34);c.fillRect(0,207,400,13);
 c.fillStyle='#6c4537';c.fillRect(0,33,400,2);c.fillRect(0,207,400,2);
 const otherStart=game.showAt===null?null:game.showAt-diceOpponentDelay;
 drawDiceArea(c,100,'Du',game.hand,game.rollAt,diceRollDuration,t,game.rolls>1);
 drawDiceArea(c,300,displayGuestName(game.opponent),game.other,otherStart,diceOpponentDelay,t);
}

function drawDiceArea(c,x,name,hand,start,duration,t,parked=false){
 const progress=start===null?1:limit((t-start)/duration);
 const active=start!==null&&t>=start&&progress<1;
 const moving=active&&!diceCupMotion.matches;
 const reveal=hand&&progress>=.76;
 c.fillStyle='#ffe2ab';
 c.font='700 15px sans-serif';
 c.textAlign='center';
 c.fillText(name,x,23);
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

 const sign=x<200?-1:1;
 const turning=moving?smooth(progress/.48):active?1:0;
 const lifting=moving?smooth((progress-.64)/.36):reveal?1:0;
 const inverted=turning*(1-lifting);
 const corked=moving?smooth((progress-.34)/.22)*(1-lifting):active&&!reveal?1:0;
 const rattle=moving?Math.sin(progress*55)*Math.max(0,1-progress/.50):0;
 const offset=active?sign*43*(lifting+(parked?1-turning:0)):reveal?sign*43:0;
 const cupX=x+offset+rattle*10;
 const cupY=83+corked*30-rattle*4;
 const angle=sign*.15-sign*(Math.PI+.15)*inverted+rattle*.26;
 if(reveal){
   const fan=moving?Math.max(.12,smooth((progress-.76)/.24)):1;
   const rows=hand.length>4?2:1,columns=rows===2?3:hand.length;
   for(const [index,value] of hand.entries()){
     const row=Math.floor(index/columns),column=index%columns;
     const rowLength=Math.min(columns,hand.length-row*columns);
     const side=column-(rowLength-1)/2;
     const dieX=x+side*(columns===4?34:39)*fan;
     const targetY=rows===2?146+row*35:163;
     const dieY=157+(targetY-157)*fan;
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
   c.drawImage(diceCupArt,-31,-43,62,86);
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
   if(game.rolls===3)standDice(t,.47);
   else drawDiceActions();
 }
 if(game.kind==='dice'&&game.showAt!==null&&!game.otherSound&&t>=game.showAt-diceOpponentDelay){
   game.otherSound=true;
   playRoomSound(diceCupSound,0,.72,.95);
 }
 if(game.kind==='dice'&&game.showAt!==null&&t>=game.showAt&&!game.result){
   const yours=diceHandValue(game.hand),theirs=diceHandValue(game.other);
   const diff=yours.score-theirs.score;
   if(diff>0)rankVictory('wuerfel');
   const verdict=diff>0?(game.opponent==='Holger'?'„Ich hab doch bloß gegrinst!“ Du gewinnst.':'Du gewinnst.'):
     diff<0?displayGuestName(game.opponent)+' gewinnt.':'Gleichstand.';
   game.result='Du: '+yours.label+' · '+displayGuestName(game.opponent)+': '+theirs.label+'. '+verdict;
   drawDiceActions();
 }
 if(!tableSideCtx)return;
 if(game.kind==='coin')drawCoinSearch(tableSideCtx,game,t);
 else drawDiceCup(tableSideCtx,game,t);
}
tableSideView.addEventListener('keydown',event=>{
 const game=tableSideGame;
 if(game?.kind!=='coin'||game.found)return;
 const step={ArrowUp:[0,-10],ArrowDown:[0,10],ArrowLeft:[-10,0],ArrowRight:[10,0]}[event.key];
 if(step)game.aim=[Math.max(0,Math.min(400,game.aim[0]+step[0])),Math.max(0,Math.min(220,game.aim[1]+step[1]))];
 else if(event.key==='Enter'||event.key===' ')touchCoin(...game.aim);
 else return;
 event.preventDefault();
});
function coinPoint(event){
 const r=tableSideView.getBoundingClientRect();
 return [Math.max(0,Math.min(400,(event.clientX-r.left)*400/r.width)),Math.max(0,Math.min(220,(event.clientY-r.top)*220/r.height))];
}
tableSideView.addEventListener('pointerdown',event=>{
 const g=tableSideGame;
 if(g?.kind!=='coin'||g.found||!event.isPrimary||event.button!==0)return;
 g.aim=coinPoint(event);g.press=g.aim;g.dragged=false;
 tableSideView.setPointerCapture(event.pointerId);
});
tableSideView.addEventListener('pointermove',event=>{
 const g=tableSideGame;
 if(g?.kind!=='coin'||g.found||!event.isPrimary)return;
 g.aim=coinPoint(event);
 if(g.press&&Math.hypot(g.aim[0]-g.press[0],g.aim[1]-g.press[1])>6)g.dragged=true;
});
tableSideView.addEventListener('pointerup',event=>{
 const g=tableSideGame;
 if(g?.kind!=='coin'||!event.isPrimary||!g.press)return;
 const [x,y]=coinPoint(event);
 const slide=!g.opened&&Math.abs(g.press[0]-g.cx)<42&&Math.abs(g.press[1]-g.cy)<23;
 if(!g.dragged)touchCoin(x,y);
 else if(slide)touchCoin(...g.press);
 g.aim=[x,y];g.press=null;
});
tableSideView.addEventListener('pointercancel',()=>{if(tableSideGame?.kind==='coin')tableSideGame.press=null;});
document.querySelector('#table-side-close').addEventListener('click',()=>{
 const at=tableSideGame?.at;
 closeTableSideGame();
 if(at&&readyAt(at))tableVisit(at);
});
