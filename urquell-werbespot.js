'use strict';

const urquellSpotDuration=10.8;
const urquellGoldbach=new Image();
urquellGoldbach.src='./goldbach-werbespot.png';
const urquellGlass=new Image();
urquellGlass.src='./pils-glas.png';

function urquellLetter(p,text,x,y,size,color='#ffebba',weight='bold',family='serif'){
 p.font=weight+' '+size+'px '+family;
 p.textAlign='left';
 p.textBaseline='alphabetic';
 p.fillStyle=color;
 p.fillText(text,x,y);
}
let urquellLandscape;
function urquellPixelLandscape(){
 if(urquellLandscape)return urquellLandscape;
 const canvas=document.createElement('canvas');
 canvas.width=144;canvas.height=108;
 const p=canvas.getContext('2d',{willReadFrequently:true});
 p.imageSmoothingEnabled=true;
 p.drawImage(urquellGoldbach,0,0,144,108);
 const frame=p.getImageData(0,0,144,108),colors=frame.data;
 for(let i=0;i<colors.length;i+=4){
   const green=colors[i+1]>colors[i]+3&&colors[i+1]>colors[i+2]+13;
   colors[i]=Math.round(colors[i]/16)*16;
   colors[i+1]=Math.round(colors[i+1]/16)*16;
   colors[i+2]=Math.round(colors[i+2]/16)*16;
   if(green){colors[i]+=4;colors[i+2]-=8;}
 }
 p.putImageData(frame,0,0);
 urquellLandscape=canvas;
 return canvas;
}
function urquellPhoto(p,crop){
 if(urquellGoldbach.complete&&urquellGoldbach.naturalWidth){
   const scene=urquellPixelLandscape();
   p.imageSmoothingEnabled=false;
   p.drawImage(scene,Math.round(scene.width*crop[0]),Math.round(scene.height*crop[1]),
     Math.round(scene.width*crop[2]),Math.round(scene.height*crop[2]),0,0,480,360);
 }else{
   p.fillStyle='#414b2b';
   p.fillRect(0,0,480,360);
 }
}
function urquellField(p,t,reduced){
 if(t<2.66){
   const push=reduced?0:t*.021;
   urquellPhoto(p,[push*.44,push*.76,1-push]);
   const shadow=p.createLinearGradient(0,212,0,360);
   shadow.addColorStop(0,'#1b261200');shadow.addColorStop(1,'#111a0ff0');
   p.fillStyle=shadow;p.fillRect(0,205,480,155);
   urquellLetter(p,'Tief im Odenwald …',28,319,38);
   return;
 }
 urquellPhoto(p,[.28,.43,.55]);
 const shadow=p.createLinearGradient(0,0,0,170);
 shadow.addColorStop(0,'#10180de8');shadow.addColorStop(1,'#10180d00');
 p.fillStyle=shadow;p.fillRect(0,0,480,170);
 urquellLetter(p,'Der Goldbach.',26,56,39);
 urquellLetter(p,'Ja, genau das da.',28,84,21,'#fbedd1','normal','sans-serif');
 p.strokeStyle='#ffecac';p.lineWidth=2;
 p.beginPath();p.moveTo(58,103);p.lineTo(98,102);p.lineTo(165,258);p.stroke();
 p.beginPath();p.arc(165,271,11+(reduced?0:Math.sin(t*7)*2),0,Math.PI*2);p.stroke();
}
const urquellBottleProfile=[
 [28,8],[30,15],[33,19],[38,20],[42,18],[49,19],[53,20],[60,20],
 [64,18],[88,20],[109,22],[133,24],[139,27],[146,34],[154,40],
 [167,43],[204,43],[270,42],[303,41],[313,38],[319,34],[323,28],[325,18],
];
let urquellBottleSprite;
function makeUrquellBottle(){
 const canvas=document.createElement('canvas');
 canvas.width=92;canvas.height=327;
 const p=canvas.getContext('2d');
 p.translate(46,0);
 const beer=p.createLinearGradient(-42,0,42,0);
 for(const [at,color] of [[0,'#1d1315'],[.11,'#3c2622'],[.25,'#4e3025'],[.5,'#5e3a2b'],
   [.68,'#3d2520'],[.77,'#654633'],[.92,'#342121'],[1,'#171316']])beer.addColorStop(at,color);
 p.beginPath();
 p.moveTo(0,28);
 for(const [y,half] of urquellBottleProfile)p.lineTo(-half,y);
 for(let i=urquellBottleProfile.length-1;i>=0;i--){
   const [y,half]=urquellBottleProfile[i];p.lineTo(half,y);
 }
 p.closePath();
 p.fillStyle=beer;p.fill();
 p.save();p.clip();
 const shade=p.createLinearGradient(0,30,0,325);
 shade.addColorStop(0,'#17101300');shade.addColorStop(.45,'#17101300');
 shade.addColorStop(.84,'#171013bb');shade.addColorStop(1,'#0e1114ee');
 p.fillStyle=shade;p.fillRect(-45,29,90,298);
 p.fillStyle='#98715a';p.fillRect(-17,33,35,3);p.fillRect(-13,31,24,2);
 p.fillStyle='#2d1f1b';p.fillRect(-18,37,35,4);p.fillRect(-20,53,40,4);
 p.fillStyle='#ab7749';p.fillRect(-14,38,10,2);
 p.fillStyle='#b69273';p.fillRect(-15,59,12,2);
 p.fillStyle='#d5ccbd';p.fillRect(7,66,3,42);p.fillRect(10,110,4,22);
 p.fillStyle='#9f8b81';p.fillRect(11,70,2,38);p.fillRect(14,113,3,19);
 p.fillStyle='#805e48';p.fillRect(-19,86,4,45);p.fillRect(-25,148,5,45);
 p.fillStyle='#94715a';p.fillRect(25,151,7,9);p.fillRect(31,157,6,25);
 p.fillStyle='#c2b5a3';p.fillRect(27,156,4,17);p.fillRect(31,164,3,18);
 p.fillStyle='#8c6b56';p.fillRect(-32,297,5,12);p.fillRect(22,296,7,14);
 p.fillStyle='#84766f';p.fillRect(-21,319,19,2);p.fillRect(9,314,16,2);
 for(let y=268;y<303;y+=5){
   p.fillStyle=y%2?'#8f746a47':'#13171a';
   p.fillRect(-31,y,62,1);
 }
 p.restore();
 p.fillStyle='#b38950';p.fillRect(-36,199,72,64);
 p.fillStyle='#f0d7a4';p.fillRect(-33,201,66,59);
 p.fillStyle='#883f2b';p.fillRect(-30,206,60,2);p.fillRect(-30,254,60,2);
 p.fillStyle='#a95035';p.fillRect(-4,212,8,7);
 p.fillStyle='#e3b467';p.fillRect(-2,213,4,2);
 urquellLetter(p,'Rimmener',-29,232,13,'#573822');
 urquellLetter(p,'Urquell',-29,250,17,'#8e3024');
 return canvas;
}
function urquellBottle(p){
 urquellBottleSprite??=makeUrquellBottle();
 p.imageSmoothingEnabled=false;
 p.drawImage(urquellBottleSprite,279,0,92,327);
}
function urquellProduct(p,t,reduced){
 const glow=p.createRadialGradient(330,145,20,330,145,337);
 glow.addColorStop(0,'#9b682d');glow.addColorStop(.40,'#4e4c2b');glow.addColorStop(1,'#18291f');
 p.fillStyle=glow;p.fillRect(0,0,480,360);
 const table=p.createLinearGradient(0,276,0,360);
 table.addColorStop(0,'#71472d');table.addColorStop(1,'#30211a');
 p.fillStyle=table;p.fillRect(0,276,480,84);
 p.fillStyle='#ad774664';
 for(let y=285;y<360;y+=14)p.fillRect(0,y,480,1);
 p.fillStyle='#241a14a8';p.beginPath();p.ellipse(347,324,123,14,0,0,Math.PI*2);p.fill();
 urquellBottle(p);
 if(urquellGlass.complete&&urquellGlass.naturalWidth)p.drawImage(urquellGlass,368,148,76,189);
 urquellLetter(p,'Rimmener',27,104,41);
 urquellLetter(p,'Urquell',24,154,58,'#ffcb71');
 p.fillStyle='#c89144';p.fillRect(27,169,193,2);
 urquellLetter(p,'Aus frischem',28,205,25);
 urquellLetter(p,'Goldbachwasser',28,235,25);
 urquellLetter(p,'gebraut.',28,265,25);
 if(t>=8.22){
   p.save();
   p.globalAlpha=reduced?1:Math.min(1,(t-8.22)*3);
   urquellLetter(p,'Kleiner Bach. Großes Bier.',26,330,19,'#ffdb98','bold','sans-serif');
   p.restore();
 }
}
function drawUrquellSpot(p,t,reduced=false){
 p.save();
 if(t<5.30)urquellField(p,t,reduced);
 else urquellProduct(p,t,reduced);
 p.restore();
}

const urquellBoardHit=[239,242,30,42];
const urquellPosterDialog=document.querySelector('#urquell-poster');
const urquellPosterCanvas=document.querySelector('#urquell-poster-view');
let urquellPosterPaint;
let urquellPosterArtReady;

function drawUrquellPoster(){
 const photoReady=urquellGoldbach.complete&&Boolean(urquellGoldbach.naturalWidth);
 const glassReady=urquellGlass.complete&&Boolean(urquellGlass.naturalWidth);
 const artReady=Number(photoReady)+Number(glassReady)*2;
 if(artReady===urquellPosterArtReady)return;
 const p=urquellPosterPaint??=urquellPosterCanvas.getContext('2d');
 p.imageSmoothingEnabled=false;
 const paper=p.createLinearGradient(0,0,0,460);
 paper.addColorStop(0,'#2d402b');paper.addColorStop(.64,'#3f492c');paper.addColorStop(1,'#21372a');
 p.fillStyle=paper;p.fillRect(0,0,320,460);
 if(photoReady){
   p.save();p.globalAlpha=.72;
   p.drawImage(urquellPixelLandscape(),0,0,144,108,0,141,320,198);
   p.restore();
 }
 const shadow=p.createLinearGradient(0,273,0,360);
 shadow.addColorStop(0,'#18291b00');shadow.addColorStop(1,'#203626');
 p.fillStyle=shadow;p.fillRect(0,273,320,87);
 p.strokeStyle='#cfa765';p.lineWidth=2;p.strokeRect(9,9,302,442);
 p.strokeStyle='#b18651';p.lineWidth=1;p.strokeRect(14,14,292,432);
 const centered=(text,y,size,color='#ffebba',font='serif')=>{
   p.font='bold '+size+'px '+font;p.textAlign='center';p.textBaseline='alphabetic';
   p.fillStyle=color;p.fillText(text,160,y);
 };
 centered('RIMMENER',64,35);
 centered('Urquell',123,64,'#ffd181');
 p.fillStyle='#ddad67';p.fillRect(45,133,230,2);
 p.fillStyle='#252718b3';
 p.beginPath();p.ellipse(164,325,76,11,0,0,Math.PI*2);p.fill();
 urquellBottleSprite??=makeUrquellBottle();
 p.drawImage(urquellBottleSprite,0,24,92,303,106,144,55,181);
 if(glassReady)p.drawImage(urquellGlass,158,203,49,121);
 centered('Aus frischem Goldbachwasser gebraut.',357,14,'#f1dcb3','sans-serif');
 p.fillStyle='#ba9457';p.fillRect(64,369,192,1);
 centered('Kleiner Bach.',404,29);
 centered('Großes Bier.',435,30,'#ffd181');
 urquellPosterArtReady=artReady;
}
function drawUrquellBoard(){
 drawUrquellPoster();
 ctx.save();
 ctx.translate(240,242);
 oval(13,40,17,3,'#211b25ae');
 ctx.fillStyle='#3d2824';ctx.beginPath();
 ctx.moveTo(6,0);ctx.lineTo(22,0);ctx.lineTo(28,38);ctx.lineTo(22,40);ctx.lineTo(15,9);ctx.closePath();ctx.fill();
 ctx.fillStyle='#805135';ctx.beginPath();
 ctx.moveTo(3,0);ctx.lineTo(22,0);ctx.lineTo(23,36);ctx.lineTo(0,36);ctx.closePath();ctx.fill();
 ctx.fillStyle='#493021';ctx.fillRect(0,33,3,7);ctx.fillRect(20,33,3,7);
 ctx.fillStyle='#c18a57';ctx.fillRect(3,0,19,2);ctx.fillRect(1,2,2,32);
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(urquellPosterCanvas,3,3,18,30);
 ctx.fillStyle='#c99658';ctx.fillRect(1,34,22,2);
 ctx.restore();
}
function openUrquellPoster(){
 if(state.room!=='street'||playerAsleep()||mustUseWc()||frontEntry.disabled||urquellPosterDialog.open)return;
 dismissSceneActions();
 drawUrquellPoster();
 urquellPosterDialog.showModal();
}
function clickUrquellBoard(x,y){
 if(!hitRegion(urquellBoardHit,x,y))return false;
 openUrquellPoster();
 return true;
}
window.addEventListener('werner:title',()=>{if(urquellPosterDialog.open)urquellPosterDialog.close();});
