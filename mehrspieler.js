'use strict';

const onlineWebsite='https://beim-werner-pixelkneipe.cleartune34.chatgpt.site/';
const onlineApi='https://werner-spielraeume.cleartune34.chatgpt.site';
const onlineDetails=document.querySelector('#online-title');
const onlineRole=document.querySelector('#online-role');
const onlineName=document.querySelector('#online-name');
const onlineNameField=document.querySelector('#online-name-field');
const onlineEnter=document.querySelector('#online-enter');
const onlineKerbOption=document.querySelector('#online-kerb-option');
const onlineKerb=document.querySelector('#online-kerb');
const onlineNewRoom=document.querySelector('#online-new-room');
const onlineTitleStatus=document.querySelector('#online-title-status');
const onlinePanel=document.querySelector('#online-room');
const onlineStatus=document.querySelector('#online-presence');
const onlineLink=document.querySelector('#online-invite');
const onlineMatch=document.querySelector('#online-match');
const onlineHeading=document.querySelector('#online-heading');
const onlineScore=document.querySelector('#online-score');
const onlineBoard=document.querySelector('#online-board');
const onlineCtx=onlineBoard.getContext?.('2d');
const onlineHelp=document.querySelector('#online-help');
const onlinePass=document.querySelector('#online-pass');
const onlineClose=document.querySelector('#online-close');
const eveningMinuteSeconds=1.24;
const firstEveningMinute=20*60+15;
let onlineSession=null;

function inviteRoom(){
 const id=new URL(location.href).searchParams.get('runde');
 return /^[a-f0-9]{32}$/.test(id??'')?id:null;
}
function onlineStorage(id,data){
 try{
   const key='werner-room-'+id;
   if(data)sessionStorage.setItem(key,JSON.stringify(data));
   else return JSON.parse(sessionStorage.getItem(key));
 }catch{return null;}
}
function setOnlineTitle(){
 if(typeof location==='undefined')return;
 if(location.origin!==new URL(onlineWebsite).origin){
   onlineKerbOption.hidden=true;
   onlineNameField.hidden=true;
   onlineEnter.textContent='Auf der Website zusammen spielen';
   onlineTitleStatus.textContent='Öffnet die Website für eine gemeinsame Runde.';
   return;
 }
 const id=inviteRoom();
 onlineNewRoom.hidden=!id;
 onlineKerbOption.hidden=Boolean(id);
 onlineEnter.textContent=id?'Einladung annehmen':'Kneipe öffnen';
 onlineTitleStatus.textContent=id?'Such dir eine Figur aus und komm mit in die Kneipe.':'Eröffne eine Runde zu zweit und verschicke den Einladungslink.';
 if(!id)return;
 const saved=onlineStorage(id);
 if(saved?.name)onlineName.value=saved.name;
 onlineDetails.open=true;
}
setOnlineTitle();
onlineNewRoom.addEventListener('click',()=>{
 const url=new URL(location.href);
 url.searchParams.delete('runde');
 history.replaceState(null,'',url);
 setOnlineTitle();
 onlineEnter.click();
});
async function requestOnline(path,body){
 const response=await fetch(onlineApi+path,{
   method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),
   signal:AbortSignal.timeout(8000),
 });
 let data;
 try{data=await response.json();}catch{throw new Error('Die Spielräume sind gerade nicht erreichbar.');}
 if(!response.ok)throw Object.assign(new Error(data.error??'Der Raum antwortet gerade nicht.'),{status:response.status});
 return data;
}
onlineName.addEventListener('input',()=>onlineName.removeAttribute?.('aria-invalid'));
onlineName.addEventListener('keydown',event=>{
 if(event.key==='Enter'){event.preventDefault();onlineEnter.click();}
});
onlineEnter.addEventListener('click',async()=>{
 if(location.origin!==new URL(onlineWebsite).origin){location.href=onlineWebsite;return;}
 const id=inviteRoom();
 const saved=id&&onlineStorage(id);
 const name=onlineName.value.trim().replace(/\s+/gu,' ');
 if(!name||name.length>24||/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(name)){
   onlineTitleStatus.textContent='Gib einen Spielernamen mit 1 bis 24 Zeichen ein.';
   onlineName.setAttribute('aria-invalid','true');
   onlineName.focus();
   return;
 }
 prepareRoomAudio();
 onlineEnter.disabled=true;
 onlineNewRoom.disabled=true;
 onlineTitleStatus.textContent='Verbindung zur Kneipe …';
 const requestAt=performance.now()/1000;
 try{
   const data=await requestOnline(id?'/rooms/'+id+'/join':'/rooms',{role:onlineRole.value,name,key:saved?.key,kerb:onlineKerb.checked});
   const receivedAt=performance.now()/1000;
   const session={...data,due:0,lastPosition:'',lastSend:-Infinity};
   if(!updateOnlineClock(session,data.evening,requestAt,receivedAt))throw new Error('Die gemeinsame Uhr antwortet gerade nicht. Versuch es noch mal.');
   const ownPlayer=data.players[data.index];
   const role=ownPlayer.role;
   const runId=saved?.key===data.key&&saved.runId?saved.runId:newSaveId();
   const invite=new URL('?runde='+data.id,onlineWebsite);
   history.replaceState(null,'',invite);
   onlineStorage(data.id,{key:data.key,runId,name:ownPlayer.name??name});
   if(gameStarted)return;
   const checkpoint=gameCheckpoints().find(game=>game.id===runId);
   session.invite=invite.href;
   const firstStop=data.evening.kerb?{room:'street',node:'frontStreet',minutes:kerbStartTime}:{};
   enterGame(checkpoint??{id:runId,role,...firstStop},session);
   rolePicker.disabled=true;
   onlinePanel.hidden=false;
   onlineLink.value=invite.href;
   onlineLink.hidden=true;
   document.querySelector('#online-copy').textContent='Einladung kopieren';
   updateOnlinePresence();
   refreshLocationMenu();
   if(data.game)updateOnlineMatch(onlineSession,null);
 }catch(error){
   onlineTitleStatus.textContent=error instanceof TypeError?'Die Verbindung zur Kneipe ist gerade weg. Versuch es noch mal.':error.message;
 }finally{onlineEnter.disabled=false;onlineNewRoom.disabled=false;}
});
document.querySelector('#online-copy').addEventListener('click',async()=>{
 if(!onlineSession)return;
 onlineLink.hidden=false;
 try{
   await navigator.clipboard.writeText(onlineSession.invite);
   document.querySelector('#online-copy').textContent='Link kopiert';
 }catch{onlineLink.focus();onlineLink.select();}
});
function updateOnlineClock(session,eveningState,sentAt,receivedAt){
 if(!Number.isFinite(eveningState?.elapsedMs)||eveningState.elapsedMs<0)return false;
 const latency=Math.min(.6,(receivedAt-sentAt)/2);
 session.eveningStart=receivedAt-eveningState.elapsedMs/1000-latency;
 return true;
}
function onlineFirstMinute(){return onlineSession.evening.kerb?kerbStartTime:firstEveningMinute;}
function onlineEveningMinute(t){
 const clockRole=onlineSession.players.some(player=>player?.role==='Toady')?'Toady':playerName();
 return Math.min(lastClockTimeFor(kerb.active,clockRole),onlineFirstMinute()+Math.floor(Math.max(0,t-onlineSession.eveningStart)/eveningMinuteSeconds));
}
function startOnlineEvening(t){
 evening.guestStart=onlineSession.eveningStart;
 if(onlineSession.evening.kerb)startKerb(false,t,onlineSession.eveningStart);
 jumpTo(onlineEveningMinute(t));
 advanceClock(t);
}
function leaveOnline(){
 if(!onlineSession)return;
 onlineSession=null;
 syncEveningSpeedPicker();
 onlineMatch.hidden=true;
 onlinePanel.hidden=true;
 rolePicker.disabled=false;
 setOnlineTitle();
}
function onlineGuest(){
 const session=onlineSession;
 const guest=session?.players[1-session.index];
 return guest&&Date.now()-guest.t<20000?guest:null;
}
function onlinePlayerLabel(player){
 return player.name&&player.name!==player.role?player.name+' ('+player.role+')':player.role;
}
function updateOnlinePresence(){
 if(!onlineSession)return;
 const other=onlineSession.players[1-onlineSession.index];
 const text=other?onlinePlayerLabel(other)+(onlineGuest()?' ist mit dir in der Kneipe.':' ist gerade offline.'):
   onlinePlayerLabel(onlineSession.players[onlineSession.index])+' ist drin. Verschick den Link für den zweiten Platz.';
 if(onlineStatus.textContent!==text)onlineStatus.textContent=text;
}
function drawOnlineGuest(t){
 const guest=onlineGuest();
 if(!guest||guest.room!==state.room)return;
 const seat=guest.seat&&state.room==='ground'?seatAt(guest.seat,guest.x,guest.y):null;
 const art=(guest.shirt?null:shirtlessArt[guest.role])??characterArt[guest.role];
 if(art?.complete&&art.naturalWidth){
   const from=onlineSession.guestFrom;
   const progress=from&&from.room===guest.room&&from.moving&&guest.moving
     ?Math.min(1,Math.max(0,(t-from.at)/.68)):1;
   const x=progress===1?guest.x:mix(from.x,guest.x,progress);
   const y=progress===1?guest.y:mix(from.y,guest.y,progress);
   drawCharacter(art,x,y,spriteHeight(guest.role),t,guest.moving,guest.facing,null,false,guest.role,null,seat);
 }
}
function onlinePosition(t){
 const moving=Boolean(state.trail.length||state.freeTarget);
 const seat=state.seat&&state.room==='ground'&&!moving?playerSeatAt(state.seat,t):null;
 const [x,y]=seat?.pos??[state.x,state.y];
 return {room:state.room,x:Math.round(x),y:Math.round(y),facing:state.facing,seat:seat?.at??null,
   shirt:state.shirtOn,alcohol:Math.round(ledger.alcohol),moving,doublesReady:true};
}
async function syncOnline(t,command=null){
 const session=onlineSession;
 if(!session||session.busy)return false;
 session.busy=true;
 session.due=t+.72;
 const pos=onlinePosition(t);
 const serialized=JSON.stringify(pos);
 const send=serialized!==session.lastPosition||t-session.lastSend>6||command;
 try{
   const result=await requestOnline('/rooms/'+session.id+'/sync',{key:session.key,pos:send?pos:undefined,command});
   if(onlineSession!==session)return false;
   updateOnlineClock(session,result.evening,t,performance.now()/1000);
   if(send){session.lastPosition=serialized;session.lastSend=t;}
   const prior=session.game;
   const previousGuest=onlineGuest(),nextGuest=result.players[1-session.index];
   if(previousGuest&&nextGuest&&(previousGuest.x!==nextGuest.x||previousGuest.y!==nextGuest.y)){
     session.guestFrom={...previousGuest,at:performance.now()/1000};
   }
   session.players=result.players;
   session.lastSong=result.lastSong;
   session.game=result.game;
   updateOnlinePresence();
   if(session.game&&session.game.rev!==prior?.rev)updateOnlineMatch(session,prior);
   return Boolean(command&&session.game?.rev!==prior?.rev);
 }catch(error){
   if(onlineSession===session){
     onlineStatus.textContent=error.status===404?error.message:'Verbindung unterbrochen. Versuche es erneut …';
     session.due=error.status===404?Infinity:t+2.5;
   }
   return false;
 }finally{
   session.busy=false;
   const queued=session.queued;
   if(queued&&onlineSession===session){
     session.queued=null;
     if((queued.start!==undefined&&queued.start===session.game?.start)||queued.rev===session.game?.rev)void syncOnline(performance.now()/1000,queued);
   }else if(session.queuedSong!==undefined&&onlineSession===session){
     const track=session.queuedSong;
     delete session.queuedSong;
     sendOnlineSongVote(track);
   }else if(session.queuedStart&&onlineSession===session){
     const kind=session.queuedStart;
     session.queuedStart=null;
     void startOnlineGame(kind);
   }
 }
}
function advanceOnline(t){
 const session=onlineSession;
 if(!session)return;
 if(t>=session.due&&!document.hidden)void syncOnline(t);
 if(!onlineMatch.hidden&&session.game?.kind==='cards')paintOnlineBoard(session,t);
}
async function startOnlineGame(kind){
 const session=onlineSession;
 if(!session)return;
 if(session.busy){session.queuedStart=kind;return;}
 if(session.game?.winner===null){
   if(session.game.kind==='dance')showOnlineDance(session);
   else if(session.game.kind==='grill')showOnlineGrill(session,session.game);
   else if(session.game.kind==='whisper')showOnlineWhisper(session);
   else showOnlineMatch(session);
   return;
 }
 const guest=onlineGuest();
 if(!guest){
   speak(playerName(),'Der zweite Platz ist noch frei. Verschick deinen Einladungslink.',locationActions);
   return;
 }
 if(kind==='doubles'&&!guest.doublesReady){
   speak(playerName(),'Dein Mitspieler soll die Spielseite neu laden, dann könnt ihr das Doppel starten.',locationActions);
   return;
 }
 const started=await syncOnline(performance.now()/1000,{type:'start',game:kind});
 if(!started&&session===onlineSession){
   const hint=kind==='dart'||kind==='doubles'?'Ihr müsst beide beim Dartautomaten stehen.':(kind==='cards'||kind==='whisper')?
     'Setzt euch erst beide an denselben Tisch.':'Ihr müsst beide abends drinnen auf der Kerb sein.';
   speak(playerName(),hint,locationActions);
 }
}
function updateOnlineMatch(session,prior){
 const game=session.game;
 if(game.kind==='whisper'){showOnlineWhisper(session);return;}
 if(game.kind==='grill'){showOnlineGrill(session,prior);return;}
 if(grill&&!grill.local)closeGrill();
 if(game.kind==='dance'){showOnlineDance(session,prior?.start!==game.start);return;}
 if(kerbDance?.online!=null)closeKerbDance();
 if(game.winner===null&&(!prior||prior.winner!==null)){
   session.aim=null;
   session.puff=null;
   session.falling=[];
   showOnlineMatch(session);
 }
 if(game.kind==='cards'&&prior?.kind==='cards'&&prior.winner===null&&prior.count>game.count){
   const t=performance.now()/1000;
   const start=blowDrawTop(prior);
   session.falling=Array.from({length:Math.min(prior.count-game.count,8)},(_,i)=>({
     at:t+.04*i,x:200+prior.offset,y:start,sign:game.offset<prior.offset?-1:1,card:blowCardIdentity(prior,prior.count-i),
   }));
 }
 const firstFinish=game.winner!==null&&(prior?.start!==game.start||prior?.winner==null);
 if(firstFinish&&game.loss!=='forfeit'){
   if(game.kind==='cards'&&game.winner===session.index)rankVictory('kartenblasen');
   if(game.kind==='dart'&&game.winner===session.index||game.kind==='doubles'&&game.winner===0)rankVictory();
   if(game.kind==='grill'&&game.result==='success')rankVictory('grill');
 }
 if(game.kind==='cards'&&game.winner!==null&&game.loss!=='forfeit'&&ledger.stories.onlineCardResult<game.rev){
   ledger.stories.onlineCardResult=game.rev;
   settleCardBlow({names:session.players.map(player=>player.role),at:session.players[session.index].seat??'regulars'},
     session.players[1-game.winner].role,game.loss);
 }
 if(!onlineMatch.hidden)renderOnlineMatch(session);
}
function showOnlineDance(session,opening=true){
 const game=session.game;
 if(opening&&game.winner===null&&kerbDance?.online!==game.start){
   if(kerbDance)closeKerbDance();
   openKerbDance(null,game);
   if(kerbDance&&game.scores[session.index]!==null){
     kerbDance.done=true;
     kerbDance.hits=game.scores[session.index];
   }
 }
 if(kerbDance?.online!==game.start)return;
 if(game.loss==='forfeit'){
   kerbDance.done=true;
   danceStatus.textContent='Der gemeinsame Tanz wurde beendet.';
   danceClose.textContent='Zurück zur Kerb';
 }
}
function sendOnlineSongVote(track){
 const session=onlineSession;
 if(!session)return;
 if(session.busy){session.queuedSong=track;return;}
 void syncOnline(performance.now()/1000,{type:'voteSong',track});
}
function sendOnlineDanceCommand(command){
 const session=onlineSession;
 if(!session)return;
 if(session.busy){session.queued=command;return;}
 void syncOnline(performance.now()/1000,command);
}
function reportOnlineDance(game,t){
 const shared=onlineSession?.game;
 if(shared?.kind!=='dance'||shared.start!==game.online)return;
 if(shared.loss==='forfeit')return;
 const [own,other]=[shared.scores[onlineSession.index],shared.scores[1-onlineSession.index]];
 if(own===null&&t>=(game.nextReport??0)){
   game.nextReport=t+1.6;
   sendOnlineDanceCommand({type:'finishDance',start:game.online,score:game.hits});
 }
 const text=other===null?game.hits+' / '+game.steps.length+' Schritte · Warte auf '+onlinePlayerLabel(onlineSession.players[1-onlineSession.index])+'.':
   'Du: '+game.hits+' · '+onlinePlayerLabel(onlineSession.players[1-onlineSession.index])+': '+other+' · Zusammen '+(game.hits+other)+' Treffer';
 if(danceStatus.textContent!==text)danceStatus.textContent=text;
}
function showOnlineMatch(session){
 onlineMatch.hidden=false;
 renderOnlineMatch(session);
}
function renderOnlineMatch(session){
 const game=session.game;
 const names=session.players.map(onlinePlayerLabel);
 const doubles=game.kind==='doubles';
 const players=doubles?[...names,'Markus aus Seckmauern','Claudia aus Seckmauern']:names;
 const sides=doubles?['Ihr zwei','Seckmauern']:names;
 const turn=players[game.turn];
 const winner=sides[game.winner];
 onlineHeading.textContent=doubles?'Dart-Dorfduell · Doppel 301':game.kind==='dart'?'Dart zu zweit · 301':'Kartenblasen zu zweit';
 const outcome=game.loss==='forfeit'?winner+' gewinnt durch Aufgabe.':
   game.kind==='cards'?players[1-game.winner]+' gibt die Runde aus.':doubles&&game.winner===0?'Ihr gewinnt das Doppel!':winner+' gewinnt!';
 const current=winner?outcome:turn+' ist dran.';
 const thrown=game.last===0?' · „Der war wichtig.“':game.last?' · '+game.last+' Punkte':'';
 const score=isOnlineDart(game)
   ?sides[0]+' '+game.remaining[0]+' · '+sides[1]+' '+game.remaining[1]+thrown
   :game.count+' Karten'+(game.last?' · zuletzt '+game.last+' runter':'');
 onlineScore.textContent=score+' · '+current;
 onlineHelp.textContent=isOnlineDart(game)?doubles?
   names.join(' und ')+' gegen Markus und Claudia aus Seckmauern. Je drei Pfeile, dann wechselt ihr.':
   'Tippe dorthin, wo der Pfeil landen soll.':'Ziele seitlich auf die oberste Karte. Je länger du hältst, desto stärker pustest du.';
 onlinePass.hidden=game.kind!=='cards'||game.turn!==session.index||!game.cleared||Boolean(winner);
 onlineClose.textContent=winner?'Zurück in die Kneipe':'Partie aufgeben';
 paintOnlineBoard(session,performance.now()/1000);
}
function isOnlineDart(game){return game?.kind==='dart'||game?.kind==='doubles';}
const onlineDartCenter=[200,138],onlineDartRadius=88;
function paintOnlineBoard(session,t){
 if(!onlineCtx)return;
 const game=session.game,c=onlineCtx;
 if(game.kind==='cards'){
   const drawing={...game,turn:game.turn===session.index?0:1,falling:session.falling??[],puff:session.puff,
     aim:session.aim,press:session.press,result:game.winner!==null};
   drawCardBlow(drawing,t,c);
   session.falling=drawing.falling;
   return;
 }
 const [cx,cy]=onlineDartCenter,r=onlineDartRadius;
 const circle=(x,y,radius,fill)=>{
   c.fillStyle=fill;c.beginPath();c.arc(x,y,radius,0,Math.PI*2);c.fill();
 };
 c.fillStyle='#24232b';c.fillRect(0,0,400,255);
 c.fillStyle='#1b1e21';c.fillRect(82,3,236,250);
 c.fillStyle='#34383b';c.fillRect(91,40,218,209);
 circle(cx,cy,99,'#1c1c23');
 for(const [i,n] of dartNumbers.entries()){
   const mid=i*Math.PI/10-Math.PI/2,step=Math.PI/20;
   const {base,band}=dartFaces[i%2];
   for(const [inner,outer,fill] of [
     [.0935,.583,base],[.583,.629,band],[.629,.953,base],[.953,1,band],
   ]){
     c.beginPath();c.arc(cx,cy,r*outer,mid-step+.006,mid+step-.006);
     c.arc(cx,cy,r*inner,mid+step-.006,mid-step+.006,true);
     c.closePath();c.fillStyle=fill;c.fill();
   }
   c.fillStyle='#e9cf9f';c.font='bold 12px monospace';c.textAlign='center';c.textBaseline='middle';
   c.fillText(n,cx+Math.cos(mid)*96,cy+Math.sin(mid)*96);
 }
 circle(cx,cy,r*.0935,dartBull.outer);circle(cx,cy,r*.0374,dartBull.inner);
 paintDartHoles(c,cx,cy,r);
 for(const [i,x] of [123,246].entries()){
   c.fillStyle='#e6ba9b';c.font='bold 10px monospace';c.textAlign='center';
   const doubles=game.kind==='doubles';
   c.fillText(doubles?['IHR ZWEI','SECKMAUERN'][i]:session.players[i].role,x+15,12);
   const activeSide=doubles?Number(game.turn>=2):game.turn;
   digitalDigits(c,game.remaining[i],x,18,1.7,i===activeSide?'#ff665d':'#bb4846');
 }
 c.fillStyle='#d28481';c.font='bold 11px monospace';c.fillText('ROYAL DARTES',cx,245);
 if(game.hit&&Math.hypot(...game.hit)<=1){
   const x=cx+game.hit[0]*r,y=cy-game.hit[1]*r;
   c.save();c.translate(x,y);c.rotate(-.64);
   c.fillStyle='#ddd8cb';c.fillRect(0,-1,3,2);
   c.fillStyle='#a89a87';c.fillRect(3,-1.5,5,3);
   c.fillStyle='#555966';c.fillRect(8,-1,4,2);
   c.fillStyle='#ecbc84';c.fillRect(12,-3,5,6);
   c.restore();
 }
 if(session.aim)circle(...session.aim,2.5,'#ffecbe');
}
function sendOnlineMove(type,fields={}){
 const session=onlineSession;
 if(!session?.game)return;
 const command={type,rev:session.game.rev,...fields};
 if(session.busy){session.queued??=command;return;}
 void syncOnline(performance.now()/1000,command);
}
function takeOnlineAim(x,y,seconds){
 const session=onlineSession;
 if(!session?.game||session.game.winner!==null||session.game.turn!==session.index)return;
 if(isOnlineDart(session.game))sendOnlineMove('throw',{x:(x-onlineDartCenter[0])/onlineDartRadius,y:(onlineDartCenter[1]-y)/onlineDartRadius});
 else{
   session.puff={x,y,dx:x<200?1:-1,until:performance.now()/1000+.28};
   sendOnlineMove('blow',{x,y,seconds});
 }
}
function onlinePoint(event){
 const rect=onlineBoard.getBoundingClientRect();
 const game=onlineSession?.game;
 const offset=game?.kind==='cards'?blowYShift(game):0;
 return [(event.clientX-rect.left)*400/rect.width,(event.clientY-rect.top)*255/rect.height-offset];
}
onlineBoard.addEventListener('pointerdown',event=>{
 if(!onlineSession?.game||onlineSession.game.turn!==onlineSession.index||onlineSession.game.winner!==null)return;
 onlineSession.aim=onlinePoint(event);
 onlineSession.press={at:performance.now()/1000,id:event.pointerId};
 onlineBoard.setPointerCapture?.(event.pointerId);
});
onlineBoard.addEventListener('pointerup',event=>{
 const press=onlineSession?.press;
 if(press?.id!==event.pointerId)return;
 onlineSession.press=null;
 takeOnlineAim(...onlinePoint(event),performance.now()/1000-press.at);
});
onlineBoard.addEventListener('pointercancel',()=>{if(onlineSession)onlineSession.press=null;});
onlineBoard.addEventListener('keydown',event=>{
 const session=onlineSession;
 if(!session?.game)return;
 const arrows={ArrowUp:[0,-4],ArrowDown:[0,4],ArrowLeft:[-4,0],ArrowRight:[4,0]};
 const delta=arrows[event.key];
 const [x,y]=session.aim??(isOnlineDart(session.game)?onlineDartCenter:[168,blowTop(session.game)+1]);
 if(delta){
   event.preventDefault();
   session.aim=[Math.max(0,Math.min(400,x+delta[0])),Math.max(0,Math.min(255,y+delta[1]))];
   paintOnlineBoard(session,performance.now()/1000);
 }else if(event.key==='Enter'||event.key===' '){
   event.preventDefault();takeOnlineAim(x,y,.18);
 }
});
onlinePass.addEventListener('click',()=>sendOnlineMove('pass'));
onlineClose.addEventListener('click',()=>{
 const session=onlineSession;
 if(!session?.game)return;
 if(session.game.winner===null)sendOnlineMove('forfeit');
 else{
   onlineMatch.hidden=true;
   refreshLocationMenu();
 }
});
