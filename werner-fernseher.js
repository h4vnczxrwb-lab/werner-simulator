'use strict';

const wernerTvArt=new Image();
wernerTvArt.src='./werner-fernseher-kommode.png';
const wernerTvRoom=[250,10,39,39];
const wernerTvGlass=[209/976,102/1236,766/976,486/1236];
const wernerTvDialog=document.querySelector('#werner-tv');
const wernerTvCanvas=document.querySelector('#werner-tv-picture');
const wernerTvCloseup=wernerTvCanvas.getContext('2d');
const wernerTvProgram=document.createElement('canvas');
wernerTvProgram.width=240;
wernerTvProgram.height=180;
const wernerTvPicture=wernerTvProgram.getContext('2d');
const wernerTvSnow=wernerTvPicture.createImageData(240,180);
const wernerTvMotion=matchMedia('(prefers-reduced-motion: reduce)');
let lastWernerTvFrame=-1;

function drawWernerTvTransmission(t,asleep){
 const frame=wernerTvMotion.matches?0:Math.floor(t*15);
 const state=frame*2+Number(asleep);
 if(lastWernerTvFrame===state)return;
 lastWernerTvFrame=state;
 const p=wernerTvPicture;
 const time=frame/15;
 if(asleep){
   const data=wernerTvSnow.data;
   let bits=(frame+1)*137|0;
   for(let i=0;i<data.length;i+=4){
     bits^=bits<<13;bits^=bits>>>17;bits^=bits<<5;
     const grey=42+((bits>>>24)&127);
     data[i]=grey;data[i+1]=grey+8;data[i+2]=grey+17;data[i+3]=255;
   }
   p.putImageData(wernerTvSnow,0,0);
 }else{
   const alt=Math.floor(time/8)%2;
   const dark=alt?'#223148':'#422234';
   const light=alt?'#627c91':'#955673';
   const bg=p.createRadialGradient(120,72,8,120,72,156);
   bg.addColorStop(0,light);
   bg.addColorStop(1,dark);
   p.fillStyle=bg;
   p.fillRect(0,0,240,180);
   for(let i=0;i<5;i++){
     const x=((i*60+time*19)%300)-25;
     p.fillStyle=i%2?'#ff92b72f':'#e0c49f24';
     p.beginPath();
     p.moveTo(x,0);
     p.lineTo(x+65,143);
     p.lineTo(x+33,143);
     p.lineTo(x-21,0);
     p.closePath();
     p.fill();
   }
   p.fillStyle='#ffe0b9';
   p.textAlign='center';
   p.textBaseline='middle';
   p.font='bold 17px sans-serif';
   p.fillText('NACHTPROGRAMM',120,64);
   p.font='bold 34px sans-serif';
   p.fillText('Beate U.',120,100);
   p.fillStyle='#55282e';
   p.fillRect(172,13,51,24);
   p.strokeStyle='#ffcb9c';
   p.lineWidth=1.5;
   p.strokeRect(172,13,51,24);
   p.fillStyle='#ffe6c5';
   p.font='bold 13px sans-serif';
   p.fillText('FSK 18',197.5,26);

   p.fillStyle='#180f29d9';
   p.fillRect(0,144,240,36);
   p.fillStyle='#f8c6a9';
   p.textAlign='left';
   p.font='bold 16px monospace';
   const ticker='BEATE U.   ·   FSK 18   ·   SPÄTPROGRAMM   ·   ';
   const length=p.measureText(ticker).width;
   const offset=(time*37)%length;
   p.fillText(ticker,12-offset,159);
   p.fillText(ticker,12+length-offset,159);
 }
 p.fillStyle='#0d071e29';
 for(let y=1;y<180;y+=4)p.fillRect(0,y,240,1);
 if(!wernerTvMotion.matches){
   const scan=(time*44)%193-9;
   p.fillStyle='#cae3ff2a';
   p.fillRect(0,scan,240,3);
   p.fillStyle=frame%17===0?'#ead9ff1a':'#110c230c';
   p.fillRect(0,0,240,180);
 }
 const shade=p.createRadialGradient(120,85,47,120,85,151);
 shade.addColorStop(0,'#00000000');
 shade.addColorStop(1,'#0805148a');
 p.fillStyle=shade;
 p.fillRect(0,0,240,180);
}

function drawWernerTelevision(p,x,y,width,height,t){
 p.save();
 p.translate(x,y);
 p.scale(width,height);
 if(wernerTvArt.naturalWidth){
   p.imageSmoothingEnabled=false;
   p.drawImage(wernerTvArt,0,0,1,1);
 }else{
   p.fillStyle='#6b4334';
   p.fillRect(.04,.55,.92,.44);
   p.fillStyle='#30282e';
   p.fillRect(.085,.01,.83,.57);
 }
 drawWernerTvTransmission(t,wernerSleepAtTv(t));
 p.beginPath();
 wernerTvGlassPath(p);
 p.closePath();
 p.clip();
 const [left,top,right,bottom]=wernerTvGlass;
 p.drawImage(wernerTvProgram,left,top,right-left,bottom-top);
 p.restore();
}

function wernerTvGlassPath(p){
 // Trace the inner glass in the coordinates of the uncropped painting.
 p.save();
 p.scale(1/976,1/1236);
 p.translate(-140,-10);
 p.moveTo(398,125);
 p.bezierCurveTo(443,107,788,108,850,122);
 p.bezierCurveTo(891,128,904,146,904,193);
 p.bezierCurveTo(907,243,907,390,900,451);
 p.bezierCurveTo(891,483,858,486,814,490);
 p.bezierCurveTo(729,497,528,496,427,490);
 p.bezierCurveTo(374,487,351,477,351,430);
 p.bezierCurveTo(345,378,348,244,350,193);
 p.bezierCurveTo(351,156,364,135,398,125);
 p.restore();
}

function drawWernerTvSide(){
 const wood=ctx.createLinearGradient(252,29,264,47);
 wood.addColorStop(0,'#754a36');
 wood.addColorStop(1,'#4c2b26');
 ctx.fillStyle=wood;
 ctx.beginPath();
 ctx.moveTo(250,28);
 ctx.lineTo(258,33);
 ctx.lineTo(261,49);
 ctx.lineTo(252,44);
 ctx.closePath();
 ctx.fill();
 ctx.fillStyle='#322a2b';
 ctx.beginPath();
 ctx.moveTo(255,14);
 ctx.lineTo(264,17);
 ctx.lineTo(264,34);
 ctx.lineTo(255,30);
 ctx.closePath();
 ctx.fill();
 ctx.fillStyle='#61514a';
 ctx.beginPath();
 ctx.moveTo(255,14);
 ctx.lineTo(275,10);
 ctx.lineTo(283,13);
 ctx.lineTo(264,17);
 ctx.closePath();
 ctx.fill();
}

function drawWernerLateTv(t){
 drawWernerTvSide();
 ctx.save();
 ctx.transform(1,-.17,0,1,258,18);
 drawWernerTelevision(ctx,0,0,31,32,t);
 ctx.restore();
 if(wernerTvDialog.open)paintWernerTvCloseup(t);
}
function paintWernerTvCloseup(t){
 wernerTvCloseup.clearRect(0,0,440,440);
 drawWernerTelevision(wernerTvCloseup,56,12,328,416,t);
}
function visitWernerTelevision(){
 travel('chair',()=>{
   if(!readyAt('chair')||pubClosedForNight()||wernerTvDialog.open)return;
   dismissSceneActions();
   wernerTvDialog.showModal();
   paintWernerTvCloseup(performance.now()/1000);
 });
}
function clickWernerTelevision(x,y){
 if(!hitRegion(wernerTvRoom,x,y))return false;
 visitWernerTelevision();
 return true;
}
window.addEventListener('werner:title',()=>{if(wernerTvDialog.open)wernerTvDialog.close();});
