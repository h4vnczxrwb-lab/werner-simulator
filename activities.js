'use strict';

const activities={dart:null,cards:null,iddeDeclined:false};
const dartSkills=Object.freeze({Tim:.25,Toady:.78,Patrick:.53,Manu:.48,Idde:.42,Holger:.44});
const dartTargets={single:'Auf die 20',triple:'Auf Triple 20',bull:'Auf Bull'};
const boardCenter=[129,157];
const opponentSpot=[205,185];
const dartsCost=100;
const cardStake=10;

function clearActivities(){
 activities.dart=null;
 cancelDartDouble();
 closeDart3d();
 closeKerbCup();
 closeCardBlow();
 activities.cards=null;
 closeCardTable();
 activities.iddeDeclined=false;
}
function readyForDart(){return readyAt('dart');}
function dartFocus(){return readyForDart()&&Boolean(activities.dart&&!activities.dart.winner);}
function opponentNames(){
 return evening.arrived.filter(name=>name in dartSkills&&name!==playerName()&&name!==onlineGuest()?.role&&!personAsleep(name)&&!guestAtActivity(name)&&
   (name!=='Idde'||!evening.leaving&&!activities.iddeDeclined)&&
   (name!=='Toady'||!phoneActor('Toady')));
}
function dartChoices(){
 const rematch=rematchFor('dart');
 const names=opponentNames();
 if(rematch&&names.includes(rematch.name)){
   return [['Rückrunde gegen '+rematch.name,()=>buyDartGame(rematch.name)],...names.filter(name=>name!==rematch.name).map(name=>['Gegen '+name,()=>buyDartGame(name)])];
 }
 return names.map(name=>['Gegen '+name,()=>buyDartGame(name)]);
}
function buyDartGame(opponent,iddeLeftHand=false){
 if(playerAsleep()||!readyForDart()||dartFocus()||
   !(iddeLeftHand?opponent==='Idde'&&canPlayIddeDartBet():opponentNames().includes(opponent))){darts();return;}
 if(opponent==='Idde'&&!iddeLeftHand){
   activities.iddeDeclined=true;
   speak('Idde','Ich hab eigentlich keine Lust.',[...dartChoices(),['Zurück zum Automaten',darts]]);
   return;
 }
 if(cashAvailable()<dartsCost){speak(playerName(),'Für den Automaten brauche ich eine Mark.',[['Zurück',darts]]);return;}
 changeCash(-dartsCost,'dart');
 storeLedger();
 beginDartMatch(opponent,301,null,iddeLeftHand);
}
function beginDartMatch(opponent,points=301,cupRound=null,iddeLeftHand=false){
 activities.dart={players:[playerName(),opponent],remaining:[points,points],turn:0,round:1,start:points,bestVisit:[0,0],throws:[],boardDarts:[],last:null,flight:null,winner:null,nextAt:0,
   rematch:!cupRound&&rematchFor('dart')?.name===opponent,cupRound,iddeLeftHand};
 state.facing=-1;
 darts();
 openDart3d();
}
function dartSkill(name){return dartSkills[name]??.5;}
function throwResult(aim,roll=Math.random(),name=playerName()){
 const skill=dartSkill(name);
 const miss=.25-skill*.23;
 if(roll<miss)return {points:0,label:'Daneben'};
 const accuracy=(roll-miss)/(1-miss);
 if(aim==='bull'){
   if(accuracy>1-(.035+skill*.23))return {points:50,label:'Bullseye'};
   if(accuracy>1-(.20+skill*.34))return {points:25,label:'Bull'};
   return accuracy<.45?{points:12,label:'12'}:{points:18,label:'18'};
 }
 if(aim==='triple'&&accuracy>1-(.035+skill*.38))return {points:60,label:'Triple 20'};
 if(accuracy<.40-skill*.32)return {points:1,label:'1'};
 if(accuracy<.58-skill*.37)return {points:5,label:'5'};
 if(aim==='single'&&accuracy>.94)return {points:40,label:'Doppel 20'};
 return {points:20,label:'20'};
}
function checkoutValue(points){
 return points>=1&&(points<=20||points===25||points===50||points<=40&&points%2===0||points<=60&&points%3===0)?points:null;
}
function aimedDart(points,roll=Math.random(),name=playerName()){
 const skill=dartSkill(name);
 if(roll<.25-skill*.23)return {points:0,label:'Daneben'};
 if(roll>1-(.28+skill*.48))return {points,label:String(points)};
 return {points:points===1?5:1,label:points===1?'5':'1'};
}
function dartLine(game){
 const names=game.players.map((name,i)=>name+' '+game.remaining[i]);
 const total=game.throws.reduce((sum,a)=>sum+a.points,0);
 const leg='Runde '+game.round+' · '+names.join(' | ');
 if(game.winner)return leg+' · '+game.winner+' gewinnt!';
 const comment=game.remark&&dart3dPanel.hidden?' '+game.remark:'';
 const finished=game.last?' '+game.last.name+' warf '+game.last.total+(game.last.bust?' (überworfen).':'.'):'';
 const marks=game.throws.map(item=>item.points).join(' + ');
 return leg+'. '+game.players[game.turn]+' ist dran. '+(marks?'Würfe '+marks+' = '+total+'. ':'')+finished+comment;
}
function darts(){
 if(activities.dart?.outage){showDartOutage();return;}
 if(doubleScene?.phase==='choice'){showDartDoubleChoice();return;}
 cancelDartDouble();
 const game=activities.dart;
 if(game)updateDart3dStatus(game);
 if(!game||game.winner){
   const options=dartChoices();
   if(canPlayIddeDartBet())options.unshift(['Iddes Linkshänder-Wette spielen · 1 DM',()=>buyDartGame('Idde',true)]);
   if(game?.iddeLeftHand&&game.winner===playerName()&&pubEvenings().bet?.stage==='gewonnen')
     options.unshift(['Mit Idde über die Niederlage reden',decideIddeDartResult]);
   const available=options.length>0;
   if(onlineSession)options.unshift(['Dart zu zweit online',()=>startOnlineGame('dart')]);
   if(onlineSession&&kerb.active)options.unshift(['Dart-Dorfduell · Doppel 301',()=>startOnlineGame('doubles')]);
   if(doubleSceneAvailable())options.unshift(['Toadys Doppel-16 ansehen',openDartDouble]);
   if(kerb.active)options.unshift(['Kerb-Dartturnier · Turnierbaum',openKerbCup]);
   options.push(...pubFindAction('dartzettel'),...pubFindAction('scheinwerfer'),['Dart-Rangliste ansehen',openStatistics]);
   options.push([state.shirtOn?'T-Shirt ausziehen':'T-Shirt anziehen',()=>{toggleShirt();darts();}]);
   speak(playerName(),game?.winner?dartLine(game)+(game.cupRound?' Schau auf den Turnierbaum.':' Neue Partie: 1 DM.'):'Abwurflinie bei den Hockern. 301 zu zweit, drei Würfe pro Runde. Eine Partie kostet 1 DM.'+(available?'':' Gerade ist keiner der Jungs frei.'),options);
   return;
 }
 const options=game.turn===0&&!game.flight?Object.entries(dartTargets).map(([aim,name])=>[name,()=>launchDart(aim,performance.now()/1000)]):[];
 const finish=checkoutValue(game.remaining[0]);
 if(options.length&&finish)options.unshift(['Auf '+finish+' zum Ausmachen',()=>launchDart(finish,performance.now()/1000)]);
 options.push(['3D-Wurfansicht öffnen',openDart3d]);
 speak('Dartautomat',dartLine(game),options);
}
function launchDart(aim,t){
 const game=activities.dart;
 if(!game||game.outage||game.flight||game.winner||(game.turn===0&&(!readyForDart()||playerAsleep())))return;
 const name=game.players[game.turn];
 if(!game.throws.length)game.boardDarts=[];
 const spreadFactor=game.iddeLeftHand&&game.turn===1?1.32:1;
 const boardHit=actualDartHit(aim,name,t,typeof aim==='object',spreadFactor);
 const result=dartBoardScore(boardHit);
 const hit=[boardCenter[0]+boardHit.x*6,boardCenter[1]-boardHit.y*8];
 game.flight={begin:t,player:game.turn,result,hit,boardHit};
 game.nextAt=0;
 if(readyForDart())darts();
}
function finishThrow(game,t){
 const flight=game.flight;
 const turn=game.turn;
 const item=flight.result;
 recallDartOutage(game,item,t);
 game.throws.push(item);
 game.lastHit=item;
 const thrower=game.players[turn];
 const other=game.players[1-turn];
 if(item.points===60)game.remark=other+' ruft: „Wow, Triple 20! Den Pfeil sollst du dir einrahmen, '+thrower+'!“';
 else if(item.points===0){
   const quips=['Der war wichtig.','Genau da wollt’ ich hin.','Die Wand hat jetzt auch einen Punkt.'];
   const n=game.misses??0;
   game.remark=(n%3===2?other:thrower)+': „'+quips[n%3]+'“';
   game.misses=n+1;
 }else if(item.label==='Bullseye')game.remark=other+': „Mitten ins Schwarze, '+thrower+'!“';
 if(flight.boardHit&&Math.hypot(flight.boardHit.x,flight.boardHit.y)<=1.14)(game.boardDarts??=[]).push({...flight.boardHit,player:turn});
 const total=game.throws.reduce((sum,a)=>sum+a.points,0);
 const remaining=game.start-total;
 if(remaining>=0){
   game.remaining[turn]=remaining;
   game.bestVisit[turn]=Math.max(game.bestVisit[turn],total);
 }
 if(remaining===0){
   game.winner=game.players[turn];
   game.last={name:game.winner,total,bust:false};
   recordDartMatch(game);
   recordIddeDartBet(game);
   finishCupMatch(game,t);
   if(turn===0&&game.rematch)queuePubReaction(game.players[1],'Mit den Pfeilen kann keiner treffen. Die fliegen von selber schief.',t,1);
 }else if(game.throws.length===3||remaining<0){
   if(remaining<0)game.remaining[turn]=game.start;
   game.last={name:game.players[turn],total,bust:remaining<0};
   game.turn=1-turn;
   if(game.turn===0)game.round++;
   game.start=game.remaining[game.turn];
   game.throws=[];
 }
 game.flight=null;
 game.nextAt=t+.55;
 if(readyForDart())darts();
}
function advanceActivities(t){
 advanceDartDouble(t);
 const game=activities.dart;
 if(!dartFocus()){
   if(game?.outage){resumeOutageMusic(game);game.outage=null;game.flight=null;}
   if(!game?.winner)closeDart3d();
   return;
 }
 if(personAsleep(game.players[1],t)&&!game.flight){
   if(game.cupRound){
     game.winner=playerName();
     finishCupMatch(game,t);
     closeDart3d();openKerbCup();
     return;
   }
   activities.dart=null;
   closeDart3d();
   speak('Dartautomat',game.players[1]+' ist eingenickt. Die Partie ist vorbei.',[['Zurück zum Automaten',darts]]);
   return;
 }
 if(game.outage)return;
 if(game.flight){
   const elapsed=t-game.flight.begin;
   if(elapsed>=.57&&interruptDartWithOutage(game,t))return;
   if(elapsed>=1.05)finishThrow(game,t);
 }else if(game.turn===1&&t>=game.nextAt){
   const rest=game.remaining[1];
   launchDart(checkoutValue(rest)??(rest>170?'triple':'single'),t);
 }
}
function armMotion(shoulderX,shoulderY,handX,handY,shirt,flesh,height){
 const shoulder=[shoulderX,shoulderY];
 const hand=withinReach(shoulder,[handX,handY],height*(upperArmRatio+forearmRatio));
 const elbow=boundedElbow(shoulder,hand,height,Math.sign(handX-shoulderX)||1);
 line([shoulder,elbow],shirt,3);
 line([elbow,hand],flesh,2);
 box(hand[0]-1,hand[1]-1,2,2,flesh);
 return hand;
}
const dartRelease=.40;
const dartLands=.68;
function dartThrowPose(flight,player,t,shirtless=false,guestMatch=false){
 if(!flight||flight.player!==player||!guestMatch&&!dartFocus())return null;
 const age=t-flight.begin;
 if(age<0||age>.73)return null;
 const row=age<.15?0:age<dartRelease?1:age<.56?2:0;
 const prop=age<dartRelease?(x,y)=>drawDartPixel(x+2,y-1,0):null;
 return {row,shirtless,prop};
}
function drawDartPixel(x,y,angle){
 ctx.save();
 ctx.translate(x,y);
 ctx.rotate(angle);
 line([[-4,0],[3,0]],'#575862',1);
 box(-4,-2,2,4,'#b95f60');
 box(0,-1,3,2,'#aa9480');
 box(3,0,2,1,'#dad6c8');
 ctx.restore();
}
function drawDartActivity(t){
 const [x,y]=nodes.dart;
 line([[x-7,y-12],[x-7,y+14]],'#d9a779',2,[3,2]);
 const game=activities.dart;
 if(!dartFocus())return;
 const waiting=game.players[1];
 const flight=game.flight;
 if(state.y<=opponentSpot[1])drawTim(t);
 sprite(opponentSpot[0],opponentSpot[1],waiting,t,false,null,-1,dartThrowPose(flight,1,t));
 if(state.y>opponentSpot[1])drawTim(t);
 if(!flight||game.outage)return;
 const elapsed=t-flight.begin;
 const start=flight.player===0?nodes.dart:opponentSpot;
 if(elapsed>=dartRelease&&elapsed<dartLands){
   const travel=(elapsed-dartRelease)/(dartLands-dartRelease);
   const [handX,handY]=gestureHand(game.players[flight.player],2);
   const startX=start[0]-handX,startY=start[1]+handY;
   const x=mix(startX,flight.hit[0],travel),y=mix(startY,flight.hit[1],travel)-3*Math.sin(travel*Math.PI);
   drawDartPixel(x,y,Math.atan2(flight.hit[1]-startY,flight.hit[0]-startX));
 }else if(elapsed>=dartLands){
   const popup=flight.result.points?flight.result.points+' Punkte':'0 · daneben';
   const roof=elapsed>.66?141:145;
   box(boardCenter[0]+5,roof-10,60,13,'#282130');
   label(popup,boardCenter[0]+35,roof,'#ffdda2',8);
 }
}

const suits=['♣','♠','♥','♦'];
const ranks=['7','8','9','10','Bube','Dame','König','Ass'];
function playingCardAt(index){
 const value=index%ranks.length;
 return {suit:suits[Math.floor(index/ranks.length)],rank:ranks[value],value};
}
function shuffleCards(){
 const pack=Array.from({length:32},(_,index)=>playingCardAt(index));
 for(let i=pack.length-1;i>0;i--){
   const slot=Math.floor(Math.random()*(i+1));
   [pack[i],pack[slot]]=[pack[slot],pack[i]];
 }
 return pack;
}
function refreshClothes(){
 const button=document.querySelector('#clothes');
 button.hidden=state.room!=='ground'||!shirtlessArt[playerName()];
 button.textContent=state.shirtOn?'T-Shirt ausziehen':'T-Shirt anziehen';
}
function toggleShirt(){
 if(playerAsleep())return;
 const t=performance.now()/1000;
 if(playerName()==='Raymundo'){
   if(t-raymundo.playerShirtMotion?.begin<friendShirtDuration||state.trail.length||state.freeTarget||evening.sip||evening.group)return;
   mundiShirtMotion(t,!state.shirtOn);
 }
 state.shirtOn=!state.shirtOn;
 refreshClothes();
 if(!state.shirtOn)reactFromTheBar(t);
}
function cardGroup(at='regulars'){
 const group=clubAt(at).map(guest=>guest.name);
 const now=performance.now()/1000;
 if(at==='regulars'&&group.length<3&&holgerAtTable(now)&&!personAsleep('Holger',now)&&!hasGuestWcTrip('Holger')&&!sockScene){
   group.push('Holger');
 }
 return group;
}
function cardName(card){return card.rank+' '+card.suit;}
function startCards(mode,at=state.seat,round=null){
 if(!readyAt(at)||state.seat!==at||activities.cards||cardBlow||flips||tableSideGame)return;
 if(cashAvailable()<cardStake){speak(playerName(),'Für ein Blatt brauche ich 10 Pfennig.',[['Zurück zum Tisch',()=>tableVisit(at)]]);return;}
 const names=round?.opponents??cardGroup(at);
 if(!names.length){speak(playerName(),'Am Tisch ist noch niemand zum Kartenspielen da.',[['Warten',()=>cards(at)],['Zurück zum Tisch',()=>tableVisit(at)]]);return;}
 if(mode==='Metzger'&&names.length<2){speak(playerName(),'Für Metzger müsst ihr mindestens zu dritt sein.',[['Zur Kartenauswahl',()=>cards(at)]]);return;}
 const shuffled=shuffleCards();
 const quartetRanks=[...new Set(shuffled.map(card=>card.rank))].slice(0,names.length+1);
 const pack=mode==='Metzger'?shuffled.filter(card=>quartetRanks.includes(card.rank)):shuffled;
 const size=mode==='21'?2:mode==='Metzger'?4:0;
 changeCash(-cardStake,at);
 storeLedger();
 const game=activities.cards={at,mode,players:[playerName(),...names].map(name=>({name,hand:pack.splice(0,size)})),pack,last:'',passes:0,race:null,onFinish:round?.onFinish};
 if(mode==='Metzger')checkMetzgerQuartet(game,performance.now()/1000);
 cardsMenu(game);
}
function score21(hand){
 const values=hand.map(card=>card.rank==='Ass'?11:card.value>3?10:Number(card.rank));
 let total=values.reduce((sum,value)=>sum+value,0);
 for(const value of values)if(value===11&&total>21)total-=10;
 return total;
}
function finishCards(game,totals){
 const ours=totals[0],best=Math.max(...totals.slice(1));
 const delta=Math.sign(ours-best);
 const score=game.players.map((player,i)=>player.name+' '+(totals[i]<0?'überzogen':totals[i])).join(' · ');
 finishCardGame(game,delta,game.mode==='Heb ab'?game.last:score);
}
function finishCardGame(game,delta,summary){
 if(delta>0)rankVictory('karten');
 changeCash(cardStake*(1+delta),game.at);
 storeLedger();
 activities.cards=null;
 const words=summary+'. '+(delta>0?'10 Pfennig gewonnen.':delta<0?'10 Pfennig verloren.':'Unentschieden. 10 Pfennig zurück.');
 const options=[['Noch eine Runde Karten',()=>cards(game.at)],['Zurück zum Tisch',()=>tableVisit(game.at)]];
 if(game.onFinish){
   closeCardTable();
   speak(nameOf(game.at),game.mode+' · '+words,options);
 }else showCardTable(game,words,options.map(([label,action])=>[label,()=>{closeCardTable();action();}]),true);
 game.onFinish?.(delta);
}
function hold21(game){
 const totals=game.players.map((player,i)=>{
   if(i)while(score21(player.hand)<16&&game.pack.length)player.hand.push(game.pack.shift());
   const total=score21(player.hand);
   return total>21?-1:total;
 });
 finishCards(game,totals);
}
function cutCards(game,offset){
 const length=game.pack.length;
 game.pack.push(...game.pack.splice(0,Math.floor(length*offset)));
 for(const player of game.players)player.hand.push(game.pack.shift());
 game.last=game.players.map(player=>player.name+' zieht '+cardName(player.hand[0])).join(', ');
 const scores=game.players.map(player=>player.hand[0].value+7);
 finishCards(game,scores);
}
function checkMetzgerQuartet(game,t){
 const first=game.players.find(player=>player.hand.every(card=>card.rank===player.hand[0].rank));
 if(!first)return;
 game.race={
   first:first.name,
   stones:game.players.length-1,
   taken:[first.name],
   reaching:game.players.slice(1).filter(player=>player!==first).map(player=>({
     name:player.name,at:t+1.45+Math.random()*1.9+personAlcohol(player.name,t)/280,
   })).sort((a,b)=>a.at-b.at),
 };
}
function metzgerDiscard(hand){
 if(Math.random()<.17)return Math.floor(Math.random()*hand.length);
 const counts=hand.map(card=>hand.filter(other=>other.rank===card.rank).length);
 return counts.indexOf(Math.min(...counts));
}
function passMetzger(game,index,t){
 if(activities.cards!==game||game.race||!readyAt(game.at)||state.seat!==game.at)return;
 const discarded=game.players.map((player,i)=>player.hand.splice(i?metzgerDiscard(player.hand):index,1)[0]);
 game.players.forEach((player,i)=>player.hand.push(discarded[(i+discarded.length-1)%discarded.length]));
 game.passes++;
 game.last='Du bekommst '+cardName(discarded.at(-1))+'.';
 checkMetzgerQuartet(game,t);
 cardsMenu(game);
}
function claimMetzgerStone(game){
 const race=game.race;
 if(activities.cards!==game||!race||!readyAt(game.at)||state.seat!==game.at)return;
 advanceMetzger(performance.now()/1000);
 if(activities.cards!==game||race.taken.includes(playerName()))return;
 race.taken.push(playerName());
 advanceMetzger(performance.now()/1000);
 if(activities.cards===game)cardsMenu(game);
}
function advanceMetzger(t){
 const game=activities.cards;
 const race=game?.race;
 if(!race||!readyAt(game.at)||state.seat!==game.at)return;
 while(race.taken.length<race.stones&&race.reaching[0]?.at<=t)race.taken.push(race.reaching.shift().name);
 if(race.taken.length<race.stones)return;
 const loser=game.players.find(player=>!race.taken.includes(player.name)).name;
 finishCardGame(game,loser===playerName()?-1:1,loser===playerName()?'Du bist ohne Spielstein geblieben':loser+' bleibt ohne Spielstein');
}
function cardsMenu(game){

 if(game.mode==='21'){
   const hand=game.players[0].hand;
   showCardTable(game,'21 · '+game.players.map(player=>player.name).join(', ')+' · '+hand.map(cardName).join(', ')+' = '+score21(hand)+'. Möglichst nah an 21 bleiben.',[
     ['Karte ziehen',()=>{if(game.pack.length)hand.push(game.pack.shift());if(score21(hand)>=21||!game.pack.length)hold21(game);else cardsMenu(game);}],
     ['Halten',()=>hold21(game)]
   ]);
 }else if(game.mode==='Heb ab'){
   showCardTable(game,'Heb ab. Jeder nimmt eine Karte. Die höchste gewinnt.',[
     ['Oben abheben',()=>cutCards(game,.2)],['Mittig abheben',()=>cutCards(game,.5)],['Tief abheben',()=>cutCards(game,.78)]
   ]);
 }else{
   const race=game.race;
   const help='Vier gleiche Karten sammeln. Beim ersten Quartett sofort einen Stein schnappen.';
   if(race){
     const remaining=Math.max(0,race.stones-race.taken.length);
     showCardTable(game,race.first+' hat vier gleiche! '+remaining+' Spielstein'+(remaining===1?'':'e')+' übrig.',
       race.taken.includes(playerName())?[]:[['Spielstein schnappen!',()=>claimMetzgerStone(game)]]);
   }else{
     showCardTable(game,'Metzger · '+(game.last||help)+' Welche Karte gibst du weiter?',
       game.players[0].hand.map((card,i)=>['Weitergeben: '+cardName(card),()=>passMetzger(game,i,performance.now()/1000)]));
   }
 }
}
function cards(at=state.seat){
 if(!Object.hasOwn(seats,at)||!readyAt(at)||state.seat!==at||cardBlow||flips||tableSideGame)return;
 const game=activities.cards;
 if(game){
   if(game.at===at)cardsMenu(game);
   else speak(playerName(),'Die Runde liegt noch am '+nameOf(game.at)+'.',[
     ['Zur laufenden Runde',()=>travel(game.at,()=>{state.seat=game.at;cards(game.at);})],
     ['Zurück zum Tisch',()=>tableVisit(at)],
   ]);
   return;
 }
 closeCardTable();
 const group=cardGroup(at);
 const actions=[['Jungs zum Kartenspielen rufen',()=>inviteFriends(at,'cards')]];
 if(group.length){
   const rematch=rematchFor('blasen');
   if(rematch&&group.includes(rematch.name))actions.push(['Rückrunde Kartenblasen mit '+rematch.name,()=>openCardBlow(at,rematch.name)]);
   actions.push(['Kartenblasen · um eine Runde',()=>openCardBlow(at)]);
   for(const mode of ['21','Heb ab','Metzger'])actions.push([mode+' · 10 Pfennig',()=>startCards(mode,at)]);
 }
 else actions.push(['Nochmal nachsehen',()=>cards(at)]);
 actions.push(['Zurück zum Tisch',()=>tableVisit(at)]);
 speak(nameOf(at),group.length?'Welches Spiel? Am Tisch: '+group.join(', ')+'.':'Sobald jemand am Tisch sitzt, könnt ihr spielen.',actions);
}
