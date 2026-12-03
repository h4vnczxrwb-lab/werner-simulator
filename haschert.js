'use strict';

const haschertName='Haschert';
const haschertHeight=spriteHeight(haschertName);
const haschertArt=Object.fromEntries(['standing','walking','riding','mofa'].map(pose=>{
 const art=new Image();
 art.src='./haschert-'+pose+'.png';
 return [pose,art];
}));
const haschertParking=[209,291];
const haschertLines=[
 'Eisatz!',
 'Äbbelwoi Männer!',
 'Ei, wer hot denn hier schon en Schobbe?',
 'Is beim Werner noch en Platz frei?',
 'Ei, jetz hock dich halt her!',
];
let haschert=null;

function resetHaschert(){
 haschert=null;
}
function haschertPhase(t){
 if(!haschert||pubClosedForNight()||t<haschert.arrival)return 'away';
 if(t<haschert.parked)return 'riding';
 if(t<haschert.walking)return 'parked';
 if(t<haschert.inside)return 'walking';
 return 'inside';
}
function advanceHaschert(t){
 if(!haschert){
   const ride=walkPlan([[466,308],[323,308],[250,305],haschertParking],72);
   const walk=walkPlan([[218,291],[151,286],[111,277],nodes.frontDoor],48);
   const arrival=(onlineSession?.eveningStart??t)+6;
   const parked=arrival+ride.duration;
   const walking=parked+12;
   haschert={ride,walk,arrival,parked,walking,inside:walking+walk.duration,phase:'away',line:0};
 }
 const phase=haschertPhase(t);
 if(phase===haschert.phase)return;
 haschert.phase=phase;
 if(state.room==='street'){
   if(phase==='parked')showSceneAside(haschertName,'Eisatz!');
   if(actionMenuSource===streetOptions)setActionMenu(streetOptions);
 }
 if(phase==='inside'&&pubEveningOpen())showSceneAside(haschertName,'Äbbelwoi Männer!');
}
function haschertStreetAction(){
 return haschert?.phase==='parked'?[['Mit Haschert quatschen',talkToHaschert]]:[];
}
function talkToHaschert(){
 const outside=state.room==='street';
 if(outside){
   if(pubClosedForNight()||!['parked','walking'].includes(haschert?.phase))return;
 }else if(haschert?.phase!=='inside'||!pubEveningOpen()||dartFocus())return;
 const actions=outside?streetOptions:locationActions;
 const line=haschertLines[haschert.line++%haschertLines.length];
 speak(haschertName,line,[
   ['Weiterquatschen',talkToHaschert],
   ['Gespräch beenden',()=>setActionMenu(actions)],
 ]);
 actionsMenu.open=true;
}
function drawHaschertRider(x,y,opacity=1){
 const art=haschertArt.riding;
 if(!art.complete||!art.naturalWidth)return;
 ctx.save();
 ctx.translate(x,y);
 ctx.scale(-1,1);
 ctx.globalAlpha*=opacity;
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(art,-14,-56,25,46);
 ctx.restore();
}
function drawHaschertMofa(x,y,t,moving){
 const bike=haschertArt.mofa;
 if(!bike.complete||!bike.naturalWidth)return;
 oval(x,y,24,3,'#211b22a0');
 ctx.save();
 ctx.translate(x,y);
 ctx.scale(-1,1);
 ctx.imageSmoothingEnabled=false;
 const bob=moving?Math.round(Math.sin(t*23)*.55):0;
 ctx.drawImage(bike,-28,-35+bob,56,35);
 if(!moving){
   ctx.strokeStyle='#85878b';
   ctx.lineWidth=1;
   ctx.beginPath();
   ctx.moveTo(2,-7);
   ctx.lineTo(-2,0);
   ctx.stroke();
 }
 ctx.restore();
 if(moving)drawHaschertRider(x,y+bob);
}
function drawHaschertStreet(t){
 const phase=haschert?.phase;
 if(!phase||phase==='away')return;
 if(phase==='riding'){
   drawHaschertMofa(...along(haschert.ride,(t-haschert.arrival)/haschert.ride.duration),t,true);
   return;
 }
 drawHaschertMofa(...haschertParking,t,false);
 if(phase==='parked'&&haschertArt.standing.complete&&haschertArt.standing.naturalWidth){
   const dismount=smooth(Math.min(1,(t-haschert.parked)/.38));
   if(dismount<1)drawHaschertRider(...haschertParking,1-dismount);
   if(dismount>0){
     ctx.save();
     ctx.globalAlpha*=dismount;
     drawCharacter(haschertArt.standing,209+9*dismount,283+8*dismount,haschertHeight,t,false,-1,null,false,haschertName);
     ctx.restore();
   }
 }
 if(phase==='walking'&&haschertArt.walking.complete&&haschertArt.walking.naturalWidth){
   const pos=along(haschert.walk,(t-haschert.walking)/haschert.walk.duration);
   drawCharacter(haschertArt.walking,...pos,haschertHeight,t,true,-1,null,false,haschertName);
 }
}
function drawHaschertInside(t){
 const art=haschertArt.standing;
 if(haschert?.phase==='inside'&&art.complete&&art.naturalWidth)
   drawCharacter(art,232,140,haschertHeight,t,false,-1,null,false,haschertName);
}
