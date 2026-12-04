'use strict';

function rememberRoundFor(names){
 for(const name of names){
   if(roles.includes(name)&&name!==playerName()&&!ledger.stories.rounds[name])ledger.stories.rounds[name]=ledger.day;
 }
}
function returnRoundGuest(at){
 if(evening.order||ledger.servings[at]||selfServiceOpen())return null;
 const rounds=ledger.stories.rounds;
 const t=performance.now()/1000;
 if(at==='regulars'&&rounds.Holger&&rounds.Holger<ledger.day&&holgerAtTable(t)&&!personAsleep('Holger',t)&&!hasGuestWcTrip('Holger')&&!sockScene)
   return 'Holger';
 return cardGroup(at).find(name=>rounds[name]&&rounds[name]<ledger.day)??null;
}
function offerReturnRound(name,at){
 if(returnRoundGuest(at)!==name||!readyAt(at))return;
 speak(name,name==='Holger'&&villageStories().holgerHelpDay?'Du hast meinen Deckel übernommen. Heut geht das Bier auf mich.':'Du hast letztens für mich mitgezahlt. Heut bin ich dran. Ein Bier?',[
   ['Bier annehmen',()=>{
     if(returnRoundGuest(at)!==name||!startOrder('beer',at,'gift',true,0,'beer',name))return;
     evening.order.returnRound=name;
     speak(name,'Das geht auf mich.',locationActions);
   }],
   ['Später vielleicht',()=>speak(playerName(),'Heb’s mir für später auf.',locationActions)],
 ]);
 actionsMenu.open=true;
}
function advanceReturnRound(t){
 const at=state.seat;
 if(!Object.hasOwn(seats,at)||at==='stools'||!readyAt(at)||!pubRemark.hidden||
   tableSideGame||cardBlow||flips||tapGame||wernerStory||activities.cards)return;
 const name=returnRoundGuest(at);
 if(!name||eveningScenes.roundAnnounced===name)return;
 eveningScenes.roundAnnounced=name;
 showPubRemark(name,'Du hast für mich mitgezahlt. Heut bin ich dran!',t,5);
 refreshLocationMenu();
}
function tableQuiz(at){
 const guests=cardGroup(at);
 if(!readyAt(at)||!guests.length||ledger.stories.quizDay===ledger.day)return;
 const dart=ledger.stories.lastDart;
 const actual=dart&&dart.day<ledger.day;
 const answer=actual?dart.winner:null;
 const speaker=guests[0];
 const names=actual?[...new Set([dart.players[0],dart.players[1],...guests,playerName(),'Tim','Manu','Patrick'])].slice(0,3):[];
 const question=actual?(dart.day===ledger.day-1?'Wer hat gestern eigentlich beim Dart gewonnen?':'Wer hat beim letzten Dartspiel eigentlich gewonnen?'):
   'Kurze Frage: Was kostet Lissys Hähnchen mit Pommes?';
 const choices=actual?names:['3 DM','5,50 DM','8 DM'];
 const correct=answer??'5,50 DM';
 speak(speaker,question,choices.map(choice=>[choice,()=>{
   if(ledger.stories.quizDay===ledger.day||!readyAt(at))return;
   ledger.stories.quizDay=ledger.day;storeLedger();
   const timWasThere=actual&&dart.players.includes('Tim')&&guests.includes('Tim')&&dart.winner!=='Tim';
   if(timWasThere)queuePubReaction('Tim','Nach meinem besten Wurf hättet ihr die Partie schon abpfeifen müssen.',performance.now()/1000,1.9);
   speak(speaker,choice===correct?'Stimmt. '+(actual?correct+' hat gewonnen.':'Fünf Mark fünfzig.'):
     'Nee. '+(actual?correct+' hat gewonnen.':'Fünf Mark fünfzig für das Hähnchen.'),locationActions);
 }]));
 actionsMenu.open=true;
}
