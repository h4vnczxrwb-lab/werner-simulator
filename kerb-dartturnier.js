'use strict';

const cupPanel=document.querySelector('#kerb-dart-cup');
const cupBracket=document.querySelector('#kerb-cup-bracket');
const cupPlay=document.querySelector('#kerb-cup-play');
const cupInfo=document.querySelector('#kerb-cup-info');
const cupLegPoints=201;

function checkedKerbCup(value,day){
 if(!value||value.day!==day||!Array.isArray(value.pairs)||value.pairs.length!==2)return null;
 const pairs=value.pairs;
 if(!pairs.every(pair=>Array.isArray(pair)&&pair.length===2&&pair.every(name=>Object.hasOwn(dartSkills,name)))||
   new Set(pairs.flat()).size!==4||pairs[0][0]!==playerName())return null;
 const semifinal=pairs[0].includes(value.semifinal)?value.semifinal:null;
 const other=pairs[1].includes(value.other)?value.other:null;
 const winner=semifinal&&other&&[semifinal,other].includes(value.winner)?value.winner:null;
 return {day,pairs,semifinal,other,winner};
}
function cupEntrants(){
 const names=opponentNames().filter(name=>name!=='Idde');
 if(names.length<3&&opponentNames().includes('Idde'))names.push('Idde');
 const seeded=names.includes('Toady')?'Toady':names.at(-1);
 const opponents=names.filter(name=>name!==seeded);
 return opponents.length>=2?[[playerName(),opponents[0]],[seeded,opponents[1]]]:null;
}
function openKerbCup(){
 if(!kerb.active||!readyForDart())return;
 cupPanel.hidden=false;
 renderKerbCup();
}
function closeKerbCup(){
 cupPanel.hidden=true;
}
function renderKerbCup(){
 const cup=ledger.kerbCup?.day===ledger.day?ledger.kerbCup:null;
 const pairs=cup?.pairs??cupEntrants();
 const rows=(pairs??[]).map((pair,index)=>{
   const winner=index===0?cup?.semifinal:cup?.other;
   return {stage:'Halbfinale '+(index+1),match:pair.join(' gegen '),result:winner?'Weiter: '+winner:''};
 });
 if(pairs)rows.push({
   stage:'Finale',
   match:(cup?.semifinal??'Sieger Halbfinale 1')+' gegen '+(cup?.other??'Sieger Halbfinale 2'),
   result:cup?.winner?'Turniersieg: '+cup.winner:''
 });
 cupBracket.replaceChildren(...rows.map(({stage,match,result})=>{
   const item=document.createElement('li');
   const title=document.createElement('h3');
   const names=document.createElement('p');
   title.textContent=stage;
   names.textContent=match;
   item.append(title,names);
   if(result){
     const score=document.createElement('p');
     score.className='cup-result';
     score.textContent=result;
     item.append(score);
   }
   return item;
 }));
 cupPlay.disabled=!pairs||Boolean(cup?.winner)||Boolean(cup?.semifinal&&cup.semifinal!==playerName());
 cupPlay.textContent=!cup?'Eintragen und Halbfinale spielen':cup.semifinal?'Finale spielen':'Halbfinale spielen';
 cupInfo.textContent=!pairs?'Vier Leute braucht ihr. Warte, bis noch ein paar ankommen.':cup?.winner?
   (cup.winner===playerName()?'Du gewinnst das Kerbturnier!':cup.winner+' gewinnt das Kerbturnier.'):
   cup?.semifinal&&cup.semifinal!==playerName()?'Du bist im Halbfinale ausgeschieden. Das Finale steht auf dem Zettel.':
     'Halbfinale und Finale spielt ihr jeweils auf 201 Punkte. Mit steigendem Pegel schwankt das Ziel.';
}
function cupAiWinner(pair,t){
 const scores=pair.map(name=>dartSkill(name)-personAlcohol(name,t)/650+Math.random()*.55);
 return pair[scores[0]>=scores[1]?0:1];
}
function playNextCupMatch(){
 if(!kerb.active||!readyForDart()||dartFocus())return;
 let cup=ledger.kerbCup;
 if(cup?.day!==ledger.day){
   const pairs=cupEntrants();
   if(!pairs){renderKerbCup();return;}
   cup=ledger.kerbCup={day:ledger.day,pairs,semifinal:null,other:null,winner:null};
   storeLedger();
 }
 if(cup.winner||cup.semifinal&&cup.semifinal!==playerName())return;
 const final=Boolean(cup.semifinal);
 const opponent=final?cup.other:cup.pairs[0][1];
 const t=performance.now()/1000;
 if(phoneActor(opponent)){
   cupInfo.textContent=opponent+' ist noch am Telefon. Gleich geht’s weiter.';
   return;
 }
 if(personAsleep(opponent,t)||opponent==='Idde'&&evening.leaving){
   finishCupMatch({cupRound:final?'final':'semi',winner:playerName()},t);
   renderKerbCup();
   return;
 }
 closeKerbCup();
 beginDartMatch(opponent,cupLegPoints,final?'final':'semi');
}
function finishCupMatch(game,t){
 const cup=ledger.kerbCup;
 if(!game.cupRound||cup?.day!==ledger.day)return;
 if(game.cupRound==='semi'&&!cup.semifinal){
   cup.semifinal=game.winner;
   cup.other=cupAiWinner(cup.pairs[1],t);
   if(cup.semifinal!==playerName())cup.winner=cupAiWinner([cup.semifinal,cup.other],t);
 }else if(game.cupRound==='final'&&cup.semifinal===playerName()&&!cup.winner){
   cup.winner=game.winner;
   if(cup.winner===playerName())countRankingSuccess('kerbdart');
 }
 storeLedger();
}
cupPlay.addEventListener('click',playNextCupMatch);
document.querySelector('#kerb-cup-close').addEventListener('click',()=>{closeKerbCup();if(readyForDart())darts();});
