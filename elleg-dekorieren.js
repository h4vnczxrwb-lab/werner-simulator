'use strict';

const ellegDecorProps={
 cap:{name:'Kronkorken',count:3},
 coaster:{name:'Bierdeckel',count:2},
 crown:{name:'Strohhalmkrone',count:1},
};
const ellegDecorSpots=[
 {label:'Haar',x:129,y:27}, {label:'Schläfe',x:151,y:73},
 {label:'Kragen',x:107,y:118}, {label:'Linke Schulter',x:51,y:137},
 {label:'Rechte Schulter',x:166,y:137}, {label:'Ärmel',x:181,y:178},
];

function paintEllegDecoration(paint,art,items){
 const block=(x,y,w,h,color)=>{paint.fillStyle=color;paint.fillRect(x,y,w,h);};
 block(0,0,224,192,'#241e27');
 paint.imageSmoothingEnabled=false;
 if(art.complete&&art.naturalWidth)paint.drawImage(art,0,0,58,50,5,21,214,184);
 for(let i=0;i<ellegDecorSpots.length;i++){
   const {x,y}=ellegDecorSpots[i];
   const item=items[i];
   if(item==='cap'){
     block(x-7,y-5,14,10,'#c68b44');
     block(x-5,y-7,10,14,'#dcac65');
     block(x-4,y-4,8,8,'#f3d37e');
     block(x-2,y-2,4,4,'#a85e3f');
   }else if(item==='coaster'){
     block(x-13,y-10,26,20,'#8d5745');
     block(x-12,y-11,23,19,'#e1ba7e');
     block(x-8,y-7,15,12,'#b46c52');
     block(x-5,y-4,9,6,'#efca8b');
   }else if(item==='crown'){
     for(const [offset,height,color] of [[-19,12,'#d67571'],[-10,19,'#ddbe72'],[-1,24,'#8bbfb0'],[8,19,'#d67571'],[17,12,'#ddbe72']]){
       block(x+offset,y-height,5,height+6,color);
       block(x+offset+1,y-height,1,height+3,'#f8e6bf');
     }
     block(x-19,y+1,41,6,'#81a99b');
     block(x-19,y+2,41,2,'#bfe0be');
   }
 }
}

const ellegDecorDialog=document.querySelector('#elleg-decor');
const ellegDecorCanvas=document.querySelector('#elleg-decor-canvas');
const ellegDecorSlots=document.querySelector('#elleg-decor-slots');
const ellegDecorTray=document.querySelector('#elleg-decor-tray');
const ellegDecorStatus=document.querySelector('#elleg-decor-status');
const ellegDecorFinish=document.querySelector('#elleg-decor-finish');
let ellegDecorItems=[],selectedEllegDecor=null;

function canDecorateElleg(t=performance.now()/1000){
 return gameStarted&&state.room==='ground'&&!hallwayVisible()&&!dartFocus()&&!playerAsleep()&&!mustUseWc()&&
   playerName()!=='Elleg'&&onlineGuest()?.role!=='Elleg'&&evening.arrived.includes('Elleg')&&
   evening.ellegLeaving===null&&!hasGuestWcTrip('Elleg')&&personAsleep('Elleg',t);
}
function visitEllegForDecoration(){
 if(!canDecorateElleg())return;
 if(readyAt('stools'))openEllegDecoration();
 else travel('stools',()=>{state.seat='stools';openEllegDecoration();});
}
function openEllegDecoration(){
 if(!canDecorateElleg()||ellegDecorDialog.open)return;
 ellegDecorItems=ellegDecorSpots.map(()=>null);
 selectedEllegDecor=null;
 ellegDecorStatus.textContent='Wähl auf dem Tablett etwas aus und tipp dann auf eine Stelle an Elleg.';
 ellegDecorDialog.showModal();
 renderEllegDecoration();
}
function renderEllegDecoration(){
 const paint=ellegDecorCanvas.getContext('2d');
 if(paint)paintEllegDecoration(paint,ellegSleepArt,ellegDecorItems);
 const used=Object.fromEntries(Object.keys(ellegDecorProps).map(key=>[key,ellegDecorItems.filter(item=>item===key).length]));
 for(const button of ellegDecorTray.querySelectorAll('button')){
   const item=button.dataset.prop,prop=ellegDecorProps[item];
   button.textContent=prop.name+' · '+(prop.count-used[item]);
   button.disabled=used[item]>=prop.count;
   button.setAttribute('aria-pressed',String(item===selectedEllegDecor));
 }
 for(const button of ellegDecorSlots.querySelectorAll('button')){
   const i=Number(button.dataset.spot),item=ellegDecorItems[i];
   button.setAttribute('aria-label',ellegDecorSpots[i].label+(item?', '+ellegDecorProps[item].name+' entfernen':', Deko ablegen'));
   button.toggleAttribute('data-filled',Boolean(item));
   button.textContent=item?'':'＋';
 }
 ellegDecorFinish.disabled=!ellegDecorItems.some(Boolean);
}
function putEllegDecoration(i){
 if(!ellegDecorDialog.open||!canDecorateElleg())return;
 const item=ellegDecorItems[i];
 if(item){
   ellegDecorItems[i]=null;
   ellegDecorStatus.textContent=ellegDecorProps[item].name+' wieder runtergenommen.';
 }else if(selectedEllegDecor){
   if(selectedEllegDecor==='crown'&&i!==0){
     ellegDecorStatus.textContent='Die Strohhalmkrone gehört oben aufs Haar.';
     return;
   }
   const prop=ellegDecorProps[selectedEllegDecor];
   ellegDecorItems[i]=selectedEllegDecor;
   ellegDecorStatus.textContent=prop.name+' platziert. Elleg schläft weiter.';
   if(ellegDecorItems.filter(value=>value===selectedEllegDecor).length>=prop.count)selectedEllegDecor=null;
 }
 renderEllegDecoration();
}
for(const [item,prop] of Object.entries(ellegDecorProps)){
 const button=addButton(ellegDecorTray,prop.name,()=>{
   selectedEllegDecor=item;
   ellegDecorStatus.textContent=prop.name+' ausgewählt.';
   renderEllegDecoration();
 });
 button.type='button';
 button.dataset.prop=item;
}
for(const [i,{x,y}] of ellegDecorSpots.entries()){
 const button=addButton(ellegDecorSlots,'＋',()=>putEllegDecoration(i));
 button.type='button';
 button.dataset.spot=i;
 button.style.left=x/224*100+'%';
 button.style.top=y/192*100+'%';
}
ellegDecorFinish.addEventListener('click',()=>{
 if(!ellegDecorDialog.open||!canDecorateElleg()||!ellegDecorItems.some(Boolean))return;
 ellegDecorDialog.close();
 if(ledger.stories.ellegDecoratedDay!==ledger.day){
   ledger.stories.ellegDecoratedDay=ledger.day;
   progressAchievement('Elleg dekoriert',4);
 }
 showSceneSpeech('Werner','Ei, guck dir den Elleg an. Der merkt gar nix!',5,{defer:true});
});
function advanceEllegDecoration(){
 if(ellegDecorDialog.open&&!canDecorateElleg())ellegDecorDialog.close();
}
