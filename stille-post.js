'use strict';

const whisperOrders=[
 {words:'Zwei Himbi und ein Bier',items:['himbi','himbi','beer']},
 {words:'Zwei Bier und ein Himbi',items:['beer','beer','himbi']},
 {words:'Zwei Asbach-Cola und ein Bier',items:['asbach','asbach','beer']},
 {words:'Zwei Bier und ein Asbach-Cola',items:['beer','beer','asbach']},
];
const whisperTable='regulars';
let whisperSolo=null,whisperSerial=0,whisperPending=null,whisperGlasses=null,whisperOnlineSeen=null;

function resetWhisper(){
 whisperSolo=null;whisperSerial=0;whisperPending=null;whisperGlasses=null;whisperOnlineSeen=null;
}
function whisperChoices(heard,turn,choose){
 const options=[heard,heard^1,(heard+2)%whisperOrders.length];
 const offset=turn%3;
 return options.slice(offset).concat(options.slice(0,offset)).map(index=>[whisperOrders[index].words,()=>choose(index)]);
}
function canServeWhisper(){
 return readyAt(whisperTable)&&!evening.order&&!ledger.servings[whisperTable]&&!selfServiceOpen()&&
   evening.minutes<closingTimeFor();
}
function whisperActions(at){
 if(at!==whisperTable||evening.minutes>=closingTimeFor())return [];
 if(onlineSession?.game?.kind==='whisper'&&onlineSession.game.winner===null){
   return [['Stille Post fortsetzen',()=>showOnlineWhisper(onlineSession)]];
 }
 const actions=[];
 const friend=onlineGuest();
 if(friend?.seat===at&&friend.room==='ground')actions.push(['Stille Post zu zweit',()=>startOnlineGame('whisper')]);
 if(cardGroup(at).length)actions.push(['Stille Post spielen',openWhisperSolo]);
 return actions;
}
function openWhisperSolo(){
 if(!canServeWhisper()||whisperPending||whisperGlasses){
   speak(playerName(),'Warte, bis wieder Platz für die Gläser ist.',locationActions);
   return;
 }
 const speakers=cardGroup(whisperTable).filter(name=>name!==onlineGuest()?.role);
 if(!speakers.length)return;
 const turn=ledger.day+whisperSerial++;
 const wanted=(turn-1)%whisperOrders.length;
 whisperSolo={turn,wanted,first:speakers[0],last:speakers[1]??speakers[0]};
 speak(whisperSolo.first,whisperOrders[wanted].words+'. Gib’s weiter!',[
   ['Bestellung weiterflüstern',showWhisperSoloChoices],['Zurück zum Stammtisch',()=>tableVisit(whisperTable)]
 ]);
 actionsMenu.open=true;
}
function showWhisperSoloChoices(){
 const round=whisperSolo;
 if(!round||!readyAt(whisperTable))return;
 speak(round.last,'Was soll ich am Tresen sagen?',whisperChoices(round.wanted,round.turn,passWhisperSolo));
}
function passWhisperSolo(choice){
 const round=whisperSolo;
 if(!round||!readyAt(whisperTable))return;
 const loud=stereo.on&&(kerbDanceFloorOpen()||stereo.volume>=1);
 const heard=loud&&round.turn%4===0?choice^1:choice;
 whisperSolo=null;
 whisperPending={wanted:round.wanted,heard,at:performance.now()/1000};
 speak(round.last,'Ich sag’s weiter. Mal sehen, was zurückkommt.',locationActions);
}
function advanceWhisper(t){
 if(whisperGlasses&&t>=whisperGlasses.until)whisperGlasses=null;
 if(!whisperPending)return;
 if(t-whisperPending.at>18||state.room!=='ground'||state.node!==whisperTable||evening.minutes>=closingTimeFor()){
   whisperPending=null;
   return;
 }
 if(!canServeWhisper())return;
 const round=whisperPending;
 const first=whisperOrders[round.heard].items[0];
 if(startOrder(first,whisperTable,'gift',false,0,'asbach',null,false,round))whisperPending=null;
}
function deliverWhisper(order){
 const t=performance.now()/1000;
 whisperGlasses={items:order.whisperItems,until:t+11};
 order.phase='return';
 if(order.name==='Werner')playServingSound();
 const right=order.whisper.wanted===order.whisper.heard;
 const note=right?' Ist richtig angekommen.':' Bestellt war „'+whisperOrders[order.whisper.wanted].words+'“.';
 const heard=whisperOrders[order.whisper.heard];
 const changed=order.whisperItems.some((item,index)=>item!==heard.items[index]);
 const served=changed?order.whisperItems.map(key=>drinks[key].name).join(' und '):heard.words.toLowerCase();
 const words='Hier, '+served+'.'+(changed?' Asbach ist alle. Dafür gibt’s Mariacron.':'')+note;
 status('Stille Post · '+whisperOrders[order.whisper.heard].words);
 if(readyAt(whisperTable))speak(order.name,words,locationActions);
 else queuePubReaction(order.name,words,t);
}
function drawWhisperGlasses(){
 whisperGlasses?.items.forEach((key,i)=>{
   const [x,y]=serviceItemSpot(whisperTable,key,i);
   atTableDepth(whisperTable,y,()=>drinkSprite(key,x,y));
 });
}
function sendWhisperChoice(session,choice){
 const game=session.game;
 if(onlineSession!==session||game?.kind!=='whisper'||game.winner!==null||game.turn!==session.index)return;
 const command={type:'whisperChoice',choice,rev:game.rev};
 if(session.busy){session.queued=command;return;}
 void syncOnline(performance.now()/1000,command);
}
function showOnlineWhisper(session){
 const game=session.game;
 if(game?.kind!=='whisper')return;
 if(game.winner!==null){
   if(game.loss==='forfeit'){
     if(readyAt(whisperTable))speak(playerName(),'Die Stille Post wurde abgebrochen.',locationActions);
     return;
   }
   if(whisperOnlineSeen===game.start)return;
   whisperOnlineSeen=game.start;
   if(readyAt(whisperTable)){
     whisperPending={wanted:game.wanted,heard:game.heard,at:performance.now()/1000};
     speak(playerName(),'Die Bestellung ist am Tresen angekommen.',locationActions);
   }
   return;
 }
 if(!readyAt(whisperTable))return;
 const friend=onlinePlayerLabel(session.players[1-session.index]);
 if(game.turn!==session.index){
   speak(playerName(),friend+' ist mit Flüstern dran.',locationActions);
   return;
 }
 const line=game.hops?'Du hörst von '+friend+' leise: „':'Die erste Bestellung lautet leise „';
 speak(playerName(),line+whisperOrders[game.heard].words+'“.',[
   ['Bestellung weiterflüstern',()=>{
     const live=session.game;
     if(!readyAt(whisperTable)||live?.rev!==game.rev)return;
     speak(playerName(),game.hops?'Was meldest du am Tresen?':'Was flüsterst du '+friend+' zu?',
       whisperChoices(game.heard,game.start+game.hops,choice=>sendWhisperChoice(session,choice)));
   }],
   ['Stille Post abbrechen',()=>sendWhisperForfeit(session)],
 ]);
 actionsMenu.open=true;
}
function sendWhisperForfeit(session){
 const game=session.game;
 if(onlineSession!==session||game?.kind!=='whisper'||game.winner!==null)return;
 const command={type:'forfeit',rev:game.rev};
 if(session.busy){session.queued=command;return;}
 void syncOnline(performance.now()/1000,command);
}
