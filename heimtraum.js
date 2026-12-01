'use strict';

const homeDream=document.querySelector('#home-dream');
const dreamContinue=document.querySelector('#dream-continue');
const dreamLength=9600;
const dreamMorningLine='Du hattest einen unruhigen Schlaf. Deine Eltern haben gesagt, du sollst weniger trinken.';
let dreamTimer=null;

function startHomeDream(){
 if(homeDream.open)return;
 dreamContinue.textContent=onlineSession?'Zum Hauptmenü':'Zum nächsten Abend';
 homeDream.showModal();
 dreamTimer=setTimeout(finishHomeDream,dreamLength);
}
function closeHomeDream(){
 if(dreamTimer!==null)clearTimeout(dreamTimer);
 dreamTimer=null;
 if(homeDream.open)homeDream.close();
}
function finishHomeDream(){
 if(!homeDream.open)return;
 closeHomeDream();
 if(onlineSession)returnToTitle();
 else nextEvening(false,dreamMorningLine);
}
dreamContinue.addEventListener('click',finishHomeDream);
homeDream.addEventListener('cancel',event=>{
 event.preventDefault();
 finishHomeDream();
});
