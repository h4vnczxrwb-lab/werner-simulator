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
 if(!glassIsHeld(age))atActorDepth(canvas.height,()=>drinkSprite('beer',gx,gy,age<glassGripAt?1:.08));
 return age<sipDuration&&!personAsleep('Michael',t)?glassSip('beer',age,[gx-x,gy-y],1,.08):null;
}
function talkMichael(){
 const options=[['Über Computerspiele reden',()=>speak('Michael','Am Wonder Boy probier ich nachher noch ’ne Runde.',locationActions)]];
 if(playerName()==='Tim')options.unshift(['Film raten',()=>startMichaelFilm(performance.now()/1000)]);
 speak('Michael','Na, mein Bruder Peti war eben noch hier.',options);
}
