'use strict';

const knockWindow=[286,178,29,19];
const knockStories=[
 [
   'Wännäää, die stehn schon wieder da!',
   'Ihr wisst schon, was Feierabend heißt? Letzte Woche hat einer noch an die Tür geklopft, um seinen Deckel zu bezahlen. War am Ende die falsche Kneipe.',
   'So, und jetzt macht euch heim. Gute Nacht!',
 ],
 [
   'Immer mit der Ruhe, ich bin ja da. Was ist denn noch?',
   'Der Holger hat mal seinen Schlüssel gesucht. Wir haben die ganze Theke abgesucht. Am Ende steckte er draußen an seinem Fahrrad im Schloss.',
   'Guck lieber gleich nach deinem Schlüssel. Gute Nacht!',
 ],
 [
   'Psst, der Werner ist vorm Fernseher eingeschlafen.',
   'Gestern hab ich den Fernseher ausgemacht. Da ist er sofort wach geworden und hat gesagt: „Ich hab doch noch geguckt!“ Dabei hat er geschnarcht.',
   'Lass ihn heut schlafen. Komm gut heim!',
 ],
 [
   'Ich mach nur den Vorhang auf. Abgeschlossen ist schon.',
   'Der Elleg hat hier mal nach Feierabend geklopft und gefragt, ob morgen wieder offen ist. Ich sag ja. Sagt er: „Gut, dann brauch ich jetzt nix mehr.“',
   'Morgen ist wieder offen. Für heute langt’s!',
 ],
 [
   'Moment, ich schieb den Vorhang weg. Ach, du bist’s!',
   'Der Hogan stand mal hier und hat ganz ernst gefragt, ob er seinen Platz für morgen reservieren kann. Als ich nach seinem Namen gefragt hab, hat er gesagt: „Du Labbing.“',
   'Sein Platz läuft ihm net weg. Deiner auch net. Bis morgen!',
 ],
 [
   'Na, was gibt’s? Die Küche ist schon dunkel.',
   'Der Kai hat mir mal beim Abräumen geholfen. Alle Teller ordentlich auf einen Stapel, und ganz unten lag sein eigener, noch mit den ganzen Pommes drauf.',
   'Geh heim, bevor ich dir noch einen Stapel Teller rausreich. Schlaf gut!',
 ],
];
let windowKnock=null,closedDoorStep=0;

function resetWindowKnock(){
 windowKnock=null;
 closedDoorStep=0;
}
function canKnockAfterClosing(){
 return state.room==='street'&&pubClosedForNight()&&ledger.stories.knockDay!==ledger.day&&
   !windowKnock&&!eveningScenes.homeward&&!playerAsleep()&&!mustUseWc()&&playerStreetSick===null;
}
function closedDoorLabel(){return closedDoorStep===2?'Noch mal klopfen':'An die Tür klopfen';}
function inspectClosedPubDoor(){
 if(canKnockAfterClosing())closedDoorStep=Math.max(1,closedDoorStep);
 speakStreet(playerName(),ledger.stories.knockDay===ledger.day?'Abgeschlossen. Ich geh besser nach Hause.':'Hm, abgeschlossen.');
 actionsMenu.open=true;
}
function knockAfterClosing(){
 if(!canKnockAfterClosing()||!closedDoorStep)return;
 if(state.freeTarget?.x===109&&state.freeTarget?.y===269)return;
 walkOnFloor(109,269,'frontSteps',()=>{
   if(!canKnockAfterClosing())return;
   playDoorKnock();
   if(closedDoorStep===1){
     closedDoorStep=2;
     speakStreet(playerName(),'Keine Antwort. Ich klopf noch mal.');
     actionsMenu.open=true;
     return;
   }
   walkOnFloor(124,274,'frontSteps',()=>{state.facing=1;});
   const now=performance.now()/1000;
   const story=ledger.stories.knockStory??0;
   windowKnock={start:now,next:now+.66,line:0,pending:false,story,lines:knockStories[story]};
   setActionMenu(streetOptions);
 });
}
function canKnockForHaschertFuel(){
 return state.room==='street'&&haschertFuelAfterHours()&&
   villageErrandState('haschertkanister').step===1&&!windowKnock&&!playerAsleep()&&!mustUseWc();
}
function knockForHaschertFuel(){
 if(!canKnockForHaschertFuel())return;
 walkOnFloor(124,274,'frontSteps',()=>{
   if(!canKnockForHaschertFuel())return;
   state.facing=1;
   playDoorKnock();
   const now=performance.now()/1000;
   windowKnock={start:now,next:now+.66,line:0,pending:false,fuel:true,lines:[
     'Was gibt’s denn noch? Ach, de Haschert steht noch da? Wännäää, komm noch mal ans Fenster!',
     openVillageErrands.haschertkanister.steps[1].line,
   ]};
   setActionMenu(streetOptions);
 });
}
function advanceWindowKnock(t){
 const scene=windowKnock;
 if(!scene)return;
 if(state.room!=='street'||eveningScenes.homeward){
   windowKnock=null;
   return;
 }
 if(scene.closedAt!==undefined){
   if(t>=scene.closedAt+.64){
     windowKnock=null;
     if(scene.fuel&&moveVillageErrand('haschertkanister',1,2)){
       setActionMenu(streetOptions);
       openStoryFilm('haschertkanister');
     }
   }
   return;
 }
 if(scene.line===scene.lines.length&&t>=scene.next){
   scene.closedAt=t;
   return;
 }
 if(scene.pending||t<scene.next)return;
 scene.pending=true;
 const speaker=scene.fuel&&scene.line>0?'Werner':'Lissy';
 showSceneSpeech(speaker,scene.lines[scene.line],scene.fuel&&scene.line>0?7:4.6,{
   x:knockWindow[0]+knockWindow[2]/2,y:knockWindow[1]-3,
   nearby:()=>windowKnock===scene,
   onStart:until=>{
     scene.pending=false;
     if(scene.line++===0&&!scene.fuel){
       ledger.stories.knockDay=ledger.day;
       ledger.stories.knockStory=(scene.story+1)%knockStories.length;
       unlockSecret('klopfzeichen');
       storeLedger();
       if(actionMenuSource===streetOptions)setActionMenu(streetOptions);
     }
     scene.next=until+.16;
   },
 });
}

function drawKnockWindow(t){
 const scene=windowKnock;
 if(!scene)return;
 const [x,y,w,h]=knockWindow;
 const progress=smooth((t-scene.start)/.64)*
   (scene.closedAt===undefined?1:1-smooth((t-scene.closedAt)/.64));
 const split=x+Math.round(w*.66*progress);
 ctx.save();
 ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
 box(x,y,w,h,'#684336');
 box(x+1,y+1,w-2,h-2,'#9b6039');
 const art=characterArt[scene.fuel&&scene.line>1?'Werner':'Lissy'];
 if(art?.complete&&art.naturalWidth){
   const ratio=.82;
   const rows=Math.min(28,art.naturalHeight);
   const shift=Math.round(progress*2);
   ctx.imageSmoothingEnabled=false;
   ctx.drawImage(art,0,0,art.naturalWidth,rows,x-1+shift,y+2,art.naturalWidth*ratio,rows*ratio);
 }
 box(split,y,w-(split-x),h,'#883d4b');
 for(let fold=split+2;fold<x+w;fold+=4){
   box(fold,y,1,h,'#693349');
   box(fold+1,y,1,h,'#a64f57');
 }
 box(split,y,1,h,'#d08173');
 box(x,y,w,1,'#e99863');
 box(x,y+h-1,w,1,'#b0693e');
 box(x,y,1,h,'#ce8156');
 box(x+w-1,y,1,h,'#82432e');
 ctx.restore();
}
