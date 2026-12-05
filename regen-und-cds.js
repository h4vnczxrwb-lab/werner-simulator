'use strict';

let pubRain=null;
let rainVisited=false;
let cdSkip=null;
let cdSkipPlayed=false;

function resetRainAndCd(){
 pubRain=null;rainVisited=false;cdSkip=null;cdSkipPlayed=false;
}
function isRainEvening(day){return villageSeason(day)!=='Winter'&&day%5===3;}
function advancePubRain(t){
 if(pubRain){
   if(t>=pubRain.until)pubRain=null;
   return;
 }
 if(rainVisited||!isRainEvening(ledger.day)||t-streetSince<7||frontDoorAt!==null)return;
 const inFront=streetActors.filter(guest=>t>=guest.begin&&t<guest.end&&!Object.hasOwn(cornerNames,guest.name)).slice(-4);
 if(inFront.length<2)return;
 rainVisited=true;
 const umbrella=inFront.find(guest=>guest.pause)??inFront[0];
 pubRain={until:t+10,umbrella:umbrella.name,scolded:false};
 for(const [index,guest] of inFront.entries()){
   const standing=guest.pause&&t>=guest.pauseAt&&t<guest.resumeAt;
   const returning=guest.pause&&t>=guest.resumeAt;
   const pos=standing?guest.at:returning?along(guest.finish,(t-guest.resumeAt)/guest.finish.duration):
     along(guest.path,(t-guest.begin)/guest.path.duration);
   const path=walkPlan([pos,[134+index*4,283],[92,274],nodes.frontDoor],93-index*7);
   guest.path=path;
   guest.begin=t;
   guest.end=t+path.duration;
   guest.pause=false;
   guest.greeted=true;
   guest.fromRight=true;
   if(!streetReturn)streetArrivals.set(guest.name,guest.end);
 }
 if(!state.trail.length&&!state.freeTarget)showSceneAside(inFront.at(-1).name,'Jetzt schüttet’s! Rück ein Stück rüber unter den Schirm.',5);
}
function rainAtFoyer(){
 if(!pubRain||pubRain.scolded)return;
 pubRain.scolded=true;
 showPubRemark('Lissy','Klapp den Schirm da draußen zu! Hier drin ist schon nass genug.',performance.now()/1000,6);
}
function drawPubRain(t){
 if(!pubRain||t>=pubRain.until)return;
 for(let i=0;i<28;i++){
   const x=(i*67+Math.floor(t*58))%448;
   const y=(i*89+Math.floor(t*157))%318;
   line([[x,y],[x-3,y+9]],'#b4c3ce88');
 }
}
function drawUmbrella(name,x,y,t){
 if(pubRain?.umbrella!==name||t>=pubRain.until)return;
 oval(x,y-38,15,4,'#352f42');
 oval(x,y-39,12,3,'#635771');
 line([[x,y-38],[x,y-27]],'#554035');
}
function advanceCdSkip(t){
 if(cdSkip&&(!stereo.on||stereo.track!==cdSkip.track||stereo.songUntil===Infinity)){
   cdSkip=null;refreshLocationMenu();
 }
 if(cdSkip){
   if(t>=cdSkip.until)fixCdSkip(false);
   return;
 }
 if(cdSkipPlayed||ledger.day%3===0||!stereo.on||!Number.isFinite(stereo.songUntil)||stereo.step<10||
   state.room!=='ground'||evening.minutes<22*60+9||evening.minutes>=lastCallFor()||dartFocus()||wernerStory||tapGame)return;
 cdSkipPlayed=true;
 cdSkip={track:stereo.track,step:stereo.step-1,until:t+20};
 const guest=cardGroup('regulars')[0]??host();
 showPubRemark(guest,'Die CD springt! Na-na-na … na-na-na … das können wir auch.',t,6);
 refreshLocationMenu();
}
function cdSkipMenu(){
 if(!cdSkip||!readyAt('stools'))return;
 speak(host(),'Die CD hängt. Soll ich weiterschalten oder probierst du’s noch mal?',[
   ['Einen Titel weiterschalten',()=>fixCdSkip(true)],
   ['CD am T-Shirt abwischen',()=>fixCdSkip(false)],
 ]);
 actionsMenu.open=true;
}
function fixCdSkip(skip){
 const jam=cdSkip;
 if(!jam)return;
 cdSkip=null;
 if(stereo.on&&evening.minutes<closingTimeFor()){
   startStereo(performance.now()/1000,skip?(jam.track+1)%danceTracks.length:jam.track);
 }
 if(readyAt('stools'))speak(playerName(),skip?'Nächster Titel. Jetzt läuft’s wieder.':'Einmal drübergewischt. Jetzt läuft sie wieder.',locationActions);
}
