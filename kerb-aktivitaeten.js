'use strict';

const gruenewaldGuest='Sandra aus Breitenbrunn';
const gruenewaldRounds=[
 {
   offer:'Na, du weißt wohl nicht, wie du Sandra ansprechen sollst, was? Einen Tipp gibt’s für en Bier.',
   tip:'Erst fragst du, was ihr an der Kerb gefällt. Dann gib ihr was aus, wenn sie Lust drauf hat.',
   options:['Was gefällt dir hier am besten? Magst du eine Himbi?', 'Du wartest doch bestimmt schon auf mich.'],
   reply:'Die Musik und dass man hier jeden zweiten kennt. Eine Himbi nehme ich gern.',
 },
 {
   offer:'Ihr habt geredet, aber so richtig läuft’s noch net, he? Für en Bier geb ich dir gern noch einen Tipp.',
   tip:'Jetzt kannst du ein bissje angeben. Aber erzähl was, worüber ihr beide lachen könnt.',
   options:['Ich hab hier praktisch die Kerb erfunden.', 'Ich bin ungeschlagener Kerbmeister. Im Schlangestehen am Grill. Noch eine Himbi?'],
   reply:'Na, so ein Titel ist auch was wert. Beim Warten kannst du mir Gesellschaft leisten.',
 },
 {
   offer:'Ihr versteht euch doch schon ganz gut. Für en Bier geb ich dir noch einen letzten Tipp. Dann könnt’s was werden.',
   tip:'Wenn ihr euch gut versteht, frag, ob sie mit raus will. Lass ihr die Wahl.',
   options:['Magst du mit mir raus zur Hofbank? Da können wir in Ruhe weiterreden. Soll ich dir eine Himbi mitnehmen?', 'Komm, ich hab der ganzen Kneipe schon versprochen, dass wir rausgehen.'],
   reply:'Die Himbi nehme ich mit. Und ja, zur Hofbank komme ich gern mit dir.',
 },
];
const gruenewaldRightChoice=[0,1,0];
const gruenewaldFinalStep=gruenewaldRounds.length*2;
const kerbDanceFrom=18*60;
const treeGuessReveal=19*60;
const kerbFlirts={
 'Sandra aus Breitenbrunn':{
   intro:'Bist du von hier? Du kennst doch jeden, der reinkommt.',
   follow:'Da bist du ja wieder. Ich hab dir schon mal einen Platz freigehalten.',
   good:'So kann man sich wenigstens mal in Ruhe unterhalten.',
   dance:'Tanzst du eigentlich auch, oder stehst du den ganzen Abend am Tresen?',
   after:'War lustig mit dir. Komm, wir trinken drüben erst mal was.',
 },
 'Nicole aus Haingrund':{
   intro:'Du standest doch vorhin schon draußen am Kerbbaum. Was hast du geschätzt?',
   follow:'Und, war dein Tipp so gut, wie du getan hast?',
   good:'Du kannst sogar drüber lachen. Das ist schon mal gut.',
   dance:'Wenn du so gut tanzt wie du schätzt, wird das lustig. Kommst du mit?',
   after:'Ei, doch. Mit dir würd ich noch mal tanzen.',
 },
 'Tanja aus Mümling-Grumbach':{
   intro:'Ist hier frei? Ich hab eben schon zwei Leute nach dem Weg zum Stammtisch gefragt.',
   follow:'Hast du eigentlich schon die Bratwurst probiert? Alle reden davon.',
   good:'Jetzt weiß ich wenigstens, bei wem ich mich dazusetzen kann.',
   dance:'Ich geh mal rüber zur Musik. Willst du mit?',
   after:'Gut, dass ich mich zu dir gesetzt hab.',
 },
 'Claudia aus Seckmauern':{
   intro:'Die Anlage hinten ist doch die von Werner, oder? Die hört man bis draußen.',
   follow:'Du schon wieder. Sag bloß, du hast das Lied gewünscht.',
   good:'Okay, den Musikgeschmack lass ich dir durchgehen.',
   dance:'Ich will wenigstens bei einem Lied tanzen. Kommst du mit?',
   after:'Das nächste Lied such ich aus. Abgemacht?',
 },
};
const kerbActivityBar=document.querySelector('#kerb-side-actions');
const meetButton=document.querySelector('#kerb-meet');
const treeOpen=document.querySelector('#kerb-guess-open');
const treePanel=document.querySelector('#kerb-guess-panel');
const treeForm=document.querySelector('#kerb-guess-form');
const treeInput=document.querySelector('#kerb-guess-input');
const treeStrengthLevel=2;
const treeLean=.14;
const treeLiftDuration=.9;
const treeJobStatus=document.querySelector('#kerb-tree-job');
const treeStraighten=document.querySelector('#kerb-tree-straighten');
const treeStatus=document.querySelector('#kerb-guess-status');
const danceOpen=document.querySelector('#kerb-dance-open');
const dancePanel=document.querySelector('#kerb-dance');
const danceCanvas=document.querySelector('#kerb-dance-screen');
const danceCtx=danceCanvas.getContext?.('2d');
const danceStatus=document.querySelector('#kerb-dance-status');
const danceButtons=document.querySelector('#kerb-dance-steps');
const danceClose=document.querySelector('#kerb-dance-close');
const dancePattern=[0,1,2,1,0,2,1,0,0,2,1,2,0,1,2,1];
const danceBeat=.53;
const danceWindow=.19;
let kerbDance=null;
let kerbTreeLift=null;

function readKerbActivities(saved,day){
 const current=saved?.day===day;
 const number=saved?.guess;
 const guess=current&&Number.isFinite(number)&&number>=3&&number<=32?number:null;
 const talks={};
 if(current){
   for(const name of Object.keys(kerbFlirts)){
     const talk=saved.talks?.[name];
     if(talk&&Number.isInteger(talk.stage)&&talk.stage>=1&&talk.stage<=3&&Number.isInteger(talk.rapport)){
       talks[name]={stage:talk.stage,rapport:Math.max(-2,Math.min(6,talk.rapport)),
         againAt:Number.isInteger(talk.againAt)?talk.againAt:0,danced:talk.danced===true};
     }
   }
 }
 const danceBest=current&&Number.isInteger(saved.danceBest)?Math.max(0,Math.min(16,saved.danceBest)):0;
 const challengeStep=current&&Number.isInteger(saved.challengeStep)?Math.max(0,Math.min(gruenewaldFinalStep,saved.challengeStep)):0;
 const treeStage=current&&['seen','asked','fixed'].includes(saved.treeStage)?saved.treeStage:null;
 return {day,guess,talks,danceBest,challengeStep,treeStage};
}
function kerbActivityState(){
 if(ledger.stories.kerbActivities?.day!==ledger.day)ledger.stories.kerbActivities=readKerbActivities(null,ledger.day);
 return ledger.stories.kerbActivities;
}
function resetKerbActivities(){
 treePanel.hidden=true;
 kerbTreeLift=null;
 dancePanel.hidden=true;
 kerbDance=null;
}
function kerbTreeHeight(){
 const seed=onlineSession?parseInt(onlineSession.id.slice(0,6),16):ledger.day*19;
 return (170+seed%103)/10;
}
function kerbMetres(value){return value.toFixed(1).replace('.',',')+' m';}
function openKerbGuess({closeup=false}={}){
 if(!kerb.active||state.room!=='street'||playerAsleep())return;
 dismissSceneActions();
 const record=kerbActivityState();
 if(!record.treeStage){
   record.treeStage='seen';
   storeLedger();
 }
 treePanel.hidden=false;
 treeInput.value='';
 renderKerbGuess();
 if(closeup)lookAtKerbTree();
}
function kerbTreeAngle(t){
 if(t!==undefined&&kerbTreeLift)return treeLean*(1-smooth(limit((t-kerbTreeLift.begin)/treeLiftDuration)));
 return kerbActivityState().treeStage==='fixed'?0:treeLean;
}

function wernerKerbTreeActions(next){
 if(!kerb.active||state.room!=='ground'||kerbActivityState().treeStage!=='seen')return [];
 return [['Werner auf den schiefen Kerbbaum ansprechen',()=>{
   if(!kerb.active||state.room!=='ground'||kerbActivityState().treeStage!=='seen')return;
   kerbActivityState().treeStage='asked';
   storeLedger();
   speak('Werner','Früher, als ich noch Boxer war, hab ich den Baum ganz allein gerade gerückt. Mit Hogan kannst du da nix anfangen. Wär schön, wenn einer von euch den Kerbbaum wieder gerade stellt.',next);
 }]];
}

function canLiftKerbTree(){
 return kerb.active&&state.room==='street'&&!playerAsleep()&&!mustUseWc()&&
   kerbActivityState().treeStage==='asked'&&playerStrengthSkill()>=treeStrengthLevel;
}

function straightenKerbTree(){
 if(!canLiftKerbTree()||kerbTreeLift)return;
 treePanel.hidden=true;
 walkOnFloor(337,294,'frontYard',()=>{
   if(!canLiftKerbTree()||kerbTreeLift)return;
   state.facing=1;
   kerbTreeLift={begin:performance.now()/1000,day:ledger.day,role:playerName()};
 });
}

function advanceKerbTreeLift(t){
 if(!kerbTreeLift)return;
 if(kerbTreeLift.day!==ledger.day||kerbTreeLift.role!==playerName()||!canLiftKerbTree()){
   kerbTreeLift=null;
   return;
 }
 if(t<kerbTreeLift.begin+treeLiftDuration)return;
 kerbTreeLift=null;
 kerbActivityState().treeStage='fixed';
 storeLedger();
 unlockSecret('kerbbaumgerade');
 speakStreet(playerName(),'So. Jetzt steht der Kerbbaum wieder gerade.');
}

function kerbTreeCloseup(){
 const art=document.createElement('canvas');
 art.width=220;
 art.height=290;
 const c=art.getContext('2d');
 c.fillStyle='#2d2b37';c.fillRect(0,0,220,290);
 c.fillStyle='#87724d';c.fillRect(0,264,220,26);
 c.fillStyle='#b39464';c.fillRect(0,264,220,2);
 drawKerbTreeArt(c,104,265,239,kerbTreeAngle());
 return art.toDataURL();
}

function renderKerbGuess(){
 const {guess,treeStage}=kerbActivityState();
 treeJobStatus.textContent=treeStage==='fixed'?'Der Kerbbaum steht wieder gerade.':treeStage==='asked'?
   'Werner hat dich gebeten, den Kerbbaum gerade zu rücken. Dafür brauchst du Kraft auf Stufe 2.':
   'Der Kerbbaum neigt sich nach rechts. Frag Werner, ob ihm das schon aufgefallen ist.';
 treeStraighten.hidden=treeStage!=='asked';
 treeStraighten.disabled=!canLiftKerbTree();
 const revealed=evening.minutes>=treeGuessReveal;
 treeForm.hidden=guess!==null||revealed;
 treeOpen.textContent=revealed?'Kerbbaum · Auflösung':'Kerbbaum schätzen';
 if(!revealed){
   treeStatus.textContent=guess===null?'Wie hoch ist der Baum? Auflösung um 19 Uhr.':
     'Dein Tipp: '+kerbMetres(guess)+'. Auflösung um 19 Uhr.';
   return;
 }
 const height=kerbTreeHeight();
 const tips=[['Holger',Math.round(height+2.2)],['Sandra',Math.round(height-1.6)],['Idde',Math.round(height+.5)]];
 if(guess!==null)tips.push([playerName(),guess]);
 tips.sort((a,b)=>Math.abs(a[1]-height)-Math.abs(b[1]-height));
 const best=Math.abs(tips[0][1]-height);
 const winners=tips.filter(([,tip])=>Math.abs(Math.abs(tip-height)-best)<.00001).map(([name])=>name);
 treeStatus.textContent='Der Kerbbaum ist '+kerbMetres(height)+' hoch. Am nächsten dran: '+winners.join(' und ')+'.'+
   (guess===null?'':' Dein Tipp: '+kerbMetres(guess)+'.');
}
treeOpen.addEventListener('click',openKerbGuess);
function lookAtKerbTree(){
 if(!kerb.active||state.room!=='street')return;
 const fixed=kerbActivityState().treeStage==='fixed';
 openQuestItemDetail(kerbTreeCloseup,'Kerbbaum',treeJobStatus.textContent,
   fixed?['Zum geschmückten Kranz hochschauen',lookAtKerbWreath]:['Befestigung am Boden ansehen',lookAtKerbWedge]);
}
function lookAtKerbWedge(){
 if(kerbActivityState().treeStage==='fixed'){lookAtKerbWreath();return;}
 openDorfDetail('baumkeil','Unten am Kerbbaum','Zwischen Stamm und Halterung ist ein Spalt. Auf dem Pflaster liegt ein Holzkeil.');
 detailAction('Den losen Keil untersuchen',[45,52,54,46],()=>{
   detailNode('line').textContent=treeJobStatus.textContent;
   detailAction('Am Stamm hinaufschauen',[24,0,50,73],lookAtKerbWreath);
 });
}
function lookAtKerbWreath(){
 openDorfDetail('baumkranz','Der Kranz über der Kerb','Der Tannenkranz hängt an Seilen unter der grünen Spitze. Lange Stoffbänder reichen über die unteren Zweige hinaus.');
 detailAction('Zur Höhenschätzung', [16,8,72,78],()=>{
   detailView.close();
   openKerbGuess();
 });
}
document.querySelector('#kerb-tree-look').addEventListener('click',lookAtKerbTree);
treeStraighten.addEventListener('click',straightenKerbTree);
document.querySelector('#kerb-guess-close').addEventListener('click',()=>{treePanel.hidden=true;});
treeForm.addEventListener('submit',event=>{
 event.preventDefault();
 const record=kerbActivityState();
 if(!kerb.active||state.room!=='street'||evening.minutes>=treeGuessReveal||record.guess!==null){renderKerbGuess();return;}
 const raw=treeInput.value.trim();
 const value=Number(raw.replace(',','.'));
 if(!/^\d{1,2}(?:[,.]\d)?$/.test(raw)||value<3||value>32){
   treeStatus.textContent='Gib einen Tipp zwischen 3 und 32 Metern ein.';return;
 }
 record.guess=value;
 storeLedger();
 renderKerbGuess();
});

function kerbTalkAvailable(){
 return kerb.active&&['street','ground'].includes(state.room)&&!playerAsleep()&&!mustUseWc()&&evening.minutes<closingTimeFor();
}
function kerbTalkMenu(){
 if(!kerbTalkAvailable())return;
 const options=Object.keys(kerbFlirts).map(name=>[name,()=>openKerbFlirt(name)]);
 options.push(['Mit Leuten reden und Gewinne verschenken',()=>openFestivalContacts('kerb')]);
 speak(playerName(),'Wen willst du ansprechen?',options);
 actionsMenu.open=true;
}
function kerbTalkBack(){
 return [['Andere Kerbgäste ansprechen',kerbTalkMenu]];
}
function openKerbFlirt(name){
 if(!kerbTalkAvailable()||!Object.hasOwn(kerbFlirts,name))return;
 if(name===gruenewaldGuest&&gruenewaldStep()>0&&!ledger.stories.gruenewaldComplete){
   openGruenewaldConversation();
   return;
 }
 const guest=kerbFlirts[name],talk=kerbActivityState().talks[name];
 const back=kerbTalkBack();
 let line,choices=[];
 if(!talk){
   line=guest.intro;
   choices=[
     ['Mich vorstellen und nach dem Ort fragen',()=>answerKerbFlirt(name,1,1)],
     ['Fragen, ob ich mich dazusetzen kann',()=>answerKerbFlirt(name,1,2)],
     ['Einen dicken Spruch reißen',()=>answerKerbFlirt(name,1,-2)],
   ];
 }else if(talk.stage===3)line='Ich bleib erst mal bei meinen Leuten. Dir noch ’ne schöne Kerb.';
 else if(talk.danced)line=guest.after;
 else if(talk.stage===1&&evening.minutes<talk.againAt)line='Wir sehn uns nachher noch mal, ja?';
 else if(talk.stage===1){
   line=guest.follow;
   choices=[
     ['Ein bisschen weiterquatschen',()=>answerKerbFlirt(name,2,2)],
     ['Einen lockeren Spruch machen',()=>answerKerbFlirt(name,2,1)],
     ['Drängeln, dass wir sofort tanzen',()=>answerKerbFlirt(name,2,-2)],
   ];
 }else if(talk.rapport>=3&&evening.minutes>=kerbDanceFrom){
   line=guest.dance;
   choices=[state.room==='street'?['Reingehen und tanzen',()=>enterPub(()=>openKerbDance(name))]:['Zusammen tanzen',()=>openKerbDance(name)]];
 }else line=talk.rapport>=3?'Wenn abends Musik läuft, komm noch mal vorbei.':'Ich geh wieder zu meinen Leuten. War nett, dich kennenzulernen.';
 if(talk?.stage===2&&talk.rapport>=3&&kerbWingmanAvailable())choices.push(['Idde unauffällig fragen lassen',()=>startKerbWingman(name)]);
 speak(name,line,[...choices,...back]);
 actionsMenu.open=true;
}
function answerKerbFlirt(name,stage,points){
 if(!kerbTalkAvailable())return;
 const record=kerbActivityState();
 const before=record.talks[name];
 if((before?.stage??0)!==stage-1||before&&evening.minutes<before.againAt)return;
 const rapport=(before?.rapport??0)+socialGain(points);
 record.talks[name]={stage:points<0?3:stage,rapport,againAt:evening.minutes+18,danced:false};
 storeLedger();
 if(points<0){
   speak(name,'Lass mal. Ich bin mit meinen Leuten hier.',kerbTalkBack());
   queuePubReaction(playerName()==='Holger'?'Toady':'Holger','Beim Dart warst du heut besser.',performance.now()/1000);
 }else if(stage===2&&rapport>=3&&evening.minutes>=kerbDanceFrom)openKerbFlirt(name);
 else speak(name,stage===1?'Hock dich ruhig kurz dazu. Wir sehen uns nachher noch mal.':kerbFlirts[name].good+' Wenn die Musik angeht, komm noch mal rum.',kerbTalkBack());
 actionsMenu.open=true;
}
meetButton.addEventListener('click',kerbTalkMenu);

function kerbDanceAvailable(){
 return kerbTalkAvailable()&&state.room==='ground'&&evening.minutes>=kerbDanceFrom&&evening.minutes<closingTimeFor();
}
function kerbDanceMenu(){
 if(!kerbDanceAvailable())return;
 const options=[['Allein tanzen',()=>openKerbDance()]];
 if(onlineGuest())options.push(['Mit dem Mitspieler tanzen',()=>startOnlineGame('dance')]);
 speak(playerName(),'Wer kommt eine Runde mit auf die Tanzfläche?',options);
 actionsMenu.open=true;
}
danceOpen.addEventListener('click',kerbDanceMenu);

function openKerbDance(guest=null,online=null,encore=false){
 if(kerbDance||(online?!kerbTalkAvailable()||state.room!=='ground':!kerbDanceAvailable()))return;
 if(guest){
   const talk=kerbActivityState().talks[guest];
   if(talk?.stage!==2||talk.rapport<3||(talk.danced&&!encore))return;
 }
 dismissSceneActions();
 closeDart3d();
 onlineMatch.hidden=true;
 const now=performance.now()/1000;
 kerbDance={guest,encore,online:online?.start??null,start:online?onlineSession.eveningStart+online.start/1000:now+1.6,
   beat:online?online.beatMs/1000:danceBeat,steps:online?.steps??dancePattern,
   played:new Set(),scored:new Set(),hits:0,pulse:-1,done:false,lastNote:'',music:stereo.on?stereo.track:null};
 if(stereo.on)stopStereo();
 prepareRoomAudio();
 dancePanel.hidden=false;
 danceClose.textContent=online?'Tanz beenden':'Zurück';
 danceStatus.textContent='Tippe im Takt auf Links, Mitte oder Rechts.';
 danceButtons.querySelector?.('button')?.focus?.();
}
function closeKerbDance(){
 const game=kerbDance;
 if(!game)return;
 kerbDance=null;
 dancePanel.hidden=true;
 if(game.guest&&game.done&&!game.encore&&state.room==='ground')teaseKerbFlirt(game.hits,performance.now()/1000);
 if(game.music!==null&&state.room==='ground'&&!stereo.on&&evening.minutes<closingTimeFor())startStereo(performance.now()/1000,game.music);
}
function teaseKerbFlirt(hits,t){
 const friends=['Holger','Toady','Patrick','Manu','Idde','Tim'].filter(name=>name!==playerName()&&name!==onlineGuest()?.role);
 const around=friends.filter(name=>isHere(name,t));
 const [first,second,third]=[...around,...friends.filter(name=>!around.includes(name))];
 queuePubReaction(first,'Wo ist die Kerbgstochene?',t,.6);
 queuePubReaction(second,'Du bist ja wie der Grünewald!',t,5.3);
 const line=hits>=8?'Jetzt wissen wir, warum du auf einmal tanzen kannst.':'Grad eben wolltest du doch noch mit uns Dart spielen.';
 queuePubReaction(third,line,t,10);
}
function danceMove(lane,t=performance.now()/1000){
 const game=kerbDance;
 if(!game||game.done)return;
 const step=Math.round((t-game.start)/game.beat);
 if(step<0||step>=game.steps.length||Math.abs(t-game.start-step*game.beat)>danceWindow||game.scored.has(step))return;
 game.scored.add(step);
 if(game.steps[step]===lane){game.hits++;game.lastNote='Treffer';game.pulse=t;}
 else game.lastNote='Falscher Schritt';
}
function paintKerbDance(t,game){
 if(!danceCtx)return;
 const c=danceCtx;
 const rect=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h);};
 const motif=['‹','↑','›'],lanes=['#e78a86','#e5b572','#84bac0'];
 rect(0,0,360,170,'#281e2a');
 for(let i=0;i<3;i++){
   const x=i*112+12;
   rect(x,0,105,170,'#392b3a');
   rect(x,130,105,3,lanes[i]);
   c.fillStyle=lanes[i];c.font='bold 22px monospace';c.textAlign='center';c.fillText(motif[i],x+52,158);
 }
 for(const [i,lane] of game.steps.entries()){
   const delta=game.start+i*game.beat-t;
   if(delta>1.3||delta<-.23||game.scored.has(i))continue;
   const x=lane*112+64,y=130-delta*95;
   rect(x-13,y-12,26,21,lanes[lane]);
   c.fillStyle='#241c26';c.font='bold 18px monospace';c.fillText(motif[lane],x,y+4);
 }
 if(t-game.pulse<.16){rect(12,130,328,3,'#fff1c6');}
}
function finishKerbDance(game){
 noteHighScore('kerbtanz',game.hits);
 game.done=true;
 game.lastNote='';
 danceClose.textContent='Zurück zur Kerb';
 const record=kerbActivityState();
 record.danceBest=Math.max(record.danceBest,game.hits);
 if(game.hits>0&&game.hits===game.steps.length)unlockSecret('kerbtakt');
 if(game.guest){
   if(!game.encore){
     record.talks[game.guest].danced=true;
     ledger.stories.kerbDate={name:game.guest,day:ledger.day,hits:game.hits,met:false};
     leaveKerbNote(game.guest);
   }
   const line=game.hits>=8?kerbFlirts[game.guest].after:'Ich bin auch zweimal falsch rum gelaufen. War trotzdem lustig!';
   speak(game.guest,game.encore?line:line+' Hier, guck nachher mal unter deinen Bierdeckel.',
     game.encore?kerbTalkBack():[['Unter den Bierdeckel gucken',openKerbNote],...kerbTalkBack()]);
 }
 storeLedger();
}
function advanceDance(t){
 const game=kerbDance;
 if(!game)return;
 if(state.room!=='ground'||!kerb.active||evening.minutes>=closingTimeFor()){
   closeKerbDance();return;
 }
 const passed=t-game.start;
 const step=Math.floor(passed/game.beat);
 if(!game.done&&step>=0&&step<game.steps.length&&!game.played.has(step)){
   game.played.add(step);
   if(roomAudio?.state==='running'){
     const at=roomAudio.currentTime+.006;
     scheduleTone(62,at,.087,.11,'sine');
     scheduleTone([329,392,440][game.steps[step]],at+.014,.16,.07,'triangle');
   }
 }
 if(!game.done&&passed>game.steps.length*game.beat)finishKerbDance(game);
 if(game.done&&game.online!==null)reportOnlineDance(game,t);
 const cue=Math.round(passed/game.beat);
 for(const button of danceButtons.querySelectorAll?.('button')??[]){
   button.toggleAttribute('data-cue',!game.done&&Math.abs(passed-cue*game.beat)<=danceWindow&&Number(button.dataset.step)===game.steps[cue]);
 }
 if(game.online===null||!game.done){
   const text=passed<0?'Gleich geht’s los …':
     game.hits+' / '+game.steps.length+' Schritte'+(game.done?' · Bestleistung '+kerbActivityState().danceBest:game.lastNote?' · '+game.lastNote:'');
   if(danceStatus.textContent!==text)danceStatus.textContent=text;
 }
 paintKerbDance(t,game);
}
danceButtons.addEventListener('click',event=>{
 const button=event.target.closest('button[data-step]');
 if(button)danceMove(Number(button.dataset.step));
});
document.addEventListener?.('keydown',event=>{
 if(dancePanel.hidden||!kerbDance||kerbDance.done)return;
 const lane={ArrowLeft:0,ArrowUp:1,ArrowRight:2}[event.key];
 if(lane===undefined||event.repeat)return;
 event.preventDefault();
 danceMove(lane);
});
danceClose.addEventListener('click',()=>{
 if(kerbDance?.online!=null&&onlineSession?.game?.kind==='dance'&&onlineSession.game.winner===null){
   sendOnlineDanceCommand({type:'forfeit',start:kerbDance.online});
 }
 closeKerbDance();
});
function advanceKerbActivities(t){
 advanceKerbTreeLift(t);
 if(!treePanel.hidden&&!treeStraighten.hidden)treeStraighten.disabled=!canLiftKerbTree();
 const street=state.room==='street';
 kerbActivityBar.hidden=!(kerbTalkAvailable()||street&&kerb.active&&!playerAsleep());
 meetButton.hidden=!kerbTalkAvailable();
 kerbChantButton.hidden=meetButton.hidden||hallwayVisible()||dartFocus();
 treeOpen.hidden=!street;
 danceOpen.hidden=!kerbDanceAvailable();
 if(!treePanel.hidden&&(!street||!kerb.active))treePanel.hidden=true;
 if(!treePanel.hidden&&evening.minutes>=treeGuessReveal&&treeOpen.textContent!=='Kerbbaum · Auflösung')renderKerbGuess();
 if(street&&kerb.active)treeOpen.textContent=evening.minutes>=treeGuessReveal?'Kerbbaum · Auflösung':'Kerbbaum schätzen';
 advanceDance(t);
}

function gruenewaldStep(){return kerbActivityState().challengeStep;}
function gruenewaldYardReady(){
 return kerbTalkAvailable()&&!ledger.stories.gruenewaldComplete&&gruenewaldStep()===gruenewaldFinalStep;
}
function gruenewaldHint(){
 if(ledger.stories.gruenewaldComplete)return 'Erledigt · Die Geschichte von der Hofbank macht schon die Runde.';
 const step=gruenewaldStep();
 if(step===gruenewaldFinalStep)return 'Sandra wartet an der Hofbank hinterm Werner.';
 const round=Math.floor(step/2)+1;
 return step%2?'Runde '+round+' von 3 · Probier Grünewalds Rat bei Sandra aus.':
   'Runde '+round+' von 3 · Frag Grünewald am Tisch nach einem Tipp.';
}
function gruenewaldCoachingAction(){
 return ['Grünewald-Challenge',()=>{
   if(!kerbTalkAvailable()||!pubEveningOpen())return;
   if(kerbStarCanTalk())openGruenewaldCoaching();
   else travel('table4',openGruenewaldCoaching);
 }];
}
function openGruenewaldCoaching(){
 if(!kerbTalkAvailable()||!pubEveningOpen())return;
 if(!kerbStarCanTalk()){
   speak(playerName(),'Ich frag den Grünewald, wenn er wieder am Tisch sitzt.',locationActions);
   return;
 }
 const record=kerbActivityState(),step=record.challengeStep;
 if(ledger.stories.gruenewaldComplete){
   speak(kerbStarName,'Na, jetzt erzählen sie eure Hofbankgeschichte auch noch!',locationActions);
   return;
 }
 const talk=['Mit Sandra sprechen',()=>openKerbFlirt(gruenewaldGuest)];
 if(step===gruenewaldFinalStep){
   speak(kerbStarName,'Sie hat Ja zur Hofbank gesagt. Na also!',[talk]);
 }else{
   const round=gruenewaldRounds[Math.floor(step/2)];
   if(step%2)speak(kerbStarName,round.tip,[talk]);
   else{
     const price=drinks.beer.cost;
     speak(kerbStarName,round.offer,[
       ['Ein Bier ausgeben · '+mark(price),()=>{
         if(!kerbStarCanTalk()||!kerbTalkAvailable()||kerbActivityState()!==record||record.challengeStep!==step)return;
         if(cashAvailable()<price){
           speak(playerName(),'Dafür langt mein Bargeld gerade nicht.',[['Zurück',openGruenewaldCoaching]]);
           actionsMenu.open=true;
           return;
         }
         changeCash(-price,'table4');
         record.challengeStep++;
         storeLedger();
         speak(kerbStarName,round.tip,[talk]);
         actionsMenu.open=true;
       }],
       ['Später',()=>setActionMenu(locationActions)],
     ]);
   }
 }
 actionsMenu.open=true;
}
function openGruenewaldConversation(){
 const record=kerbActivityState(),step=record.challengeStep;
 const back=kerbTalkBack();
 const yard=['Mit Sandra zur Hofbank',goToGruenewaldYard];
 if(step===gruenewaldFinalStep)speak(gruenewaldGuest,'Ich warte draußen an der Hofbank.',[yard,...back]);
 else if(step%2===0)speak(gruenewaldGuest,'Wir quatschen später weiter, ja?',back);
 else{
   const roundIndex=Math.floor(step/2),round=gruenewaldRounds[roundIndex],price=drinks.himbi.cost;
   speak(gruenewaldGuest,'Na, was gibt’s?',[
     ...round.options.map((line,index)=>[line,()=>{
       if(!kerbTalkAvailable()||kerbActivityState()!==record||record.challengeStep!==step)return;
       const retry=['Noch mal ansprechen',()=>openKerbFlirt(gruenewaldGuest)];
       if(index!==gruenewaldRightChoice[roundIndex]){
         speak(gruenewaldGuest,'Ach komm. Versuch’s noch mal ohne den Spruch.',[retry,...back]);
       }else if(cashAvailable()<price){
         speak(playerName(),'Für die Himbi reicht mein Bargeld gerade nicht.',[retry,...back]);
       }else{
         changeCash(-price,state.seat??'stools');
         record.challengeStep++;
         storeLedger();
         speak(gruenewaldGuest,round.reply,record.challengeStep===gruenewaldFinalStep?[yard,...back]:back);
       }
       actionsMenu.open=true;
     }]),...back,
   ]);
 }
 actionsMenu.open=true;
}
function goToGruenewaldYard(){
 if(!gruenewaldYardReady())return;
 if(state.room==='ground')leavePubThroughBackDoor();
 else walkToVillagePlace(villagePlaces.pubYard);
}
