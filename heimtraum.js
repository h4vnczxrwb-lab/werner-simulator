'use strict';

const homeDream=document.querySelector('#home-dream');
const summaryContinue=document.querySelector('#show-evening-dream');
const replayFinale=document.querySelector('#replay-rigel-finale');
const dreamContinue=document.querySelector('#dream-continue');
const dreamLength=9600;
const dreamReproaches=[
 'Mama: Du solltest gestern ein Bier trinken und heimkommen. Was ist daraus geworden?',
 'Papa: Wenn du schon so spät heimkommst, trampel wenigstens nicht die ganze Treppe wach.',
 'Mama: Erst mal ein Glas Wasser. Und heute trinkst du langsamer, hörst du?',
 'Papa: Wenn Lissy Feierabend sagt, ist Feierabend. Dann gehst du heim.',
 'Mama: Du hast im Schlaf noch „Ein Bier!“ gemurmelt. Heute machst du mal früher Schluss.',
 'Papa: Irgendwann ist es auch mal genug. Dafür musst du nicht erst vom Stuhl kippen.',
 'Mama: Du musst nicht jede Runde mittrinken, nur weil die anderen noch sitzen bleiben.',
 'Papa: Erst was essen, zwischendurch Wasser trinken und dann rechtzeitig heim. Das kriegst du hin.',
 'Mama: Du warst die halbe Nacht unruhig. Lass es heute beim Werner etwas ruhiger angehen.',
];
let dreamTimer=null;
const dreamLampTimers=[];
const dreamLampHits=[{delay:3250,spot:1},{delay:3710,spot:2},{delay:4170,spot:1}];

const homeDreams=[
 {title:'Die letzte Runde',guest:'Hogan',setting:'pub',light:'#83513e',frames:[
   [0,'Werner stellt drei Bier hin.'],[1,'Hogan zählt vier.'],['tray','Lissy räumt schon ab.']]},
 {title:'Das Fass rollt bergauf',guest:'Toady',setting:'pub',light:'#906041',frames:[
   ['fass','Werner legt ein Fass auf die Seite. Es rollt von allein zur Theke.'],
   ['fass','Toady hält es auf. Jetzt rollt der ganze Tresen weiter.'],[0,'Lissy stellt drei Gläser hin. Der Tresen bleibt stehen.']]},
 {title:'Die Saufmaschine läuft über',guest:'Holger',setting:'spill',light:'#615074',frames:[
   [2,'Werner steckt noch einen Strohhalm rein.'],[3,'Holger will den letzten Schluck.'],['tray','Lissy wischt die ganze Runde weg.']]},
 {title:'Ein Stich zu viel',guest:'Elleg',setting:'cards',light:'#446268',frames:[
   [4,'Werner teilt dieselben Karten noch mal aus.'],[5,'Elleg spielt im Halbschlaf ein Ass.'],[4,'Lissy deckt den falschen Stapel auf.']]},
 {title:'Die Lampe scheppert',guest:'Holger',setting:'lamp',light:'#88523b',frames:[
   ['room','Werner reicht dir quer über den Tresen den Kochlöffel.'],
   ['lamp','Holger: Komm, gib dem Ding noch eine!'],
   ['lamp','Lissy zählt die Dellen. Die Runde will Zugabe.']]},
 {title:'Ein Sack Stiele',guest:'Toady',setting:'pub',light:'#80554c',frames:[
   [6,'Werner bringt Peperoni.'],[6,'Toady isst den Stiel mit.'],['tray','Lissy bringt den ganzen Sack.']]},
 {title:'Die Kasse klingelt',guest:'Michael',setting:'till',light:'#947144',frames:[
   ['cash','Werner zählt das Kleingeld.'],[1,'Michael legt noch zehn Pfennig dazu.'],['cash','Lissy findet den Deckel unter der Kasse.']]},
 {title:'Regen vor der Tür',guest:'Raymundo',setting:'rain',light:'#40546e',frames:[
   [1,'Werner schaut zum Fenster raus.'],['room','Raymundo wartet, bis der Regen nachlässt.'],['tray','Lissy holt das Tablett von draußen rein.']]},
 {title:'Die Eierpfanne wandert',guest:'Kai',setting:'pub',light:'#76596b',frames:[
   [7,'Werner stellt die heiße Pfanne in die Mitte.'],[6,'Kai schiebt seinen Teller zur Seite.'],[7,'Lissy findet das letzte Ei.']]},
 {title:'Licht aus',guest:'Idde',setting:'closing',light:'#403143',frames:[
   ['room','Werner löscht das Licht am Stammtisch.'],[0,'Idde sucht sein letztes Glas.'],['cash','Lissy macht die Kasse zu.']]},
 {title:'Der falsche Deckel',guest:'Manu',setting:'till',light:'#765d42',frames:[
   ['cash','Werner hält drei Deckel hoch.'],[4,'Manu zählt die Striche auf seinem nach.'],[0,'Lissy zeigt auf die längst bezahlte Runde.']]},
 {title:'Schnitzel nach Küchenschluss',guest:'Patrick',setting:'closing',light:'#744e53',frames:[
   ['room','Werner hat die Küche schon zugemacht.'],[6,'Patrick riecht trotzdem Schnitzel.'],['tray','Lissy stellt das letzte auf den Tisch.']]},
 {title:'Flipper ohne Ende',guest:'Michael',setting:'till',light:'#5e597f',frames:[
   ['fuenfer','Werner legt fünf Mark auf den Flipper.'],
   ['fuenfer','Michael schießt die Kugel ab. Jetzt leuchten alle Fenster im Dorf.'],
   ['room','Lissy wartet an der Tür. Die Kugel ist noch unterwegs.']]},
 {title:'Ellegs Krönung',guest:'Elleg',setting:'closing',light:'#58445e',frames:[
   ['krone','Werner stellt eine Strohhalmkrone auf den Tisch.'],
   ['krone','Elleg schläft weiter. Die Krone wandert von selbst auf seinen Kopf.'],
   ['tray','Lissy trägt das Tablett vorbei. Die ganze Runde verbeugt sich.']]},
 {title:'Die fliegende Bratwurst',guest:'Holger',setting:'pub',light:'#9c5443',frames:[
   ['bratwurst','Werner dreht die erste Wurst um. Die zweite hebt ab.'],
   ['bratwurst','Holger hält das Brötchen nach oben. Die Wurst zieht noch eine Runde.'],
   ['bratwurst','Lissy erwischt sie mit dem Senf. Die Wurst landet punktgenau.']]},
 {title:'Das Mofa am Stammtisch',guest:'Holger',setting:'rain',light:'#526068',frames:[
   ['mofa','Werner macht die Tür auf. Das Mofa steht schon drin.'],
   ['mofa','Haschert setzt sich. Das Mofa bekommt seinen eigenen Stuhl.'],
   ['tray','Lissy stellt ein Glas davor. Der Motor verstummt.']]},
 {title:'Die Kerbpuppe wacht',guest:'Kai',setting:'closing',light:'#674253',frames:[
   ['puppe','Werner schaut nach der Kerbpuppe. Sie sitzt auf seiner Bank.'],
   ['puppe','Kai hält draußen Wache. Die Puppe winkt ihm durchs Fenster.'],
   ['puppe','Lissy reicht ihr einen Deckel. Die Puppe macht selbst den Strich.']]},
 {title:'Der Fernseher zapft',guest:'Idde',setting:'spill',light:'#5b5379',frames:[
   ['fernseher','Werner schaltet den Fernseher ein. Der Goldbach rauscht im Bild.'],
   ['fernseher','Idde hält ein Glas an den Bildschirm. Es wird tatsächlich voll.'],
   ['tray','Lissy bringt ein Tablett. Plötzlich sitzen alle vor dem Fernseher.']]},

];
const dreamPropArt={
 tray:{image:'werner-tablett.png',size:'100% 300%',position:'0 0'},
 cash:{image:'werner-kasse-muenze.png',size:'contain',position:'center'},
 room:{image:'room.png',size:'contain',position:'center'},
 fass:{image:'elkes-bierfass.png'},
 fuenfer:{image:'fuenf-mark.png'},
 krone:{image:'elleg-strohhalmkrone.png'},
 bratwurst:{image:'bratwurst-im-broetchen.png'},
 mofa:{image:'haschert-mofa.png'},
 puppe:{image:'kerbpuppe.png'},
 fernseher:{image:'werner-fernseher-kommode.png'},
};

const dreamGameProps=[
 [['beer',17,30,4],['beer',42,22,5],['beer',68,35,3]],
 [['massbier',18,28,4],['bananenweizen',57,31,3]],
 [['machine',38,48,2.1,'beer'],['beer',17,44,2.2],['beer',71,45,2]],
 [['machine',39,52,2.1,'asbach'],['asbach',22,50,2],['asbach',67,51,2]],
 null,null,
 [['schnitzel',28,29,4.2],['pepper',61,50,2.4]],
 [['chicken',15,32,4],['eggs',55,47,1.8]],
];
const dreamGameImages=new Map();

function dreamGameImage(prop){
 if(dreamGameImages.has(prop))return dreamGameImages.get(prop);
 const image=document.createElement('canvas');
 image.width=96;
 image.height=72;
 const paint=image.getContext('2d');
 const pixels=ctx.getImageData(0,0,image.width,image.height);
 ctx.save();
 try{
   ctx.resetTransform();
   ctx.clearRect(0,0,image.width,image.height);
   for(const [key,x,y,scale,fill] of dreamGameProps[prop]){
     ctx.save();
     try{
       ctx.translate(x,y);
       ctx.scale(scale,scale);
       drinkSprite(key,0,0,1,false,fill);
     }finally{ctx.restore();}
   }
   paint.drawImage(ctx.canvas,0,0,image.width,image.height,0,0,image.width,image.height);
 }finally{
   ctx.putImageData(pixels,0,0);
   ctx.restore();
 }
 const url=image.toDataURL();
 dreamGameImages.set(prop,url);
 return url;
}
function setDreamProp(element,prop,index){
 element.replaceChildren();
 element.dataset.prop=prop;
 const art=dreamPropArt[prop];
 element.style.backgroundImage='none';
 if(prop==='lamp'){
   const lamp=document.createElement('canvas');
   lamp.width=260;
   lamp.height=400;
   const dents=[0,0,0,0,0,0];
   if(index===2)for(const {spot} of dreamLampHits)dents[spot]++;
   const render=()=>drawDreamLamp(lamp,dents);
   if(pubLampArt.complete)render();
   else pubLampArt.addEventListener('load',render,{once:true});
   const spoon=document.createElement('b');
   spoon.className='dream-spoon';
   element.append(lamp,spoon);
 }else if(prop===4||prop===5){
   const cards=prop===4?['A ♥','K ♠','10 ♦']:['7 ♣','A ♦','J ♥'];
   for(const value of cards){
     const card=document.createElement('span');
     card.textContent=value;
     element.append(card);
   }
 }else{
   const path='./'+art?.image;
   const url=art?(typeof standaloneAsset==='function'?standaloneAsset(path):path):dreamGameImage(prop);
   element.style.backgroundImage='url("'+url+'")';
   element.style.backgroundSize=art?.size??'contain';
   element.style.backgroundPosition=art?.position??'center';
 }
}

function dreamNight(day){
 const night=Math.max(0,day-1);
 return {dream:homeDreams[night%homeDreams.length],reproach:dreamReproaches[night%dreamReproaches.length]};
}
function prepareDreamStage(stage,{guest,setting,light,frames}){
 stage.dataset.setting=setting;
 stage.style.setProperty('--dream-light',light);
 for(const [index,frame] of stage.querySelectorAll('.dream-frame').entries()){
   const [prop,caption]=frames[index];
   setDreamProp(frame.querySelector('.dream-prop'),prop,index);
   frame.querySelector('.dream-caption').textContent=caption;
 }
 stage.querySelector('.dream-guest').src='./'+guest.toLowerCase()+'-portrait.png';
 stage.setAttribute('aria-label',frames.map(([,caption])=>caption).join(' ')+' Schwipsblasen steigen auf. Lissy: Wännäää! Barbie Girl huscht durchs Bild.');
}

function prepareHomeDream(dream){
 homeDream.querySelector('#dream-heading').textContent='Im Traum · '+dream.title;
 prepareDreamStage(homeDream.querySelector('.dream-stage'),dream);
}

function startHomeDream(){
 if(haschertFuelWaiting()){
   if(playerAsleep())resumeHaschertFuelAfterNap();
   return;
 }
 if(homeDream.open||eveningSummary.open||!onlineSession&&mustUseWc())return;
 if(!onlineSession&&evening.order&&evening.order.phase!=='return'&&!(eveningScenes.homeward&&evening.order.payment==='gift')){
   speak(playerName(),'Ich warte noch auf meine Bestellung.',locationActions);
   return;
 }
 finishEveningProgress();
 fillEveningSummary();
 const eligible=finaleAvailable();
 const seen=eveningProgress().finaleSeen;
 summaryContinue.textContent=eligible&&!seen?'Zum Abspann':'Weiter zum Traum';
 replayFinale.hidden=!eligible||!seen;
 eveningSummary.showModal();
}
function openDreamAfterSummary(){
 if(!eveningSummary.open)return;
 eveningSummary.close();
 if(finaleAvailable()&&!eveningProgress().finaleSeen){
   openRigelFinale();
   return;
 }
 const {dream}=dreamNight(ledger.day);
 prepareHomeDream(dream);
 dreamContinue.textContent=onlineSession?'Zum Hauptmenü':'Zum nächsten Abend';
 homeDream.showModal();
 if(dream.setting==='lamp')playDreamLamp();
 dreamTimer=setTimeout(finishHomeDream,dreamLength);
}
function drawDreamLamp(canvas,dents){
 if(!pubLampArt.naturalWidth)return;
 const paint=canvas.getContext('2d');
 paint.clearRect(0,0,canvas.width,canvas.height);
 paintLampShade(paint,{dents},0,0,canvas.width,canvas.height);
}
function playDreamLamp(){
 const prop=homeDream.querySelector('.dream-frame:nth-child(2) [data-prop="lamp"]');
 const lamp=prop.querySelector('canvas');
 const spoon=prop.querySelector('.dream-spoon');
 const dents=[0,0,0,0,0,0];
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
 prepareRoomAudio();
 for(const [index,{delay,spot}] of dreamLampHits.entries()){
   dreamLampTimers.push(setTimeout(()=>{
     if(!homeDream.open)return;
     playRoomSound(lampMetalSound,0,.39,.86+index*.047);
     dents[spot]++;
     drawDreamLamp(lamp,dents);
     if(reducedMotion)return;
     spoon.animate([
       {transform:'translate(13px,-13px) rotate(34deg)'},
       {transform:'translate(0,0) rotate(55deg)',offset:.27},
       {transform:'translate(13px,-13px) rotate(34deg)'},
     ],{duration:410,easing:'ease-out'});
     lamp.animate([
       {transform:'rotate(0)'},
       {transform:'rotate(-4deg)',offset:.28},
       {transform:'rotate(2deg)',offset:.56},
       {transform:'rotate(0)'},
     ],{duration:410});
   },delay));
 }
 dreamLampTimers.push(setTimeout(()=>{
   if(homeDream.open)playRoomSound(lampCrowdSound,0,.32,.94);
 },4875));
}
function closeHomeDream(){
 if(dreamTimer!==null)clearTimeout(dreamTimer);
 dreamTimer=null;
 for(const timer of dreamLampTimers.splice(0))clearTimeout(timer);
 if(homeDream.open)homeDream.close();
 if(eveningSummary.open)eveningSummary.close();
}
function finishHomeDream(){
 if(!homeDream.open)return;
 closeHomeDream();
 if(onlineSession)returnToTitle();
 else nextEvening(false,'Du hattest einen unruhigen Schlaf. '+dreamNight(ledger.day).reproach);
}
summaryContinue.addEventListener('click',openDreamAfterSummary);
eveningSummary.addEventListener('cancel',event=>{
 event.preventDefault();
 openDreamAfterSummary();
});
dreamContinue.addEventListener('click',finishHomeDream);
homeDream.addEventListener('cancel',event=>{
 event.preventDefault();
 finishHomeDream();
});
