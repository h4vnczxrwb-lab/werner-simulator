'use strict';

const pubLamps=[
 {x:169,y:197,name:'Am Stammtisch',tilt:0,hitAt:-Infinity},
 {x:284,y:62,name:'Vor dem Festsaal',tilt:0,hitAt:-Infinity},
 {x:185,y:152,name:'Am Tresen',tilt:0,hitAt:-Infinity},
 {x:347+windowTableShift,y:193,name:'An den Vierertischen',tilt:0,hitAt:-Infinity},
];
const pubLampArt=new Image();
const lampDentCenters=[[.50,.518],[.69,.548],[.79,.596],[.50,.609],[.21,.596],[.31,.548]];
for(const shade of pubLamps)shade.dents=Array(lampDentCenters.length).fill(0);
const lampCloseArt=document.querySelector('#lamp-rhythm-art');
const lampCloseContext=lampCloseArt.getContext('2d');
pubLampArt.addEventListener('load',drawLampCloseup);
pubLampArt.src='./lampenschirm.png';
const lampRhythmDialog=document.querySelector('#lamp-rhythm');
const lampRhythmName=document.querySelector('#lamp-rhythm-name');
const lampRhythmScore=document.querySelector('#lamp-rhythm-score');
const lampRhythmStatus=document.querySelector('#lamp-rhythm-status');
const lampRhythmCrowd=document.querySelector('#lamp-rhythm-crowd');
const lampRhythmPlay=document.querySelector('#lamp-rhythm-play');
const lampRhythmRing=document.querySelector('#lamp-rhythm-ring');
const lampRhythmPads=[...lampRhythmRing.querySelectorAll('button')];
const lampRhythmTrack='./lampentakt-musik.wav';
const lampMetalSound='./lampentakt-metall.wav';
const lampCrowdSound='./lampentakt-jubel.wav';
const lampRhythmBestKey='werner.lampentakt.best';
const lampRhythmBeat=60/130.72;
const lampRhythmIntro=.67;
const lampRhythmWindow=.18;
const lampRhythmPerfect=.095;
const lampRhythmPattern=[0,1,2,1,4,3,5,4,0,2,3,5,1,4,2,0,3,2,1,5,4,3,5,0,2,4,1,3,5,2,4,0];
const lampCrowdFriends={
 Holger:'Komm, gib dem Ding noch eine!',
 Idde:'Jawoll, genau so! Bleib im Takt!',
 Patrick:'Mach weiter! Mir klatsche mit!',
 Toady:'Auf geht’s! Die Lampe hält noch!',
 Manu:'Ei, da geht noch was!',
 Raymundo:'Vamos! Noch einen!',
};
const lampCrowdLines=['Kommt, alle mitklatschen!','Jawoll! Genau so!','Weiter, weiter!'];
const lampCrowdBreaks=[.5,5.25,10.15];
let lampMenuAvailable=false,lampRhythm=null;

function canPlayLamps(){
 return pubEveningOpen()&&ledger.alcohol>=100&&!dartFocus();
}
function hasLampSpoon(){return ledger.stories.lampSpoonDay===ledger.day;}
function lampSpoonAction(){
 return hasLampSpoon()?[]:[['Nach einem Kochlöffel fragen',askForLampSpoon]];
}
function askForLampSpoon(){
 if(!readyAt('stools')||!pubEveningOpen())return;
 const name=host();
 if(!hasLampSpoon()){
   ledger.stories.lampSpoonDay=ledger.day;
   storeLedger();
 }
 speak(name,name==='Lissy'?'Da, nimm den Kochlöffel. Aber lass mir die Gläser ganz, du Nabb!':
   'Ei, da haste en Kochlöffel. Mal gucke, ob du de Takt überhaupt triffst!',locationActions);
 actionsMenu.open=true;
}
function resetPubLamps(){
 closeLampRhythm(false);
 lampMenuAvailable=false;
 for(const shade of pubLamps){shade.tilt=0;shade.hitAt=-Infinity;shade.dents.fill(0);}
}
function syncLampMenu(){
 const available=canPlayLamps();
 if(lampMenuAvailable!==available){
   lampMenuAvailable=available;
   refresh();
   refreshLocationMenu();
 }
}
function lampAction(){return ['Lampenschirme',openLampPicker];}
function openLampPicker(){
 if(!canPlayLamps())return;
 speak(playerName(),'Welchen Lampenschirm nehme ich?',pubLamps.map(shade=>[shade.name,()=>openLampActions(shade)]));
 actionsMenu.open=true;
}
function openLampActions(shade){
 if(!canPlayLamps())return;
 speak(playerName(),'Der Lampenschirm: '+shade.name+'.',[
   hasLampSpoon()?['Mit dem Kochlöffel trommeln',()=>openLampRhythm(shade)]:
     ['Bei Werner oder Lissy einen Kochlöffel holen',()=>travel('stools',askForLampSpoon)],
   ['Lampenschirm verbiegen',()=>bendPubLamp(shade)],
   ...(shade===pubLamps[0]?[['Alten Bierdeckel unter die Lampe halten',findLampCoaster]]:[]),
   ['Andere Lampe',openLampPicker],
 ]);
 actionsMenu.open=true;
}
function clickLamp(x,y){
 if(!canPlayLamps())return false;
 const shade=pubLamps.find(lamp=>hitRegion([lamp.x-14,lamp.y-10,28,20],x,y));
 if(!shade)return false;
 openLampActions(shade);
 return true;
}
function bendPubLamp(shade){
 if(!canPlayLamps())return;
 shade.tilt=shade.tilt>0?-.32:.32;
 prepareRoomAudio();
 playRoomSound('./werner-lachen.wav',.12,1.4);
 speak('Werner','HAHAHAHA! Guckt euch den Lampenschirm an!',[
   ['Noch mal',()=>openLampActions(shade)],lampAction(),['Weiter',()=>setActionMenu(locationActions)],
 ]);
}
function drawPubLamps(t){
 for(const shade of pubLamps){
   const {x,y,tilt,hitAt}=shade;
   const age=t-hitAt;
   light(x,y+5,31,16);
   ctx.save();
   ctx.translate(x,y);
   ctx.rotate(tilt+(age<.64?Math.sin(age*55)*(.64-age)*.55:0));
   if(pubLampArt.complete&&pubLampArt.naturalWidth)paintLampShade(ctx,shade,-13,-22,26,40);
   else{
     line([[0,-15],[0,-3]],'#706368',2);
     oval(0,0,12,3,'#876340');
     oval(0,5,4,6,'#e5a84c');
     oval(0,5,2,4,'#ffe9a4');
   }
   ctx.restore();
 }
}
const dentedLampImages=new WeakMap();
let originalLampPixels=null;
function paintLampShade(target,shade,x,y,width,height){
 if(!shade.dents.some(Boolean)){target.drawImage(pubLampArt,x,y,width,height);return;}
 const signature=shade.dents.join(',');
 let cached=dentedLampImages.get(shade);
 if(cached?.signature!==signature){
   const image=cached?.image??document.createElement('canvas');
   image.width=pubLampArt.naturalWidth;
   image.height=pubLampArt.naturalHeight;
   const paint=image.getContext('2d',{willReadFrequently:true});
   if(!originalLampPixels){
     paint.drawImage(pubLampArt,0,0);
     originalLampPixels=paint.getImageData(0,0,image.width,image.height);
   }
   const pixels=new ImageData(new Uint8ClampedArray(originalLampPixels.data),image.width,image.height);
   // Bend the original hammered texture and its reflection together.
   for(const [index,count] of shade.dents.entries()){
     if(!count)continue;
     const [cx,cy]=lampDentCenters[index].map((v,i)=>v*(i?image.height:image.width));
     const depth=1-Math.exp(-count*.42),rx=19+16*depth,ry=9+7*depth;
     // Keep the broad bend and accumulate smaller hammer marks in the struck area.
     const marks=Array.from({length:Math.min(count,48)},(_,hit)=>{
       const angle=hit*2.39996+index*.8;
       const radius=hit?Math.sqrt((hit%9)/9):0;
       const repeats=Math.floor((count-1-hit)/48);
       return [Math.cos(angle)*radius*.72,Math.sin(angle)*radius*.62,.25+.07*(hit%3),1+.45*Math.log1p(repeats)];
     });
     for(let py=Math.floor(cy-ry);py<=cy+ry;py++)for(let px=Math.floor(cx-rx);px<=cx+rx;px++){
       const u=(px-cx)/rx,v=(py-cy)/ry;
       const weight=Math.max(0,1-u*u-v*v);
       if(!weight)continue;
       const bend=weight*weight*depth;
       let indent=0,slope=0;
       for(const [mx,my,size,strength] of marks){
         const dx=(u-mx)/size,dy=(v-my)/(size*1.25);
         const falloff=Math.max(0,1-dx*dx-dy*dy);
         indent+=falloff*falloff*strength;
         slope+=falloff*(dy*.23-dx*.09)*strength;
       }
       const sy=Math.min(image.height-1,Math.round(py+8*bend+2.7*indent));
       const sx=Math.max(0,Math.min(image.width-1,Math.round(px+3*u*bend+indent*.8)));
       const src=(sy*image.width+sx)*4,dst=(py*image.width+px)*4;
       const light=1+bend*(.72*v-.25*u-.13)+slope-.065*indent;
       for(let channel=0;channel<3;channel++)pixels.data[dst+channel]=originalLampPixels.data[src+channel]*light;
       pixels.data[dst+3]=originalLampPixels.data[src+3];
     }
   }
   paint.putImageData(pixels,0,0);
   cached={signature,image};
   dentedLampImages.set(shade,cached);
 }
 target.drawImage(cached.image,x,y,width,height);
}
function drawLampCloseup(){
 if(!lampRhythm||!pubLampArt.complete||!pubLampArt.naturalWidth)return;
 const {width,height}=lampCloseArt;
 lampCloseContext.clearRect(0,0,width,height);
 paintLampShade(lampCloseContext,lampRhythm.shade,0,0,width,height);
}
function openLampRhythm(shade){
 if(!canPlayLamps()||!hasLampSpoon()||lampRhythmDialog.open)return;
 dismissSceneActions();
 lampRhythm={shade,phase:'ready',note:0,hits:0,streak:0,score:0,cheers:0,start:0,audio:null,source:null,
   music:stereo.on?stereo.track:null,external:externalGameMusic};
 drawLampCloseup();
 lampRhythmName.textContent=shade.name;
 lampRhythmScore.textContent='0 Punkte';
 lampRhythmStatus.textContent='Triff das aufleuchtende Feld im Takt.';
 lampRhythmCrowd.textContent='';
 lampRhythmPlay.textContent='Los trommeln';
 lampRhythmPlay.hidden=false;
 lampRhythmRing.dataset.phase='ready';
 lampRhythmDialog.showModal();
 startLampRhythm();
}
async function startLampRhythm(){
 const game=lampRhythm;
 if(!game||!['ready','done'].includes(game.phase))return;
 stopLampRhythmAudio(game);
 Object.assign(game,{phase:'loading',note:0,hits:0,streak:0,score:0,cheers:0,nextCheer:0,lastCheer:-Infinity,audio:null,source:null});
 lampRhythmScore.textContent='0 Punkte';
 lampRhythmCrowd.textContent='';
 lampRhythmRing.dataset.phase='loading';
 for(const pad of lampRhythmPads)pad.removeAttribute('data-strike');
 lampRhythmPlay.hidden=true;
 lampRhythmStatus.textContent='Die Musik setzt ein …';
 if(stereo.on)stopStereo();
 if(externalGameMusic)setExternalGameMusic(false);
 const audio=prepareRoomAudio();
 const track=new Audio(roomSoundUrl(lampRhythmTrack));
 game.track=track;
 game.phase='playing';
 game.start=performance.now()/1000;
 lampRhythmRing.dataset.phase='playing';
 lampRhythmStatus.textContent='Barbie Girl · Triff die leuchtende Zahl!';
 try{
   await track.play();
   if(game!==lampRhythm||game.track!==track){track.pause();return;}
 }catch{
   if(game!==lampRhythm||game.track!==track)return;
   const buffer=audio&&await loadRoomSound(lampRhythmTrack);
   if(game!==lampRhythm||game.track!==track||game.phase!=='playing')return;
   if(buffer&&audio.state==='running'){
     const source=audio.createBufferSource();
     source.buffer=buffer;source.connect(effectsOutput);
     source.start(0,Math.min(buffer.duration-.01,performance.now()/1000-game.start));
     game.source=source;
   }else lampRhythmStatus.textContent='Ton konnte nicht starten. Triff die leuchtende Zahl!';
 }
 lampRhythmPads[0].focus();
}
function lampRhythmTime(game,t){return game.track&&!game.track.paused&&game.track.currentTime>0?game.track.currentTime:t-game.start;}
function lampNoteTime(index){return lampRhythmIntro+index*lampRhythmBeat;}
function advanceLampNotes(game,elapsed){
 while(game.note<lampRhythmPattern.length&&elapsed>lampNoteTime(game.note)+lampRhythmWindow){
   game.note++;
   game.streak=0;
   lampRhythmStatus.textContent='Takt verpasst.';
 }
}
function lampCheer(game,t,elapsed,final=false){
 if(elapsed-game.lastCheer<2.35)return;
 const available=Object.keys(lampCrowdFriends).filter(name=>name!==playerName()&&name!==onlineGuest()?.role&&isHere(name,t));
 const name=available.length?available[game.cheers%available.length]:null;
 const call=final?'Zugabe! Noch en Takt!':name?lampCrowdFriends[name]:lampCrowdLines[game.cheers%lampCrowdLines.length];
 lampRhythmCrowd.textContent=(name?displayGuestName(name):'Die Runde')+': '+call;
 game.cheers++;
 game.lastCheer=elapsed;
 playRoomSound(lampCrowdSound,0,final?.65:.47,.96+(game.cheers%3)*.035);
}
function strikeLampRhythm(index,t=performance.now()/1000){
 const game=lampRhythm;
 if(game?.phase!=='playing')return;
 const elapsed=lampRhythmTime(game,t);
 if(elapsed<0||game.note>=lampRhythmPattern.length)return;
 advanceLampNotes(game,elapsed);
 if(game.note>=lampRhythmPattern.length)return;
 game.shade.hitAt=t;
 game.shade.dents[index]++;
 drawLampCloseup();
 playRoomSound(lampMetalSound,0,.74,.91+index*.034);
 const pad=lampRhythmPads[index];
 pad.setAttribute('data-strike','');
 clearTimeout(game.strikeTimer);
 game.strikeTimer=setTimeout(()=>pad.removeAttribute('data-strike'),170);
 for(const other of lampRhythmPads)if(other!==pad)other.removeAttribute('data-strike');
 const offset=Math.abs(elapsed-lampNoteTime(game.note));
 if(offset>lampRhythmWindow){lampRhythmStatus.textContent='Außer Takt.';return;}
 const hit=lampRhythmPattern[game.note++]===index;
 if(!hit){game.streak=0;lampRhythmStatus.textContent='Falsches Feld.';return;}
 const perfect=offset<=lampRhythmPerfect;
 game.hits++;

 game.streak++;
 const points=(perfect?100:60)+Math.min(game.streak-1,8)*5;
 game.score+=points;
 lampRhythmStatus.textContent=(perfect?'Genau im Takt':'Treffer')+' · +'+points;
 lampRhythmScore.textContent=game.score+' Punkte';
 if(game.streak%4===0)lampCheer(game,t,elapsed);
}
function finishLampRhythm(game,t,elapsed){
 game.phase='done';
 lampRhythmRing.dataset.phase='done';
 lampRhythmPlay.textContent='Noch eine Runde';
 lampRhythmPlay.hidden=false;
 const best=Math.max(game.score,Number(saveRead(lampRhythmBestKey))||0);
 if(game.score===best)saveWrite(lampRhythmBestKey,String(best));
 lampRhythmStatus.textContent=game.hits+' von '+lampRhythmPattern.length+' Treffern · Bestleistung '+best+' Punkte';
 if(game.hits)lampCheer(game,t,elapsed,true);
 lampRhythmPlay.focus();
}
function advanceLampRhythm(t){
 const game=lampRhythm;
 if(!game)return;
 if(state.room!=='ground'){closeLampRhythm();return;}
 if(game.phase!=='playing')return;
 const elapsed=lampRhythmTime(game,t);
 if(elapsed-game.lastCheer>2.25&&lampRhythmCrowd.textContent)lampRhythmCrowd.textContent='';
 if(elapsed>=lampCrowdBreaks[game.nextCheer]){
   game.nextCheer++;
   lampCheer(game,t,elapsed);
 }
 advanceLampNotes(game,elapsed);
 if(game.note===lampRhythmPattern.length&&elapsed>=lampNoteTime(game.note-1)+.46){
   finishLampRhythm(game,t,elapsed);
   return;
 }
 const next=lampNoteTime(game.note)-elapsed;
 for(const [i,pad] of lampRhythmPads.entries()){
   const active=lampRhythmPattern[game.note]===i&&next<=lampRhythmBeat;
   pad.toggleAttribute('data-cue',active);
   pad.toggleAttribute('data-beat',active&&Math.abs(next)<=lampRhythmWindow);
   if(active)pad.style.setProperty('--cue',String(limit(1-next/lampRhythmBeat)));
 }
}
function stopLampRhythmAudio(game){
 if(game.track){game.track.pause();game.track=null;}
 if(!game.source)return;
 try{game.source.stop();}catch{/* The track may just have ended. */}
 game.source=null;
}
function closeLampRhythm(resume=true){
 const game=lampRhythm;
 if(!game)return;
 lampRhythm=null;
 clearTimeout(game.strikeTimer);
 stopLampRhythmAudio(game);
 for(const pad of lampRhythmPads)for(const attr of ['data-cue','data-beat','data-strike'])pad.removeAttribute(attr);
 if(lampRhythmDialog.open)lampRhythmDialog.close();
 if(externalGameMusic!==game.external)setExternalGameMusic(game.external);
 if(resume&&game.music!==null&&state.room==='ground'&&!stereo.on&&!pubClosedForNight())
   startStereo(performance.now()/1000,game.music);
}
lampRhythmPlay.addEventListener('click',startLampRhythm);
lampRhythmDialog.addEventListener('close',()=>closeLampRhythm());
lampRhythmDialog.addEventListener('keydown',event=>{
 if(event.repeat||!/^[1-6]$/.test(event.key)||lampRhythm?.phase!=='playing')return;
 event.preventDefault();
 strikeLampRhythm(Number(event.key)-1);
});
lampRhythmPads.forEach((pad,i)=>pad.addEventListener('click',()=>strikeLampRhythm(i)));
