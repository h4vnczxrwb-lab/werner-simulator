'use strict';

const kneipenAnekdoten=[
 {narrator:'Manu',title:'Die Furthstraße',lines:[
   ['Manu','Wisst ihr noch, wie Sascha uns beim Werner abgeholt hat? Beim Heimfahren waren wir alle sturzbetrunken. Sascha auch.'],
   ['Manu','Dann fährt der rückwärts die Furthstraße entlang und kracht in ein anderes Auto. Ich saß lachend aufm Bürgersteig, mit der Lampe von dem Auto in der Hand.'],
   ['Toady','Mein Bruder Sascha! Gut, dass keinem was passiert ist. Aber du mit dem Scheinwerfer aufm Bordstein …'],
   ['Manu','Als die Polizei kam, haben alle gesagt, Saschas Mutter wär gefahren. Das haben sie uns dann geglaubt.'],
   ['Toady','Genau! Und du sitzt nebendran immer noch mit der Lampe!'],
 ]},
 {narrator:'Raymundo',title:'Ellek im Schnee',lines:[
   ['Raymundo','Ich lauf heim und seh da einen im Schnee liegen. Ich guck genauer hin. Das war doch der Ellek! Voll wie ’ne Haubitz und tief am Schlafen.'],
   ['Raymundo','Ich hab ihn aufgesammelt und heimgebracht. Der hat das grad so überlebt. Viel länger hätt er da draußen echt nicht liegen dürfen.'],
   ['Toady','Mensch, Mundi, da warste wieder zum richtigen Zeitpunkt am richtigen Ort. Obwohl du selber stinkbesoffen warst!'],
   ['Raymundo','Ja! Ich hab ihn heimgebracht. Frag mich lieber nicht, wie ich danach selber heimgekommen bin.'],
 ]},
];

let kneipenAnekdote=null,anecdoteDue=0;
const toldAnecdotes=new Set();

function resetKneipenAnekdoten(){
 kneipenAnekdote=null;
 anecdoteDue=0;
 toldAnecdotes.clear();
}

function anecdoteParticipant(name,t){
 if(name===playerName())return state.seat&&!state.trail.length&&!state.freeTarget?{at:state.seat,pos:[state.x,state.y]}:null;
 if(name===onlineGuest()?.role)return null;
 if(name==='Raymundo')return raymundoVisible()&&!raymundo.path?{at:raymundo.at,pos:raymundoPosition(t)}:null;
 if(!canJoinTable(name)||eggGuestPosition(name,t)||name==='Toady'&&toadyStory.active)return null;
 const guest=guestRoutes.find(person=>person.name===name);
 const spot=guestSeat(name,guest.seat,t);
 return spot.walking?null:{at:guestTable(name,guest.start),pos:spot.pos};
}

function startKneipenAnekdote(story,t){
 if(kneipenAnekdote||state.room!=='ground'||hallwayVisible()||dartFocus()||mustUseWc()||playerAsleep())return false;
 const teller=anecdoteParticipant(story.narrator,t),toady=anecdoteParticipant('Toady',t);
 if(!teller||!toady)return false;
 const distance=point=>Math.hypot(state.x-point[0],state.y-point[1]);
 const at=playerName()==='Toady'?toady.at:playerName()===story.narrator||story.narrator==='Manu'||
   distance(teller.pos)<distance(toady.pos)?teller.at:toady.at;
 const [x,y]=nodes[at];
 if(distance(nodes[at])>110)return false;
 const actors=[];
 for(const [name,person] of [[story.narrator,teller],['Toady',toady]]){
   if(person.at===at||name===playerName())continue;
   const spot=at==='regulars'?[205,233]:at==='stools'?[208,111]:[x-12,y+8];
   const path=[person.pos,nodes[person.at],...route(person.at,at).map(node=>nodes[node]),spot];
   actors.push({name,spot,out:walkPlan(path,68),back:walkPlan([...path].reverse(),68)});
 }
 kneipenAnekdote={story,at,actors,begin:t,next:t+Math.max(0,...actors.map(actor=>actor.out.duration))+.7,
   index:0,returnAt:null,laughAt:null};
 tableTalk.active=null;
 return true;
}

function advanceKneipenAnekdoten(t){
 if(state.room!=='ground')return;
 const scene=kneipenAnekdote;
 if(!scene){
   if(t<Math.max(anecdoteDue,evening.guestStart+65)||state.trail.length||state.freeTarget||
     tableTalk.active&&nearTableTalk(tableTalk.active.table)||document.querySelector('dialog[open]'))return;
   const available=kneipenAnekdoten.filter(story=>!toldAnecdotes.has(story));
   for(const story of available){
     if(startKneipenAnekdote(story,t))return;
   }
   anecdoteDue=t+7+Math.random()*7;
   return;
 }
 if(scene.returnAt!==null){
   if(t-scene.returnAt>Math.max(0,...scene.actors.map(actor=>actor.back.duration))){
     kneipenAnekdote=null;
     anecdoteDue=t+55+Math.random()*35;
   }
   return;
 }
 if(t<scene.next)return;
 const [x,y]=nodes[scene.at];
 if(Math.hypot(state.x-x,state.y-y)>130||dartFocus()||mustUseWc()||playerAsleep()){
   scene.returnAt=t;
   return;
 }
 const line=scene.story.lines[scene.index++];
 if(line){
   const seconds=lineTime(line[1]);
   showPubRemark(...line,t,seconds);
   scene.next=t+seconds;
 }else if(scene.laughAt===null){
   toldAnecdotes.add(scene.story);
   scene.laughAt=t;
   playTableLaughter(4);
   scene.next=t+2.5;
 }else scene.returnAt=t;
}

function anecdoteUses(name){
 return Boolean(kneipenAnekdote&&(name==='Toady'||name===kneipenAnekdote.story.narrator));
}

function anecdoteVisitor(name){
 return kneipenAnekdote?.actors.find(actor=>actor.name===name);
}

function drawAnecdoteVisitor(name,t){
 const actor=anecdoteVisitor(name);
 if(!actor)return false;
 const scene=kneipenAnekdote;
 const returning=scene.returnAt!==null;
 const plan=returning?actor.back:actor.out;
 const age=t-(returning?scene.returnAt:scene.begin);
 if(returning&&age>=plan.duration)return false;
 const pos=along(plan,age/plan.duration);
 const direction=Math.sign(along(plan,(age+.16)/plan.duration)[0]-pos[0])||1;
 sprite(...pos,name,t,age<plan.duration,null,direction);
 atActorDepth(pos[1],()=>label(displayGuestName(name),pos[0],pos[1]-spriteHeight(name)-5,'#f1c890',7));
 return true;
}

function drawAnecdoteLaughter(t){
 const scene=kneipenAnekdote;
 if(scene?.laughAt==null||t-scene.laughAt>=2.3||!nearTableTalk(scene.at))return;
 const present=tableTalkSpeakers(t).filter(guest=>guest.table===scene.at&&!anecdoteVisitor(guest.name));
 const players=[...present,...scene.actors.map(({spot})=>({pos:spot}))];
 const player=tableTalkPlayer(t);
 if(player?.table===scene.at)players.push(player);
 if(scene.story.narrator==='Raymundo'&&!anecdoteVisitor('Raymundo')&&raymundoVisible())
   players.push({pos:raymundoPosition(t)});
 for(const [i,{pos:[x,y]}] of players.entries())
   label('Ha! Ha!',x+(i%2?7:-7),y-37-3*Math.sin((t-scene.laughAt)*12+i),'#ffd294',8);
}

function anecdoteOption(narrator){
 const story=kneipenAnekdoten.find(entry=>entry.narrator===narrator);
 return [story.title,()=>{
   if(!startKneipenAnekdote(story,performance.now()/1000))
     speak(narrator,'Erzähl ich dir nachher, wenn Toady dabei ist.',locationActions);
 }];
}
