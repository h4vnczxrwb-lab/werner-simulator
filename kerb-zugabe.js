'use strict';

const lastSongVotingTime=29*60+40;
const lastSongTime=29*60+55;
const grillOpen=document.querySelector('#kerb-grill-open');
const grillPanel=document.querySelector('#kerb-grill');
const grillView=document.querySelector('#kerb-grill-screen');
const grillCtx=grillView.getContext?.('2d');
const grillStatus=document.querySelector('#kerb-grill-status');
const grillAction=document.querySelector('#kerb-grill-action');
const lastSongButton=document.querySelector('#kerb-last-song');
let grill=null;
let lastSongVote=null,lastSongPlayed=false;

function readKerbDate(date,day){
 return date&&Object.hasOwn(kerbFlirts,date.name)&&Number.isInteger(date.day)&&date.day>=1&&date.day<=day&&
   Number.isInteger(date.hits)&&date.hits>=0&&date.hits<=16
     ?{name:date.name,day:date.day,hits:date.hits,met:date.met===true}:null;
}
function kerbReunionName(){
 const date=ledger.stories.kerbDate;
 return date?.day===ledger.day-1&&!date.met&&evening.minutes<lastCallFor()?date.name:null;
}
function drawKerbReunion(t){
 const name=kerbReunionName();
 if(!name||kerb.active)return;
 const i=kerbGuests.findIndex(guest=>guest.name===name);
 drawKerbPerson(kerbGuests[i],i,135,222,t,false,'none');
}
function openKerbReunion(){
 const name=kerbReunionName();
 if(!name||state.room!=='ground'||playerAsleep()||mustUseWc())return;
 const date=ledger.stories.kerbDate;
 const good=date.hits>=8;
 speak(name,good?'Na, heut wieder große Schritte?':'Heute trinken wir erst mal ein Bier. Da kannste wenigstens sitzen.',[
   ['Mich dazusetzen',()=>{
     date.met=true;
     storeLedger();
     speak(name,'Den Platz hab ich dir freigehalten.',locationActions);
   }],
   ['Über gestern lachen',()=>{
     date.met=true;
     storeLedger();
     speak(name,good?'Ich hab Holger erzählt, dass du Beine hast. Der hat’s mir glatt geglaubt.':
       'Wenn Werner fragt: Das lag am Fußboden, abgemacht?',locationActions);
   }],
 ]);
 actionsMenu.open=true;
}
function resetKerbEncore(){
 closeGrill();
 lastSongVote=null;
 lastSongPlayed=false;
}
function grillAvailable(){
 return kerbTalkAvailable()&&state.room==='ground'&&evening.minutes>=kerbGrillTime;
}
function grillMenu(){
 if(!grillAvailable())return;
 const options=[['Allein wenden und fangen',openSoloGrill]];
 if(onlineGuest())options.push(['Zu zweit grillen',()=>startOnlineGame('grill')]);
 speak('Lissy','Dreh die Bratwurst im richtigen Moment. Und halt das Brötchen hin, wenn sie fliegt!',options);
 actionsMenu.open=true;
}
function openSoloGrill(){
 if(!grillAvailable())return;
 showGrill({phase:'flip',start:performance.now()/1000+1.1,result:null,good:false,local:true,active:true});
}
function showGrill(game){
 dismissSceneActions();
 onlineMatch.hidden=true;
 if(kerbDance)closeKerbDance();
 grill=game;
 grillPanel.hidden=false;
}
function closeGrill(){
 grill=null;
 grillPanel.hidden=true;
}
function showOnlineGrill(session,prior){
 const game=session.game;
 if(game.winner!==null&&!grill)return;
 if(grill?.local||prior?.kind!=='grill'||!grill){
   if(game.winner!==null)return;
 }
 showGrill({...game,local:false,active:session.index===game.turn,
   start:session.eveningStart+game.start/1000});
}
function grillMove(t,timeout=false){
 const game=grill;
 if(!game||game.result||!timeout&&!game.active||t<game.start)return;
 if(!game.local){
   if(t>=(game.nextSend??0)){
     game.nextSend=t+.75;
     sendOnlineDanceCommand({type:timeout?'grillTimeout':'grillAction',rev:game.rev});
   }
   return;
 }
 const hit=!timeout&&Math.abs(t-game.start-1.2)<=.5;
 if(game.phase==='flip'){
   game.phase='catch';
   game.good=hit;
   game.start=t+.8;
 }else{
   game.result=hit&&game.good?'success':hit?'burnt':'dropped';
   if(game.result==='success')rankVictory('grill');
 }
}
function grillOutcome(result){
 return {
   success:'Lissy: „Genau ins Brötchen. Die geht raus!“',
   burnt:'Lissy: „Gefangen hast du sie. Schwarz ist sie trotzdem.“',
   dropped:'Lissy: „Die ist für euch. Den Gästen geb ich ’ne neue.“',
   cancelled:'Die Grilleinlage wurde beendet.',
 }[result];
}
function advanceGrill(t){
 const game=grill;
 if(!game)return;
 if(!grillAvailable()){closeGrill();return;}
 if(!game.result&&t>=game.start+2.42)grillMove(t,true);
 const catchPhase=game.phase==='catch';
 const buttonText=catchPhase?'Mit dem Brötchen fangen':'Bratwurst wenden';
 if(grillAction.textContent!==buttonText)grillAction.textContent=buttonText;
 grillAction.disabled=Boolean(game.result)||!game.active||t<game.start;
 const text=game.result?grillOutcome(game.result):
   game.active?(catchPhase?'Drück Fangen, wenn die Wurst beim Brötchen ist.':'Drück Wenden, wenn der Zeiger im grünen Feld ist.'):
     catchPhase?'Dein Mitspieler fängt.':'Dein Mitspieler wendet.';
 if(grillStatus.textContent!==text)grillStatus.textContent=text;
 if(!grillCtx)return;
 const c=grillCtx;
 const rect=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h);};
 const progress=Math.max(0,Math.min(1,(t-game.start)/2.4));
 rect(0,0,360,154,'#30242d');
 rect(20,103,137,19,'#523c3e');
 rect(26,107,125,7,'#c4673e');
 for(let i=0;i<8;i++)rect(31+i*16,100,2,18,'#b1a2a3');
 rect(180,111,150,13,'#75503d');
 rect(189,117,131,3,'#9b633e');
 rect(242,101,28,8,'#d7ad76');
 rect(245,99,23,4,'#f3d09c');
 let x=88,y=94;
 if(catchPhase){
   x=88+336*progress;y=progress<=.5?94-67*Math.sin(2*Math.PI*progress):94+70*(progress-.5);
   if(game.result==='success'||game.result==='burnt'){x=256;y=100;}
   else if(game.result==='dropped')y=143;
 }
 rect(x-12,y-3,24,7,game.good||!catchPhase?'#b57348':'#63463a');
 rect(x-8,y-2,16,2,'#d69361');
 rect(20,137,320,8,'#58434b');
 rect(112,137,136,8,'#719575');
 if(!game.result)rect(20+316*progress,134,4,14,'#ffe9b7');
}
grillOpen.addEventListener('click',grillMenu);
grillAction.addEventListener('click',()=>grillMove(performance.now()/1000));
document.querySelector('#kerb-grill-close').addEventListener('click',()=>{
 if(grill&&!grill.local&&!grill.result)sendOnlineDanceCommand({type:'forfeit',rev:grill.rev});
 closeGrill();
});

function songVotingOpen(){
 return kerb.active&&state.room==='ground'&&evening.minutes>=lastSongVotingTime&&evening.minutes<lastSongTime;
}
function lastSongMenu(){
 if(!songVotingOpen())return;
 const voted=onlineSession?onlineSession.lastSong?.vote:lastSongVote;
 if(voted!=null){
   speak('Lissy','Dein Vorschlag ist '+danceTracks[voted].title+'. Um 5:55 leg ich auf.',locationActions);
   return;
 }
 speak('Lissy','Was soll als letztes Lied laufen? Bei Gleichstand such ich aus.',danceTracks.map((track,index)=>[
   track.title+' – '+track.artist,()=>voteLastSong(index),
 ]));
 actionsMenu.open=true;
}
function voteLastSong(index){
 if(!songVotingOpen()||!danceTracks[index])return;
 if(onlineSession){
   if(onlineSession.lastSong?.vote!=null)return;
   sendOnlineSongVote(index);
 }else{
   if(lastSongVote!==null)return;
   lastSongVote=index;
 }
 speak('Lissy','Alles klar, '+danceTracks[index].title+' ist dein Vorschlag.',locationActions);
}
lastSongButton.addEventListener('click',lastSongMenu);
function playKerbFinale(t){
 if(lastSongPlayed||!kerb.active||state.room!=='ground'||evening.minutes<lastSongTime||evening.minutes>=closingTimeFor())return;
 const track=onlineSession?onlineSession.lastSong?.track:lastSongVote??0;
 if(track==null)return;
 lastSongPlayed=true;
 if(kerbDance)closeKerbDance();
 if(!kerbMusicMuted)startStereo(t,track);
 showPubRemark('Lissy','Letztes Lied: '+danceTracks[track].title+'. Um sechs ist Schluss!',t,4.5);
 const record=kerbActivityState();
 const partner=Object.keys(record.talks).find(name=>record.talks[name].danced);
 if(partner)queuePubReaction(partner,'Komm, für das letzte Lied reicht’s noch!',t,4.6);
}
function advanceKerbEncore(t){
 if(grillOpen.hidden===grillAvailable())grillOpen.hidden=!grillAvailable();
 if(lastSongButton.hidden===songVotingOpen())lastSongButton.hidden=!songVotingOpen();
 advanceGrill(t);
 playKerbFinale(t);
}
