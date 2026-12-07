'use strict';

const pubRemark=document.querySelector('#pub-remark');
const cigaretteRequest=document.querySelector('#cigarette-request');
const cigaretteLine=document.querySelector('#cigarette-line');
const cigaretteActions=document.querySelector('#cigarette-actions');
const toiletLines=[
 'Na, Konfirmandenbläschen?',
 'Musst du schon wieder?',
 'Wir halten dir den Platz frei. Aber beeil dich!',
 'Das ist heute schon dein dritter Ausflug, oder?',
 'Pass auf der Treppe auf. Die letzte Stufe kommt immer überraschend.',
];
let toiletVisits=0,remarkUntil=0;
let cigaretteSpot=null,cigaretteDue=0,cigaretteCount=0;
let pendingCigarette=null,responseUntil=0;

function resetPubBanter(){
 toiletVisits=0;
 remarkUntil=0;
 cigaretteSpot=null;
 cigaretteDue=performance.now()/1000+76+Math.random()*26;
 cigaretteCount=0;
 pendingCigarette=null;
 responseUntil=0;
 pubRemark.hidden=true;
 resetSceneSpeech();
 cigaretteRequest.hidden=true;
}
function showRestroomRemark(){
 const index=toiletVisits++;
 const name=state.late?'Lissy':index%3===2&&holgerAtTable(performance.now()/1000)?'Holger':'Werner';
 showPubRemark(name,toiletLines[index%toiletLines.length],performance.now()/1000,8);
}
function showPubRemark(name,words,t,duration,dialogue=false,{nearby,onStart}={}){
 words=sceneNameWords(name,words);
 showSceneSpeech(name,words,duration,{ambient:!dialogue,nearby,onStart:until=>{
   pubRemark.textContent=displayGuestName(name)+' · '+words;
   pubRemark.hidden=false;
   remarkUntil=until;
   onStart?.();
 }});
}
function cigaretteCandidate(t){
 if(state.trail.length||state.freeTarget||evening.smoke||evening.sip||evening.group||evening.order||dartFocus())return null;
 if(state.room==='street'){
   if(frontEntry.disabled)return null;
   return outdoorChatters(t).find(({at,name})=>name!=='Michael'&&Math.hypot(state.x-at[0],state.y-at[1])<95)?.name??
     (kerb.active&&state.x>=154?'Gast vor der Kneipe':null);
 }
 if(state.room==='ground'&&state.seat){
   if(state.seat==='regulars'&&holgerAtTable(t))return 'Holger';
   if(state.seat==='table5'&&corner.seated&&!corner.barVisit)return 'Gast am Ecktisch';
   return clubAt(state.seat).find(({name})=>name!=='Michael'&&(name!=='Toady'||!toadyStory.active))?.name??null;
 }
 return null;
}
function answerCigarette(give){
 const request=pendingCigarette;
 if(!request||state.room!==request.room||state.node!==request.node)return;
 pendingCigarette=null;
 cigaretteActions.replaceChildren();
 let words='Alles klar, ich frag wen anders.';
 if(give&&ledger.cigarettes>0){
   ledger.cigarettes--;
   progressAchievement('Zigarette abgegeben',2,true,false);
   if(actionMenuSource===streetOptions)setActionMenu(streetOptions);
   words='Danke, die nächste geht auf mich.';
 }
 cigaretteLine.textContent=displayGuestName(request.name)+' · '+words;
 showSceneAside(request.name,words,4.5);
 responseUntil=performance.now()/1000+4.5;
}
function advancePubBanter(t){
 if(t>=remarkUntil)pubRemark.hidden=true;
 if(state.room!==cigaretteSpot){
   cigaretteSpot=state.room;
   pendingCigarette=null;
   responseUntil=0;
   cigaretteRequest.hidden=true;
 }
 if(pendingCigarette&&(t>=pendingCigarette.until||pendingCigarette.node!==state.node||state.trail.length||state.freeTarget)){
   pendingCigarette=null;
 }
 cigaretteRequest.hidden=!pendingCigarette&&t>=responseUntil;
 if(t<cigaretteDue||cigaretteCount>=2||!cigaretteRequest.hidden)return;
 const name=cigaretteCandidate(t);
 if(!name)return;
 pendingCigarette={name,room:state.room,node:state.node,until:t+24};
 const words=cigaretteCount===0?'Hast du mal ’ne Zigarette für mich?':'Kann ich dir eine schnorren? Meine Packung ist leer.';
 cigaretteLine.textContent=displayGuestName(name)+' · '+words;
 showSceneAside(name,words,5);
 cigaretteActions.replaceChildren();
 if(ledger.cigarettes)addButton(cigaretteActions,'Eine abgeben',()=>answerCigarette(true));
 addButton(cigaretteActions,ledger.cigarettes?'Heute nicht':'Hab keine',()=>answerCigarette(false));
 cigaretteRequest.hidden=false;
 cigaretteCount++;
 cigaretteDue=t+132+Math.random()*42;
}
