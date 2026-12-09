'use strict';

const kerbOutfitXp=300;
// World coordinates on the upper landing, between the glazed door and the pub window.
const kerbPuppetSeat=[121,234];
const terraceChairArt=['besetzt','leer'].map(state=>{
 const image=new Image();
 image.src='./kerbstuhl-'+state+'.webp';
 return image;
});
const kerbPuppetArt=new Image();
kerbPuppetArt.src='./kerbpuppe.png';
const kerbPuppetOpen=document.querySelector('#kerb-puppet-open');
const kerbPuppetPanel=document.querySelector('#kerb-puppet-panel');
const kerbPuppetStatus=document.querySelector('#kerb-puppet-status');
const kerbPuppetActions=document.querySelector('#kerb-puppet-actions');
let renderedPuppetKey='';
const kerbShirtArt=new WeakMap();
const kerbShirtColor='#426b65';

function playerKerbRole(){
 const xp=eveningProgress().xp;
 if(xp<kerbOutfitXp)return null;
 return rankForExperience(xp).next?'crew':'leader';
}
function kerbClothing(name){
 if(!kerb.active||!name)return null;
 if(name===playerName())return playerKerbRole();
 return kerbGuests.find(guest=>guest.name===name)?.kerbCrew?'crew':null;
}
function kerbStandingShirt(art,cell){
 const cache=kerbShirtArt.get(art)??new Map();
 const key=cell?.join(',')??'standing';
 if(cache.has(key))return cache.get(key);
 const canvas=document.createElement('canvas');
 canvas.width=art.naturalWidth;
 canvas.height=art.naturalHeight;
 const paint=canvas.getContext('2d',{willReadFrequently:true});
 if(!paint)return art;
 paint.drawImage(art,0,0);
 const [left,top,width,height]=cell??[0,0,canvas.width,canvas.height];
 const start=Math.floor(height*.23),rows=Math.ceil(height*.48)-start;
 const pixels=paint.getImageData(left,top+start,width,rows);
 for(let y=0;y<rows;y++){
   for(let x=0;x<width;x++){
     const i=(y*width+x)*4;
     if(!pixels.data[i+3])continue;
     const [r,g,b]=pixels.data.subarray(i,i+3);
     const skin=r>g+15&&g>b+7&&r>110;
     if(skin)continue;
     const shade=(r*.3+g*.6+b*.1-115)*.40;
     pixels.data[i]=66+shade;
     pixels.data[i+1]=107+shade;
     pixels.data[i+2]=101+shade;
   }
 }
 paint.putImageData(pixels,left,top+start);
 Object.assign(canvas,{complete:true,naturalWidth:canvas.width,naturalHeight:canvas.height});
 cache.set(key,canvas);
 kerbShirtArt.set(art,cache);
 return canvas;
}
function drawKerbShirtPrint(x,y,width,facing=1,paint=ctx){
 const scale=width/22;
 paint.save();
 paint.translate(x,y);
 paint.scale(scale*facing,scale);
 paint.font='bold 4px monospace';
 paint.textAlign='center';
 paint.fillStyle='#322b31';
 paint.fillRect(-11,-4,22,10);
 paint.fillStyle='#ffe2a5';
 paint.fillText('Rimmener',0,0);
 paint.fillText('Kerb 1995',0,4.6);
 paint.restore();
}
function drawKerbHat(x,y,width,paint=ctx){
 paint.save();
 paint.translate(x,y);
 paint.scale(width/12,width/12);
 for(const [left,top,w,h,color] of [
   [-4,-5,8,5,'#3b4637'],[-3,-5,6,2,'#606858'],[-4,-1,8,1,'#b38952'],
   [-6,0,12,2,'#333b31'],[2,-3,1,2,'#dfae62'],
 ]){
   paint.fillStyle=color;
   paint.fillRect(left,top,w,h);
 }
 paint.restore();
}

function readKerbPuppet(saved,day){
 const current=saved?.day===day;
 const minute=value=>current&&Number.isInteger(value)&&value>=kerbStartTime&&value<=30*60?value:null;
 const outcome=current&&['safe','stolen','returned'].includes(saved.outcome)?saved.outcome:null;
 return {day,attempt:minute(saved?.attempt),backup:current&&saved?.backup===true,
   lissyWatch:current&&saved?.lissyWatch===true,splitWatch:current&&saved?.splitWatch===true,outcome};
}
function kerbPuppetRecord(){
 if(ledger.stories.kerbPuppet?.day!==ledger.day)ledger.stories.kerbPuppet=readKerbPuppet(null,ledger.day);
 return ledger.stories.kerbPuppet;
}
function kerbPuppetAvailable(){
 return kerb.active&&state.room==='street'&&!playerAsleep()&&!mustUseWc()&&evening.minutes<closingTimeFor();
}
function kerbPuppetPhase(record){
 if(record.outcome)return record.outcome;
 if(record.attempt!==null&&evening.minutes>=record.attempt)return 'approaching';
 return 'waiting';
}
function isKerbPuppetHit(x,y){
 const [px,py]=kerbPuppetSeat;
 return kerbPuppetAvailable()&&Math.abs(x-px)<=9&&y>=py-28&&y<=py+1;
}
function openKerbPuppet(){
 if(!kerbPuppetAvailable())return;
 dismissSceneActions();
 const record=kerbPuppetRecord();
 if(record.attempt===null&&!record.outcome){
   record.attempt=evening.minutes+10;
   storeLedger();
 }
 kerbPuppetPanel.hidden=false;
 renderKerbPuppet(record);
}
function advanceKerbPuppet(){
 const available=kerbPuppetAvailable();
 kerbPuppetOpen.hidden=!available;
 if(!available)kerbPuppetPanel.hidden=true;
 if(!kerb.active)return;
 const record=kerbPuppetRecord();
 const now=evening.minutes;
 if(record.attempt===null&&!record.outcome&&now>=14*60+30&&now<closingTimeFor()){
   record.attempt=now+10;
   storeLedger();
 }
 if(available&&skillLevel('kerbWatch')>0&&record.attempt!==null&&!record.outcome&&now>=record.attempt-7&&now<record.attempt&&!record.warnedEarly){
   showSceneSpeech(playerName(),'Der da guckt schon wieder zur Puppe. Lieber gleich jemanden warnen.',5,{
     nearby:()=>state.room==='street'&&kerbPuppetPhase(record)==='waiting',
     onStart:()=>{record.warnedEarly=true;},
   });
 }
 const reactionTime=record.splitWatch?2:record.lissyWatch?7:16;
 if(kerbPuppetPhase(record)==='approaching'&&now>=record.attempt+reactionTime){
   if(record.splitWatch)finishKerbPuppet(record,'safe','Werner','Der Posten am Baum hat ihn gesehen. An der Tür haben sie ihn abgefangen.');
   else if(record.lissyWatch)finishKerbPuppet(record,'safe','Lissy','Den hab ich kommen sehen. Die Puppe bleibt sitzen!');
   else if(record.backup)finishKerbPuppet(record,'safe','Werner','Gut eingeteilt! Die Wache hat den Kerl vorm Stuhl abgefangen.');
   else{
     record.outcome='stolen';
     storeLedger();
     if(state.room==='street')showSceneSpeech('Lissy','Die Kerbpuppe ist weg! Eben saß sie noch draußen auf dem Stuhl.',5,{defer:true});
   }
 }
 if(!kerbPuppetPanel.hidden)renderKerbPuppet(record);
}
function finishKerbPuppet(record,outcome,speaker,words){
 record.outcome=outcome;
 progressMajorAchievement(outcome==='returned'?'puppetReturned':'puppetSafe');
 unlockSecret(outcome==='returned'?'puppenrettung':'puppenwache');
 showSceneSpeech(speaker,words,5,{defer:true});
}
function actAtKerbPuppet(action){
 if(!kerbPuppetAvailable())return;
 const record=kerbPuppetRecord();
 const phase=kerbPuppetPhase(record);
 const role=playerKerbRole();
 if(action==='lissy'&&phase==='waiting'&&skillLevel('kerbWatch')>=2&&!record.lissyWatch){
   record.lissyWatch=true;
   showSceneSpeech('Lissy','Gut, dass du Bescheid sagst. Ich behalt die Puppe im Auge.',5,{defer:true});
   storeLedger();
 }else if(action==='split'&&phase==='waiting'&&role==='leader'&&skillLevel('kerbWatch')>=3&&!record.splitWatch){
   record.splitWatch=true;
   showSceneSpeech('Werner','Abgemacht, Kerbvadder. Einer bleibt am Baum, der andere an der Tür.',5,{defer:true});
   storeLedger();
 }else if(action==='backup'&&phase==='waiting'&&role==='leader'&&!record.backup){
   record.backup=true;
   showSceneSpeech('Werner','Alles klar, Kerbvadder. Ich stell zwei Leute an die Puppe.',5,{defer:true});
   storeLedger();
 }else if(action==='intercept'&&phase==='approaching'){
   if(role)finishKerbPuppet(record,'safe',playerName(),'Finger weg! Die Puppe bleibt bei uns auf de Kerb.');
   else finishKerbPuppet(record,'safe','Lissy','Gut, dass du gerufen hast! He, du da, lass die Puppe sitzen!');
 }else if(action==='recover'&&phase==='stolen'){
   finishKerbPuppet(record,'returned','Werner',role?
     'Ihr habt sie hinterm Kerbbaum gefunden. Setzt sie wieder hin und bleibt diesmal dabei.':
     'Der Tipp war richtig. Die Puppe lag hinterm Kerbbaum. Jetzt passt einer auf.');
 }
 renderKerbPuppet(record);
}
function renderKerbPuppet(record){
 const phase=kerbPuppetPhase(record),role=playerKerbRole();
 const level=skillLevel('kerbWatch');
 const early=phase==='waiting'&&level>0&&record.attempt!==null&&evening.minutes>=record.attempt-7;
 const key=[phase,role,record.backup,level,early,record.lissyWatch,record.splitWatch].join('/');
 if(renderedPuppetKey===key)return;
 renderedPuppetKey=key;
 kerbPuppetActions.replaceChildren();
 const messages={
   waiting:record.splitWatch?'Am Baum und an der Tür steht je ein Posten.':
     record.lissyWatch?'Lissy behält die Puppe im Auge.':record.backup?'Deine Wache passt auf die Kerbpuppe auf.':
     early?'Der Fremde hat die Puppe im Blick. Du kannst jetzt schon Bescheid sagen.':
       'Die Kerbpuppe sitzt oben auf dem Absatz neben dem Kneipenfenster. Ein Fremder guckt immer wieder rüber.',
   approaching:'Der Fremde schleicht direkt auf die Puppe zu!',
   safe:'Die Kerbpuppe sitzt sicher auf ihrem Stuhl.',
   stolen:'Auf dem Stuhl sitzt niemand mehr. Hinter dem Kerbbaum raschelt es.',
   returned:'Die Kerbpuppe sitzt wieder auf ihrem Stuhl.',
 };
 kerbPuppetStatus.textContent=messages[phase];
 if(detailView.open&&['puppenstuhl','strohspur'].includes(detailView.dataset.scene))
   lookAtPuppetChair();
 addButton(kerbPuppetActions,phase==='stolen'?'Den leeren Stuhl untersuchen':'Kerbpuppe groß ansehen',lookAtPuppetChair);
 if(phase==='waiting'&&level>=2&&!record.lissyWatch)
   addButton(kerbPuppetActions,'Lissy vorab um Hilfe bitten',()=>actAtKerbPuppet('lissy'));
 if(phase==='waiting'&&role==='leader'){
   if(!record.backup&&!record.splitWatch)
     addButton(kerbPuppetActions,'Als Kerbvadder eine Wache einteilen',()=>actAtKerbPuppet('backup'));
   if(level>=3&&!record.splitWatch)
     addButton(kerbPuppetActions,'Posten am Baum und an der Tür einteilen',()=>actAtKerbPuppet('split'));
 }
 if(phase==='approaching')addButton(kerbPuppetActions,role?'Den Fremden abfangen':'Lissy warnen',()=>actAtKerbPuppet('intercept'));
 if(phase==='stolen')addButton(kerbPuppetActions,role?'Hinterm Kerbbaum nachsehen':'Werner Bescheid sagen',()=>actAtKerbPuppet('recover'));
}
function lookAtPuppetChair(){
 if(!kerbPuppetAvailable())return;
 const phase=kerbPuppetPhase(kerbPuppetRecord());
 if(phase==='stolen'){
   openDorfDetail('strohspur','Der leere Stuhl','Auf dem Stuhl neben der Eingangstür liegen Strohhalme. Ein paar sind auf den Absatz gefallen.');
   detailAction('Der Strohspur folgen',[40,50,59,48],()=>{
     detailNode('line').textContent='Ein paar Halme führen die Treppe hinunter. Vom Kerbbaum her hörst du ein Rascheln.';
     detailAction(playerKerbRole()?'Hinter dem Baum nachsehen':'Werner Bescheid sagen',[44,9,55,80],()=>{
       detailView.close();
       actAtKerbPuppet('recover');
     });
   });
   return;
 }
 openDorfDetail('puppenstuhl','Die Kerbpuppe vor der Kneipe',phase==='returned'?'Da sitzt sie wieder, die rote Mütze schief auf dem Kopf.':'Die Kerbpuppe lümmelt oben neben der Eingangstür. Im Rücken hat sie das warme Licht vom Kneipenfenster.');
 if(phase==='approaching'){
   detailNode('line').textContent='Am Rand deines Blickfelds bewegt sich jemand auf den Stuhl zu.';
   detailAction(playerKerbRole()?'Den Fremden abfangen':'Lissy warnen',[12,8,77,83],()=>{
     detailView.close();actAtKerbPuppet('intercept');
   });
 }else{
   detailAction('Die Puppe genauer ansehen',[15,4,70,89],()=>{
     detailView.close();
     openQuestItemDetail('kerbpuppe.png','Die Rimmener Kerbpuppe','Genähter Mund, Handschuhe und eine Brille am Kragen. Irgendwer hat sie sogar mit Turnschuhen ausgestattet.');
   });
 }
}
function drawKerbPuppetFigure(c){
 if(kerbPuppetArt.complete&&kerbPuppetArt.naturalWidth){
   const h=49,w=Math.min(35,h*kerbPuppetArt.naturalWidth/kerbPuppetArt.naturalHeight);
   c.drawImage(kerbPuppetArt,-w/2,-43,w,h);
   return;
 }
 const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 figurePath([[-8,-10],[-2,-10],[-2,-5],[-5,1],[-5,4],[-10,4],[-10,-4]],'#504961',c);
 figurePath([[2,-10],[8,-10],[11,-4],[10,4],[5,4],[5,0],[2,-5]],'#655873',c);
 box(-10,-5,6,2,'#766881');
 box(6,-5,5,2,'#82718a');
 box(-11,3,7,3,'#30262c');
 box(5,3,7,3,'#30262c');
 box(-9,-25,18,17,'#7c3d48');
 box(-6,-24,13,15,'#a75051');
 box(-6,-19,2,7,'#ba6559');
 box(4,-17,2,8,'#88434a');
 box(-3,-10,6,1,'#c18368');
 box(-12,-23,4,12,'#8e4550');
 box(9,-23,4,12,'#753b45');
 box(-13,-12,5,4,'#c7a477');
 box(9,-12,5,4,'#c7a477');
 box(-6,-36,12,12,'#cdac77');
 box(3,-34,3,9,'#ac875b');
 box(-5,-35,7,2,'#e1c48b');
 box(-7,-34,2,1,'#a98553');
 box(6,-32,2,1,'#c5a36d');
 box(-4,-32,2,2,'#5c463c');
 box(2,-32,2,2,'#5c463c');
 box(-2,-27,4,1,'#846347');
 box(-9,-39,18,4,'#dbbd7b');
 box(-6,-43,12,4,'#ad8853');
 box(-6,-40,12,1,'#8d5749');
 box(-7,-24,14,3,'#e1ba76');
 box(4,-22,3,7,'#e1ba76');
}
function drawKerbPuppet(t){
 const record=kerbPuppetRecord();
 const phase=kerbPuppetPhase(record);
 const [x,y]=kerbPuppetSeat;
 drawTerraceChair(ctx,phase==='stolen');
 if(phase==='approaching'&&kerbGuestArt.complete&&kerbGuestArt.naturalWidth){
   const progress=Math.max(0,Math.min(1,(evening.minutes-record.attempt)/15));
   drawCharacter(kerbGuestArt,x-39+progress*24,y+31-progress*29,37,t,true,1,[0,48,24,48]);
 }
}
function drawTerraceChair(paint,empty){
 const image=terraceChairArt[Number(empty)];
 if(!image.complete||!image.naturalWidth)return;
 const [x,y]=kerbPuppetSeat;
 paint.save();
 paint.fillStyle='#241c224d';
 paint.beginPath();paint.ellipse(x,y-1,8,1.5,0,0,Math.PI*2);paint.fill();
 // Both sprite cells share the same ground point, aspect ratio and scale.
 paint.drawImage(image,x-16,y-32,32,32);
 paint.restore();
}
async function paintPuppetCloseup(scene){
 const empty=scene==='strohspur';
 const canvas=document.querySelector('#detail-terrace');
 const paint=canvas.getContext('2d');
 paint.clearRect(0,0,canvas.width,canvas.height);
 await Promise.all([frontArt.decode(),terraceChairArt[Number(empty)].decode()]);
 if(!detailView.open||detailView.dataset.scene!==scene)return;
 // Use the exterior renderer's world coordinates even in the enlarged view.
 const width=72,height=48;
 const [x,y]=kerbPuppetSeat;
 paint.save();
 paint.scale(canvas.width/width,canvas.height/height);
 paint.translate(-(x-width/2),-(y-height+6));
 const facadeHeight=440*frontArt.naturalHeight/frontArt.naturalWidth;
 paint.drawImage(frontArt,0,(330-facadeHeight)/2,440,facadeHeight);
 drawTerraceChair(paint,empty);
 paint.restore();
}
document.querySelector('#kerb-puppet-close').addEventListener('click',()=>{kerbPuppetPanel.hidden=true;});
kerbPuppetOpen.addEventListener('click',openKerbPuppet);

const kerbShirtDialog=document.querySelector('#kerb-shirt-detail');
document.querySelector('#kerb-shirt-open').addEventListener('click',()=>{
 if(!gameStarted||!kerb.active||kerbShirtDialog.open)return;
 const canvas=document.querySelector('#kerb-shirt-print');
 const paint=canvas.getContext('2d');
 if(paint){
   paint.fillStyle=kerbShirtColor;
   paint.fillRect(0,0,canvas.width,canvas.height);
   drawKerbShirtPrint(canvas.width/2,canvas.height*.41,canvas.width*.66,1,paint);
 }
 kerbShirtDialog.showModal();
});
