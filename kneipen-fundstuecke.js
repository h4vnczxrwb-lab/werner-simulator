'use strict';

const pubFindSpots={
 pumafigur:{hit:[112,84,12,8],at:'stools',action:'Puma-Figur im Glasregal ansehen'},
 scheinwerfer:{hit:[145,162,20,13],at:'niche',action:'Alten Autoscheinwerfer neben dem Dartautomaten ansehen'},
 schneepackung:{hit:[159,231,13,9],at:'regulars',action:'Päckchen hinter dem Aschenbecher ansehen'},
 dartzettel:{hit:[142,145,10,19],at:'dart',action:'Hinter den Dartautomaten schauen'},
 kerbfoto:{hit:[278,1,16,10],at:'hall',action:'Kerbfoto ansehen'},
 ellegkarte:{hit:[188,84,12,16],at:'stools',action:'Unter Ellegs Hocker schauen'},
 rimhorn2026:{hit:[197,128,12,10],at:'stools',action:'Zettel bei den Getränkekarten ansehen'},
};
const rimhornNotice={title:'Aushang aus Rimhorn · 2026',front:'rimhorn-2026-vorn.webp',
 back:'rimhorn-2026-hinten.webp?v=476',question:'Wo kommt nur dieser Zettel her?',
 websiteQuestion:'Was zum Teufel ist eine Website? Und was ist das für ein komisches Zeichen?'};
const inventoryDialog=document.querySelector('#inventory');
const photoDialog=document.querySelector('#pub-photo');
const photoCanvas=document.querySelector('#pub-photo-picture');
const photoFlip=document.querySelector('#pub-photo-flip');
const photoBack=document.querySelector('#pub-photo-back');

function checkedPubFinds(source,day){
 return Object.fromEntries([...Object.keys(pubFindSpots),'ellegkarteZurueck','elkedeckel','dartzettelGezeigt','kerbfotoGezeigt','kerbkassetteGespielt','rimhorn2026Gezeigt'].flatMap(id=>{
   const value=source?.[id];
   return Number.isSafeInteger(value)&&value>=1&&value<=day?[[id,value]]:[];
 }));
}
function pubFinds(){return ledger.stories.pubFinds;}
function collectPubFind(id){
 if(pubFinds()[id])return;
 pubFinds()[id]=ledger.day;
 unlockSecret(id,false);
 progressAchievement(secretAchievements[id].title,8,true);
}
function markInventoryClueUsed(id){
 if(pubFinds()[id])return;
 pubFinds()[id]=ledger.day;
 storeLedger();
}
const mallorcaPhotoSpot=[106,208,5,12];
const deerPaintingSpot=[106,225,5,12];
const deerPaintingAsset='hirschgemaelde.webp';
const deerPainting=new Image();
deerPainting.src='./'+deerPaintingAsset;
const mallorcaPhoto=new Image();
mallorcaPhoto.src='./mallorca-1993-v367.webp';
function inspectMallorcaPhoto(){
 const asset='mallorca-1993-v367.webp',title='Mallorca 1993';
 openQuestItemDetail(asset,title,'Werner, Elleg und die anderen vor der Windmühle. Rechts steht Schuhbeddsches im verschwitzten Hemd. Er schaut gerade in die andere Richtung.',
   ['Weiterlesen',()=>{
     notePhotoClue('marcofoto');
     openQuestItemDetail(asset,title,'Unter dem Foto steht mit Kuli „Fußnäschels Marco“. Warum ausgerechnet Fußnägel? Das weiß bestimmt Werner.');
   }]);
}
function inspectDeerPainting(){
 openQuestItemDetail(deerPaintingAsset,'Hirschgemälde','',null,'Rothirsch in der Brunft',
   {speaker:playerName(),words:'ein hirschpenis'});
}
function drawPubFindSpots(){
 const [mx,my,mw,mh]=mallorcaPhotoSpot;
 box(mx,my,mw,mh,'#583824');
 box(mx+1,my+1,mw-2,mh-2,'#d4b68b');
 if(mallorcaPhoto.naturalWidth)ctx.drawImage(mallorcaPhoto,mx+1,my+1,mw-2,mh-2);
 const [dx,dy,dw,dh]=deerPaintingSpot;
 box(dx,dy,dw,dh,'#805536');
 if(deerPainting.naturalWidth)ctx.drawImage(deerPainting,dx,dy,dw,dh);
 const {hit:[x,y,w,h]}=pubFindSpots.kerbfoto;
 box(x,y,w,h,'#442d28');
 box(x+1,y+1,w-2,h-2,'#c7a982');
 renderPubPhoto();
 ctx.save();
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(photoCanvas,x+2,y+2,w-4,h-4);
 ctx.restore();
 if(!pubFinds().scheinwerfer){
   box(148,164,11,5,'#443e39');box(149,164,9,3,'#ccc6a4');box(150,165,1,2,'#aaa596');box(155,164,1,3,'#aaa596');
 }
 if(!pubFinds().dartzettel){
   box(143,153,5,7,'#c6af83');
   box(143,155,4,1,'#755845');
 }
 if(!pubFinds().ellegkarte){
   box(190,95,5,4,'#e1c49b');
   box(192,96,1,1,'#963e4a');
 }
 if(!pubFinds().rimhorn2026){
   box(197,131,12,6,'#653e30');
   box(199,131,10,5,'#aa8e65');
   box(200,129,8,7,'#e1c49b');
   box(201,130,6,1,'#975044');box(201,132,5,1,'#876849');
 }
}
function clickPubFind(x,y){
 if(state.room!=='ground'||hallwayVisible()||playerAsleep()||mustUseWc())return false;
 if(!pubFinds().scheinwerfer&&hitRegion(pubFindSpots.scheinwerfer.hit,x,y)){
   approachPubFind('scheinwerfer');
   return true;
 }
 if(dartFocus())return false;
 const [dx,dy,dw,dh]=deerPaintingSpot;
 if(hitRegion([dx-3,dy-2,dw+6,dh+4],x,y)){
   if(readyAt('regulars'))inspectDeerPainting();
   else travel('regulars',inspectDeerPainting);
   return true;
 }
 if(hitRegion([mallorcaPhotoSpot[0]-3,mallorcaPhotoSpot[1]-2,mallorcaPhotoSpot[2]+6,mallorcaPhotoSpot[3]+4],x,y)){
   if(readyAt('regulars'))inspectMallorcaPhoto();
   else travel('regulars',inspectMallorcaPhoto);
   return true;
 }
 const id=Object.keys(pubFindSpots).find(key=>hitRegion(pubFindSpots[key].hit,x,y)&&
   (key==='kerbfoto'||key==='pumafigur'||!pubFinds()[key]));
 if(!id)return false;
 if(id==='kerbfoto'){openPubPhoto();return true;}
 approachPubFind(id);
 return true;
}
function approachPubFind(id){
 const {at}=pubFindSpots[id];
 if(readyAt(at)||id==='scheinwerfer'&&readyAt('dart'))inspectPubFind(id);
 else travel(at,()=>inspectPubFind(id));
}
function pubFindAction(id){
 return pubFinds()[id]&&!['kerbfoto','pumafigur'].includes(id)?[]:
   [[pubFindSpots[id].action,()=>approachPubFind(id),{closeOnSelect:id==='scheinwerfer'}]];
}
function ellegsSchneenotiz(){
 return './ellegs-schneenotiz.webp';
}
function inspectPubFind(id){
 const headlight=id==='scheinwerfer';
 if(!(readyAt(pubFindSpots[id].at)||headlight&&readyAt('dart'))||!headlight&&dartFocus()||playerAsleep())return;
 if(id==='kerbfoto'){openPubPhoto();return;}
 if(id==='pumafigur'){
   if(!pubFinds()[id]){collectPubFind(id);storeLedger();}
   openQuestItemDetail('puma-figur.png','Puma-Figur aus dem Glasregal',
     'Auf der Unterseite steht: „Für Werner, weil du über die Geschichte vom Haschert immer noch lachen musst. – Lissy“. Frag Werner nach dem Puma.');
   return;
 }
 if(pubFinds()[id])return;
 if(id==='rimhorn2026'){
   markInventoryClueUsed(id);
   refreshLocationMenu();
   inspectRimhornNotice(false,true);
   return;
 }
 if(id==='scheinwerfer'){
   collectPubFind(id);
   storeLedger();
   openQuestItemDetail('furth-scheinwerfer.webp','Ein alter Autoscheinwerfer','Auf dem Klebestreifen steht „Furthstraße. Manu.“ Frag Manu, wie der hierherkommt.');
   return;
 }
 if(id==='schneepackung'){
   openQuestItemDetail('zigarettenschachtel.png','Zerdrücktes Zigarettenpäckchen','Leer. Innen auf der Pappe steht etwas in blauem Kuli.',[
     'Päckchen auffalten und lesen',()=>{
       collectPubFind(id);
       storeLedger();
       openQuestItemDetail(ellegsSchneenotiz,'Ellegs Nachricht an Mundi','Was ist im Schnee passiert? Raymundo kann es dir erzählen.');
     },
   ]);
   return;
 }
 collectPubFind(id);
 const words=id==='dartzettel'?'Ein alter Turnierzettel. Hogan hat das Finale verloren. Gegen Lissy!':
   'Ellegs Herz-Ass! Ich steck’s ein und geb’s ihm morgen zurück.';
 const [asset,title]=id==='dartzettel'?[dartResultNote,'Hogans Turnierzettel']:['herz-ass.png','Ellegs Herz-Ass'];
 speak(playerName(),words,[['Gegenstand ansehen',()=>openQuestItemDetail(asset,title)],
   ['Inventar öffnen',openInventory],['Zurück',id==='dartzettel'?darts:bar]]);
 openQuestItemDetail(asset,title);
 actionsMenu.open=true;
}
const kerbPhotoArt=new Image();
kerbPhotoArt.onload=renderPubPhoto;
kerbPhotoArt.src='./kerbfoto-zapfhahn.webp';
let pubPhotoRendered=false;
function renderPubPhoto(){
 if(pubPhotoRendered||!kerbPhotoArt.naturalWidth)return;
 photoCanvas.getContext('2d').drawImage(kerbPhotoArt,0,0,photoCanvas.width,photoCanvas.height);
 pubPhotoRendered=true;
}
function openPubPhoto(){
 if(photoDialog.open)return;
 renderPubPhoto();
 photoCanvas.hidden=false;
 photoBack.hidden=true;
 photoFlip.textContent='Foto umdrehen';
 photoDialog.showModal();
}
photoFlip.addEventListener('click',()=>{
 const flipped=photoBack.hidden;
 photoCanvas.hidden=flipped;
 photoBack.hidden=!flipped;
 photoFlip.textContent=flipped?'Vorderseite anschauen':'Foto umdrehen';
 if(flipped)collectPubFind('kerbfoto');
});
function pubFindTalkOptions(name){
 if(state.room!=='ground')return [];
 if(personAsleep(name))return [];
 if(name==='Hogan'&&pubFinds().dartzettel)return [['Hogan den Turnierzettel zeigen',()=>{
   markInventoryClueUsed('dartzettelGezeigt');
   speak('Hogan','Falsch aufgeschrieben! Des zählt net, du Labbing.',hoganTalkActions());
   showSceneSpeech('Lissy','Zwanzig Punkte Rest hattest du. Einmal Doppel-Zehn, und das Finale war meins.',6,{defer:true});
 }]];
 if(name==='Lissy'||name==='Werner'){
   const options=photoTalkActions(name);
   if(name==='Werner'&&pubFinds().kerbfoto)options.push([pubFinds().kerbfotoGezeigt?
     repeatConversationLabel('Kerbfoto am Zapfhahn'):'Werner nach dem Kerbfoto fragen',()=>{
   if(!readyAt('stools')&&!readyAt('chair')){travel(state.late?'chair':'stools',()=>showWernerPubPhoto());return;}
   showWernerPubPhoto();
   }]);
   return options;
 }
 if(name==='Elleg'){
   const actions=[...ellegAceActions(),...keepsakePubActions('Elleg')];
   if(canReturnEllegCard())actions.push(['Elleg sein Herz-Ass zurückgeben',()=>travel('stools',returnEllegCard)]);
   return actions;
 }
 return [];
}
function showWernerPubPhoto(){
 if(personAsleep('Werner'))return;
 markInventoryClueUsed('kerbfotoGezeigt');
 villagePubScene('Werner','Ich war unten im Keller, ein Fass holen. Da setzen die Kerbborsche die Strohpuppe hinter meinen Zapfhahn. Kommt die Lissy rein, stellt ihr ein leeres Glas hin und sagt: „Werner, zapf mal!“',[
   ['Und wann hast du’s gemerkt, Lissy?',()=>villagePubScene('Lissy','Wie ich „Werner, für dich auch eins?“ gefragt hab. Da hätt der Echte schon längst gezapft!',[
     ['Weiter',()=>{prepareRoomAudio();playWernerStoryLaughter(performance.now()/1000,0,true);setActionMenu(state.late?tvActions:counterActions);}],
   ])],
 ]);
}
function canReturnEllegCard(){
 const found=pubFinds().ellegkarte;
 return found&&found<ledger.day&&!pubFinds().ellegkarteZurueck&&evening.arrived.includes('Elleg')&&
   evening.ellegLeaving===null&&!hasGuestWcTrip('Elleg')&&!personAsleep('Elleg')&&!playerAsleep()&&!mustUseWc();
}
function returnEllegCard(){
 if(!readyAt('stools')||!canReturnEllegCard())return;
 pubFinds().ellegkarteZurueck=ledger.day;
 progressAchievement('Elleg hat sein Herz-Ass wieder',4,true);
 speak('Elleg','Mein Herz-Ass! Das hab ich gesucht!',counterActions);
 showSceneSpeech('Werner','Des war genau die Karte, mit der du verloren hast, Elleg!',5,{defer:true});
}
const questItemDetail=document.querySelector('#quest-item-detail');
function questItemImage(asset){
 return typeof asset==='function'?asset():'./'+asset;
}
function questNoteImage(heading,lines){
 const image=document.createElement('canvas');
 const paint=image.getContext('2d');
 const width=300,padding=21;
 const titleFont='bold 20px Georgia, serif';
 const inkFont='19px "Bradley Hand", "Segoe Print", "Comic Sans MS", cursive';
 const titleRows=noteRows(paint,[heading],titleFont,width-2*padding);
 const bodyRows=noteRows(paint,lines,inkFont,width-2*padding);
 image.width=width;
 image.height=2*padding+titleRows.length*26+bodyRows.length*24+5;
 paint.fillStyle='#edd5a8';
 paint.fillRect(2,2,image.width-4,image.height-4);
 paint.strokeStyle='#a2714b';
 paint.strokeRect(6.5,6.5,image.width-13,image.height-13);
 paint.fillStyle='#60382b';
 paint.font=titleFont;
 titleRows.forEach((text,index)=>paint.fillText(text,padding,padding+18+26*index));
 paint.fillStyle='#354a6b';
 paint.font=inkFont;
 bodyRows.forEach((text,index)=>paint.fillText(text,padding,padding+21+26*titleRows.length+24*index));
 return image.toDataURL();
}
function noteRows(paint,lines,font,width){
 paint.font=font;
 const fits=text=>Math.max(paint.measureText(text).width,paint.measureText(text).actualBoundingBoxRight)<=width;
 return lines.flatMap(line=>{
   const rows=[];
   let row='';
   for(const word of line.trim().split(/\s+/)){
     const next=row?row+' '+word:word;
     if(fits(next)){row=next;continue;}
     if(row)rows.push(row);
     row='';
     for(const letter of word){
       if(!fits(row+letter)&&row){rows.push(row);row='';}
       row+=letter;
     }
   }
   return [...rows,row];
 });
}
function openQuestItemDetail(asset,name,description='',action=null,alt='',reaction=null,extraAction=null,winterView=null,artHotspot=null){
 if(questItemDetail.open)return;
 const caption=document.querySelector('#quest-item-description');
 caption.textContent=description;
 caption.hidden=!description;
 const bubble=document.querySelector('#quest-item-reaction');
 bubble.hidden=!reaction;
 bubble.querySelector('strong').textContent=reaction?.speaker??'';
 bubble.querySelector('span').textContent=reaction?.words??'';
 for(const [id,choice] of [['#quest-item-action',action],['#quest-item-extra-action',extraAction]]){
   const button=document.querySelector(id);
   button.hidden=!choice;
   button.textContent=choice?.[0]??'';
   button.onclick=choice?()=>{
     questItemDetail.close();
     choice[1]();
   }:null;
 }
 document.querySelector('#quest-item-title').textContent=name;
 const picture=document.querySelector('#quest-item-picture');
 const hotspot=document.querySelector('#quest-item-hotspot');
 picture.toggleAttribute('data-hotspot',Boolean(artHotspot));
 hotspot.hidden=!artHotspot;
 hotspot.onclick=null;
 if(artHotspot){
   hotspot.setAttribute('aria-label',artHotspot.label);
   const [left,top,width,height]=artHotspot.bounds.map(value=>value*100+'%');
   Object.assign(hotspot.style,{left,top,width,height});
   hotspot.onclick=()=>{
     questItemDetail.close();
     artHotspot.open();
   };
 }
 const art=document.querySelector('#quest-item-art');
 art.alt=alt;
 art.hidden=!asset;
 if(asset){
   art.src=questItemImage(asset);
   if(winterView)winterQuestItemArt(art,winterView);
 }else art.removeAttribute('src');
 questItemDetail.showModal();
 discoverDetail(name);
}
function dartResultNote(){
 return questNoteImage('Dartturnier beim Werner',['Finale: Lissy gegen Hogan','Siegerin: Lissy','Hogan: 20 Punkte Rest']);
}
function inspectInventoryCoaster(back=false){
 openQuestItemDetail(back?'blick-deckel-inschrift.webp':'alter-bierdeckel.png','Alter Bierdeckel',
   back?'Zwischen den Strichen steht: „Bezahlt mit einem Lied.“':'',
   [back?'Vorderseite ansehen':'Bierdeckel umdrehen',()=>inspectInventoryCoaster(!back)]);
}
function inspectRimhornNotice(back=false,firstFind=false){
 const {title,front,back:reverse,question,websiteQuestion}=rimhornNotice;
 const description=firstFind?'Ein Aushang aus Rimhorn. Da steht wirklich 2026. Den sollte ich Werner zeigen.':question;
 openQuestItemDetail(back?reverse:front,title,back?websiteQuestion:description,
   [back?'Vorderseite ansehen':'Zettel umdrehen',()=>inspectRimhornNotice(!back,firstFind)]);
}
function showRimhornNoticeToWerner(){
 if(!pubFinds().rimhorn2026||!canAskWernerAboutFilms()||playerAsleep()||mustUseWc())return;
 if(pubFinds().rimhorn2026Gezeigt){
   speak(playerName(),'Den Zettel hab ich Werner schon gezeigt. '+rimhornNotice.question,locationActions);
   return;
 }
 openStoryFilm('rimhorn2026');
}
function inventoryItems(){
 const items=[];
 const add=(icon,name,asset,hint=null,inspect=null)=>items.push([icon,name,asset,hint,inspect]);
 const finds=pubFinds();
 if(finds.rimhorn2026)add('📄',rimhornNotice.title,rimhornNotice.front,null,()=>inspectRimhornNotice());
 if(mowerQuest().stage==='buch')add('📒','Werners Telefonbuch',mowerBookCover,mowerQuestHint(),
   ()=>openQuestItemDetail(()=>mowerBookPage(3),'Werners Telefonbuch',mowerQuestHint()));
 if(mowerQuest().stage==='paket')add('📦','Paket mit Mähmessern',mowerParcel,mowerQuestHint(),()=>inspectMowerPackage());
 if(erwinOpenerStage()==='gefunden')add('','Erwins Flaschenöffner',erwinOpenerArt,erwinOpenerHint(),inspectErwinOpener);
 const pendingStory=key=>!ledger.stories.rewardedFilms.includes(key);
 const chestnut=ledger.stories.chestnutStep;
 if(hasSecretItem('gewuerz')&&!ledger.chickenRecipe)add('🧂','Lissys Hähnchengewürz','lissys-haehnchengewuerz.png','Das ist mein Hähnchengewürz von der Metro. Frag mich ruhig danach.');
 if(chestnut==='griff'||(chestnut!=='montiert'&&!ledger.stories.chestnutDay&&hasSecretItem('kastanie')))
   add('🌰','Goldene Kastanie','goldene-kastanie.png','Das ist der Messinggriff. Probier ihn am Wasserhahn an der Hofeinfahrt.');
 if(hasSecretItem('heftchen'))add('📕','Werners Heftchen','werners-heftchen.png','Das gehört Werner. Gib’s ihm unter vier Augen.');
 if(hasSecretItem('kerbkassette')&&!finds.kerbkassetteGespielt)add('📼','Kerb-Kassette','kerb-kassette.png','Leg Seite B an der Anlage ein.');
 if(hasSecretItem('letzterstrich'))add('🟤','Alter Bierdeckel','alter-bierdeckel.png',null,()=>inspectInventoryCoaster());
 if(finds.scheinwerfer&&pendingStory('furth'))add('💡','Manus Autoscheinwerfer','furth-scheinwerfer.webp','Zeig den Scheinwerfer Manu. Der weiß, was damals in der Furthstraße passiert ist.');
 if(finds.dartzettel&&!finds.dartzettelGezeigt)add('🧾','Hogans Turnierzettel',dartResultNote,'Zeig den Turnierzettel Hogan. Frag ihn mal nach der Doppel-Zehn.');
 if(finds.schneepackung&&pendingStory('schnee'))add('✉️','Ellegs Nachricht an Mundi',ellegsSchneenotiz,'Mundi war dabei. Frag ihn nach Elleg im Schnee.');
 if(finds.kerbfoto&&!finds.kerbfotoGezeigt)add('🖼️','Falsches Kerbfoto',()=>{renderPubPhoto();return photoCanvas.toDataURL();},'Zeig das Foto Werner. Der kennt die Geschichte mit der Puppe am Zapfhahn.');
 if(finds.ellegkarte&&!finds.ellegkarteZurueck)add('🂱','Ellegs Herz-Ass','herz-ass.png','Bring Elleg das Herz-Ass, wenn er am nächsten Abend wieder da und wach ist.');
 items.push(...houseQuestItems());
 if(ledger.stories.edwin.stage==='camera')add('📷','Edwins Sofortbildkamera',edwinCameraArt,edwinQuestHint());
 if(ledger.stories.edwin.stage==='photo')add('📷','Sofortbild vom Rekordzettel',edwinScorePhoto,edwinQuestHint());
 if(hasFireKey())add('🔑','Alter Schlüssel mit Feuerwehranhänger','feuerwehrschluessel.png',baseQuestJournalHint('feuerschluessel'));
 if(ledger.asbach.phase==='schluessel')add('🔑','Garagenschlüssel','sportheim-garagenschluessel.png',baseQuestJournalHint('asbach'));
 if(ledger.asbach.phase==='flasche')add('🍾','Drei-Liter-Flasche Asbach','asbach-drei-liter.png',baseQuestJournalHint('asbach'));
 if(ledger.stories.gralleErrand==='fass')add('🛢️','Elkes Bierfass','elkes-bierfass.png',baseQuestJournalHint('gralle'));
 if(kegCollected()&&questProgress('fassrabatt')==='active')
   add('🧾','Elkes Fassrechnung',kegReceipt,'Wenn dir bei der Gralle etwas an den Vorräten aufgefallen ist, sag Werner Bescheid. Er kann mit Elke über den Preis reden.');
 if(ledger.stories.gralleBeerDue)add('🍺','Freibier bei Werner am Tresen',null,'Werner schuldet dir noch ein Freibier. Frag ihn am Tresen danach.');
 if(ledger.cigarettes>0)add('🚬','Zigaretten','zigarettenschachtel.png');
 if(ledger.condomPack?.day===ledger.day)add('📦','Kondompackung','kondompackung.png');
 return items;
}
function lissyInventoryAdvice(){
 if(!pubEveningOpen()||personAsleep('Lissy'))return [];
 if(inventoryItems().some(item=>item[3]&&!ledger.stories.lissyAdvice.finds.includes(item[1])))
   return [['Lissy einen Fund zeigen',showLissyInventoryAdvice]];
 return ledger.stories.lissyAdvice.finds.length?[[repeatConversationLabel('Funde bei Lissy'),showLissyInventoryAdvice]]:[];
}
function showLissyInventoryAdvice(){
 if(!pubEveningOpen()||personAsleep('Lissy'))return;
 const back=['Zurück',()=>setActionMenu(locationActions)];
 const seen=ledger.stories.lissyAdvice.finds;
 const finds=new Map(inventoryItems().filter(item=>item[3]).map(([,name,,hint])=>[name,hint]));
 const options=[...new Set([...finds.keys(),...seen])].map(name=>[
   seen.includes(name)?repeatConversationLabel(name):name,()=>{
     if(!pubEveningOpen()||personAsleep('Lissy'))return;
     const item=inventoryItems().find(item=>item[1]===name&&item[3]);
     if(!item&&!seen.includes(name))return;
     if(item)rememberLissyAdvice('finds',name);
     speak('Lissy',item?.[3]??'Darüber haben wir schon gesprochen. Den Fund hast du nicht mehr dabei.',
       [['Zu den Funden',showLissyInventoryAdvice],back]);
   },
 ]);
 speak('Lissy','Was hast du denn da gefunden?',[...repeatedTopicsLast(options),back]);
}
function renderInventoryItems(){
 const list=document.querySelector('#inventory-items');
 const festival=mayFestivalInventoryActive();
 const items=festival?[...mayBoothInventoryItems(),...festHallInventoryItems()]:
   [...inventoryItems(),...(kerb.active?[...mayBoothInventoryItems(),...festHallInventoryItems()]:[])];
 items.push(...mayTuvInventoryItems());
 document.querySelector('#inventory-title').textContent=festival?'Maifest-Inventar':'Inventar';
 document.querySelector('#inventory-empty').textContent=festival?'Dein Maifest-Inventar ist noch leer.':'Du hast noch keine Gegenstände gefunden.';
 document.querySelector('#inventory-empty').hidden=items.length>0;
 list.replaceChildren(...items.map(([symbol,name,asset,,showItem])=>{
   const row=document.createElement('li'),icon=document.createElement('span'),title=document.createElement('strong');
   icon.className='inventory-icon';
   icon.setAttribute('aria-hidden','true');
   if(asset){
     const art=document.createElement('img');
     art.src=questItemImage(asset);
     art.alt='';
     icon.append(art);
   }else icon.textContent=symbol;
   title.textContent=name;
   const inspect=document.createElement('button');
   inspect.type='button';
   inspect.setAttribute('aria-haspopup','dialog');
   inspect.addEventListener('click',showItem??(()=>openQuestItemDetail(asset,name)));
   inspect.append(icon,title);
   row.append(inspect);
   return row;
 }));
}
function openInventory(){
 if(!gameStarted||inventoryDialog.open)return;
 const feedback=document.querySelector('#inventory-feedback');
 feedback.hidden=true;
 feedback.textContent='';
 renderInventoryItems();
 inventoryDialog.showModal();
}
for(const id of ['#inventory-open','#village-may-inventory','#may-game-inventory','#may-cart-inventory'])
 document.querySelector(id).addEventListener('click',openInventory);
