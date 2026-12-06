'use strict';

function enableFilmRotation(dialog,onTurn){
 const button=dialog.querySelector('.film-turn');
 const canTurn=matchMedia('(orientation: portrait) and (pointer: coarse)');
 const setTurned=turned=>{
   dialog.toggleAttribute('data-sideways',turned);
   button.textContent=turned?'Hochformat':'Querformat';
   button.setAttribute('aria-pressed',String(turned));
 };
 button.addEventListener('click',()=>{
   const turned=canTurn.matches&&!dialog.hasAttribute('data-sideways');
   setTurned(turned);
   onTurn?.(turned);
 });
 canTurn.addEventListener('change',()=>{if(!canTurn.matches)setTurned(false);});
 dialog.addEventListener('close',()=>setTurned(false));
}

const rimhornIntro=document.querySelector('#rimhorn-intro');
enableFilmRotation(rimhornIntro);
const introTitle=document.querySelector('#rimhorn-intro-title');
const introCaption=document.querySelector('#rimhorn-intro-caption');
const introShots=[...rimhornIntro.querySelectorAll('.intro-shot')];
const introMusic=new Audio();
introMusic.preload='none';
introMusic.loop=true;
introMusic.src='./rimhorn-intro-herz.mp3';
const introChapters=[
 {shot:0,title:'Rimhorn · Sommer 1995',caption:'Die Sonne ist schon hinterm Buckel. Du hast den ganzen Abend vor dir.',duration:7500},
 {shot:0,title:'Du bist frisch konfirmiert.',caption:'Ab heute darfst du ganz offiziell Alkohol trinken. So steht’s im „Lex Elleg“. Und Elleg muss es ja wissen.',duration:9500},
 {shot:0,title:'Dir gehört der Abend.',caption:'Du bist jung. Alles scheint möglich. Wenn heute was schiefgeht, ist es morgen höchstens eine gute Geschichte.',duration:11000},
 {shot:1,title:'Beim Werner brennt schon Licht.',caption:'Hinter der Tür klirren Gläser. Einer lacht so laut, dass du es bis auf die Straße hörst.',duration:10000},
 {shot:2,title:'Dein erster Abend beim Werner.',caption:'Du drückst die Klinke runter.'},
];
let introTimer=null;

function showRimhornChapter(index){
 const {shot,title,caption,duration}=introChapters[index];
 introShots.forEach((image,i)=>image.classList.toggle('active',i===shot));
 introTitle.textContent=title;
 introCaption.textContent=caption??'';
 introCaption.hidden=!caption;
 introTimer=duration===undefined?null:setTimeout(()=>showRimhornChapter(index+1),duration);
}
function openRimhornIntro(){
 if(rimhornIntro.open)return;
 for(const shot of introShots)if(!shot.getAttribute('src'))shot.src=shot.dataset.src;
 rimhornIntro.showModal();
 stopTitleMusic();
 if(musicWanted&&!externalGameMusic){
   introMusic.currentTime=0;
   introMusic.play().catch(()=>{});
 }
 showRimhornChapter(0);
}
function closeRimhornIntro(){
 clearTimeout(introTimer);
 introTimer=null;
 introMusic.pause();
 rimhornIntro.close();
}
document.querySelector('#start-after-rimhorn-intro').addEventListener('click',()=>{
 if(!rimhornIntro.open)return;
 closeRimhornIntro();
 enterGame(null);
});
rimhornIntro.addEventListener('cancel',event=>{
 event.preventDefault();
 closeRimhornIntro();
 if(musicWanted&&!externalGameMusic)startTitleMusic();
});
