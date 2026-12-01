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

const michaelSeatLandmarks={
 rear:{head:0,shoulder:[-12,-75],mouth:[-7,-91],rest:[-14,-49],elbow:[-15,-59]},
 front:{head:0,shoulder:[12,-75],mouth:[1,-91],rest:[14,-46],elbow:[15,-58]},
 profile:{head:-3,shoulder:[-12,-75],mouth:[0,-91],rest:[6,-46],elbow:[-10,-57]},
};
const michaelShirts={
 blue:['#242e4d','#3c507c','#5a719d'],
 white:['#928579','#d4cbbd','#e9dfd1'],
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
 for(let y=18;y<55;y++)for(let x=0;x<outfit.width;x++){
   const i=(y*outfit.width+x)*4;
   if(pixels[i+3]<120||pixels[i+2]<pixels[i]+10)continue;
   const shade=Math.round((pixels[i]+pixels[i+1]+pixels[i+2])/10);
   const sleeve=y>34&&(x<9||x>outfit.width-9);
   pixels.set(sleeve?[124+shade,71+shade,52+shade]:[178+shade,169+shade,157+shade],i);
 }
 paint.putImageData(frame,0,0);
 Object.assign(outfit,{complete:true,naturalWidth:outfit.width,naturalHeight:outfit.height});
 michaelUndershirtArt=outfit;
 return outfit;
}

function drawMichaelSeat(art,height,seat,arm,t,facing,slump=0){
 const view=sipView(seat,height,facing);
 const rear=view.face==='rear',profile=view.face==='profile';
 const bones=michaelSeatLandmarks[view.face];
 const unit=height/108;
 const hip=-108*(1-torsoFraction);
 const scale=point=>point.map(value=>value*unit);
 const skin=friendRig.Michael.skin;
 if(personAlcohol('Michael',t)>=shirtLevel&&michaelJacketAt===null&&!arm?.drink&&!slump)michaelJacketAt=t;
 const changing=limit((t-(michaelJacketAt??-Infinity))/friendShirtDuration);
 const undershirt=michaelJacketAt!==null&&changing>.53;
 const shirt=undershirt?michaelShirts.white:michaelShirts.blue;
 const changingNow=michaelJacketAt!==null&&changing<1&&!slump;
 const drink=changingNow?null:arm?.drink;
 const gesture=changingNow?{target:'head',lift:smooth(changing/.51)*(1-smooth((changing-.58)/.42))}:arm?.seatGesture;
 const pose=drink||gesture?sipArmPose(drink??{age:0,spot:[0,0],held:false},height,
   {...view,armSide:bones.shoulder[0]<0?-1:1,shoulder:scale(bones.shoulder),rest:scale(bones.rest)},scale(bones.mouth),gesture):null;
 const artwork={skin,jointed:true,armScale:.077,sleeve:shirt,sleeveLength:undershirt?.48:1.88};
 const poly=(points,color)=>{
   ctx.fillStyle=color;
   ctx.beginPath();
   points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
   ctx.closePath();
   ctx.fill();
 };

 ctx.save();
 ctx.scale(unit,unit);
 for(const side of [-1,1]){
   const x=side*7,kx=profile?19+side*5:side*12;
   const ky=rear?-39:-28,fx=profile?kx-2:kx,fy=rear?-13:-4;
   if(!rear)poly([[x-6,hip-4],[x+6,hip-4],[kx+6,ky-4],[kx+5,ky+4],[kx-5,ky+5],[x-6,hip+5]],side<0?'#282a3e':'#33374f');
   line([[kx,ky],[fx,fy]],side<0?'#27293c':'#33374c',rear?7.5:9);
   line([[kx-2,ky+1],[fx-2,fy-2]],'#474c65',1.8);
   oval(fx+(profile?2:0),fy,profile?6.6:5.1,3.8,'#20212b');
   line([[fx-4,fy+2.5],[fx+(profile?7:4),fy+2.5]],'#585659',1.2);
 }
 poly([[-12,hip-5],[12,hip-5],[11,hip+4],[-11,hip+4]],'#272a3b');
 ctx.restore();

 const idleArm=(shoulder,elbow,hand)=>{
   drawSippingArm(artwork,height,null,{shoulder:scale(shoulder),elbow:scale(elbow),hand:scale(hand)});
 };
 const upper=()=>{
   ctx.save();
   if(pose)ctx.transform(...pose.lean);
   idleArm([-bones.shoulder[0]*.82,-74],[-bones.elbow[0]*.78,-58],[-bones.rest[0]*.91,-47]);
   if(!pose&&rear)idleArm(bones.shoulder,bones.elbow,bones.rest);
   ctx.scale(unit,unit);
   const shift=bones.head;
   poly([[shift-13,-76],[shift-7,-81],[shift+7,-81],[shift+13,-75],
     [11,-60],[11,hip+2],[-11,hip+2],[-12,-59]],shirt[0]);
   poly([[shift-10,-75],[shift-5,-79],[shift+6,-79],[shift+11,-74],
     [9,-59],[9,hip],[-8,hip],[-10,-60]],shirt[1]);
   line([[shift-9,-72],[-8,-59],[-8,hip-4]],shirt[2],1.4);
   poly([[shift-4,-89],[shift+5,-89],[shift+4,-80],[shift,-77],[shift-4,-80]],skin[1]);
   if(rear){
     poly([[-7,-87],[-9,-94],[-8,-101],[-4,-105],[2,-107],[7,-103],[8,-98],[8,-91],[6,-87],[3,-85],[-3,-85]],'#594333');
     poly([[-7,-95],[-6,-101],[-3,-104],[2,-105],[6,-101],[6,-94],[1,-96],[-3,-93]],'#80664d');
     box(-4,-88,8,5,'#aa785a');
     line([[-7,-80],[0,-78],[7,-80]],shirt[2],1.3);
   }else{
     // Only sample the original face and hair. Shirt pixels stay in the clothing layer.
     ctx.save();
     ctx.beginPath();
     [[shift-9,-108],[shift+10,-108],[shift+10,-93],[shift+6,-88],
       [shift+2,-86],[shift-4,-87],[shift-8,-92]].forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
     ctx.closePath();
     ctx.clip();
     ctx.drawImage(art,10,0,20,22,shift-10,-108,20,22);
     ctx.restore();
     if(!undershirt){
       line([[shift,-78],[shift+2,-69],[2,hip-2]],shirt[2],1.2);
       for(let row=0;row<4;row++)box(shift+1+row*.36,-68+row*5,1,1,'#8997b3');
     }else line([[shift-6,-79],[shift,-76],[shift+6,-79]],shirt[2],1.3);
   }
   ctx.restore();
   if(!pose&&!rear)idleArm(bones.shoulder,bones.elbow,bones.rest);
 };
 if(rear&&pose)drawSippingArm(artwork,height,drink,pose,gesture);
 if(slump)slumpUpperBody(height,hip*unit,slump,upper);
 else upper();
 if(!rear&&pose)drawSippingArm(artwork,height,drink,pose,gesture);
 if(changingNow&&pose&&gesture.lift>.15){
   const [x,y]=pose.hand;
   ctx.save();
   ctx.translate(x,y);
   ctx.rotate((rear?-1:1)*.45);
   const width=height*.17;
   box(-width/2,-width*.30,width,width*.50,michaelShirts.blue[1]);
   box(-width/2,-width*.30,width,1,michaelShirts.blue[2]);
   ctx.restore();
 }
}
