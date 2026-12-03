'use strict';

const rimhornIntro=document.querySelector('#rimhorn-intro');
const introTitle=document.querySelector('#rimhorn-intro-title');
const introCaption=document.querySelector('#rimhorn-intro-caption');
const introShots=[...rimhornIntro.querySelectorAll('.intro-shot')];
const introMusic=new Audio();
introMusic.preload='none';
introMusic.src='./rimhorn-vorspann.mp3';
const introChapters=[
 {shot:0,title:'Rimhorn · 1995',duration:3100},
 {shot:0,title:'Du bist frisch konfirmiert.',caption:'Du darfst endlich per Gesetz des Dorfältesten, dem „Lex Elleg“, ganz legal Alkohol trinken.',duration:6400},
 {shot:1,title:'Dein erster Abend beim Werner steht dir bevor.',duration:4600},
];
let introTimer=null;

function showRimhornChapter(index){
 const {shot,title,caption,duration}=introChapters[index];
 introShots.forEach((image,i)=>image.classList.toggle('active',i===shot));
 introTitle.textContent=title;
 introCaption.textContent=caption??'';
 introCaption.hidden=!caption;
 introTimer=setTimeout(index===introChapters.length-1?finishRimhornIntro:()=>showRimhornChapter(index+1),duration);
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
function finishRimhornIntro(){
 if(!rimhornIntro.open)return;
 clearTimeout(introTimer);
 introTimer=null;
 introMusic.pause();
 rimhornIntro.close();
 enterGame(null);
}
document.querySelector('#skip-rimhorn-intro').addEventListener('click',finishRimhornIntro);
rimhornIntro.addEventListener('cancel',event=>{
 event.preventDefault();
 finishRimhornIntro();
});
