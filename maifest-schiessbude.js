'use strict';

const mayBoothStations={
 keiler:{title:'Keilerjagd',rule:'Triff die laufenden Keiler und die sitzenden Hasen.'},
 sterne:{title:'Sternscheibe',rule:'Schieß die acht Plastiksterne einzeln von der drehenden Scheibe.'},
 huelsen:{title:'Hülsen',rule:'Triff die sechs Hülsen unter Rosen und Schraubenziehern. Der getroffene Preis gehört dir. Sind alle sechs weg, fällt der Plüschbär.'},
};
const mayBoothSequence=['boar','boar','hare','boar','hare','boar','hare'];
const mayBoothColors=['#f3d87c','#ece1b5','#dc8084','#87b8bd','#f2ca78','#c5b6dc','#ece1b5','#a6c589'];
const mayBoothRail={left:92,right:628,y:282};
const mayBoothCenter={x:360,y:230,radius:83};
const mayBoothHitAnimation=880;

const mayBoothCall=document.querySelector('#may-booth-call');
const mayBoothPrizeCalls={
 sekt:'So e Flasche Rimmener Jahrgangssekt!',
 baer:'Das war der Hauptpreis – en schöne Teddy!',
 blume:'E Blumme odder en Schrauwezieher?',
 schraubenzieher:'E Blumme odder en Schrauwezieher?',
 daneben:'Leider alles denewe!',
};
let mayBoothCallTimer;
function sayMayBooth(words){
 clearTimeout(mayBoothCallTimer);
 mayBoothCall.textContent=words&&mayFestRound?.venue==='kerb'?'Schießbudenfrau: '+words:words;
 mayBoothCall.hidden=!words;
 if(words)mayBoothCallTimer=setTimeout(()=>{mayBoothCall.hidden=true;},4200);
}
function createMayBoothRound(station){
 return {kind:'booth',station,start:null,done:false,hits:0,finishAt:null,
   aim:{x:360,y:225},lastShot:-Infinity,removed:new Set(),falling:[],flash:null};
}
function mayBoothRules(station){
 return mayBoothStations[station].rule+' Tippe oder klicke direkt aufs Ziel. Am Rechner kannst du auch mit Pfeiltasten und Leertaste spielen.';
}
function updateMayBoothStatus(game,remark){
 const {title}=mayBoothStations[game.station];
 mayFestStatus.textContent=(remark?remark+' ':'')+title+' · '+game.hits+' Treffer · '+mayBoothSave().shots+' Schuss übrig';
}
function finishMayBooth(game){
 const prize=game.station==='huelsen'&&game.hits===6;
 const allStars=game.station==='sterne'&&game.hits===mayBoothColors.length;
 if(game.lastShot!==-Infinity&&!game.hits)sayMayBooth(mayBoothPrizeCalls.daneben);
 mayFestStatus.textContent=prize?'Alle sechs Hülsen sind weg. Der Plüschbär ist runtergefallen und im Inventar!':
   allStars?'Alle acht Sterne getroffen!':game.hits+' Treffer bei '+mayBoothStations[game.station].title+'.';
}
function mayBoothSwineTargets(age){
 const step=1650;
 const index=Math.floor(age/step),targets=[];
 for(let i=Math.max(0,index-4);i<=index;i++){
   const type=mayBoothSequence[i%mayBoothSequence.length],local=age-i*step;
   if(type==='boar'){
     const x=mayBoothRail.right+28-local*.118;
     if(x>=mayBoothRail.left-28)targets.push({id:i,type,x,y:mayBoothRail.y-20,w:34,h:19});
   }else if(local>=260&&local<=2900){
     targets.push({id:i,type,x:i%2?480:228,y:198,w:17,h:26});
   }
 }
 return targets;
}
function mayBoothTargets(game,now){
 const age=game.start===null?0:Math.max(0,now-game.start);
 let targets;
 if(game.station==='keiler'){
   targets=game.start===null?
     [{id:-1,type:'boar',x:457,y:262,w:34,h:19},{id:-2,type:'hare',x:230,y:198,w:17,h:26}]:
     mayBoothSwineTargets(age);
   if(game.venue==='kerb')targets=targets.map(target=>({
     ...target,w:target.w*.75,h:target.h*.75,y:target.y+target.h*.25,scale:.75,
   }));
 }else if(game.station==='sterne'){
   const {x,y}=mayBoothCenter;
   targets=mayBoothColors.map((color,id)=>{
     const angle=id*Math.PI/4+age*.00044-Math.PI/2;
     return {id,type:'star',x:x+Math.cos(angle)*61,y:y+Math.sin(angle)*61,w:15,h:15,color};
   });
 }else{
   targets=Array.from({length:6},(_,id)=>({id,type:'tube',x:208+61*id,y:263,w:12,h:30}));
 }
 return targets.filter(target=>!game.removed.has(target.id));
}
function mayBoothHit(target,point){
 if(target.type==='boar'&&(point.x<mayBoothRail.left||point.x>mayBoothRail.right))return false;
 const dx=(point.x-target.x)/target.w,dy=(point.y-target.y)/target.h;
 return dx*dx+dy*dy<=1;
}
function shootMayFestBooth(now=performance.now()){
 const game=mayFestRound;
 if(!mayFestDialog.open||game?.kind!=='booth'||game.start===null||game.done||
   game.finishAt!==null||now-game.lastShot<230)return;
 const bank=mayBoothSave();
 if(!bank.shots)return;
 game.lastShot=now;
 bank.shots--;
 const target=mayBoothTargets(game,now).reverse().find(item=>mayBoothHit(item,game.aim));
 let prizeText='';
 const previousHits=bank.hits;
 if(target){
   game.hits++;
   bank.hits++;
   game.removed.add(target.id);
   game.falling.push({...target,at:now});
   if(target.type==='tube'){
     const prize=target.id%2===0?'blume':'schraubenzieher';
     bank.prizes[prize]++;
     prizeText=' '+mayBoothPrizes[prize].name+' eingesammelt.';
     if(game.hits===6){
       bank.prizes.baer++;
       sayMayBooth(mayBoothPrizeCalls.baer);
     }else sayMayBooth(mayBoothPrizeCalls[prize]);
   }
 }
 if(previousHits<mayBoothPrizes.sekt.cost&&bank.hits>=mayBoothPrizes.sekt.cost&&
   !(game.station==='huelsen'&&game.hits===6)){
   sayMayBooth('Fuffzehn Treffer! Dofür kannste en Sekt abholle.');
 }
 game.flash={x:game.aim.x,y:game.aim.y,at:now,hit:!!target};
 playActionSound(target?'./glas-abstellen.wav':'./tuerklopfen.wav',target ? .66 : .43);
 updateMayBoothStatus(game,target?'Treffer!'+prizeText:'Daneben.');
 storeLedger();
 refreshMayBoothShop();
 if(!bank.shots||game.station==='sterne'&&game.hits===mayBoothColors.length||game.station==='huelsen'&&game.hits===6)
   game.finishAt=now+mayBoothHitAnimation;
}
function paintMayBoothDisc(){
 const p=mayFestPaint,{x,y,radius}=mayBoothCenter;
 for(const [color,r] of [['#281d23',radius+7],['#846047',radius],['#3e2e2f',radius-6],['#654a3e',radius-10]]){
   p.beginPath();
   p.arc(x,y,r,0,Math.PI*2);
   p.fillStyle=color;
   p.fill();
 }
 mayFestRect('#a48159',x-4,y-4,8,8);
 mayFestRect('#4d3832',x-2,y-2,4,4);
}
function paintMayBoothAnimal(type,p=mayFestPaint){
 // The flat painted figures are mounted on iron tabs at the foot of the targets.
 if(type==='boar'){
   mayFestShape('#27222a',[[-34,2],[-29,-8],[-18,-9],[-14,-15],[-7,-18],[8,-18],[21,-16],[30,-9],[33,-2],[31,8],[22,11],[21,18],[15,18],[13,10],[-8,10],[-12,19],[-18,19],[-16,8],[-30,8]],p);
   mayFestShape('#805747',[[-33,3],[-27,-5],[-19,-7],[-14,-13],[-6,-15],[8,-15],[20,-13],[28,-7],[30,-2],[27,6],[17,9],[-16,8],[-30,7]],p);
   mayFestShape('#a27458',[[-16,-9],[-5,-14],[12,-13],[24,-9],[26,-4],[14,-7],[-2,-6],[-11,-2],[-25,3],[-30,3]],p);
   mayFestShape('#613d35',[[-18,-6],[-16,-17],[-12,-17],[-9,-9],[-11,-4]],p);
   mayFestRect('#d5b082',-27,5,7,3,p);
   mayFestRect('#201a21',-20,-4,4,3,p);
   mayFestRect('#eacd9e',-19,-4,1,1,p);
   mayFestRect('#5a4c46',7,17,5,7,p);
   mayFestLine('#9c7156',2,[[28,-5],[36,-11],[37,-7]],p);
 }else{
   mayFestShape('#30232a',[[-14,18],[-13,3],[-7,-6],[-9,-21],[-7,-28],[-2,-27],[1,-10],[3,-24],[8,-27],[11,-24],[9,-7],[15,3],[16,18],[10,23],[-8,23],[-17,20]],p);
   mayFestShape('#aa866b',[[-12,17],[-9,5],[-5,-3],[-6,-22],[-4,-25],[-1,-13],[1,-6],[5,-23],[8,-24],[6,-7],[12,4],[12,16],[8,20],[-7,20]],p);
   mayFestShape('#d5ad84',[[-6,13],[-1,3],[5,1],[9,9],[7,17],[-2,18]],p);
   mayFestRect('#c89983',-4,-23,2,12,p);
   mayFestRect('#ebcb9b',-16,15,7,5,p);
   mayFestRect('#35272a',5,-3,3,3,p);
   mayFestRect('#594a44',-1,21,6,7,p);
 }
}
function paintMayBoothSleeve(p,x,y,width,height){
 const left=x-width/2,top=y-height/2;
 mayFestRect('#66594f',left-width*.11,top,width*1.22,height,p);
 mayFestRect('#e6dfce',left,top+height*.05,width,height*.91,p);
 mayFestRect('#fff8e4',left+width*.11,top+height*.12,width*.28,height*.74,p);
 mayFestRect('#ae9e89',left+width*.77,top+height*.18,width*.22,height*.69,p);
 mayFestRect('#9b8b79',left+width*.15,top+height*.83,width*.7,height*.11,p);
}
function paintMayBoothTube(id){
 const p=mayFestPaint;
 if(id%2===0){
   mayFestLine('#719353',3,[[0,-26],[-2,-54],[-5,-65]]);
   mayFestShape('#859954',[[-3,-39],[-18,-52],[-7,-52],[0,-43],[12,-49],[9,-42],[0,-38]]);
   const color=id===2?'#e59294':'#c94d5e';
   for(const [x,y] of [[-12,-74],[-3,-78],[5,-72],[-9,-66],[1,-64]]){
     p.beginPath();
     p.ellipse(x,y,6,5,.25,0,Math.PI*2);
     p.fillStyle=color;
     p.fill();
   }
   mayFestRect('#863649',-8,-74,7,7);
 }else{
   p.save();
   p.rotate(.12);
   mayFestRect('#888581',-3,-54,6,33);
   mayFestRect('#d1c5af',-2,-52,2,27);
   mayFestRect('#52363a',-7,-79,14,26);
   mayFestRect('#b65744',-5,-78,9,23);
   mayFestRect('#dd8563',-4,-76,2,17);
   p.restore();
 }
 paintMayBoothSleeve(p,0,0,16,56);
}
function paintMayBoothTarget(target,drop=0){
 const p=mayFestPaint;
 p.save();
 p.translate(target.x,target.y+drop*drop*102);
 if(drop)p.rotate((target.id%2?1:-1)*drop*1.35);
 if(target.scale)p.scale(target.scale,target.scale);
 if(target.type==='boar'||target.type==='hare')paintMayBoothAnimal(target.type);
 else if(target.type==='tube')paintMayBoothTube(target.id);
 else{
   const points=[];
   for(let i=0;i<10;i++){
     const angle=-Math.PI/2+i*Math.PI/5,r=i%2?7:15;
     points.push([Math.cos(angle)*r,Math.sin(angle)*r]);
   }
   mayFestShape('#392a27',points.map(([x,y])=>[x*1.1,y*1.1]));
   mayFestShape(target.color,points);
   mayFestRect('#675743',-1,-3,2,2);
 }
 p.restore();
}
function paintMayBoothPrize(game,now){
 const p=mayFestPaint;
 const drop=game.hits===6?Math.min(1,(now-(game.finishAt-mayBoothHitAnimation))/620):0;
 p.save();
 p.translate(360,139+drop*drop*172);
 p.rotate(drop*.35);
 if(mayBoothBearAsset.naturalWidth){
   const height=73,width=height*mayBoothBearAsset.naturalWidth/mayBoothBearAsset.naturalHeight;
   p.drawImage(mayBoothBearAsset,-width/2,-40,width,height);
   p.restore();
   return;
 }
 for(const [color,x,y,rx,ry] of [
   ['#6c4a3a',0,23,25,26],['#92704d',0,19,21,24],['#835b46',-23,20,11,14],['#835b46',23,20,11,14],
   ['#8b6145',-17,-14,9,10],['#8b6145',16,-14,9,10],['#b08762',0,-2,22,19],['#d5a77e',0,5,13,9],
   ['#51353a',-8,-4,2,2],['#51353a',8,-4,2,2],['#51353a',0,3,4,3],
 ]){
   p.beginPath();p.ellipse(x,y,rx,ry,0,0,Math.PI*2);p.fillStyle=color;p.fill();
 }
 p.restore();
}
function paintMayBoothSekt(){
 if(!mayBoothSektAsset.naturalWidth)return;
 const p=mayFestPaint,height=63,width=height*mayBoothSektAsset.naturalWidth/mayBoothSektAsset.naturalHeight;
 p.drawImage(mayBoothSektAsset,662-width/2,272,width,height);
 mayFestRect('#493034',630,337,64,18);
 p.fillStyle='#ffe2a6';
 p.font='bold 11px sans-serif';
 p.textAlign='center';
 p.fillText('15 Treffer',662,349);
 p.textAlign='start';
}
function paintMayFestBooth(game,now){
 const p=mayFestPaint;
 if(mayFestBoothArt.naturalWidth)p.drawImage(mayFestBoothArt,0,0,mayFestWidth,mayFestHeight);
 else{
   mayFestRect('#6d4937',0,0,mayFestWidth,mayFestHeight);
   mayFestRect('#302c2b',68,75,584,258);
 }
 if(game.venue==='kerb'){
   p.save();
   p.beginPath();p.rect(76,92,132,175);p.clip();
   paintKerbBoothHost(p,144,297,156,now/1000);
   p.restore();
 }
 paintMayBoothSekt();
 const kerbPreview=game.venue==='kerb'&&game.start===null;
 if(kerbPreview){
   p.save();
   p.translate(207,133);
   p.scale(7.7,6.6);
   p.translate(-247,-125);
   paintKerbBoothDisplay(p,now/1000,false);
   p.restore();
 }else if(game.station==='sterne')paintMayBoothDisc();
 else if(game.station==='keiler'){
   mayFestRect('#33262c',92,287,536,12);
   mayFestRect('#8e7158',92,286,536,3);
   mayFestRect('#4d3a35',92,227,536,7);
   mayFestRect('#84614d',92,227,536,2);
 }else{
   mayFestRect('#412f30',181,292,358,16);
   mayFestRect('#ab855b',181,291,358,4);
   if(game.hits<6){
     mayFestRect('#664535',316,173,88,8);
     mayFestRect('#c39768',316,172,88,2);
   }
   paintMayBoothPrize(game,now);
 }
 p.save();
 // Hide figures entering and leaving behind the side boards of the mechanical rack.
 p.beginPath();p.rect(92,75,536,254);p.clip();
 if(!kerbPreview)for(const target of mayBoothTargets(game,now))paintMayBoothTarget(target);
 game.falling=game.falling.filter(target=>now-target.at<mayBoothHitAnimation);
 for(const target of game.falling){
   const elapsed=now-target.at;
   if(elapsed<560)paintMayBoothTarget(target,elapsed/560);
 }
 p.restore();
 for(const target of game.falling)paintMayBoothHitPoint(target,now);
 const {x,y}=game.aim;
 if(game.start!==null&&!game.done){
   const lines=[[[x-12,y],[x-4,y]],[[x+4,y],[x+12,y]],[[x,y-12],[x,y-4]],[[x,y+4],[x,y+12]]];
   for(const line of lines){mayFestLine('#251d23',4,line);mayFestLine('#ffe3ae',1.8,line);}
 }
 if(game.flash&&now-game.flash.at<220){
   p.beginPath();
   p.arc(game.flash.x,game.flash.y,8+(now-game.flash.at)*.055,0,Math.PI*2);
   p.strokeStyle=game.flash.hit?'#fadc95':'#ad7a6e';
   p.lineWidth=2;
   p.stroke();
 }
}
function paintMayBoothHitPoint(target,now){
 const p=mayFestPaint,age=(now-target.at)/mayBoothHitAnimation;
 const x=Math.max(26,Math.min(mayFestWidth-26,target.x));
 const y=target.y-20-age*66;
 p.save();
 p.globalAlpha=Math.min(1,(1-age)*3.2);
 p.textAlign='center';
 p.font='bold 27px sans-serif';
 p.lineWidth=5;
 p.lineJoin='round';
 p.strokeStyle='#40303a';
 p.strokeText('+1',x,y);
 p.fillStyle='#ffe18b';
 p.fillText('+1',x,y);
 p.restore();
}
function aimMayFestBooth(event){
 const game=mayFestRound;
 if(game?.kind!=='booth'||game.done)return;
 const rect=mayFestCanvas.getBoundingClientRect();
 game.aim.x=Math.max(0,Math.min(mayFestWidth,(event.clientX-rect.left)*mayFestWidth/rect.width));
 game.aim.y=Math.max(0,Math.min(mayFestHeight,(event.clientY-rect.top)*mayFestHeight/rect.height));
}
mayFestCanvas.addEventListener('pointerdown',event=>{
 if(mayFestRound?.kind!=='booth'||event.button!==0)return;
 aimMayFestBooth(event);
 mayFestCanvas.setPointerCapture?.(event.pointerId);
});
mayFestCanvas.addEventListener('pointermove',event=>{
 if(event.buttons&1||event.pointerType==='mouse')aimMayFestBooth(event);
});
mayFestCanvas.addEventListener('pointerup',event=>{
 if(mayFestRound?.kind!=='booth'||event.button!==0)return;
 aimMayFestBooth(event);
 shootMayFestBooth();
});
mayFestCanvas.addEventListener('keydown',event=>{
 const game=mayFestRound;
 if(game?.kind!=='booth'||game.done)return;
 const movement={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
 if(movement){
   event.preventDefault();
   const step=event.shiftKey?2:8;
   game.aim.x=Math.max(0,Math.min(mayFestWidth,game.aim.x+movement[0]*step));
   game.aim.y=Math.max(0,Math.min(mayFestHeight,game.aim.y+movement[1]*step));
 }else if((event.key===' '||event.key==='Enter')&&!event.repeat){
   event.preventDefault();
   shootMayFestBooth();
 }
});
