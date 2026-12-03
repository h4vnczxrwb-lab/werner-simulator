'use strict';

const tableSidePanel=document.querySelector('#table-side-game');
const tableSideTitle=document.querySelector('#table-side-title');
const tableSideStatus=document.querySelector('#table-side-status');
const tableSideView=document.querySelector('#table-side-view');
const tableSideButtons=document.querySelector('#table-side-actions');
const tableSideCtx=tableSideView.getContext?.('2d');
let tableSideGame=null;
let lostCoin=null;

function resetTableSideGames(){
 lostCoin=null;
 closeTableSideGame();
}
function closeTableSideGame(){
 tableSideGame=null;
 tableSidePanel.hidden=true;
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

function diceHand(){
 return Array.from({length:3},()=>1+Math.floor(Math.random()*6)).sort((a,b)=>a-b);
}
function diceRank([a,b,c]){
 return a===c?100+a:b===a+1&&c===b+1?60+c:a+b+c;
}
function openDiceCup(at){
 const names=cardGroup(at);
 if(!canOpenTableSide(at)||!names.length)return;
 const opponent=names.includes('Holger')?'Holger':names[0];
 tableSideGame={kind:'dice',at,opponent,rolls:0,hand:null,other:null,showAt:null,result:null};
 tableSideTitle.textContent='Würfeln mit dem Lederbecher';
 tableSidePanel.hidden=false;
 drawDiceActions();
}
function drawDiceActions(){
 const game=tableSideGame;
 tableSideButtons.replaceChildren();
 if(game.result){
   tableSideStatus.textContent=game.result;
   addButton(tableSideButtons,'Noch eine Runde würfeln',()=>{const at=game.at;closeTableSideGame();openDiceCup(at);});
 }else if(game.showAt!==null){
   tableSideStatus.textContent=game.opponent==='Holger'?'Holger grinst und lässt den Becher kurz stehen …':game.opponent+' hebt gleich den Becher.';
 }else{
   tableSideStatus.textContent=game.hand?'Dein Wurf: '+game.hand.join(' · ')+' · noch '+(3-game.rolls)+' Versuche.':
     'Bis zu drei Würfe. Drei gleiche schlagen eine Straße, sonst zählt die Summe.';
   addButton(tableSideButtons,game.rolls?'Noch mal riskieren':'Mit dem Becher würfeln',()=>{
     if(tableSideGame!==game||game.showAt!==null||game.rolls>=3)return;
     game.hand=diceHand();
     if(++game.rolls===3)standDice(performance.now()/1000);
     else drawDiceActions();
   });
   if(game.hand)addButton(tableSideButtons,'Wurf stehen lassen',()=>standDice(performance.now()/1000));
 }
}
function standDice(t){
 const game=tableSideGame;
 if(game?.kind!=='dice'||!game.hand||game.showAt!==null)return;
 let roll=diceHand();
 for(let tries=1;tries<3&&diceRank(roll)<15;tries++)roll=diceHand();
 game.other=roll;
 game.showAt=t+1.15;
 drawDiceActions();
}
function drawDiceCup(c,game){
 c.fillStyle='#594035';c.fillRect(0,0,400,220);
 c.fillStyle='#8c5c44';c.fillRect(0,125,400,95);
 c.fillStyle='#a67654';c.fillRect(0,128,400,3);
 c.fillStyle='#3d282c';c.fillRect(272,50,53,60);
 c.fillStyle='#825636';c.fillRect(276,54,46,53);
 c.fillStyle='#54362e';c.fillRect(274,50,51,7);
 if(game.hand)game.hand.forEach((value,i)=>drawCupDie(c,53+i*49,149,value));
 if(game.result)game.other.forEach((value,i)=>drawCupDie(c,233+i*45,149,value));
}
function drawCupDie(c,x,y,value){
 const pips=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
 c.fillStyle='#efe0b3';c.fillRect(x,y,33,33);
 c.fillStyle='#b9a37f';c.fillRect(x,y+30,33,3);
 c.fillStyle='#3d2c30';
 for(const pip of pips[value])c.fillRect(x+6+pip%3*9,y+6+Math.floor(pip/3)*9,4,4);
}
function paintTableSideGame(t){
 const game=tableSideGame;
 if(!game)return;
 if(!readyAt(game.at)||state.seat!==game.at){closeTableSideGame();return;}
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
 else drawDiceCup(tableSideCtx,game);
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
