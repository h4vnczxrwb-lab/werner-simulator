'use strict';

const villageSeasons=['Sommer','Herbst','Winter','Frühling'];
const eveningsPerSeason=3;
function villageSeason(day=ledger.day){
 return villageSeasons[Math.floor((day-1)/eveningsPerSeason)%villageSeasons.length];
}

// Snow settles on the roofs and verge of each street. Paths and doors stay clear.
const villageWinterSurfaces={
 front:{roof:[[7,30],[15,5],[95,5],[100,29]],verge:[[1,95],[23,91],[39,94],[67,90],[98,90],[100,97],[2,100]]},
 pubYard:{roof:[[1,26],[18,1],[49,20],[47,22],[18,4],[2,29]],verge:[[0,98],[19,92],[34,97],[63,90],[82,87],[100,88],[100,100],[0,100]]},
 gralle:{roof:[[0,38],[77,6],[81,7],[49,29],[3,42]],verge:[[31,79],[53,82],[72,79],[100,79],[100,90],[75,85],[61,86],[39,84]]},
 fire:{roof:[[24,17],[95,26],[100,40],[78,42],[28,22]],verge:[[0,89],[19,93],[38,97],[77,94],[100,91],[100,100],[0,100]]},
 michaelHome:{roof:[[19,23],[80,21],[84,35],[16,38]],verge:[[3,80],[28,77],[47,84],[77,79],[88,79],[100,84],[52,91],[0,92]]},
 raymundoHome:{roof:[[6,25],[27,8],[66,8],[73,14],[87,26],[82,31],[11,28]],verge:[[0,87],[25,88],[61,89],[80,86],[89,83],[92,73],[97,73],[95,89],[70,95],[0,95]]},
 kaiHome:{roof:[[17,41],[66,26],[93,38],[91,41],[66,31],[22,44]],verge:[[48,73],[70,76],[94,82],[100,87],[100,94],[73,87],[50,79]]},
 pitch:{roof:[[2,48],[17,39],[34,43],[45,44],[44,51],[3,54]],verge:[[0,71],[100,62],[100,100],[0,100]]},
 home:{roof:[[26,31],[61,3],[84,31],[82,33],[61,8],[26,36]],verge:[[53,91],[73,83],[100,80],[100,100],[61,100]]},
 neighbors:{roof:[[1,47],[10,27],[45,27],[50,45],[93,44],[92,49],[1,51]],verge:[[1,88],[23,87],[52,85],[78,88],[100,85],[100,90],[59,93],[0,93]]},
 timHome:{roof:[[13,37],[59,10],[82,16],[91,30],[77,31],[57,27],[14,42]],verge:[[0,95],[48,93],[67,95],[100,85],[100,91],[69,100],[0,100]]},
 patrickManuelHome:{roof:[[1,45],[18,29],[46,23],[49,32],[51,15],[85,13],[89,29],[51,33],[13,50]],verge:[[1,94],[25,92],[49,91],[75,83],[100,71],[100,78],[72,91],[43,98],[0,100]]},
};
const villageSeasonImages=new WeakMap();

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
 paintSeasonSurface(paint,surface.roof,'#f00');
 paintSeasonSurface(paint,surface.verge,'#009');
 const middle=surface.verge.reduce((sum,[,y])=>sum+y,0)/surface.verge.length;
 paintSeasonSurface(paint,surface.verge.map(([x,y])=>[x,middle+(y-middle)*.65]),'#00f');
 return paint.getImageData(0,0,art.width,art.height).data;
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
function villageSeasonArt(image,view,bareTree=false){
 const season=villageSeason();
 if(season==='Sommer'||!image.naturalWidth)return image;
 const key=[image.currentSrc,view,season,bareTree].join('|');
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
 for(let i=0;i<pixels.length;i+=4){
   const r=pixels[i],g=pixels[i+1],b=pixels[i+2];
   const green=Math.max(0,Math.min(1,(g-b-8)/42))*Math.max(0,Math.min(1,(g-r+6)/30));
   if(winter){
     pixels[i]=r*.83+6+green*35;
     pixels[i+1]=g*.86+9+green*32;
     pixels[i+2]=b*.91+15+green*55;
     if(snow?.[i+3]){
       const roof=snow[i]>0;
       const blueSky=roof&&b>r+9;
       if(!blueSky){
         const x=i/4%art.width,y=Math.floor(i/4/art.width);
         const grain=(Math.sin(x*.31+y*.12)*Math.sin(y*.77)+Math.sin(x*2.7+y*.34))*.09;
         const cover=Math.min(.91,(roof ? .73 : snow[i+2]/255*.86)+grain)*snow[i+3]/255;
         const light=(r+g+b)/3;
         pixels[i]+=(169+light*.23-pixels[i])*cover;
         pixels[i+1]+=(184+light*.23-pixels[i+1])*cover;
         pixels[i+2]+=(207+light*.18-pixels[i+2])*cover;
       }
     }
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
