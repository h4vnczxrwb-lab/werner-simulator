'use strict';

const rimhornIntro=document.querySelector('#rimhorn-intro');
const introTitle=document.querySelector('#rimhorn-intro-title');
const introShots=[...rimhornIntro.querySelectorAll('.intro-shot')];
const introChapterTitles=['Rimhorn · 1995','','Beim Werner'];
const introChapterMs=[3100,2600,3000];
let introTimer=null;

function showRimhornChapter(chapter){
 introShots.forEach((shot,index)=>shot.classList.toggle('active',index===chapter));
 introTitle.textContent=introChapterTitles[chapter];
 introTimer=setTimeout(chapter===introShots.length-1?finishRimhornIntro:()=>showRimhornChapter(chapter+1),introChapterMs[chapter]);
}
function openRimhornIntro(){
 if(rimhornIntro.open)return;
 for(const shot of introShots)if(!shot.getAttribute('src'))shot.src=shot.dataset.src;
 rimhornIntro.showModal();
 showRimhornChapter(0);
}
function finishRimhornIntro(){
 if(!rimhornIntro.open)return;
 clearTimeout(introTimer);
 introTimer=null;
 rimhornIntro.close();
 enterGame(null);
}
document.querySelector('#skip-rimhorn-intro').addEventListener('click',finishRimhornIntro);
rimhornIntro.addEventListener('cancel',event=>{
 event.preventDefault();
 finishRimhornIntro();
});
