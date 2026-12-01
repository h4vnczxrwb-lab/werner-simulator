'use strict';

const filmDuelle=[
 ['Nakatomi. Weihnachtsfeier.', 'Lüftungsschacht, John McClane.', 'Stirb langsam.'],
 ['88 Meilen pro Stunde.', 'Fluxkompensator. Und wo wir hinfahren, brauchen wir keine Straßen.', 'Zurück in die Zukunft.'],
 ['Ein goldener Götze. Ein Sandsäckchen.', 'Und dann rollt die riesige Steinkugel los.', 'Jäger des verlorenen Schatzes.'],
 ['Fahrrad. Ein Korb.', 'Und ein Vollmond. Er will nach Hause.', 'E.T. – Der Außerirdische.'],
 ['Ein rosa Schleim. Vier Männer in Overalls.', 'Und ein Marshmallow-Mann, der durch New York läuft.', 'Ghostbusters.'],
 ['Bernstein. Eine Mücke.', 'Ein Glas Wasser, das plötzlich Wellen schlägt.', 'Jurassic Park.'],
 ['Drei Regeln. Auf keinen Fall nach Mitternacht.', 'Und bloß kein Wasser. Frag Gizmo.', 'Gremlins.'],
 ['Ein rotes Stirnband. Ein Sheriff.', 'Und die Brücke, über die er nicht wieder in die Stadt darf.', 'Rambo.'],
];
let michaelEncounter=false,michaelFilm=null,michaelFilmNext=0,michaelFilmIndex=-1;
let michaelBeerAt=-Infinity,michaelBeerDue=0,michaelBeerCounted=true;

function resetMichael(){
 michaelJacketAt=null;
 michaelEncounter=false;
 michaelFilm=null;
 michaelFilmNext=0;
 michaelFilmIndex=-1;
 michaelBeerAt=-Infinity;
 michaelBeerDue=0;
 michaelBeerCounted=true;
}

function michaelPosition(t){
 if(state.room!=='ground'||hallwayVisible()||!evening.arrived.includes('Michael')||guestAtActivity('Michael',t)||
   eggGuestPosition('Michael',t)||hasGuestWcTrip('Michael'))return null;
 const guest=guestRoutes.find(({name})=>name==='Michael');
 const spot=guestSeat('Michael',guest.seat,t);
 return spot.walking?null:{pos:spot.pos,table:guestTable('Michael',guest.start)};
}

function startMichaelFilm(t){
 if(playerName()!=='Tim'||michaelFilm||personAsleep('Michael',t)||!michaelPosition(t))return;
 michaelFilmIndex=(michaelFilmIndex+1+Math.floor(Math.random()*(filmDuelle.length-1)))%filmDuelle.length;
 const [clue,extra,title]=filmDuelle[michaelFilmIndex];
 const asks=Math.random()<.5?'Michael':'Tim';
 const answers=asks==='Tim'?'Michael':'Tim';
 const complete=Math.random()<.75;
 michaelFilm={lines:[[asks,clue],[answers,complete?extra+' '+title:title],
   [asks,Math.random()<.5?'Bei Wetten, dass..? hätten wir damit abgeräumt.':'Du brauchst echt nur zwei Wörter.']],next:t,index:0};
 michaelFilmNext=t+54+Math.random()*26;
}

function advanceMichaelFilm(t){
 if(playerName()!=='Tim'||personAsleep('Michael',t)){michaelFilm=null;return;}
 const spot=michaelPosition(t);
 const near=spot&&(state.seat===spot.table||Math.hypot(state.x-spot.pos[0],state.y-spot.pos[1])<60);
 if(!near){
   michaelEncounter=false;
   michaelFilm=null;
   return;
 }
 if(dartFocus()||doubleScene||state.trail.length||state.freeTarget||playerAsleep()||mustUseWc()||document.querySelector('dialog[open]'))return;
 if(!michaelEncounter){
   michaelEncounter=true;
   if(t>=michaelFilmNext&&Math.random()<.65)startMichaelFilm(t);
 }
 if(!michaelFilm||t<michaelFilm.next)return;
 const [speaker,words]=michaelFilm.lines[michaelFilm.index++];
 const seconds=Math.max(2.4,words.length/23);
 showPubRemark(speaker,words,t,seconds);
 if(michaelFilm.index===michaelFilm.lines.length)michaelFilm=null;
 else michaelFilm.next=t+seconds+.18;
}

function advanceMichaelBeer(t){
 const spot=michaelPosition(t);
 if(!spot)return;
 if(!michaelBeerCounted&&t>=michaelBeerAt+sipDuration){
   michaelBeerCounted=true;
   recordGuestDrink('Michael',24);
   recordGuestFluid('Michael',300);
 }
 if(personAsleep('Michael',t))return;
 michaelBeerDue||=t+8;
 if(t<michaelBeerDue||michaelFilm||evening.group?.pulse?.guests.includes('Michael')||
   servedHolgerRound.some(glass=>glass.name==='Michael'))return;
 michaelBeerAt=t;
 michaelBeerCounted=false;
 michaelBeerDue=t+(kerb.active?18:24)+Math.random()*6;
}
function michaelBeerPose(t,x,y,seat){
 if(!seat||!Number.isFinite(michaelBeerAt))return null;
 const age=t-michaelBeerAt;
 const [gx,gy]=glassFromSeat(seat);
 if(!glassIsHeld(age))atTableDepth(seat.at,gy,()=>drinkSprite('beer',gx,gy,age<glassGripAt?1:.08));
 return age<sipDuration&&!personAsleep('Michael',t)?glassSip('beer',age,[gx-x,gy-y],1,.08):null;
}
function talkMichael(){
 const options=playerName()==='Tim'?[['Film raten',()=>startMichaelFilm(performance.now()/1000)]]:[];
 talkAtTable('Michael',null,options);
}

// Use the same hip and mouth landmarks for the idle sprite, gestures and outfit change.
const michaelSeatLandmarks={
 rear:{head:[0,-.87],shoulder:[-.119,-.723],mouth:[-.056,-.833],rest:[-.12,-.465]},
 front:{head:[0,-.87],shoulder:[.119,-.723],mouth:[.012,-.824],rest:[.12,-.473]},
 profile:{head:[-.038,-.87],shoulder:[-.11,-.723],mouth:[.023,-.823],rest:[.019,-.47]},
};
let michaelJacketAt=null;

let michaelUndershirtArt=null;
function michaelStandingArt(art,t){
 if(michaelJacketAt===null||t-michaelJacketAt<friendShirtDuration*.53)return art;
 if(michaelUndershirtArt)return michaelUndershirtArt;
 const outfit=document.createElement('canvas');
 outfit.width=art.naturalWidth;
 outfit.height=art.naturalHeight;
 const paint=outfit.getContext('2d',{willReadFrequently:true});
 paint.drawImage(art,0,0);
 const frame=paint.getImageData(0,0,outfit.width,outfit.height);
 const pixels=frame.data;
 for(let y=24;y<63;y++)for(let x=0;x<outfit.width;x++){
   const i=(y*outfit.width+x)*4;
   if(pixels[i+3]<120||pixels[i+2]<pixels[i]+10)continue;
   const shade=Math.round((pixels[i]+pixels[i+1]+pixels[i+2])/10);
   const sleeve=x<8||x>outfit.width-8;
   pixels.set(sleeve?[124+shade,71+shade,52+shade]:[178+shade,169+shade,157+shade],i);
 }
 paint.putImageData(frame,0,0);
 Object.assign(outfit,{complete:true,naturalWidth:outfit.width,naturalHeight:outfit.height});
 michaelUndershirtArt=outfit;
 return outfit;
}

function drawMichaelSeat(art,height,seat,arm,t,facing,slump=0){
 const view=sipView(seat,height,facing);
 const {face}=view;
 const rear=face==='rear',profile=face==='profile';
 const bones=michaelSeatLandmarks[face];
 const scaled=point=>point.map(value=>value*height);
 const hipY=-height*(1-torsoFraction);
 if(personAlcohol('Michael',t)>=shirtLevel&&michaelJacketAt===null&&!arm?.drink)michaelJacketAt=t;
 const changing=michaelJacketAt===null?1:limit((t-michaelJacketAt)/friendShirtDuration);
 const shirtOff=michaelJacketAt!==null&&changing>.53;
 const shirt=shirtOff?['#a69b90','#e7dfd1','#f3e8d8']:['#222d45','#3e5279','#586d99'];
 const skin=friendRig.Michael.skin;
 const changingNow=michaelJacketAt!==null&&changing<1;
 const drink=changingNow?null:arm?.drink;
 const handGesture=changingNow?{
   target:'head',lift:smooth(changing/.51)*(1-smooth((changing-.58)/.42)),
 }:arm?.seatGesture;
 const pose=drink||handGesture?sipArmPose(drink??{age:0,spot:[0,0],held:false},height,
   {...view,armSide:profile?-1:undefined,shoulder:scaled(bones.shoulder),rest:scaled(bones.rest)},scaled(bones.mouth),handGesture):null;
 const artwork=seatedArmArtwork('Michael',shirtOff);
 const near=rear||profile?-1:1;
 if(!shirtOff)artwork.sleeve=shirt;
 function bodyPath(points,color){
   ctx.fillStyle=color;
   ctx.beginPath();
   points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
   ctx.closePath();
   ctx.fill();
 }
 // Legs and shoes share the seated hip anchor. In the back view the thighs turn under the table.
 ctx.save();ctx.scale(height/108,height/108);
 for(const side of [-1,1]){
   const hip=[side*8,-44],knee=[side*(profile?7:13)+(profile?21:0),rear?-35:-28];
   const toe=[side*(profile?8:12)+(profile?24:0),rear?-18:-5];
   line([hip,knee,toe],side===-1?'#252737':'#35374a',rear?9:10.4);
   line([[hip[0]-1,hip[1]],[knee[0]-2,knee[1]],[toe[0]-2,toe[1]-1]],'#44475d',2.4);
   oval(toe[0]+(profile?2:0),toe[1]+1,rear?5.3:6.4,3.8,'#23232c');
   box(toe[0]-4,toe[1]+3,8.5,1.3,'#69615d');
 }
 ctx.restore();
 if(rear&&pose)drawSippingArm(artwork,height,drink,pose,handGesture);
 const upper=()=>{
   ctx.save();
   if(pose)ctx.transform(...pose.lean);
   ctx.scale(height/108,height/108);
   const shift=profile?-4:0;
   for(const side of [-1,1]){
     if(pose&&side===near)continue;
     const shoulder=[shift+side*12,-76],elbow=[shift+side*16,-56];
     const hand=rear?[side*14,-48]:[side*13+(profile?16:0),-45];
     line([shoulder,elbow,hand],shirtOff?skin[0]:shirt[0],8.3);
     line([shoulder,elbow,hand],shirtOff?skin[1]:shirt[1],5.8);
     oval(hand[0],hand[1],3.7,2.9,skin[1]);
   }
   bodyPath([[shift-14,-76],[shift-9,-80],[shift+8,-80],[shift+14,-74],
     [shift+12,-65],[shift+11,-47],[12,-42],[-12,-42],[shift-12,-48],[shift-13,-63]],shirt[0]);
   bodyPath([[shift-12,-75],[shift-7,-79],[shift+8,-78],[shift+12,-73],
     [shift+9,-58],[shift+8,-47],[10,-44],[-9,-44],[shift-10,-49]],shirt[1]);
   if(rear){
     // Short, tapered sides and a visible nape preserve the outline of his real sprite.
     bodyPath([[-9,-84],[-8,-95],[-6,-101],[-1,-104],[5,-102],[8,-98],[9,-88],[7,-83],[5,-80],[-5,-80]],'#50382c');
     bodyPath([[-8,-89],[-7,-97],[-4,-101],[1,-102],[6,-100],[8,-94],[7,-89],[3,-91],[-1,-89],[-5,-90]],'#78604a');
     box(-7,-88,2,5,'#a16c50');box(7,-88,2,4,'#a16c50');
     box(-4,-84,8,7,'#ab7757');
     bodyPath([[-8,-80],[-4,-82],[0,-78],[5,-82],[9,-80],[6,-76],[-6,-76]],shirt[2]);
     line([[-10,-69],[-9,-55],[-10,-47]],shirt[2],1.2);
     line([[9,-70],[8,-53],[9,-47]],shirt[0],1.4);
   }else{
     const sw=art.naturalWidth,sh=art.naturalHeight;
     ctx.drawImage(art,0,0,sw,30,shift-18,-108,36,108*30/sh);
     if(!shirtOff){
       line([[shift,-78],[shift+3,-69],[2,-47]],shirt[2],1.4);
       for(let row=0;row<4;row++)box(shift+1+row*.55,-69+row*5,1,1,'#a2a3ab');
     }else{
       line([[shift-7,-77],[shift,-73],[shift+7,-77]],'#beb3a7',1.8);
     }
   }
   ctx.restore();
 };
 if(slump)slumpUpperBody(height,hipY,slump,upper);
 else upper();
 if(!rear&&pose)drawSippingArm(artwork,height,drink,pose,handGesture);
 if(changingNow&&changing>0&&pose){
   const [x,y]=pose.hand;
   ctx.save();
   ctx.translate(x,y);
   ctx.rotate((rear?-1:1)*.45);
   const width=height*.19;
   box(-width/2,-width*.30,width,width*.50,'#374c71');
   box(-width/2,-width*.30,width,1,'#607aa3');
   ctx.restore();
 }
}
