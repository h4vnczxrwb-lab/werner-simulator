'use strict';

const cardBlowPanel=document.querySelector('#card-blow-game');
const cardBlowView=document.querySelector('#card-blow-view');
const cardBlowStatus=document.querySelector('#card-blow-status');
const cardBlowPass=document.querySelector('#card-blow-pass');
const cardBlowAgain=document.querySelector('#card-blow-again');
const cardBlowBack=document.querySelector('#card-blow-back');
const cardBlowCtx=cardBlowView.getContext?.('2d');
const blowStackCenter=200;
const bottleLip=153;
const cardHalfWidth=38;
const blowCardDepth=.56;
const bottleSupport=10;
let cardBlow=null;

function newCardBlow(at,names){
 return {at,names,turn:0,count:32,offset:0,slip:0,cleared:0,nextAt:0,result:null,
   aim:null,press:null,puff:null,falling:[],pack:shuffleCards()};
}
function openCardBlow(at,opponent=null){
 const guests=cardGroup(at);
 if(!readyAt(at)||state.seat!==at||activities.cards||flips||tableSideGame||!guests.length||opponent&&!guests.includes(opponent))return;
 const names=opponent?[opponent,...guests.filter(name=>name!==opponent)]:guests;
 if(!canUseTab()&&cashAvailable()<(names.length+1)*drinks.beer.cost){
   speak(playerName(),'Für die Runde fehlt mir das Bargeld. Einen Deckel gibt’s ab Grallegänger.',locationActions);
   return;
 }
 closeCardTable();
 cardBlow=newCardBlow(at,[playerName(),...names]);
 cardBlow.rematch=opponent;
 cardBlowPanel.hidden=false;
 updateCardBlow(cardBlow,'Du fängst an.');
 cardBlowView.focus?.({preventScroll:true});
}
function closeCardBlow(){
 cardBlow=null;
 cardBlowPanel.hidden=true;
}
function blowTop(game){
 return bottleLip-Math.max(1,game.count)*1.25;
}
function blowDrawTop(game){
 return bottleLip-Math.max(1,game.count)*blowCardDepth;
}
function blowYShift(game){return blowDrawTop(game)-blowTop(game);}
function blowStability(game){
 return Math.abs(game.offset+game.slip*.42/Math.max(game.count,1))/bottleSupport;
}
function blowCards(game,x,y,seconds,alcohol,jitter=0,control=1){
 const top=blowTop(game);
 const middle=blowStackCenter+game.offset+game.slip;
 if(Math.abs(x-middle)>105||Math.abs(y-top)>33)return {lost:null,dropped:[]};
 const direction=x<middle?1:-1;
 const power=.26+.77*limit(seconds/.85);
 const verticalMiss=Math.abs(y-(top+1)+jitter*.034*alcohol);
 const horizontalMiss=Math.abs(Math.abs(x-middle)-(cardHalfWidth-6));
 const accuracy=limit(1-verticalMiss/18-horizontalMiss/64);
 const margin=1+(alcohol/300)*.65;
 // A low puff moves the pack; the top card slides farther than the pack does.
 game.offset+=direction*power*(.43+(1-accuracy)*8.8)*margin*control;
 game.slip+=direction*power*(15+173*accuracy)/margin;
 const dropped=[];
 if(blowStability(game)>=1&&!(game.count===1&&Math.abs(game.offset)<bottleSupport&&Math.abs(game.slip)>=cardHalfWidth)){
   return {lost:'stack',dropped};
 }
 while(Math.abs(game.slip)>=cardHalfWidth&&game.count){
   const sign=Math.sign(game.slip);
   dropped.push(sign);
   game.count--;
   game.slip-=sign*cardHalfWidth;
   if(game.count===0)return {lost:'last',dropped};
   if(game.count>1&&blowStability(game)>=1)return {lost:'stack',dropped};
 }
 game.cleared+=dropped.length;
 return {lost:null,dropped};
}
function updateCardBlow(game,message=''){
 const who=game.turn===0?'Du bist dran.':game.names[game.turn]+' ist dran.';
 cardBlowStatus.textContent=game.result??(game.count+' auf der Flasche · '+who+(message?' '+message:''));
 cardBlowPass.disabled=Boolean(game.result)||game.turn!==0||game.cleared===0;
 cardBlowAgain.hidden=!game.result;
}
function passCardBlow(game,t){
 if(game.result||game.cleared===0)return;
 game.turn=(game.turn+1)%game.names.length;
 game.cleared=0;
 game.press=null;
 game.nextAt=t+.86;
 updateCardBlow(game);
}
function settleCardBlow(game,loser,reason){
 if(game.result)return;
 const cost=game.names.length*drinks.beer.cost;
 const premise=reason==='last'?'Die letzte Karte ist gefallen.':'Der Stapel ist von der Flasche gefallen.';
 const charge=loser===playerName();
 if(charge&&!canUseTab()&&cashAvailable()<cost){
   game.result=premise+' Für die Runde fehlt das Bargeld.';
   updateCardBlow(game);
   return;
 }
 if(charge){
   rememberRoundFor(game.names);
   const paid=Math.max(0,Math.min(cashAvailable(),cost));
   if(paid)changeCash(-paid,game.at,host());
   if(paid<cost){
     if(!ledger.tab)ledger.tabSince=ledger.day;
     ledger.tab+=cost-paid;
     eveningProgress().stats.tab+=cost-paid;
   }
 }
 game.loser=loser;
 ledger.blowRounds.push({at:game.at,count:game.names.length,loser});
 if(!charge)rankVictory('kartenblasen');
 rememberRematch('blasen',charge?game.names[1]:loser,!charge);
 storeLedger();
 const excuse=game.rematch===loser?' „Die Flasche stand schief!“':'';
 game.result=premise+' '+(charge?'Du gibst die Runde aus. '+mark(cost)+'.':loser+' gibt die Runde aus.')+excuse;
 updateCardBlow(game);
}
function fireCardBlow(game,x,y,seconds,t,jitter){
 if(game.result)return;
 const who=game.names[game.turn];
 const alcohol=personAlcohol(who,t);
 const initialTop=blowDrawTop(game),initialCount=game.count;
 const result=blowCards(game,x,y,seconds,alcohol,jitter,game.turn===0?cardBlowControlFactor():1);
 game.puff={x,y,until:t+.31,dx:x<blowStackCenter?1:-1};
 result.dropped.forEach((sign,i)=>game.falling.push({sign,at:t+i*.038,y:initialTop,x:blowStackCenter+game.offset,
   card:blowCardIdentity(game,initialCount-i)}));
 if(result.lost){
   if(result.lost==='stack'){
     const sign=Math.sign(game.offset)||1;
     for(let i=0;i<game.count;i++)game.falling.push({sign,at:t+i*.014,y:initialTop+i*blowCardDepth,x:blowStackCenter+game.offset,card:blowCardIdentity(game,game.count-i)});
     game.count=0;
   }
   settleCardBlow(game,who,result.lost);
   return;
 }
 updateCardBlow(game,result.dropped.length?'Runtergepustet: '+result.dropped.length+'.':accuracyHint(game,x,y));
}
function accuracyHint(game,x,y){
 return y>blowTop(game)+8?'Zu tief gezielt.':Math.abs(x-blowStackCenter)<13?'Ziel seitlich an die oberste Karte.':'Die Karte ist verrutscht.';
}
function advanceCardBlow(game,t){
 if(game.result||game.turn===0||t<game.nextAt)return;
 if(game.cleared&&(game.count<=2||Math.random()<.68)){
   passCardBlow(game,t);
   return;
 }
 const middle=blowStackCenter+game.offset+game.slip;
 const direction=game.offset>3?-1:game.offset< -3?1:Math.random()<.5?-1:1;
 const load=personAlcohol(game.names[game.turn],t)/300;
 const target=blowTop(game)+1+(Math.random()-.37)*(10+17*load);
 fireCardBlow(game,middle-direction*32,target,.07+Math.random()*(.38+.4*load),t,Math.random()*2-1);
 game.nextAt=t+.83;
}
function paintCardBlow(t){
 const game=cardBlow;
 if(!game)return;
 if(state.seat!==game.at||!readyAt(game.at)){closeCardBlow();return;}
 advanceCardBlow(game,t);
 if(!cardBlowCtx)return;
 drawCardBlow(game,t);
}
function drawCardBlow(game,t,c=cardBlowCtx){
 const block=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 const oval=(x,y,rx,ry,color)=>{
   c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();
 };
 block(0,0,400,255,'#201c27');
 block(0,206,400,49,'#5a3b34');
 for(let y=210;y<253;y+=9)block(0,y,400,1,'#7c5040');
 oval(200,232,55,8,'#34262b');
 block(190,bottleLip,20,32,'#273c31');block(193,bottleLip,5,35,'#55724a');
 oval(200,187,23,12,'#364e3b');block(177,185,46,44,'#344c39');
 block(180,198,40,22,'#c7a876');block(184,202,31,12,'#9e5839');
 block(181,187,3,40,'#638153');
 paintCardStack(c,blowStackCenter+game.offset,blowDrawTop(game),cardHalfWidth*2,game.count,{depth:blowCardDepth,slip:game.slip});
 game.falling=game.falling.filter(card=>t-card.at<1.1);
 for(const falling of game.falling){
   const age=t-falling.at;
   if(age<0)continue;
   paintCardFlight(c,falling.card,falling.x+falling.sign*age*125,
     falling.y-25*age+155*age*age,39,falling.sign*age*8);
 }
 if(game.puff&&t<game.puff.until){
   const {x,y,dx,until}=game.puff;
   for(let i=0;i<4;i++)block(x-dx*(10+i*10),y+blowYShift(game)-6+i*2,9-i,1,'#bde1de');
 }
 if(!game.result&&game.turn===0){
   const [ax,ay]=game.aim??[168,blowTop(game)+1];
   oval(ax,ay+blowYShift(game),3.4,3.4,blowStability(game)>.72?'#f0a27c':'#f1d096');
   if(game.press)block(139,241,122*limit((t-game.press.at)/.85),3,'#efcc86');
 }
}
function blowCardIdentity(game,count){
 return game.pack?.[count-1]??playingCardAt(count-1);
}
function blowPointerPosition(event){
 const bounds=cardBlowView.getBoundingClientRect();
 return [(event.clientX-bounds.left)*400/bounds.width,(event.clientY-bounds.top)*255/bounds.height-(cardBlow?blowYShift(cardBlow):0)];
}
function beginBlow(game,aim,id){
 if(!game||game.result||game.turn!==0||game.press)return false;
 game.aim=aim;
 game.press={id,at:performance.now()/1000};
 return true;
}
function releaseBlow(game,id){
 if(!game?.press||game.press.id!==id||game.result)return;
 const t=performance.now()/1000;
 const seconds=t-game.press.at;
 game.press=null;
 fireCardBlow(game,...game.aim,seconds,t,Math.random()*2-1);
}
cardBlowView.addEventListener('pointerdown',event=>{
 if(beginBlow(cardBlow,blowPointerPosition(event),event.pointerId)){
   event.preventDefault();
   cardBlowView.setPointerCapture?.(event.pointerId);
 }
});
cardBlowView.addEventListener('pointermove',event=>{
 if(cardBlow?.press?.id===event.pointerId)cardBlow.aim=blowPointerPosition(event);
});
cardBlowView.addEventListener('pointerup',event=>{
 if(cardBlow?.press?.id===event.pointerId)cardBlow.aim=blowPointerPosition(event);
 releaseBlow(cardBlow,event.pointerId);
});
cardBlowView.addEventListener('pointercancel',event=>{
 if(cardBlow?.press?.id===event.pointerId)cardBlow.press=null;
});
cardBlowView.addEventListener('keydown',event=>{
 if(!cardBlow||cardBlow.turn!==0||cardBlow.result)return;
 const aim=cardBlow.aim??[168,blowTop(cardBlow)+1];
 const moves={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,-4],ArrowDown:[0,4]};
 if(event.key in moves){
   event.preventDefault();
   cardBlow.aim=aim.map((value,i)=>value+moves[event.key][i]);
 }else if(event.code==='Space'){
   event.preventDefault();
   beginBlow(cardBlow,aim,'keyboard');
 }
});
cardBlowView.addEventListener('keyup',event=>{
 if(event.code==='Space'){event.preventDefault();releaseBlow(cardBlow,'keyboard');}
});
cardBlowView.addEventListener('blur',()=>{if(cardBlow?.press?.id==='keyboard')cardBlow.press=null;});
cardBlowPass.addEventListener('click',()=>{
 if(cardBlow?.turn===0)passCardBlow(cardBlow,performance.now()/1000);
});
cardBlowBack.addEventListener('click',()=>leaveCardBlow(false));
cardBlowAgain.addEventListener('click',()=>leaveCardBlow(true));

function leaveCardBlow(again){
 const game=cardBlow;
 if(!game)return;
 closeCardBlow();
 if(again&&game.result){
   openCardBlow(game.at);
   return;
 }
 tableVisit(game.at);
}
function serveCardBlowRound(){
 if(cardBlow||evening.order)return;
 const round=ledger.blowRounds.find(round=>readyAt(round.at)&&!ledger.servings[round.at]);
 if(round&&startOrder('beer',round.at,'gift',true,round.count,'beer',round.loser))evening.order.blowRound=round;
}
