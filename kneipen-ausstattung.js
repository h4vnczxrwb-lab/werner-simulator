'use strict';

const glassRinseSpot=[158,95];
const beerTapOutlet=[148,113];
const asbachOutlet=[158,stereoTopY];

const asbachDispenserArt=new Image();
asbachDispenserArt.src='./asbach-wandspender.png';

function paintAsbachDispenser(paint,x,y,width,height,level){
 paint.drawImage(asbachDispenserArt,x,y,width,height);
 if(level>=1)return;
 paint.save();
 paint.translate(x,y);
 paint.scale(width,height);
 paint.beginPath();
 paint.rect(.145,.083,.60,.043);
 paint.rect(.149,.177,.59,.026);
 paint.moveTo(.144,.436);
 paint.lineTo(.747,.436);
 paint.lineTo(.710,.471);
 paint.lineTo(.550,.533);
 paint.lineTo(.483,.567);
 paint.lineTo(.474,.606);
 paint.lineTo(.307,.606);
 paint.lineTo(.294,.561);
 paint.lineTo(.190,.496);
 paint.closePath();
 paint.clip();
 paint.fillStyle='#51605ac9';
 paint.fillRect(0,.083,1,.524*(1-level));
 paint.restore();
}
function drawAsbachDispenser(t){
 if(!asbachDispenserArt.complete||!asbachDispenserArt.naturalWidth)return;
 const [x,y]=asbachOutlet;
 paintAsbachDispenser(ctx,x-6,y-39,14,39,asbachBottleLevel(t));
}
function asbachDispenserPreview(){
 if(!asbachDispenserArt.complete||!asbachDispenserArt.naturalWidth)return asbachDispenserArt.src;
 const image=document.createElement('canvas');
 image.width=asbachDispenserArt.naturalWidth;
 image.height=asbachDispenserArt.naturalHeight;
 paintAsbachDispenser(image.getContext('2d'),0,0,image.width,image.height,ledger.asbach.ml/asbachCapacity);
 return image.toDataURL();
}
function clickAsbachDispenser(x,y){
 if(hallwayVisible()||dartFocus()||playerAsleep())return false;
 const [left,bottom]=asbachOutlet;
 if(!hitRegion([left-8,bottom-41,18,44],x,y))return false;
 asbachStockStatus();
 return true;
}
function asbachStaffPosition(name){
 const height=spriteHeight(name);
 const [hx,hy]=name==='Werner'?trayReach.map(value=>value*height/108):lissyServiceHand(height,0,true);
 return [asbachOutlet[0]-hx-5,asbachOutlet[1]+9-hy];
}
function drawAsbachPour(name,t,progress){
 const extension=smooth(progress/.22)*(1-smooth((progress-.48)/.16));
 const [x,y]=asbachStaffPosition(name);
 const position=[x+5*extension,y-2*extension];
 const pose=servicePose(name,t,false,true);
 const asbach=.22*limit((progress-.23)/.25);
 const cola=.78*limit((progress-.67)/.23);
 pose.prop=(hx,hy)=>{
   if(progress>.23&&progress<.48){
     const x=asbachOutlet[0]-position[0],y=asbachOutlet[1]-position[1];
     line([[x,y],[hx,hy-4]],'#d79a5b',.8);
   }
   if(progress>.63&&progress<.96){
     const height=spriteHeight(name);
     const shoulder=[height*.094,-height*.71],elbow=[hx-7,hy-2],wrist=[hx-4,hy-9];
     paintFriendArmContour(shoulder,elbow,wrist,height*.061,['#875039','#b67c5d','#db9a74']);
     ctx.save();
     ctx.translate(hx-4,hy-10);
     ctx.rotate(-.97);
     box(-2,-3,4,8,'#5b3734');
     box(-1,-5,2,3,'#765148');
     box(-2,-1,4,3,'#a74438');
     box(-2,-.5,4,1,'#e1c4a4');
     ctx.restore();
     oval(wrist[0],wrist[1]+1,1.3,1,'#c28662');
     if(progress>.67&&progress<.9)line([[hx-.4,hy-8],[hx,hy-4]],'#986348',.8);
   }
   drinkSprite('asbach',hx-2,hy-4,asbach+cola);
   oval(hx+1,hy-.5,1.25,1,'#ca906e');
 };
 sprite(...position,name,t,false,null,1,pose);
}

const pilsGlassArt=new Image();
pilsGlassArt.src='./pils-glas.png';
const emptyPilsGlassArt=new Image();
emptyPilsGlassArt.src='./pils-glas-leer.png';
const pepperBeerArt=new Image();
pepperBeerArt.src='./peperoni-bier.png';
const massBeerArt=new Image();
massBeerArt.src='./mass-bier.png';

const asbachColaGlassArt=new Image();
asbachColaGlassArt.src='./asbach-cola-glas.png';
const emptyAsbachGlassArt=new Image();
emptyAsbachGlassArt.src='./asbach-glas-leer.png';
const mariacronColaArt=new Image();
mariacronColaArt.src='./mariacron-cola-glas.png';

function drawFilledGlass(art,empty,x,y,width,height,level,mark){
 const full=level>=.98;
 const picture=full?art:empty;
 if(!picture.complete||!picture.naturalWidth)return false;
 ctx.drawImage(picture,x,y,width,height);
 if(!full&&level>0&&art.complete&&art.naturalWidth){
   const sourceWidth=art.naturalWidth,sourceHeight=art.naturalHeight;
   const surface=mark.full+(1-level)*(mark.bottom-mark.full);
   const cropTop=Math.round(surface*sourceHeight);
   const cropHeight=sourceHeight-cropTop;
   ctx.drawImage(art,0,cropTop,sourceWidth,cropHeight,
     x,y+surface*height,width,(1-surface)*height);
   if(mark.foam&&level>.20)box(x+1,y+surface*height,2,.75,mark.foam);
 }
 return true;
}
const pilsGlassFill={full:.27,bottom:.73,foam:'#eee0b7'};
const asbachGlassFill={full:.36,bottom:.68};
function drawPilsGlass(x,y,level,pepperMix=0){
 if(pepperMix===1)return drawFilledGlass(pepperBeerArt,emptyPilsGlassArt,x,y-2,4,9,level,pilsGlassFill);
 const drawn=drawFilledGlass(pilsGlassArt,emptyPilsGlassArt,x,y-2,4,9,level,pilsGlassFill);
 if(drawn&&pepperMix>0){
   ctx.save();
   ctx.globalAlpha*=pepperMix;
   drawFilledGlass(pepperBeerArt,emptyPilsGlassArt,x,y-2,4,9,level,pilsGlassFill);
   ctx.restore();
 }
 return drawn;
}
function drawAsbachColaGlass(x,y,level,mariacron=false){
 return drawFilledGlass(mariacron?mariacronColaArt:asbachColaGlassArt,emptyAsbachGlassArt,x-1,y-2,6,7,level,asbachGlassFill);
}
function drawMassBeerGlass(x,y){
 if(!massBeerArt.complete||!massBeerArt.naturalWidth)return false;
 ctx.drawImage(massBeerArt,x,y-4,11,12);
 return true;
}

const fernetBottleArt=new Image();
fernetBottleArt.src='./fernet-branca-flasche.png';
const fernetGlassArt=new Image();
fernetGlassArt.src='./fernet-branca-glas.png';
const himbiBottleArt=new Image();
himbiBottleArt.src='./himbi-flasche.png';
const himbiGlassArt=new Image();
himbiGlassArt.src='./himbi-glas.png';
const emptyHimbiGlassArt=new Image();
emptyHimbiGlassArt.src='./himbi-glas-leer.png';
const pepperwaterGlassArt=new Image();
pepperwaterGlassArt.src='./peperoniwasser-glas.png';
const chipsDisplayArt=new Image();
chipsDisplayArt.src='./chio-paprikachips.png';
const brezelDisplayArt=new Image();
brezelDisplayArt.src='./huober-brezeln.png';
const pumaFigurArt=new Image();
pumaFigurArt.src='./puma-figur.png';
const backBarShelfRegion=[110,64,22,66];
const backBarBottles=[
 {hit:[113,65,6,9],art:fernetBottleArt,inspect:inspectFernetBottle,color:'#355041'},
 {hit:[121,65,6,9],art:himbiBottleArt,inspect:inspectHimbiBottle,color:'#a2abb1'},
];
const backBarSnacks=[
 {hit:[113,75,8,8],art:chipsDisplayArt,key:'chips',title:'Chio-Paprikachips',color:'#b92c2c'},
 {hit:[121,75,8,8],art:brezelDisplayArt,key:'brezel',title:'Huober-Brezeln',color:'#466a8f'},
];

function fernetBottleAction(){
 return ['Fernet-Flasche betrachten',inspectFernetBottle];
}
function inspectFernetBottle(){
 openQuestItemDetail('fernet-branca-flasche.png','Fernet-Branca',
   'Das ist der Lieblingsschnaps von Elleg.',ellegFernetActions()[0]);
}
function himbiBottleAction(){
 return ['Himbi-Flasche betrachten',inspectHimbiBottle];
}
function inspectHimbiBottle(){
 openQuestItemDetail('himbi-flasche.png','Wald-Himbeergeist','Gisela und Walters Lieblingsschnaps');
}
function clickBackBarShelf(x,y){
 if(hallwayVisible()||dartFocus()||playerAsleep())return false;
 const bottle=backBarBottles.find(({hit})=>hitRegion(hit,x,y));
 if(bottle){bottle.inspect();return true;}
 const snack=backBarSnacks.find(({hit})=>hitRegion(hit,x,y));
 if(!snack)return false;
 const {key,title}=snack;
 const item=drinks[key],price=mark(item.cost);
 const order=pubEveningOpen()&&!selfServiceOpen()
   ?['Bestellen · '+price,()=>travel('stools',()=>choosePayment(key,'stools',false))]:null;
 openQuestItemDetail(item.art,title,price,order);
 return true;
}
function ellegFernetRecipient(t){
 if(!pubEveningOpen()||selfServiceOpen())return null;
 return guestOrderDiners('stools',t).find(({name})=>name==='Elleg')??null;
}
function ellegFernetActions(){
 if(!ellegFernetRecipient(performance.now()/1000))return [];
 return [['Elleg einen Fernet-Branca ausgeben · '+mark(drinks.fernet.cost),buyEllegFernet]];
}
function buyEllegFernet(){
 const t=performance.now()/1000;
 const guest=ellegFernetRecipient(t);
 if(!guest){
   speak(host(),'Der Elleg sitzt grad net am Tresen.',locationActions);
   return;
 }
 const cost=drinks.fernet.cost;
 if(ledger.cash<cost){
   speak(host(),'Für den Fernet brauchst du '+mark(cost)+'.',locationActions);
   return;
 }
 if(guestServing||!startOrder('fernet','stools','cash',false,0,'asbach',null,false,null,{...guest,time:t,sponsored:true}))
   speak(host(),'Wart kurz, bis am Tresen wieder Platz ist.',locationActions);
}
function drawFernetGlass(x,y,level){
 if(level>=1&&fernetGlassArt.complete&&fernetGlassArt.naturalWidth){
   ctx.drawImage(fernetGlassArt,x,y-2,4,8);
   return;
 }
 box(x,y-2,4,3,'#b8b2a1');
 box(x+1,y-1,2,2,level>0?'#693522':'#74635b');
 box(x+1,y+1,2,1,'#c9b9a2');
 box(x+2,y+2,1,3,'#c9c4b5');
 box(x+1,y+5,3,1,'#cdc7b7');
}
const shotGlassFill={full:.47,bottom:.8};
function drawShotGlass(key,x,y,level){
 const pepper=key==='pepperwater';
 if(drawFilledGlass(pepper?pepperwaterGlassArt:himbiGlassArt,emptyHimbiGlassArt,x,y+1,4,5,level,shotGlassFill))return;
 box(x,y+1,4,1,'#e6e8d3');
 box(x+1,y+2,2,3,'#8c9797');
 if(level>0)box(x+1,y+3,2,2,pepper?'#aab168':'#d7e1df');
 box(x+1,y+3,2,1,'#b34c43');
 box(x,y+5,4,1,'#ddd1b7');
}
function drawBackBarShelf(){
 const [x,y]=backBarShelfRegion;
 box(x,y,22,66,'#3e302f');
 box(x+1,y+1,20,63,'#7e5340');
 box(x+3,y+2,16,61,'#4f3731');
 box(x+19,y+2,1,60,'#bd8960');
 for(let row=0;row<6;row++){
   const bottom=y+10+row*9;
   box(x+3,bottom-7,15,7,'#71595a');
   box(x+4,bottom-7,13,1,'#9c7862');
   for(let col=0;row>=2&&col<5;col++){
     if(row===2&&col<3)continue;
     const left=x+3+col*3;
     if(row===5&&col>=2+cleanShelfGlasses)continue;
     const stem=row===4;
     box(left,bottom-6,2,stem?3:5,'#d1c3ac');
     box(left+1,bottom-5,1,stem?2:4,'#847667');
     if(stem)box(left+1,bottom-3,1,2,'#dbd0b9');
     box(left,bottom-1,2,1,'#dfceae');
   }
   box(x+2,bottom,18,2,'#ab7752');
   box(x+2,bottom+1,18,1,'#774c3a');
 }
 if(pumaFigurArt.naturalWidth)ctx.drawImage(pumaFigurArt,x+3,y+21,10,7);
 box(x+2,y+57,17,6,'#5f4032');
 box(x+3,y+58,15,1,'#936044');
 box(x+10,y+60,3,1,'#c7a179');
 box(x+1,y,20,2,'#bb8560');
 for(const {hit:[left,top,width,height],art,color} of backBarBottles){
   if(art.complete&&art.naturalWidth){
     const bottleWidth=height*art.naturalWidth/art.naturalHeight;
     ctx.drawImage(art,left+(width-bottleWidth)/2,top,bottleWidth,height);
   }else{
     box(left+2,top,2,3,color);
     box(left+1,top+3,4,6,color);
     box(left+1,top+5,4,2,'#d6c399');
   }
 }
 for(const {hit:[left,top,width,height],art,color} of backBarSnacks){
   if(art.complete&&art.naturalWidth){
     const scale=Math.min(width/art.naturalWidth,height/art.naturalHeight);
     const w=art.naturalWidth*scale,h=art.naturalHeight*scale;
     ctx.drawImage(art,left+(width-w)/2,top+height-h,w,h);
   }else{
     box(left+1,top+1,width-2,height-1,'#bd3331');
     box(left+2,top+2,width-4,1,'#edc389');
     box(left,top+height-2,width,2,color);
   }
 }
}

function drawBarFixtures(){
 box(150,79,18,22,'#4d4544');
 box(150,79,17,21,'#c0c2ba');
 box(151,80,15,10,'#7a8687');
 box(152,81,13,7,'#404e55');
 box(153,82,11,5,'#646f70');
 box(152,81,13,1,'#a6b2b0');
 oval(159,86,2,1.3,'#303b42');
 box(163,77,2,6,'#68787a');
 box(162,76,3,2,'#b8c7c6');
 box(160,77,3,1,'#dce0d3');
 box(151,91,15,8,'#a6aeab');
 for(let x=152;x<166;x+=3)for(let y=92;y<99;y+=2)box(x,y,1,1,'#5b6868');
 oval(...glassRinseSpot,3.4,2.5,'#586367');
 oval(...glassRinseSpot,2.3,1.6,'#c6cebf');
 box(157,94,2,1,'#64777b');

 box(154,104,13,18,'#555c63');
 box(155,105,11,16,'#c3c4ba');
 box(156,105,9,3,'#e6dfcb');
 box(157,108,8,11,'#a7afad');
 for(let y=109;y<=114;y+=2)box(161,y,3,1,'#646e70');
 for(const [x,y] of [[155,108],[155,113]]){
   line([[x,y],[x-5,y],[x-7,y+2],[x-7,y+4]],'#566169',2);
   line([[x,y-1],[x-5,y-1],[x-7,y+1]],'#eef0db');
   box(x-5,y-4,2,3,'#29272d');
 }
 box(146,120,15,5,'#555d61');
 box(146,120,15,4,'#c4c6b8');
 for(let x=147;x<160;x+=2)box(x,121,1,2,'#687275');
}
function washGlassOnGrid(t,age,key='beer'){
 const [x,y]=glassRinseSpot;
 const pressing=age>=.25&&age<1.04;
 const lift=4*(1-smooth(age/.25)+smooth((age-1.04)/.35));
 ctx.save();
 ctx.translate(x,y-lift);
 ctx.rotate(Math.PI);
 ctx.scale(1.35,1.22);
 drinkSprite(key,-2,0,0);
 ctx.restore();
 if(!pressing)return;
 const twitch=Math.sin(t*38)*1.1;
 line([[x,y],[x,y-3],[x+twitch,y-7]],'#dcf3eb');
 line([[x-1,y],[x-3,y-2]],'#a9d5d6');
 line([[x+1,y],[x+3,y-2]],'#a9d5d6');
 box(x-4,y+1,1,1,'#dceade');
 box(x+3,y+1,1,1,'#dceade');
}
function bathroomWall(x,y,width){
 box(x,y,width,31,'#ded0af');
 for(let row=0;row<30;row+=7){
   box(x,y+row,width,1,'#a89b82');
   for(let col=row%2?5:12;col<width;col+=13)box(x+col,y+row,1,7,'#ae9f85');
 }
 ctx.save();
 ctx.beginPath();ctx.rect(x,y,width,30);ctx.clip();
 for(let col=0;col<width;col+=44)roomFinish('glaze',x+col,y,44,30);
 ctx.restore();
 box(x,y+8,width,2,'#8d534d');
 box(x,y+8,width,1,'#ae6659');
 box(x,y+30,width,2,'#776c61');
}
function bathroomFloor(x,y,width,height){
 box(x,y,width,height,'#8d8784');
 for(let row=0;row<height;row+=6)for(let col=0;col<width;col+=7){
   box(x+col,y+row,6,5,hash(x+y+row+col*5)>.56?'#b8b0a3':'#aaa498');
 }
 roomFinish('quarry',x,y,width,height);
}
function drawUrinal(x,y){
 const porcelain='#e7dfcb';
 box(x+5,y-13,3,10,'#717779');
 box(x+6,y-13,1,10,'#c1c9bf');
 box(x+3,y-15,7,4,'#a8ada3');
 box(x+4,y-16,5,2,'#42454a');
 oval(x+6,y+13,7,4,'#867e72');
 box(x,y-4,13,14,'#b2a99b');
 box(x+1,y-4,11,12,porcelain);
 box(x+3,y-2,7,9,'#bbbaa9');
 box(x+4,y-1,5,7,'#cfcebc');
 oval(x+6,y+8,6,4,porcelain);
 oval(x+6,y+7,3.5,2,'#a39b9c');
 box(x+5,y+7,2,1,'#68606c');
 box(x+1,y-3,1,10,'#f4ebd6');
 line([[x+2,y+9],[x+5,y+11],[x+9,y+10]],'#fff0d6');
}
function drawBathroomSink(x,y){
 box(x+2,y-23,14,10,'#716e6c');
 box(x+3,y-22,12,8,'#a5aeac');
 line([[x+5,y-15],[x+12,y-21]],'#c8c9be');
 box(x+8,y+3,3,12,'#8f8a7e');
 box(x+8,y+5,2,9,'#bbb3a0');
 box(x,y-4,18,9,'#e8dfc6');
 box(x+1,y-5,16,3,'#f3ecd3');
 oval(x+9,y-1,6,3,'#b7b7a7');
 oval(x+9,y,4.3,1.6,'#a0a79d');
 box(x+8,y-8,2,6,'#6d7679');
 box(x+8,y-8,4,1,'#c2c7bc');
}
function drawCubicle(x,y){
 box(x,y-20,3,39,'#655755');
 box(x+1,y-20,2,36,'#887565');
 roomFinish('oak',x+1,y-19,2,35);
 box(x+3,y+16,20,3,'#544847');
 box(x+17,y+15,2,3,'#b1a294');
 box(x+12,y-23,3,14,'#777c75');
 box(x+13,y-23,1,14,'#c4c2ae');
 box(x+10,y-25,7,3,'#a4aba1');
 box(x+11,y-10,7,5,'#c7bfab');
 oval(x+14,y+8,6,3,'#8b8176');
 box(x+11,y+2,6,6,'#bdb39f');
 oval(x+14,y,8,6,'#d8cfb9');
 oval(x+14,y-1,7,5,'#f0e8d0');
 oval(x+14,y-1,4.5,3.3,'#aaa799');
 oval(x+14,y,3,1.8,'#8a9692');
 box(x+21,y+1,2,4,'#c9bda8');
}
function drawRestroomCat(c,x,y,t){
 const fur='#504647',light='#b2a49b',cream='#ead5b6';
 const rows=['   a   a        ','   faafa        ','   fffff        ','   fefef  fff   ','    flf  fllff  ','     lffflflff  ','     llfflflfff ','     llflfffffff','     l ffflff  f','    ll lllllf   '];
 c.save();c.translate(x,y);
 for(const [j,row] of rows.entries())for(let i=0;i<row.length;i++){
   const k=row[i];if(k===' ')continue;
   c.fillStyle=k==='e'?'#ffdc6b':k==='a'?cream:k==='l'?light:fur;
   c.fillRect(i,j,1,1);
 }
 c.fillStyle=fur;c.fillRect(15,6,2,2);c.fillRect(16,Math.sin(t*3)>0?4:5,1,2);
 c.restore();
}
function basement(){
 box(0,0,440,330,'#252839');
 floor(91,72,258,200,false);
 ctx.save();
 ctx.globalAlpha=.46;
 for(let col=0;col<4;col++)for(let row=0;row<2;row++)roomFinish('quarry',96+62*col,146+61*row,62,61);
 ctx.restore();
 bathroomFloor(96,102,118,43);
 bathroomFloor(219,102,125,43);
 bathroomWall(96,76,118);
 bathroomWall(219,76,125);
 drawSimoneTile();
 wall(91,72,258,5);wall(91,72,5,200);wall(344,72,5,200);wall(91,268,258,5);
 wall(214,72,5,72);wall(96,145,47,5);wall(168,145,105,5);wall(301,145,45,5);
 drawUrinal(107,108);drawUrinal(127,108);
 drawBathroomSink(158,113);drawRestroomBin();drawCubicle(186,112);
 drawBathroomSink(238,113);drawCubicle(300,112);
 if(restroomCatVisible()){
   const [x,y]=restroomCatSpot();
   drawRestroomCat(ctx,x,y,performance.now()/1000);
   registerPerson('Katze',x+8,y+10,17,10);
 }
 door(155,147);door(286,147);
 door(220,268);
 drawCondomMachine();
 label('HERREN',155,163,'#dac6a7',6);label('DAMEN',286,163,'#dac6a7',6);
 label('WC · UNTERGESCHOSS',220,192,'#c5b7ab',6);
 label('ZUM HOF ↓',220,286,'#efc587',6);
}
