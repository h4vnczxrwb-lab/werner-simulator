'use strict';

let doubleScene=null;

function doubleSceneAvailable(){
 return !onlineSession&&playerName()!=='Toady'&&readyForDart()&&!dartFocus()&&
   evening.minutes>=closingTimeFor()-40&&evening.minutes<closingTimeFor()&&
   ledger.stories.dartDoubleDay!==ledger.day&&opponentNames().includes('Toady');
}
function openDartDouble(){
 if(!doubleSceneAvailable())return;
 const walker=['Patrick','Manu','Holger'].find(name=>name!==playerName()&&isHere(name,performance.now()/1000))??'Hogan';
 const walk=walkPlan([[153,181],[151,158],[146,139]],33);
 doubleScene={walker,walk,begin:performance.now()/1000,phase:'throw',remaining:32};
 speak('Toady','Noch zweiunddreißig. Doppel-16, dann ist Schluss.',[['Zurück zum Automaten',darts]]);
}
function cancelDartDouble(){
 doubleScene=null;
}
function advanceDartDouble(t){
 const scene=doubleScene;
 if(!scene)return;
 if(!readyForDart()){
   cancelDartDouble();
   return;
 }
 if(scene.phase==='throw'&&t>=scene.begin+2.7){
   scene.phase='choice';
   showDartDoubleChoice();
 }
 if(scene.phase==='replay'&&t>=scene.begin+1.65){
   scene.phase='done';
   scene.remaining=0;
   speak('Toady','Doppel-16. Diesmal war freie Bahn.',[['Zurück zum Automaten',darts]]);
 }
}
function showDartDoubleChoice(){
 speak(doubleScene.walker,'Ich bin doch bloß vorbeigelaufen. Der Pfeil steckt im Doppel. Zählt der?',[
   ['Der Wurf zählt',()=>decideDartDouble(false)],
   ['Toady wirft nochmal',()=>decideDartDouble(true)],
 ]);
 actionsMenu.open=true;
}
function decideDartDouble(replay){
 const scene=doubleScene;
 if(!scene||scene.phase!=='choice'||!readyForDart())return;
 const t=performance.now()/1000;
 ledger.stories.dartDoubleDay=ledger.day;
 storeLedger();
 showPubRemark('Hogan','Doppel-16 … glaubst du, der hat sie noch alle?',t,5);
 if(replay){
   scene.phase='replay';
   scene.begin=t;
   speak('Toady','Dann bleibt mal alle stehen. Ich werfe nochmal.',[]);
 }else{
   scene.phase='done';
   scene.remaining=0;
   speak('Toady','Passt. Doppel-16 zählt, wenn der Pfeil drinsteckt.',[['Zurück zum Automaten',darts]]);
 }
}
function doubleSceneHides(name,t){
 if(name==='Toady'&&doubleScene)return true;
 return doubleScene?.phase==='throw'&&doubleScene.walker===name&&t-doubleScene.begin>=.8;
}
function drawDartDouble(t){
 const scene=doubleScene;
 if(!scene)return;
 const age=t-scene.begin;
 const release=scene.phase==='throw'?1.43:scene.phase==='replay'?.67:-1;
 const motion=release<0?null:{row:age<release?1:age<release+.25?2:0,
   prop:age<release?(x,y)=>drawDartPixel(x+2,y-1,0):null};
 sprite(...opponentSpot,'Toady',t,false,null,-1,motion);
 if(scene.phase==='throw'&&age>=.8){
   const progress=limit((age-.8)/scene.walk.duration);
   const [x,y]=along(scene.walk,progress);
   sprite(x,y,scene.walker,t,progress<1,null,-1);
 }
 const travel=release<0?1:(age-release)/.24;
 if(travel>=0){
   const end=dartPoint(16,.972);
   drawDartPixel(mix(opponentSpot[0]-8,boardCenter[0]+end.x*6,limit(travel)),
     mix(opponentSpot[1]-31,boardCenter[1]-end.y*8,limit(travel)),Math.PI);
 }
}
