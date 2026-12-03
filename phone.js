'use strict';

const phoneCall={phase:'idle',started:0,next:null,last:null,plan:null,table:null,seat:null,lissyHome:null,returnPlan:null};
const phonePanel=document.querySelector('#phone-call');
const phoneSpeaker=document.querySelector('#phone-speaker');
const phoneLine=document.querySelector('#phone-line');
const phoneActions=document.querySelector('#phone-actions');

function gerdFarewell(){
 return playerName()==='Toady'?'Tobias, komm heim!':'Sagt em Tobias, er soll heimkommen!';
}
function resetPhoneCall(){
 resetPetraCall();
 resetQuestRing();
 Object.assign(phoneCall,{phase:'idle',started:0,next:null,last:null,plan:null,table:null,seat:null,lissyHome:null,returnPlan:null});
 showPhoneLine('','');
}
function showPhoneLine(name,line,button){
 phonePanel.hidden=!line;
 phoneSpeaker.textContent=name;
 phoneLine.textContent=line;
 if(line&&state.room==='ground'&&name!=='Wandtelefon')showSceneAside(name,line,lineTime(line));
 phoneActions.replaceChildren();
 if(button)addButton(phoneActions,button[0],button[1]);
}
function phonePath(from,to,first=nodes[from],last=nodes[to]){
 return walkPlan([first,...route(from,to).map(id=>nodes[id]),last],72);
}
function nextPhonePhase(phase,t,plan=null){
 phoneCall.phase=phase;
 phoneCall.started=t;
 phoneCall.plan=plan;
}
function phoneActor(name){
 if(name==='Idde')return Boolean(petraHandset);
 if(name==='Toady')return playerName()!=='Toady'&&['toady-walk','gerd','reply','gerd-farewell','toady-back'].includes(phoneCall.phase);
 if(name==='Lissy')return !['idle','done'].includes(phoneCall.phase)&&evening.order?.name!=='Lissy';
 return false;
}
function phoneDartWaiting(){
 const match=activities.dart;
 return match&&!match.winner&&(dartFocus()||match.players.includes('Toady'));
}
function beginCall(t){
 const home=state.late?'server':'kitchen';
 const origin=state.late?serviceShop:[80,130];
 phoneCall.lissyHome={node:home,pos:origin};
 nextPhonePhase('ring',t,phonePath(home,'phone',origin));
 playWallPhoneRing();
 showPhoneLine('Wandtelefon','Klingeling!');
}
function fetchToady(t){
 const guest=guestRoutes.find(item=>item.name==='Toady');
 const role=playerName()==='Toady';
 const table=role?state.node:guestTable('Toady',guest.start);
 const seat=role?[state.x,state.y]:guestSeat('Toady',guest.seat,t).pos;
 phoneCall.table=table;
 phoneCall.seat=seat;
 const fromTable=phonePath('phone',table,nodes.phone,[seat[0]+8,seat[1]-2]);
 nextPhonePhase('fetch',t,fromTable);
 showPhoneLine('Lissy','Ja, warte mal, ich hole ihn.');
}
function useWallPhone(){
 if(ringingQuest){walkToQuestPhone();return;}
 if(petraRing!==null&&!pubScenes().petra){talkToPetra();return;}
 if(playerName()==='Toady'&&phoneCall.phase==='await'){
   if(!readyAt('phone'))return;
   nextPhonePhase('gerd',performance.now()/1000);
   showPhoneLine('Gerd','Tobias, es geht heim.');
   return;
 }
 const note=currentKerbNote();
 if(note?.kind==='number'&&!note.called&&readyAt('phone')){
   speak(playerName(),'Der Hörer hängt am Spiralkabel. Die Nummer vom Kerbzettel hab ich dabei.',[
     [note.name.split(' aus ')[0]+' vom Wandtelefon anrufen',startKerbPhoneCall],['Hinter das Telefon fassen',findKerbCassette],['Hörer hängen lassen',()=>speak(playerName(),'Vielleicht später.',locationActions)],
   ]);
   actionsMenu.open=true;
 }else{
   speak(playerName(),'Das alte Wandtelefon am Tresen. Der Hörer hängt am Spiralkabel.',[
     ['Hinter das Telefon fassen',findKerbCassette],['Zurück',locationActions],
   ]);
   actionsMenu.open=true;
 }
}
function ringToady(t){
 if(playerName()==='Toady'){
   nextPhonePhase('await',t);
   showPhoneLine('Lissy','Tobi, du bist am Telefon.',[
     'Zum Telefon',()=>travel('phone',useWallPhone)
   ]);
   return;
 }
 nextPhonePhase('toady-walk',t,phonePath(phoneCall.table,'phone',phoneCall.seat));
 showPhoneLine('Lissy','Tobi, du bist am Telefon.');
}
function beginPhoneReturn(t){
 const home=phoneCall.lissyHome;
 const lissySpot=[phoneCall.seat[0]+8,phoneCall.seat[1]-2];
 phoneCall.returnPlan=phonePath(phoneCall.table,home.node,lissySpot,home.pos);
 const toadyReturn=playerName()==='Toady'?null:phonePath('phone',phoneCall.table,nodes.phone,phoneCall.seat);
 nextPhonePhase('toady-back',t,toadyReturn);
 showPhoneLine('','');
 if(readyForDart()&&!dartFocus())darts();
}
function advancePhoneCall(t){
 if(advanceQuestPhone(t))return;
 if(advancePetraCall(t)||phoneCall.phase==='done'||kerbNoteCalling)return;
 const dt=phoneCall.last===null?0:Math.min(.25,Math.max(0,t-phoneCall.last));
 phoneCall.last=t;
 const busy=state.room!=='ground'||asbachSupplierCalling(t)||sockScene||wernerStory||phoneDartWaiting()||evening.order?.name==='Lissy'||cleanupJob?.name==='Lissy';
 if(busy){
   phoneCall.started+=dt;
   phonePanel.hidden=true;
   return;
 }
 if(phoneLine.textContent)phonePanel.hidden=false;
 if(phoneCall.phase==='idle'){
   if(phoneCall.next===null&&(playerName()==='Toady'||evening.arrived.includes('Toady')))phoneCall.next=t+(playerName()==='Toady'?11:4.2);
   if(phoneCall.next!==null&&t>=phoneCall.next&&!toadyStory.active&&!evening.group&&!toadyStory.player&&!state.late&&!state.trail.length)beginCall(t);
   return;
 }
 const age=t-phoneCall.started;
 const walk=phoneCall.plan?.duration??0;
 switch(phoneCall.phase){
   case 'ring':
     if(age>=Math.max(1.2,walk)){
       nextPhonePhase('asking',t);
       showPhoneLine('Gerd','Ja, hier ist der Gerd. Ist denn der Tobias da?');
     }
     break;
   case 'asking':
     if(age>=3.5)fetchToady(t);
     break;
   case 'fetch':
     if(age>=Math.max(2.4,walk))ringToady(t);
     break;
   case 'toady-walk':
     if(age>=Math.max(1.4,walk)){
       nextPhonePhase('gerd',t);
       showPhoneLine('Gerd','Tobias, es geht heim.');
     }
     break;
   case 'gerd':
     if(age>=2.55){
       nextPhonePhase('reply',t);
       showPhoneLine('Tobias','Nein, ich bleibe noch ein bisschen.');
     }
     break;
   case 'reply':
     if(age>=3){
       nextPhonePhase('gerd-farewell',t);
       showPhoneLine('Gerd','Tobias, komm heim!');
     }
     break;
   case 'gerd-farewell':
     if(age>=3)beginPhoneReturn(t);
     break;
   case 'toady-back':
     if(age>=Math.max(walk,phoneCall.returnPlan.duration)){
       nextPhonePhase('done',t);
       if(canJoinTable('Idde'))queuePubReaction('Idde','Und, Toady? Musst du heim?',t,1.3);
       if(readyForDart()&&!dartFocus())darts();
     }
     break;
 }
}
function phoneWalk(plan,t){
 const fraction=plan.duration?(t-phoneCall.started)/plan.duration:1;
 return [along(plan,fraction),fraction<1];
}
function drawWallPhone(t){
 const x=106,y=118;
 box(x,y,10,14,'#31202a');
 box(x+1,y+1,8,11,'#82605a');
 box(x+2,y+1,2,10,'#ded0a6');
 box(x+6,y+4,2,2,'#b8806a');
 box(x+6,y+7,2,2,'#b8806a');
 line([[x+2,y+11],[x+2,y+15],[x+6,y+16],[x+7,y+12]],'#443640');
 if(!dartFocus()&&(ringingQuest||phoneCall.phase==='ring'||petraRing!==null&&!pubScenes().petra)&&Math.floor(t*6)%2===0){
   label('♫',x+7,y-4,'#f5d197',11);
   line([[x+11,y+1],[x+13,y],[x+14,y+2]],'#e3b47e');
 }
}
function drawPhoneActors(t){
 const phase=phoneCall.phase;
 if(phoneActor('Lissy')){
   let pos=nodes.phone, walking=false;
   if(phase==='ring'||phase==='fetch')[pos,walking]=phoneWalk(phoneCall.plan,t);
   if(['await','toady-walk','gerd','reply','gerd-farewell'].includes(phase)&&phoneCall.seat)pos=[phoneCall.seat[0]+8,phoneCall.seat[1]-2];
   if(phase==='toady-back')[pos,walking]=phoneWalk(phoneCall.returnPlan,t);
   sprite(...pos,'Lissy',t,walking);
 }
 if(phoneActor('Toady')){
   let pos=nodes.phone,walking=false;
   if(phase==='toady-walk'||phase==='toady-back')[pos,walking]=phoneWalk(phoneCall.plan,t);
   sprite(...pos,'Toady',t,walking);
 }
 if(['gerd','reply','gerd-farewell'].includes(phase)){
   const atThePhone=phoneActor('Toady')||playerName()==='Toady'&&readyAt('phone');
   if(atThePhone)atActorDepth(nodes.phone[1]+.01,()=>{
     const [x,y]=nodes.phone;
     const handX=x-5,handY=y-38;
     line([[x-1,y-29],[x-5,y-33],[handX,handY]],'#c59478',3);
     box(handX-1,handY-3,3,7,'#443440');
     line([[108,131],[112,136],[115,127],[handX,handY+4]],'#473b44');
   });
 }
}
