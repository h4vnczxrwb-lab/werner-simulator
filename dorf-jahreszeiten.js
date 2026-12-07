'use strict';

const villageSeasons=['Sommer','Herbst','Winter','Frühling'];
const eveningsPerSeason=3;
function villageSeason(day=ledger.day){
 return villageSeasons[Math.floor((day-1)/eveningsPerSeason)%villageSeasons.length];
}

// Trace the visible roof planes in image coordinates. Keep chimneys, skylights and façades clear.
const villageWinterSurfaces={
 youthClub:{
   roofs:[
     [[28,31],[40,16],[53,3],[57,2],[60,5],[80,9],[91,22],[40,20]],
     [[76,38],[81,37],[86,42],[80,42]],
     [[1,51],[5,46],[12,48],[17,54],[7,53],[1,56]],
   ],
   openings:[[[55,6],[66,8],[66,18],[57,17],[53,11]]],
 },
 church:{
   roofs:[[[32,40],[38,36],[72,38],[76,43],[73,50],[34,49]],[[33,26],[37,8],[40,24],[41,27]]],
 },
 bushalle:{
   roofs:[[[56,32],[86,17],[100,22],[100,29],[69,37]],[[69,37],[100,28],[100,32],[73,40]],
     [[17,36],[30,30],[43,31],[46,35]],[[10,40],[23,39],[32,41],[32,42],[11,41]]],
 },
 buckel:{
   roofs:[[[18,17],[23,7],[37,24],[37,26],[23,9]],
     [[60,4],[70,4],[60,23]],[[16,41],[29,40],[26,45],[16,45]]],
 },
 across:{
   roofs:[[[32,28],[36,20],[49,23],[55,22],[56,25],[51,30]],[[39,40],[50,37],[58,39],[57,42],[42,42]],
     [[86,16],[94,15],[94,21],[100,19],[100,22],[85,30]]],
 },
 front:{
   roofs:[[[10.8,29.3],[17.1,5.9],[91.6,5.9],[99.3,28.7]]],
 },
 pubYard:{
   roofs:[
     [[1,28.4],[18.6,1],[19.9,.4],[49.9,19.7],[49.1,21.1],[19.4,2.4],[1.5,30]],
     [[62.7,42.9],[82.4,31.3],[99.9,27],[99.9,28.8],[82.5,33.2],[63.2,44.1]],
   ],
 },
 gralle:{
   roofs:[[[2.8,39.3],[24.8,25.5],[76.1,5.4],[71.6,10.5],[46.9,29.7],[3.1,40.3]]],
   openings:[
     [[34.6,14.4],[39.7,13.6],[39.6,19.5],[34.6,20.4]],
     [[17.9,31.2],[22.4,28.6],[26.5,26.8],[23.6,29.5]],
     [[27.7,27.1],[33.5,23.1],[37,22.4],[34.2,25.6]],
   ],
 },
 fire:{
   roofs:[[[24,9.3],[74,21.7],[95,42],[48.5,40.7]]],
 },
 michaelHome:{
   roofs:[[[15.8,15.9],[78.3,15.7],[84.3,33.6],[16.4,33.6]]],
   openings:[[[42.3,16],[45.5,16],[45.3,19.6],[42.2,19.6]],[[46.5,13],[49.5,13],[49.4,19],[46.9,19]]],
 },
 raymundoHome:{
   roofs:[
     [[8.9,18.3],[26,7.3],[48,7.3],[42.9,17.1],[80.8,19.1],[86.6,24],[80.8,26.6],[12.4,22.2]],
     [[45,7.1],[48.3,1],[71.7,2.7],[74,4.7],[49.5,3.8]],
     [[1,37.7],[14.5,35],[14.9,48],[.2,49.5]],
   ],
 },
 kaiHome:{
   roofs:[[[7.6,39.6],[36.3,27.8],[60,21.7],[86.5,32.5],[92.4,36.4],[9.9,40.2]]],
   openings:[[[47.2,22],[49.6,22],[49.7,26],[47.2,26.6]],[[55.3,18.1],[60.4,18.3],[60.4,22.9],[55.2,24.3]]],
 },
 pitch:{
   roofs:[
     [[.1,40.4],[4.4,38.3],[63.5,44.1],[64.1,44.9],[4.4,39.7],[.1,41.4]],
     [[65.8,46.2],[69.5,44.5],[76.5,45],[77.2,46.1],[70.2,45.4],[66.1,47.1]],
   ],
   verge:[[0,66.6],[25,65.8],[53,66],[74,65.3],[100,64.9],[100,100],[0,100]],
 },
 home:{
   roofs:[
     [[28.3,37.9],[60.4,3.5],[61.3,4.2],[29.2,39]],
     [[60.4,3.5],[61.7,3.9],[86.4,31.6],[85.4,33.1]],
   ],
 },
 neighbors:{
   roofs:[
     [[.1,39.8],[6.7,25.9],[46.8,25.8],[51,45.2],[.1,45.1]],
     [[57,35.9],[80,14.4],[100,30.6],[100,32.5],[80,16.9],[57.8,37.4]],
   ],
   openings:[[[33.1,23.3],[35.8,23.4],[36.2,27.4],[33.5,27.4]]],
 },
 timHome:{
   roofs:[
     [[9.5,33.1],[27.5,19.7],[84.3,10.1],[74,28.4],[11.3,34.9]],
     [[87.4,43.2],[99.7,43],[99.8,46.9],[85.4,47.1]],
   ],
   openings:[[[32,12.8],[35.7,12.8],[35.7,19.7],[32,20.1]]],
 },
 patrickManuelHome:{
   roofs:[
     [[.1,34.7],[20.7,17.1],[80.5,11],[76.1,27.1],[38.7,27.8],[24.8,45.1],[.1,45.4]],
     [[89,37.9],[99.9,26.2],[99.9,36.5]],
   ],
   openings:[
     [[30.5,13.5],[34.1,13.3],[34.1,16.3],[30.8,16.8]],
     [[63.7,11.4],[68.5,10.9],[68.7,14.5],[64,14.5]],
     [[26.7,22.3],[30.1,19.7],[34,19.4],[31.5,22.3]],
   ],
 },
};
const villageSeasonImages=new WeakMap();
const winterChestnutArt=new Image();
winterChestnutArt.src='./blick-kastanie-laub.webp';
let winterChestnutCanopy=null;
const winterGoldFoliage={
 youthClub:[[0,26,19,49],[41,32,63,61],[77,21,99,67]],
 church:[[0,0,15,29],[12,43,33,65],[68,1,100,77]],
 bushalle:[[0,13,22,44]],
 buckel:[[48,25,60,44],[0,70,10,78]],
 across:[[0,0,24,65],[54,25,92,55]],
 front:[[54,54,98,70]],
 gralle:[[94,53,100,76]],
 fire:[[92,46,100,92]],
 michaelHome:[[85,0,100,59]],
 raymundoHome:[[86,1,100,47]],
 kaiHome:[[76,16,100,82],[0,28,21,55],[15,49,60,65],[52,51,78,67]],
 pitch:[[4,5,100,38]],
 home:[[0,0,27,64],[84,50,100,89],[59,80,100,100]],
 neighbors:[[91,58,100,73]],
 timHome:[[0,0,35,23],[0,35,16,67],[18,52,43,65],[48,53,79,71],[88,19,100,43]],
 patrickManuelHome:[[75,35,94,58],[69,64,84,83],[84,57,95,79]],
};
// Low-contrast foliage needs a location mask so pale snow reads behind the buildings.
const winterLandscape={
 youthClub:{
   woods:[[[0,26],[11,27],[20,42],[18,57],[0,48]],[[79,23],[91,19],[100,25],[100,65],[78,60]]],
   settled:[[[27,73],[42,74],[51,77],[48,80],[33,78]],[[75,81],[83,83],[98,90],[100,96],[95,95],[83,90],[76,89]]],
 },
 church:{
   woods:[[[0,0],[19,0],[15,26],[4,32],[0,31]],[[63,25],[79,5],[100,3],[100,77],[73,67]]],
   grass:[[[55,73],[69,75],[80,78],[100,82],[100,88],[74,79]]],
   settled:[[[28,92],[37,84],[42,83],[36,93],[35,100],[24,100]],[[55,82],[61,83],[74,89],[82,93],[83,99],[73,95],[63,88]]],
 },
 bushalle:{
   woods:[[[0,13],[10,13],[19,26],[19,36],[10,37],[0,42]]],
   settled:[[[0,71],[15,70],[34,67],[41,67],[35,78],[24,79],[10,83],[0,89]],[[84,79],[100,74],[100,98],[92,93]]],
 },
 buckel:{
   settled:[[[0,79],[11,76],[19,67],[23,59],[25,59],[20,70],[9,78],[0,84]],
     [[65,67],[75,68],[89,68],[100,68],[100,71],[75,71],[67,70]]],
 },
 across:{
   woods:[[[0,0],[25,0],[22,30],[27,56],[17,62],[0,67]],[[52,31],[64,23],[75,25],[90,32],[85,45],[62,47]]],
   grass:[[[61,38],[70,36],[80,38],[76,44],[63,41]]],
   settled:[[[0,88],[13,86],[23,84],[33,79],[33,82],[22,90],[5,97],[0,98]]],
 },
 front:{grass:[[[0,71],[11,64],[11,69],[0,80]]]},
 pubYard:{grass:[[[62,97],[74,93],[93,92],[100,96],[100,100],[62,100]]]},
 gralle:{woods:[[[85,55],[93,53],[100,52],[100,74],[88,78]]]},
 fire:{woods:[[[0,14],[6,14],[15,22],[10,26],[0,24]],[[70,19],[83,15],[100,19],[100,34],[87,28]]]},
 michaelHome:{grass:[[[5,74],[17,68],[39,69],[47,73],[31,79],[10,79]],[[78,78],[96,74],[100,77],[93,83],[76,82]]]},
 raymundoHome:{woods:[[[80,44],[87,41],[100,42],[100,50],[93,50],[91,47],[81,49]]]},
 kaiHome:{
   woods:[[[0,41],[3,36],[7,33],[11,34],[14,29],[20,33],[17,41],[9,45],[0,47]]],
   grass:[[[0,46],[9,45],[13,50],[12,54],[0,50]],[[57,63],[69,64],[82,68],[91,71],[100,69],[100,86],[83,80],[67,72],[57,69]]],
 },
 pitch:{woods:[[[0,16],[7,18],[13,23],[20,20],[25,22],[30,18],[36,19],[39,14],[44,11],[48,6],[54,6],
   [57,2],[63,0],[100,0],[100,37],[82,38],[69,40],[52,36],[26,34],[0,36]]]},
 home:{
   woods:[[[81,51],[91,45],[100,41],[100,71],[86,77],[81,67]],[[0,2],[16,8],[25,24],[27,43],[19,54],[0,62]]],
   grass:[[[59,85],[77,83],[89,79],[100,80],[100,100],[81,100],[72,89]]],
   settled:[[[25.1,55.8],[28.5,55.5],[28.5,67.7],[27.2,68.9],[24.8,68.4],[23.3,69.1],
     [21.5,69.2],[19.9,70],[17.7,70.2],[20.1,66.4],[22.7,61.6]]],
 },
 neighbors:{grass:[[[23,79],[27,67],[30,67],[28,79]],[[37,68],[46,68],[43,79],[39,79]]]},
 timHome:{
   woods:[[[0,0],[34,0],[28,6],[20,10],[13,13],[10,22],[0,24]],
     [[0,36],[7,35],[15,43],[14,52],[8,60],[0,62]],
     [[47,61],[51,55],[61,54],[66,59],[73,56],[81,59],[75,68],[63,73],[51,71]]],
   grass:[[[0,62],[11,61],[16,64],[15,68],[0,66]],[[28,63],[43,61],[55,64],[53,69],[28,69]]],
 },
};
// Kerb lines are split where a cleared entrance or driveway meets the road.
const winterPlowedBanks={
 youthClub:[[[17,72,.5],[28,79,1.3],[40,85,1.8],[60,94,1.65],[72,99,.9]]],
 church:[[[27,96,.8],[33,92,1.2],[39,84,.6]],[[54,83,.6],[64,88,1.4],[74,94,1.6],[84,99,.8]]],
 bushalle:[[[30,99,1],[35,89,1.15],[39,76,.8],[43,65,.4]],[[82,85,.6],[88,82,.9],[95,79,1],[100,78,.4]]],
 buckel:[[[0,84,1],[12,77,1.3],[20,69,1],[28,62,.45]],[[58,61,.6],[66,67,1],[77,69,1.35],[98,69,.65]]],
 across:[[[25,99,1],[34,92,1.25],[42,80,.95],[46,68,.35]],[[76,56,.45],[85,59,1],[99,62,.65]]],
 front:[
   [[.5,94,1.3],[6,92.9,1.8],[9,92.2,.7]],
   [[30,92.3,.7],[39,92.1,2.1],[57,91.8,2.4],[76,91.6,2.5],[98.5,91.2,2.2]],
 ],
 pubYard:[
   [[1,92.4,1.8],[15,91.3,2.1],[31,90.4,1.8],[37,90.4,.7]],
   [[63,97.6,.6],[73,94.5,2],[85,92.7,2.4],[99,92.8,2]],
 ],
 gralle:[
   [[3,69.3,.5],[12,73,1],[19,76.4,.7]],
   [[36,82.3,.7],[49,85.7,1.2],[65,87.6,2],[84,88.8,2.2],[99,89.8,1.7]],
 ],
 fire:[
   [[1,93,1.3],[7,93.1,.7]],
   [[50,94.8,.7],[61,94.4,1.5],[79,93.2,2.2],[99.5,91.6,2.3]],
 ],
 michaelHome:[
   [[1,89.1,1.4],[16,88,1.9],[28,87.1,1.5],[34,86.4,.6]],
   [[58,86.1,.6],[70,84.8,1.4],[85,83.5,1.7],[99.5,82.5,1.5]],
 ],
 raymundoHome:[
   [[1,91.8,2.1],[18,91.2,2.2],[32,90.5,1.6],[45,90.2,.6]],
   [[56,89.9,.6],[72,89.1,1.3],[84,88,1.6],[91,85.8,1.5],[94,82.5,1.2],[96,74.9,.8]],
 ],
 kaiHome:[
   [[1,50.2,.5],[11,54.8,.9],[24,62.9,1.4],[28,65.8,.5]],
   [[45,77.1,.6],[55,83.8,1.6],[69,92.9,2.1],[81,99.5,2.2]],
 ],
 home:[
   [[31,73.4,.5],[33,79.7,1],[37,88,1.35],[41.8,95,1.9],[44.5,99.9,2.1]],
 ],
 neighbors:[
   [[1,86.2,1.6],[5,86.2,.7]],
   [[25,86.3,.7],[32,86.4,1.7],[42,86.7,1.9],[48,86.7,.6]],
   [[82,86.6,.7],[91,86.5,1.8],[99.5,86.5,1.7]],
 ],
 timHome:[
   [[1,89.1,1.4],[10,89.8,2.1],[19,90.6,.6]],
   [[34,91.4,.7],[43,91.9,1.7],[56,92.4,2.1],[63,92.6,.8]],
 ],
 patrickManuelHome:[
   [[40,97,.7],[54,94.8,1.8],[67,90.7,2.3],[81,85.7,2.3],[92,79.4,1.8],[98,73.6,1.3],[99.5,69.4,.7]],
 ],
};
const chestnutCanopyOutline=[[14,48],[18,33],[24,28],[29,19],[38,9],[42,9],
 [49,15],[53,25],[57,34],[59,47],[58,59],[51,67],[35,66],[21,61],[15,55]];

function paintSeasonSurface(paint,vertices,color){
 if(!vertices?.length)return;
 const {width,height}=paint.canvas;
 paint.beginPath();
 for(const [x,y] of vertices)paint.lineTo(Math.round(x*width/100),Math.round(y*height/100));
 paint.closePath();
 paint.fillStyle=color;
 paint.fill();
}
function villageSnowMask(art,view){
 const surface=villageWinterSurfaces[view];
 if(!surface)return null;
 const mask=document.createElement('canvas');
 mask.width=art.width;
 mask.height=art.height;
 const paint=mask.getContext('2d',{willReadFrequently:true});
 for(const roof of surface.roofs)paintSeasonSurface(paint,roof,'#f00');
 if(surface.openings){
   paint.globalCompositeOperation='destination-out';
   for(const opening of surface.openings)paintSeasonSurface(paint,opening,'#000');
   paint.globalCompositeOperation='source-over';
 }
 if(surface.verge){
   paintSeasonSurface(paint,surface.verge,'#009');
   const middle=surface.verge.reduce((sum,[,y])=>sum+y,0)/surface.verge.length;
   paintSeasonSurface(paint,surface.verge.map(([x,y])=>[x,middle+(y-middle)*.65]),'#00f');
 }
 return paint.getImageData(0,0,art.width,art.height).data;
}
function villageLandscapeMask(art,view){
 const landscape=winterLandscape[view];
 if(!landscape)return null;
 const mask=document.createElement('canvas');
 mask.width=art.width;
 mask.height=art.height;
 const brush=mask.getContext('2d',{willReadFrequently:true});
 for(const area of landscape.woods??[])paintSeasonSurface(brush,area,'#f00');
 for(const area of landscape.grass??[])paintSeasonSurface(brush,area,'#0f0');
 if(landscape.settled){
   brush.filter='blur(1.3px)';
   for(const area of landscape.settled)paintSeasonSurface(brush,area,'#00f');
 }
 return brush.getImageData(0,0,art.width,art.height).data;
}
const plowedSnowDepth={
 youthClub:4.2,church:2.9,bushalle:3.2,buckel:2.6,across:3.4,
 front:4.1,pubYard:6.1,gralle:8,fire:5,michaelHome:5.1,raymundoHome:4.3,
 kaiHome:3.1,home:4.2,neighbors:3.3,timHome:3.9,patrickManuelHome:4.4,
};
const plowedSnowLandSide={pubYard:[1,-1],youthClub:[-1],church:[-1,1],bushalle:[-1,-1],buckel:[-1,-1],across:[-1,-1]};
function plowedSnowProfiles(width,height,view){
 const banks=winterPlowedBanks[view];
 if(!banks)return null;
 const columns=[];
 const unit=height/100;
 for(const [index,bank] of banks.entries()){
   const start=bank[0][0]*width/100,end=bank.at(-1)[0]*width/100;
   for(let segment=1;segment<bank.length;segment++){
     const [a,b]=[bank[segment-1],bank[segment]];
     const left=a[0]*width/100,right=b[0]*width/100;
     for(let x=Math.ceil(left);x<right&&x<width;x++){
       const t=(x-left)/(right-left);
       const fade=smooth(limit(Math.min(x-start,end-x)/(width*.027)));
       const mound=.91+.16*Math.sin(x*.044+index)+.09*Math.cos(x*.097);
       const side=plowedSnowLandSide[view]?.[index]??1;
       const inset=(.27+.18*Math.sin(x*.058+index)+.11*Math.cos(x*.117))*unit;
       const edge=(a[1]+(b[1]-a[1])*t)*unit-inset*side;
       const ridge=(a[2]+(b[2]-a[2])*t)*unit*mound;
       const depth=plowedSnowDepth[view]*unit*(.57+.43*mound);
       columns[x]={edge,ridge,depth,fade,side};
     }
   }
 }
 return columns;
}
function blendPlowedSnow(pixels,i,profile,y){
 const {edge,ridge,depth,fade,side}=profile;
 const behind=(edge-y)*side;
 if(behind<=0||behind>=ridge+depth)return;
 const face=smooth(limit(behind/Math.max(1.15,ridge*.28)));
 const trail=1-smooth(limit((behind-ridge-depth*.42)/(depth*.58)));
 const cover=fade*face*trail*.94;
 const crest=1-smooth(limit(Math.abs(behind-ridge)/Math.max(1.7,ridge*.86)));
 const frontSlope=1-smooth(limit(behind/Math.max(2,ridge)));
 // Darker compressed snow on the street face, loose powder toward the back.
 const shade=22*crest-32*frontSlope;
 pixels[i]+=(184+shade-pixels[i])*cover;
 pixels[i+1]+=(199+shade-pixels[i+1])*cover;
 pixels[i+2]+=(216+shade-pixels[i+2])*cover;
}
function drawSeasonTreeCanopy(paint,season){
 const {width,height}=paint.canvas;
 const autumn=season==='Herbst';
 const palette=autumn?['#6f3a2a','#9d5432','#b3733f','#ca9451']:
   ['#425837','#637449','#89965b','#d5ba95','#dfcfc6'];
 const cluster=[[26,41,7,9],[33,35,7,10],[39,39,7,9],[45,46,6,8],[21,47,5,7]];
 for(const [x,y,rx,ry] of cluster){
   for(let i=0;i<68;i++){
     const angle=i*2.39996,r=Math.sqrt(i/68);
     const px=x+Math.cos(angle)*rx*r,py=y+Math.sin(angle)*ry*r;
     paint.fillStyle=palette[(i*7+Math.floor(x))%palette.length];
     paint.fillRect(Math.round(px/100*width),Math.round(py/100*height),2+i%3,2+i%2);
   }
 }
}
function drawWinterChestnut(paint){
 if(!winterChestnutArt.naturalWidth)return;
 const {width,height}=paint.canvas;
 if(winterChestnutCanopy?.width!==width||winterChestnutCanopy?.height!==height){
   const canopy=document.createElement('canvas');
   canopy.width=width;
   canopy.height=height;
   const brush=canopy.getContext('2d',{willReadFrequently:true});
   paintSeasonSurface(brush,chestnutCanopyOutline,'#000');
   brush.globalCompositeOperation='source-in';
   brush.drawImage(winterChestnutArt,0,0,width,height);
   const frame=brush.getImageData(0,0,width,height);
   for(let i=0;i<frame.data.length;i+=4){
     if(!frame.data[i+3])continue;
     const r=frame.data[i],g=frame.data[i+1],b=frame.data[i+2];
     if(g-b<=7||g<r*.96){frame.data[i+3]=0;continue;}
     const light=Math.min(248,174+g*.78);
     frame.data[i]=light-7;
     frame.data[i+1]=light;
     frame.data[i+2]=light+6;
   }
   brush.putImageData(frame,0,0);
   winterChestnutCanopy=canopy;
 }
 paint.drawImage(winterChestnutCanopy,0,0);
}
function villageSeasonArt(image,view,bareTree=false){
 const season=villageSeason();
 if(season==='Sommer'||!image.naturalWidth)return image;
 const chestnut=season==='Winter'&&view==='front'&&winterChestnutArt.naturalWidth>0;
 const key=[image.currentSrc,view,season,bareTree,chestnut].join('|');
 const cached=villageSeasonImages.get(image);
 if(cached?.key===key)return cached.art;
 const art=document.createElement('canvas');
 art.width=Math.min(image.naturalWidth,560);
 art.height=Math.round(art.width*image.naturalHeight/image.naturalWidth);
 const paint=art.getContext('2d',{willReadFrequently:true});
 paint.drawImage(image,0,0,art.width,art.height);
 const winter=season==='Winter',autumn=season==='Herbst';
 const frame=paint.getImageData(0,0,art.width,art.height);
 const pixels=frame.data;
 const snow=winter?villageSnowMask(art,view):null;
 const landscape=winter?villageLandscapeMask(art,view):null;
 const plowed=winter?plowedSnowProfiles(art.width,art.height,view):null;
 const goldenPlants=winter?(winterGoldFoliage[view]??[]).map(([x1,y1,x2,y2])=>
   [x1*art.width/100,y1*art.height/100,x2*art.width/100,y2*art.height/100]):[];
 for(let i=0;i<pixels.length;i+=4){
   const r=pixels[i],g=pixels[i+1],b=pixels[i+2];
   const green=Math.max(0,Math.min(1,(g-b-8)/42))*Math.max(0,Math.min(1,(g-r+6)/30));
   if(winter){
     pixels[i]=r*.83+6+green*35;
     pixels[i+1]=g*.86+9+green*32;
     pixels[i+2]=b*.91+15+green*55;
     const x=i/4%art.width,y=Math.floor(i/4/art.width);
     const gold=g-b>13&&g<129&&r>=g&&r-g<42&&goldenPlants.some(([x1,y1,x2,y2])=>x>=x1&&x<=x2&&y>=y1&&y<=y2)
       ?Math.min(.71,(g-b-12)/42)*(1-(r-g)/85):0;
     const seed=Math.imul(Math.floor(x/2)+13,374761393)^Math.imul(Math.floor(y/2)+23,668265263);
     const speckle=.27+(Math.imul(seed^(seed>>>13),1274126177)>>>24)/520;
     const distant=landscape?.[i]>0&&b<g*1.32
       ?Math.min(.53,(.14+g/350)*speckle)*landscape[i+3]/255:0;
     const lawn=landscape?.[i+1]>0&&g>b
       ?(.47+speckle*.21)*landscape[i+3]/255:0;
     const foreground=view==='timHome'&&landscape?.[i]>0&&g>b&&r<g+57
       ?limit((g-b)/19)*landscape[i+3]/255:0;
     const frost=view!=='detail'&&!(view==='pitch'&&y>art.height*.64)
       ?Math.min(.87,Math.max(green,gold)*(.92+Math.cos(x*.17-y*.13)*.17)+distant*(1-Math.max(green,gold))+lawn+.58*foreground):0;
     if(frost){
       pixels[i]+=(177+g*.28-pixels[i])*frost;
       pixels[i+1]+=(197+g*.23-pixels[i+1])*frost;
       pixels[i+2]+=(216+g*.18-pixels[i+2])*frost;
     }
     if(snow?.[i+3]){
       const roof=snow[i]>0;
       const foliage=roof&&(green>.25||foreground>.28);
       if(!foliage){
         const grain=(Math.sin(x*.31+y*.12)*Math.sin(y*.77)+Math.sin(x*2.7+y*.34))*.06;
         const drift=roof?0:Math.sin(x*.077+y*.051)*Math.cos(y*.19)*.13;
         const cover=Math.min(.91,(roof ? .81 : snow[i+2]/255*.76)+grain+drift)*snow[i+3]/255;
         const light=(r+g+b)/3;
         pixels[i]+=(169+light*.23-pixels[i])*cover;
         pixels[i+1]+=(184+light*.23-pixels[i+1])*cover;
         pixels[i+2]+=(207+light*.18-pixels[i+2])*cover;
       }
     }
     if(landscape?.[i+2]){
       const cover=.74*landscape[i+3]/255;
       const groundLight=(r+g+b)/3;
       pixels[i]+=(159+groundLight*.42-pixels[i])*cover;
       pixels[i+1]+=(173+groundLight*.4-pixels[i+1])*cover;
       pixels[i+2]+=(191+groundLight*.36-pixels[i+2])*cover;
     }
     if(plowed?.[x])blendPlowedSnow(pixels,i,plowed[x],y);
   }else if(autumn){
     pixels[i]=r+6+green*83;
     pixels[i+1]=g+green*8;
     pixels[i+2]=b*.89+green*9;
   }else{
     pixels[i]=r+5-green*8;
     pixels[i+1]=g+5+green*36;
     pixels[i+2]=b+5+green*8;
   }
 }
 paint.putImageData(frame,0,0);
 if(chestnut)drawWinterChestnut(paint);
 if(!winter&&view==='front'&&bareTree)drawSeasonTreeCanopy(paint,season);
 villageSeasonImages.set(image,{key,art});
 return art;
}

function drawVillageSnow(paint,t,x,y,width,height){
 if(villageSeason()!=='Winter'||villageReducedMotion.matches)return;
 paint.save();
 paint.fillStyle='#e6eef7';
 for(let i=0;i<35;i++){
   paint.globalAlpha=.35+(i%4)*.12;
   const drift=(i*67+t*(5+i%5))%width;
   const fall=(i*41+t*(15+i%11))%height;
   paint.fillRect(Math.floor(x+drift),Math.floor(y+fall),i%7===0?2:1,1);
 }
 paint.restore();
}

const villageSeasonCanvas=document.querySelector('#village-season-art');
function paintVillageSeasonOverlay(image,layer,view,visible){
 layer.hidden=true;
 if(villageSeason()==='Sommer'||!view)return;
 const src=image.src;
 const render=()=>{
   if(!visible()||image.src!==src||!image.naturalWidth)return;
   const art=villageSeasonArt(image,view);
   layer.width=art.width;
   layer.height=art.height;
   layer.getContext('2d').drawImage(art,0,0);
   layer.hidden=false;
 };
 if(image.complete)render();
 else image.addEventListener('load',render,{once:true});
}
function showVillageSeason(place){
 const key=Object.keys(villagePlaces).find(id=>villagePlaces[id]===place);
 paintVillageSeasonOverlay(villageArt,villageSeasonCanvas,key==='pubYard'?null:key,()=>currentVillagePlace===place);
}


function winterQuestItemArt(image,view){
 if(villageSeason()!=='Winter'||!view)return;
 const source=image.src;
 const render=()=>{
   if(image.src!==source||!image.naturalWidth)return;
   image.src=villageSeasonArt(image,view).toDataURL();
 };
 if(image.complete)render();
 else image.addEventListener('load',render,{once:true});
}
