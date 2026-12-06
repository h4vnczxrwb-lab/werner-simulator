'use strict';

const detailView=document.querySelector('#dorf-detail');
const detailNode=id=>document.querySelector('#detail-'+id);
const outdoorDetails=new Set(['pfosten','bank','griff','auspuff','tafel','gravur','schubkarre','leos-balkon','baumkeil','baumkranz','hintermauer']);
let detailAnimation=null;
function openDorfDetail(scene,title,description){
 if(detailAnimation)detailAnimation.cancel();
 detailView.dataset.scene=scene;
 detailView.classList.remove('moving','swept','driving','kastanienlachen');
 detailNode('title').textContent=title;
 detailNode('line').textContent=description;
 const terrace=scene==='puppenstuhl'||scene==='strohspur';
 detailNode('terrace').hidden=!terrace;
 detailNode('image').hidden=terrace;
 if(!terrace){
   const image=scene==='klaus'?'sportplatz-rimhorn.webp':'blick-'+scene+'.webp';
   const version=scene==='gravur'?'?v=454':scene==='hintermauer'?'?v=453':'';
   detailNode('image').src='./'+image+version;
 }
 const outdoors=outdoorDetails.has(scene)||scene.startsWith('kastanie-');
 paintVillageSeasonOverlay(detailNode('image'),detailNode('season-art'),scene==='klaus'?'pitch':outdoors?'detail':null,
   ()=>detailView.dataset.scene===scene);
 for(const id of ['prop','motion','hand','dials'])detailNode(id).hidden=true;
 for(const id of ['spot','action','extra-spot','extra-action']){
   const button=detailNode(id);
   button.hidden=true;
   button.onclick=null;
 }
 if(!detailView.open)detailView.showModal();
 if(terrace)paintPuppetCloseup(scene);
}
function detailProp(file,left,top,width){
 const prop=detailNode('prop');
 prop.src='./'+file;
 Object.assign(prop.style,{left:left+'%',top:top+'%',width:width+'%'});
 prop.hidden=false;
}
function detailAction(text,box,action,second=false){
 const prefix=second?'extra-':'';
 const button=detailNode(prefix+'action'),spot=detailNode(prefix+'spot');
 button.hidden=spot.hidden=false;
 button.textContent=text;
 spot.setAttribute('aria-label',text);
 Object.assign(spot.style,{left:box[0]+'%',top:box[1]+'%',width:box[2]+'%',height:box[3]+'%'});
 spot.onclick=button.onclick=action;
}
function detailMotion(scene){
 const motion=detailNode('motion');
 motion.src='./blick-'+scene+'-bewegt.webp';
 motion.hidden=false;
 motion.animate([{opacity:0},{opacity:1},{opacity:0}],{duration:420});
}
function inspectSportLock(){
 dismissSportShout();
 openDorfDetail('griff','Der Griff am Garagentor','Die Farbe ist vom Griff gescheuert. Gleich darunter sitzt das Schlüsselloch.');
 detailAction(ledger.asbach.phase?'Aufschließen und öffnen':'Den Griff drücken',[18,20,52,63],()=>{
   detailMotion('griff');
   playRoomSound('blick-riegel.wav',0,.46);
   if(ledger.asbach.phase){detailView.close();openSportGarage();return;}
   detailNode('line').textContent='Klack. Der Griff gibt ein Stück nach, aber der Riegel hält.';
 });
}
function inspectSportGoalpost(){
 dismissSportShout();
 const hasKey=!ledger.asbach.phase&&sportGarageQuestOpen();
 openDorfDetail('pfosten','Unten am linken Torpfosten',hasKey?'Zwischen zwei Grashalmen blitzt etwas auf.':'Die weiße Farbe blättert ab. Am Netzhaken hängt ein Büschel Gras.');
 if(!hasKey)return;
 detailView.classList.add('glint');
 detailAction('Gras beiseiteschieben',[34,60,35,34],()=>{
   detailView.classList.remove('glint');
   detailNode('hand').hidden=false;
   detailView.classList.add('swept');
   detailProp('sportheim-garagenschluessel.png',39,64,19);
   detailNode('line').textContent='Unter dem Gras liegt der Garagenschlüssel.';
   detailAction('Schlüssel einstecken',[34,58,34,41],()=>{
     if(!sportGarageQuestOpen()||ledger.asbach.phase)return;
     ledger.asbach.phase='schluessel';storeLedger();
     detailView.close();visitFootballPitch(false);
     showVillageItem('sportheim-garagenschluessel.png','Garagenschlüssel vom Sportheim');
   });
 });
}
function inspectSportBench(){
 openDorfDetail('bank','Die Bank am Spielfeldrand','Zwischen den verwitterten Brettern klafft eine schmale Ritze.');

}
function inspectMower(){
 dismissSportShout();
 openDorfDetail('klaus','Stanges Klaus auf dem Aufsitzmäher','Klaus sitzt mit dem Rücken zu dir. Hinter den breiten Reifen zieht sich ein heller Streifen durchs Gras.');
 detailProp('blick-aufsitzmaeher.webp',21,49,26);
 function drive(){
   if(detailAnimation)detailAnimation.cancel();
   const prop=detailNode('prop');
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
   detailView.classList.add('driving');
   detailAnimation=prop.animate([{transform:'translate(0,0) scale(1)'},{transform:'translate(54%,-7%) scale(.91)',offset:.52},{transform:'translate(112%,-17%) scale(.79)'}],{duration:reduced?1:6800,easing:'ease-in-out',fill:'forwards'});
   playRoomSound('blick-fahrt.wav',0,.3);
   detailNode('line').textContent='Stanges Klaus gröhlt über den Platz: „Aaaaah! Ihr Kerle! Ich komm auch bald!“';
   detailAction('Den Motor noch mal anlassen',[28,45,40,42],()=>{
     playRoomSound('blick-motor.wav',0,.48);
     detailNode('line').textContent='Der Motor hustet. Klaus ruft: „Die aan Bahn hab ich heut früh gemacht. Seitdem reparier ich.“';
     detailAction('Klaus noch einmal fahren sehen',[25,42,49,45],drive);
   });
 }
 drive();
}
function inspectExhaust(){
 const hot=haschertMofaHeat(performance.now()/1000)>.16;
 openDorfDetail('auspuff','Hascherts Auspuff',hot?'Am verrußten Rohr knistert das heiße Metall.':'Der Auspuff ist abgekühlt. Unter der Chromkante sitzt eine dicke Rußspur.');
 if(hot)playRoomSound('blick-knistern.wav',0,.29);
 ledger.stories.haschertMofaSeen=true;storeLedger();
}
function inspectFireBoard(){
 openDorfDetail('tafel','Der Schaukasten am Feuerwehrhaus','Neben dem alten Mannschaftsfoto hängt ein handgeschriebener Zettel.');
 detailAction('Fundzettel lesen',[53,14,40,67],()=>{
   ledger.stories.fireBoardRead=true;storeLedger();
   detailNode('line').textContent='„Wer den Geldbeutel vermisst: bei den Jugendhelmen gucken.“';
   detailAction('Beim Jugendwart klingeln',[53,14,40,67],()=>{detailView.close();ringAtFireStation();});
 });
}
function inspectBenchCarving(){
 openDorfDetail('gravur','Die Sitzfläche der Hofbank','Im Holz der Sitzfläche steht eingeritzt: „Grünewald war hier“. Frag Werner nach der Geschichte von der Bank.');
 ledger.stories.yardCarvingSeen=true;storeLedger();
 if(erwinOpenerStage()==='suchen')detailAction('Unter der Bank nachsehen',[12,60,74,38],()=>{
   detailView.close();
   findErwinOpener();
 });
}
function inspectKitchenHatch(){
 const key=evening.order?.key;
 const meal=drinks[key&&kitchenOrder(key)?key:'kochkaesschnitzel'];
 openDorfDetail('kueche','Durch Lissys Küchendurchreiche','Lissy wischt einen Teller trocken. Auf der Durchreiche steht '+meal.name+'.');
 detailProp(meal.art,48,64,31);
 if(pubEveningOpen()&&!personAsleep('Lissy'))detailAction('Mit Lissy sprechen',[37,11,45,63],()=>{
   detailView.close();
   talkToLissy();
 });
 detailMotion('kueche');
}
detailNode('close').onclick=()=>detailView.close();
detailView.addEventListener('close',()=>{
 detailAnimation?.cancel();
 detailView.classList.remove('glint');
});

function inspectYardBarrow(){
 openDorfDetail('schubkarre','Die Schubkarre im Hof','Die Mulde hat auf einer Seite eine ordentliche Delle. Das Holz am Griff ist ganz blank.');
 detailAction('Das Shirt in der Mulde ansehen',[16,18,62,60],()=>{
   openDorfDetail('kerbshirt','Marios Kerb-Shirt','Aha, das Shirt scheint Mario zu gehören. „Rimmener Kerb 1994“ steht drauf und darunter sein Name. Es ist ganz schön mitgenommen.');
   ledger.stories.marioShirtRead=true;storeLedger();
 });
}
document.querySelector('#barrow-lift').onclick=()=>{
 playRoomSound('schubkarrenrad.wav',0,.38);
 detailNode('line').textContent='Das Rad quietscht. In der Mulde liegt ein zerknittertes Kerb-Shirt.';
};
function inspectYouthHelmets(){
 openDorfDetail('helmregal','Bei den Jugendhelmen','Unter dem Handschuh schaut eine Ecke braunes Leder hervor.');
 detailAction('Handschuh beiseiteschieben',[45,40,52,56],()=>{
   openDorfDetail('helmfund','Unter dem Handschuh','Mein Geldbeutel! Da liegt er ja.');
   detailAction('Geldbeutel einstecken',[42,36,55,61],()=>{detailView.close();collectFireStationWallet();});
 });
}
function inspectLeoPennant(){
 if(keepsakeStage('wimpel')!=='erledigt')return;
 openDorfDetail('leos-balkon','Leos Köln-Wimpel','Am Balkongeländer hängt jetzt der rot-weiße Wimpel aus der Trikotkiste.');
 detailProp('wimpel-koeln.png',68,39,9);
 const prop=detailNode('prop');
 prop.style.transformOrigin='center top';
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
   prop.animate([{transform:'rotate(0)'},{transform:'rotate(8deg) scaleX(.1)'},{transform:'rotate(-3deg) scaleX(.85)'},{transform:'rotate(0)'}],{duration:1900});
}
document.querySelector('#leo-window-pennant').onclick=inspectLeoPennant;
function wageEnvelopeVisible(){
 return ledger.day===1&&ledger.stories.wageUntil>evening.minutes;
}
function inspectHolgerWage(){
 if(!wageEnvelopeVisible())return;
 openDorfDetail('lohn','Holgers erste Lohntüte','„Für de Führerschein“ steht auf der Lasche. Daneben ein paar frische Bierstriche.');
 if(playerName()!=='Holger'&&holgerAtTable(performance.now()/1000))
   detailAction('Holger auf die Bierstriche ansprechen',[31,33,65,57],()=>{
     detailView.close();speak('Holger','Ei, nächste Woch spar ich!',locationActions);
   });
}

