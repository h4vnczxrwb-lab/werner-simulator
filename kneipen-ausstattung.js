'use strict';

const glassRinseSpot=[158,95];
const beerTapOutlet=[148,113];
const asbachOutlet=[158,stereoTopY];

function drawAsbachDispenser(t){
 const [x,y]=asbachOutlet;
 // Upside-down bottle with a wall clamp, the neck and its measured optic beneath it.
 box(x-8,y-28,16,24,'#553c36');
 box(x-6,y-29,12,16,'#3e3830');
 box(x-5,y-28,10,14,'#847365');
 const fill=Math.ceil(14*asbachBottleLevel(t));
 if(fill){
   box(x-5,y-14-fill,10,fill,'#a26530');
   box(x-5,y-14-fill,2,fill,'#d3924b');
   box(x-5,y-14-fill,10,1,'#e1a55d');
 }
 box(x-3,y-14,6,3,fill?'#765033':'#716256');
 box(x-2,y-11,4,5,'#936437');
 box(x-3,y-24,6,4,'#dfca89');
 box(x-3,y-24,6,1,'#813f35');
 box(x-6,y-15,12,2,'#645a58');box(x-6,y-15,12,1,'#a69b86');
 box(x-4,y-7,8,5,'#676167');box(x-3,y-7,6,1,'#b8aba0');
 box(x-1,y-2,2,2,'#d7c5ad');
 label('3 L',x,y-22,'#674234',4);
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

function drawBackBarShelf(){
 const x=110,y=64;
 box(x,y,22,66,'#3e302f');
 box(x+1,y+1,20,63,'#7e5340');
 box(x+3,y+2,16,61,'#4f3731');
 box(x+19,y+2,1,60,'#bd8960');
 const bottles=['#9d4943','#b88248','#5d7766','#a65445','#7d6075'];
 for(let row=0;row<6;row++){
   const bottom=y+10+row*9;
   box(x+3,bottom-7,15,7,'#71595a');
   box(x+4,bottom-7,13,1,'#9c7862');
   for(let col=0;col<5;col++){
     const left=x+3+col*3;
     if(row<2){
       box(left+1,bottom-9,1,3,'#cab98a');
       box(left,bottom-6,3,6,bottles[(row*2+col)%bottles.length]);
       box(left,bottom-4,2,2,'#d6c399');
     }else{
       if(row===5&&col>=2+cleanShelfGlasses)continue;
       const stem=row===4;
       box(left,bottom-6,2,stem?3:5,'#d1c3ac');
       box(left+1,bottom-5,1,stem?2:4,'#847667');
       if(stem)box(left+1,bottom-3,1,2,'#dbd0b9');
       box(left,bottom-1,2,1,'#dfceae');
     }
   }
   box(x+2,bottom,18,2,'#ab7752');
   box(x+2,bottom+1,18,1,'#774c3a');
 }
 box(x+2,y+57,17,6,'#5f4032');
 box(x+3,y+58,15,1,'#936044');
 box(x+10,y+60,3,1,'#c7a179');
 box(x+1,y,20,2,'#bb8560');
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
 box(x,y+8,width,2,'#8d534d');
 box(x,y+8,width,1,'#ae6659');
 box(x,y+30,width,2,'#776c61');
}
function bathroomFloor(x,y,width,height){
 box(x,y,width,height,'#8d8784');
 for(let row=0;row<height;row+=6)for(let col=0;col<width;col+=7){
   box(x+col,y+row,6,5,hash(x+y+row+col*5)>.56?'#b8b0a3':'#aaa498');
 }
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
function basement(){
 box(0,0,440,330,'#252839');
 floor(91,72,258,200,false);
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
 door(155,147);door(286,147);
 steps(196,221,49,41);
 drawCondomMachine();
 label('HERREN',155,163,'#dac6a7');label('DAMEN',286,163,'#dac6a7');
 label('WC · UNTERGESCHOSS',220,192,'#c5b7ab');
 label('ZURÜCK ↑',220,288);
}
