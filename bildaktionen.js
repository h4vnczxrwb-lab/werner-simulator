'use strict';

const sceneActions=document.querySelector('#scene-actions');
let clickCue=null;

function markClickTarget(x,y){
 clickCue={x,y,room:state.room,until:performance.now()/1000+1.25};
}
function drawClickTarget(t){
 if(!clickCue||t>=clickCue.until||clickCue.room!==state.room)return;
 const {x,y,until}=clickCue;
 ctx.save();
 ctx.globalAlpha=smooth((until-t)/.43)*.90;
 oval(x,y,3.8,2.5,'#483031');
 oval(x,y,2.6,1.6,'#f1c47b');
 ctx.restore();
}
function dismissSceneActions(){
 sceneActions.hidden=true;
}
function showSceneActions(title,x,y,options){
 if(!options.length)return;
 const titleNode=document.createElement('strong');
 titleNode.textContent=title;
 const buttons=options.map(([text,act])=>{
   const button=document.createElement('button');
   button.type='button';
   button.textContent=text;
   button.addEventListener('click',()=>{dismissSceneActions();act();});
   return button;
 });
 sceneActions.replaceChildren(titleNode,...buttons);
 sceneActions.style.left=Math.max(4,Math.min(96,x/canvas.width*100))+'%';
 sceneActions.style.top=Math.max(10,Math.min(93,y/canvas.height*100))+'%';
 sceneActions.style.setProperty('--tip-offset',y>canvas.height*.67?'-92%':y<canvas.height*.28?'-18%':'-55%');
 sceneActions.dataset.side=x>canvas.width*.52?'left':'right';
 sceneActions.hidden=false;
}
function showPersonActions(person){
 const {name,left,right,top}=person;
 const displayName=cornerNames[name]??name;
 const options=[];
 if(state.room==='basement'&&hasGuestWcTrip(name))options.push(['Ansprechen',()=>clickPerson(name)]);
 else if(Object.hasOwn(cornerNames,name)){
   options.push(['Ansprechen',()=>clickPerson(name)],['Flirten',()=>{
     travel(corner.barVisit?'stools':'table5',()=>{
       state.seat=state.node;
       startCornerFlirt(name);
     });
   }]);
 }else if(kerb.active&&kerbFlirts[name])options.push(['Ansprechen / Flirten',()=>openKerbFlirt(name)]);
 else options.push(['Ansprechen',()=>clickPerson(name)]);
 if(name!=='Werner'&&name!=='Lissy')options.push(['Promille ansehen',()=>inspectPromille(name)]);
 showSceneActions(displayName,(left+right)/2,top+13,options);
}
function showSeatActions(seat){
 const [x,y]=seat.pos;
 const choice=locationActions().filter(([text])=>/Getränkekarte|Speisekarte/.test(text)).slice(0,3);
 showSceneActions(nameOf(seat.at),x*camera.scale-Math.round(camera.x*camera.scale),y*camera.scale-Math.round(camera.y*camera.scale),choice);
}
document.addEventListener?.('keydown',event=>{if(event.key==='Escape')dismissSceneActions();});

let pubReactions=[];
function resetPubReactions(){pubReactions=[];}
function queuePubReaction(name,text,t,delay=.5){
 if(name&&name!==playerName())pubReactions.push({name,text,start:t+delay,expires:t+delay+12});
}
function advancePubReactions(t){
 if(state.room!=='ground')return;
 pubReactions=pubReactions.filter(({expires})=>t<expires);
 if(!pubRemark.hidden)return;
 const index=pubReactions.findIndex(({start})=>t>=start);
 if(index<0)return;
 const [{name,text}]=pubReactions.splice(index,1);
 showPubRemark(name,text,t,4.5);
}
