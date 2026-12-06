'use strict';

const kegInvoicePrice=6000;
const kegInvoiceRebate=500;

function notePhotoClue(id){
 if(questProgress(id)!=='new')return;
 ledger.stories.photoClues[id]='active';
 storeLedger();
}
function kegCollected(){
 return ['fass','erledigt'].includes(ledger.stories.gralleErrand);
}
function kegReceipt(){
 const discount=ledger.stories.gralleInvoiceDiscount;
 return questNoteImage('Gralle · Fassrechnung',['1 Fass Bier     '+mark(kegInvoicePrice),
   'Nachlass       '+mark(discount),'Für Werner     '+mark(kegInvoicePrice-discount)]);
}
function photoTalkActions(name){
 const options=[...chestnutTalkActions(name)];
 if(name==='Lissy'&&questProgress('taubenlissy')==='active'){
   options.push(['Lissy von ihrer Namensvetterin erzählen',tellLissyAboutPigeon]);
 }
 if(name==='Lissy'&&questProgress('taubenlissy')==='done')options.push([
   repeatConversationLabel('Eine Taube namens Lissy'),
   ()=>speak('Lissy','Die Taube mit meinem Namen! Da hab ich dir ja schon von Gerds Tauben erzählt.',locationActions),
 ]);
 if(name==='Lissy'&&ledger.chickenRecipe)options.push([
   repeatConversationLabel('Hähnchengewürz'),()=>speak('Lissy',chickenSecret,locationActions),
 ]);
 if(name==='Lissy'&&['dabei','erledigt','kopie'].includes(keepsakeStage('glasnudeln')))options.push([
   repeatConversationLabel(questCalls.glasnudeln.title),
   ()=>speak('Lissy',questProgress('glasnudeln')==='done'?'Bei Merle hast du das Rezept ja schon abgegeben.':
     'Den Rezeptzettel hast du. Bring ihn der Merle vorbei.',locationActions),
 ]);
 if(name==='Werner'){
   if(canAskWernerAboutFilms()&&questProgress('marcofoto')==='active')options.push(['Werner nach dem Fußnagel auf dem Foto fragen',startMarcoStory]);
   if(canAskWernerAboutFilms()&&questProgress('marcofoto')==='done')options.push([repeatConversationLabel(questCalls.marcofoto.title),startMarcoStory]);
   if(kegCollected()&&questProgress('fassrabatt')==='active')options.push(['Werner von Elkes abgelaufenen Vorräten erzählen',()=>atWerner(negotiateKegInvoice)]);
   if(questProgress('fassrabatt')==='done')options.push([repeatConversationLabel(questCalls.fassrabatt.title),
     ()=>speak('Werner','Die Elke hat fünf Mark vom Fasspreis abgezogen. So simmer quitt.',locationActions)]);
 }
 return options;
}
function atWerner(action){
 if(state.room!=='ground'||personAsleep('Werner'))return;
 const at=state.late?'chair':'stools';
 if(readyAt(at))action();
 else travel(at,()=>atWerner(action));
}
function tellLissyAboutPigeon(){
 if(questProgress('taubenlissy')!=='active'||personAsleep('Lissy'))return;
 const stage=keepsakeStage('taubenring');
 let hint;
 if(!stage||stage==='suchen'||stage==='hinweis')hint=houseKeepsakes.taubenring.clue;
 else if(stage==='dabei')hint='Den blauen Ring in deiner Tasch vermisst der Gerd. Klingel bei ihm, der freut sich!';
 else{
   const next=activePhoneQuest()??nextPhoneQuest();
   hint=next?'Wenn du schon unterwegs bist: '+questCalls[next].caller+' hat mir davon erzählt. '+questJournalHint(next):
     'Den blauen Ring habt ihr der Taube ja schon zurückgebracht. Dann weiß ich endlich, welche von denen ihn jetzt trägt!';
 }
 villagePubScene('Lissy','Nach mir? Ei, hoffentlich hört die besser auf ihren Namen als de Werner! Wenn ich „Wännäää!“ ruf, gurrt hier jedenfalls keiner zurück.',[
   ['Was weißt du denn über Gerds Tauben?',()=>{
     if(questProgress('taubenlissy')!=='active')return;
     ledger.stories.photoClues.taubenlissy='done';
     if(!keepsakeStage('taubenring'))houseQuests().keepsakes.taubenring='suchen';
     storeLedger();
     speak('Lissy',hint,locationActions);
   }],
 ]);
}
function negotiateKegInvoice(){
 if(!kegCollected()||questProgress('fassrabatt')!=='active')return;
 villagePubScene('Werner','August vierundneunzig? Un die schreibt mir den volle Preis uff? Wart emol, ich ruf die Elke an.',[
   ['Beim Telefon mithören',()=>{
     if(!kegCollected()||questProgress('fassrabatt')!=='active')return;
     ledger.stories.gralleInvoiceDiscount=kegInvoiceRebate;
     ledger.stories.photoClues.fassrabatt='done';
     ledger.stories.gralleBeerDue=true;
     storeLedger();
     speak('Werner','„Elke, was steht denn bei dir im Fenster? … Aha. Ja, fünfe weniger, dann simmer quitt!“ So, 55 Mark fürs Fass. Von den fünf Mark kriegste ein Bier auf mich. Hol’s dir am Tresen.',locationActions);
   }],
 ]);
}
function claimGralleBeer(){
 if(!readyAt('stools')||!ledger.stories.gralleBeerDue)return;
 if(ledger.servings.stools||evening.order||ledger.selfTapPending){
   speak(host(),'Mach erst Platz am Tresen. Dein Freibier heb ich dir auf.',counterActions);return;
 }
 ledger.stories.gralleBeerDue=false;
 ledger.servings.stools='beer';
 const seat=playerSeatAt('stools',performance.now()/1000);
 if(seat)ledger.glassSeats.stools=seating.stools.indexOf(seat);
 clearServingPreparation('stools');
 useBeerSupply(1);
 storeLedger();
 playServingSound();
 speak(host(),'Ein frisch gezapftes Pils auf Werners Rechnung. Prost!',counterActions);
}
function startMarcoStory(){
 if(!canAskWernerAboutFilms()||!['active','done'].includes(questProgress('marcofoto')))return;
 openStoryFilm('marco');
}
function completeMarcoStory(){
 if(questProgress('marcofoto')==='active'){
   ledger.stories.photoClues.marcofoto='done';
   storeLedger();
 }
}
function readMarcoStory(){
 villagePubScene(playerName(),'Werner, warum steht auf dem Mallorca-Foto was von einem Fußnagel?',[
   ['Werner erzählen lassen',()=>villagePubScene('Werner','Mallorca, dreiunneunzig. Mir laafe abends die Promenade entlang. Links spielt einer Gitarre, rechts riecht’s nach gegrillte Sardine. Bloß hinter mir macht’s bei jedem Schritt „klack, schlapp, klack“. Ich denk noch: Seit wann hat de Marco Absätze an de Badeschlappe?',[
     ['Und woher kam das Klackern?',showMarcoGesture],
   ])],
 ]);
}
function showMarcoGesture(){
 villagePubScene('Werner','Dann bleibt der vorm Eisstand stehe. Ich guck an ihm runter: Die Zehe stecke noch im Schlappe, aber die Nägel sin schon unterwegs zum Strand! „So e paar Schippe!“',[
   ['Und wie hieß er dann?',finishMarcoStory],
 ]);
 const source=new Image();
 source.src='./werner-so-e-paar-schippe.webp';
 const picture=document.createElement('canvas');
 picture.width=300;picture.height=300;
 picture.className='marco-hand';
 picture.setAttribute('role','img');
 picture.setAttribute('aria-label','Werners gespreizter Daumen und Zeigefinger.');
 storyChoiceLine.append(picture);
 source.decode().then(()=>{
   if(!picture.isConnected)return;
   picture.getContext('2d').drawImage(source,508,184,300,300,0,0,300,300);
   setTimeout(()=>picture.remove(),4500);
 }).catch(()=>picture.remove());
}
function finishMarcoStory(){
 if(!['active','done'].includes(questProgress('marcofoto')))return;
 villagePubScene('Werner','Bis zu dem Abend war’s de Schuhbeddsches Marco. Ab dem Eisstand hieß der bloß noch de Fußnäschels Marco. Un die Lissy hat’s natürlich gleich hinten aufs Foto geschriwwe!',[
   ['Zu Lissy schauen',()=>{
     if(!['active','done'].includes(questProgress('marcofoto')))return;
     villagePubScene('Lissy','Ha! Und du hast ihn aufm Rückweg extra noch mal übers Pflaster geschickt, bloß um zu hören, ob’s wieder klackert!',[['Weiter',()=>{
       if(!['active','done'].includes(questProgress('marcofoto')))return;
       completeMarcoStory();
       playTableLaughter(5);
       evening.laughAt=performance.now()/1000;
       speak('Werner','Ha! Ha! Ha!',locationActions);
       reactionPanel().hidden=false;
       document.querySelector('#room-reaction-text').textContent='Werner lacht los. Dann stimmt der Stammtisch ein.';
     }]]);
   }],
 ]);
}
