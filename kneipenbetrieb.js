'use strict';

const houseScoreKey='werner.kneipenrekorde.v1';
const houseScoreTypes=['flipper','wonderboy','waldlicht','dart'];
const nonPlayers=new Set(['Elleg','Hogan','Werner','Lissy']);
const guestActivities=['pinball','dart','foe','retro','pinball','waldlicht'];
const hallwayPlaces=new Set(['foe','pinball','retro','waldlicht','foyer']);
let guestActivity=null,guestActivityIndex=0,guestActivityDue=null,houseScores=null;

function readHouseScores(){
 if(houseScores)return houseScores;
 const saved=saveJson(houseScoreKey,[]);
 houseScores=Array.isArray(saved)?saved.filter(row=>row&&houseScoreTypes.includes(row.category)&&
   guestRoutes.some(guest=>guest.name===row.role)&&!nonPlayers.has(row.role)&&Number.isSafeInteger(row.score)&&row.score>0):[];
 return houseScores;
}

function recordHouseScore(category,role,score){
 if(score<=0)return;
 const records=readHouseScores();
 const row=records.find(entry=>entry.category===category&&entry.role===role);
 if(row){
   if(row.score>=score)return;
   row.score=score;
 }else records.push({category,role,score});
 saveWrite(houseScoreKey,JSON.stringify(records));
}

const lastGuestOuting=new Map();
function resetGuestActivities(){
 lastGuestOuting.clear();
 guestActivity=null;
 guestActivityIndex=0;
 guestActivityDue=null;
}

function guestCanPlay(name,t){
 return evening.arrived.includes(name)&&name!==playerName()&&name!==onlineGuest()?.role&&
   !personAsleep(name,t)&&!anecdoteUses(name)&&!hasGuestWcTrip(name)&&!phoneActor(name)&&
   !evening.group?.pulse?.guests.includes(name)&&!drawnAwayFromGuestActivity(name,t)&&
   (name!=='Elleg'||evening.ellegLeaving===null)&&(name!=='Idde'||!evening.leaving);
}

function drawnAwayFromGuestActivity(name,t){
 return doubleSceneHides(name,t)||Boolean(eggGuestPosition(name,t))||
   Boolean(name==='Toady'&&toadyStory.active)||Boolean(dartFocus()&&activities.dart.players.includes(name));
}

function guestActivityBusy(kind){
 if(kind==='dart')return dartFocus()||Boolean(doubleScene)||!cupPanel.hidden||Boolean(onlineSession?.game);
 return (kind==='pinball'&&pinballPanel.open)||(kind==='retro'&&retroPanel.open)||
   (kind==='waldlicht'&&waldlichtPanel.open)||(kind==='foe'&&!document.querySelector('#vending-game').hidden);
}

function beginGuestActivity(kind,t){
 const choices=guestRoutes.filter(({name})=>guestCanPlay(name,t)&&
   (kind==='foe'?name!=='Michael':!nonPlayers.has(name))&&(kind!=='dart'||name in dartSkills));
 if(choices.length<(kind==='dart'?2:1)||guestActivityBusy(kind))return false;
 const count=kind==='dart'?2:kind==='foe'?1:Math.min(choices.length,Math.random()<.42?3:2);
 const guests=[];
 const michael=choices.findIndex(guest=>guest.name==='Michael');
 if(kind==='retro'&&michael>=0&&Math.random()<.72)guests.push(choices.splice(michael,1)[0]);
 // Draw among the guests who have waited longest for a turn.
 while(guests.length<count){
   const oldest=Math.min(...choices.map(guest=>lastGuestOuting.get(guest.name)??-Infinity));
   const candidates=choices.filter(guest=>(lastGuestOuting.get(guest.name)??-Infinity)===oldest);
   const next=candidates[Math.floor(Math.random()*candidates.length)];
   guests.push(choices.splice(choices.indexOf(next),1)[0]);
 }
 for(const guest of guests)lastGuestOuting.set(guest.name,t);
 const [x,y]=nodes[kind];
 const spots=kind==='dart'?[nodes.dart,opponentSpot]:[[x-3,y],[x+14,y+7],[x-19,y+6]];
 const actors=guests.map(({name,start,seat},i)=>{
   const at=guestTable(name,start);
   const from=guestSeat(name,seat,t).pos;
   const path=[from,nodes[at],...route(at,kind).map(node=>nodes[node]),spots[i]];
   return {name,spot:spots[i],out:walkPlan(path,68),back:walkPlan([...path].reverse(),68)};
 });
 guestActivity={kind,actors,begin:t,playAt:t+Math.max(...actors.map(actor=>actor.out.duration)),
   returnAt:null,next:0,turn:0,score:0};
 return true;
}

function dismissGuestActivity(t){
 if(guestActivity.returnAt!==null)return;
 guestActivity.returnAt=t;
 for(const actor of guestActivity.actors){
   if(t>=guestActivity.playAt)continue;
   const [x,y]=along(actor.out,(t-guestActivity.begin)/actor.out.duration);
   const start=actor.out.points[0].pos;
   const traveled=actor.out.points.filter(point=>point.length<(t-guestActivity.begin)*68).reverse().map(point=>point.pos);
   actor.back=walkPlan([[x,y],...(traveled.length?traveled:[start])],68);
 }
}

function advanceGuestDart(scene,t){
 if(!scene.dart)scene.dart={remaining:[101,101],best:[0,0],turn:0,throws:0,visit:0,count:0,flight:null};
 const dart=scene.dart;
 if(dart.flight){
   if(t<dart.flight.begin+.88)return;
   const {result}=dart.flight;
   const left=dart.remaining[dart.turn]-dart.visit-result.points;
   dart.flight=null;
   dart.count++;
   if(left>=0)dart.visit+=result.points;
   dart.throws++;
   if(left>=0&&(left===0||dart.throws===3||dart.count>=27)){
     dart.remaining[dart.turn]=left;
     dart.best[dart.turn]=Math.max(dart.best[dart.turn],dart.visit);
   }
   if(left===0||dart.count>=27){
     const winner=left===0?dart.turn:dart.remaining.indexOf(Math.min(...dart.remaining));
     scene.actors.forEach(({name},i)=>recordHouseScore('dart',name,dart.best[i]));
     scene.speaker=winner;
     scene.words=left===0?'Aus! Noch eine Runde?':'Reicht! Für die Revanche treff ich besser.';
     scene.doneAt=t+3;
     return;
   }
   if(dart.throws===3||left<0){
     dart.turn=1-dart.turn;
     dart.throws=0;
     dart.visit=0;
   }
   scene.next=t+.20;
   return;
 }
 if(t<scene.next)return;
 const name=scene.actors[dart.turn].name;
 const left=dart.remaining[dart.turn]-dart.visit;
 const finish=checkoutValue(left);
 const result=finish?aimedDart(finish,Math.random(),name):throwResult('triple',Math.random(),name);
 dart.flight={begin:t,player:dart.turn,result,hit:[boardCenter[0]+Math.random()*7-3.5,boardCenter[1]+Math.random()*9-4.5]};
}

function advanceGuestPinball(scene,t,dt){
 if(!scene.pinball)scene.pinball=newPinballGame(scene.actors[0].name);
 const game=scene.pinball;
 if(!game.balls){
   recordHouseScore('flipper',scene.actors[0].name,game.score);
   scene.words=pinballFormat.format(game.score)+' Punkte. Wer schafft mehr?';
   scene.doneAt=t+3;
   return;
 }
 if(!game.ball){
   if(t<scene.next)return;
   game.ball={x:186,y:292,vx:-8-Math.random()*100,vy:-650};
   scene.ballSince=t;
 }
 game.remainder+=dt;
 while(game.ball&&game.remainder>=1/240){
   const {x,y,vy}=game.ball;
   const swing=y>315&&vy>0&&Math.sin(game.clock*12)>-.25;
   game.pressed=[swing&&x<119,swing&&x>=91];
   stepPinball(game,1/240);
   game.remainder-=1/240;
 }
 if(game.ball&&t-scene.ballSince>9){game.ball=null;game.balls--;}
 if(!game.ball){game.remainder=0;scene.next=t+.85;}
}

function advanceGuestActivities(t,dt){
 const scene=guestActivity;
 if(!scene){
   if(state.room!=='ground'||evening.minutes>=24*60+45)return;
   guestActivityDue??=evening.guestStart+38;
   if(t<guestActivityDue)return;
   for(let i=0;i<guestActivities.length;i++){
     const kind=guestActivities[guestActivityIndex++%guestActivities.length];
     if(beginGuestActivity(kind,t))return;
   }
   guestActivityDue=t+5;
   return;
 }
 if(scene.returnAt!==null){
   if(t-scene.returnAt>Math.max(...scene.actors.map(actor=>actor.back.duration))){
     guestActivity=null;
     guestActivityDue=t+16+Math.random()*14;
   }
   return;
 }
 if(guestActivityBusy(scene.kind)||scene.actors.some(({name})=>!guestCanPlay(name,t))){
   dismissGuestActivity(t);
   return;
 }
 if(t<scene.playAt)return;
 if(scene.doneAt){
   if(t>=scene.doneAt)dismissGuestActivity(t);
   return;
 }
 if(scene.kind==='dart'){advanceGuestDart(scene,t);return;}
 if(scene.kind==='pinball'){advanceGuestPinball(scene,t,dt);return;}
 const age=t-scene.playAt;
 if(scene.kind==='foe'&&age>=5){
   scene.words='Endlich. Die Münze hat er genommen.';
   scene.doneAt=t+2;
 }
 if(scene.kind==='retro'){
   if(t>=scene.next&&age<18){
     if(Math.random()<.78)scene.score+=[50,100,150,200][Math.floor(Math.random()*4)];
     scene.next=t+1.6+Math.random();
   }
   if(age>=18){
     recordHouseScore('wonderboy',scene.actors[0].name,scene.score);
     scene.words=pinballFormat.format(scene.score)+' Punkte. Gleich noch ’ne Runde?';
     scene.doneAt=t+3;
   }
 }
 if(scene.kind==='waldlicht'&&age>=15){
   const role=scene.actors[0].name;
   const won=Math.random()<.28;
   if(won){
     const result=1+Math.floor(Math.random()*3);
     recordHouseScore('waldlicht',role,heimwegScore(result));
   }
   scene.words=won?'Noch en Level geschafft!':'Mist, schon alle fünf Leben weg.';
   scene.doneAt=t+3;
 }
}

function guestActivityPosition(actor,t){
 const scene=guestActivity;
 if(scene.returnAt!==null){
   const age=t-scene.returnAt;
   return age<actor.back.duration?{pos:along(actor.back,age/actor.back.duration),plan:actor.back,age}:null;
 }
 const age=t-scene.begin;
 if(age<actor.out.duration)return {pos:along(actor.out,age/actor.out.duration),plan:actor.out,age};
 return {pos:actor.spot,plan:null,age:t-scene.playAt};
}

function drawGuestActivity(name,t){
 const scene=guestActivity;
 const i=scene?.actors.findIndex(actor=>actor.name===name)??-1;
 if(i<0||!guestCanPlay(name,t))return false;
 const spot=guestActivityPosition(scene.actors[i],t);
 if(!spot)return false;
 const [x,y]=spot.pos;
 if(y>=282&&!hallwayVisible())return true;
 const other=scene.kind==='dart';
 const shooting=other&&scene.dart?.flight;
 const plan=spot.plan;
 const face=plan?(Math.sign(along(plan,(spot.age+.13)/plan.duration)[0]-x)||1):other||i===1?-1:1;
 const operating=!plan&&spot.age>=0&&i===0&&!other;
 const motion=operating?{row:Math.floor(spot.age*3)%2,prop:scene.kind==='foe'&&spot.age>4?(hx,hy)=>box(hx,hy-3,3,5,'#c6af8a'):null}:
   dartThrowPose(shooting,i,t,false,true);
 sprite(x,y,name,t,Boolean(plan),null,face,motion);
 atActorDepth(y,()=>label(name,x,y-spriteHeight(name)-5,'#f1c890',7));
 if(plan||spot.age<0)return true;
 const words=scene.words&&i===(scene.speaker??0)?scene.words:
   i===1&&!other&&Math.floor(spot.age)%7===3?'Komm, der Highscore wackelt!':
   i===2&&Math.floor(spot.age)%9===5?'Jawoll, weiter so!':'';
 if(words)queueSceneSpeech(name,words,x,y-spriteHeight(name));
 return true;
}

function drawGuestActivityEquipment(t){
 const scene=guestActivity;
 if(!scene||scene.returnAt!==null||t<scene.playAt)return;
 if(scene.kind==='dart'){
   const flight=scene.dart?.flight;
   if(!flight)return;
   const age=t-flight.begin;
   if(age>=dartRelease&&age<dartLands){
     const [x,y]=scene.actors[flight.player].spot;
     const progress=(age-dartRelease)/(dartLands-dartRelease);
     drawDartPixel(mix(x-8,flight.hit[0],progress),mix(y-17,flight.hit[1],progress),Math.PI);
   }else if(age>=dartLands)label(String(flight.result.points),151,153,'#ffe19a',7);
   return;
 }
 if(!hallwayVisible())return;
 const [x]=nodes[scene.kind];
 const phase=Math.floor((t-scene.playAt)*5);
 if(scene.kind==='foe'){if(phase%5<2)box(226,282,3,3,'#f3d09a');return;}
 if(scene.kind==='pinball'){
   if(scene.pinball?.ball)box(x-8+phase%15,269+phase%8,2,2,'#fff0aa');
   return;
 }
 const y=scene.kind==='retro'?263:267;
 box(x-6,y,12,8,phase%3?'#46677c':'#628976');
 box(x-5+phase%9,y+3,2,3,'#f4cb82');
}

function guestAtActivity(name,t=performance.now()/1000){
 const actor=guestActivity?.actors.find(entry=>entry.name===name);
 return Boolean(actor&&guestActivityPosition(actor,t));
}

function talkToPlayingGuest(name){
 const t=performance.now()/1000;
 if(!guestAtActivity(name,t))return false;
 const kind=guestActivity.kind;
 const words=kind==='dart'?'Wir werfen noch die Runde zu Ende.':
   kind==='foe'?'Ich hol mir bloß schnell ’ne Schachtel.':'Gleich. Wir versuchen gerade, den Rekord zu knacken.';
 showSceneSpeech(name,words,3);
 return true;
}
