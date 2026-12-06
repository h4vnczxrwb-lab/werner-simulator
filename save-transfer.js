'use strict';

function newSaveId(){
 return window.crypto?.randomUUID?.()??Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
}
function saveTransferMessage(text){
 const status=document.querySelector('#save-transfer-status');
 status.textContent=text;
 status.hidden=false;
}
const saveBackupLimit=2*1024*1024;

function collectSaveBackup(){
 const games=gameCheckpoints().map(checkpoint=>({
   checkpoint,
   ledgers:Object.fromEntries(roles.flatMap(role=>{
     const value=checkedLedger(saveJson(gameLedgerKey(checkpoint.id,role),null),role);
     return value?[[role,value]]:[];
   })),
 })).filter(game=>Object.keys(game.ledgers).length);
 return {format:'werner-simulator-saves',schema:1,games};
}
function downloadSaveBackup(){
 const content=collectSaveBackup();
 if(!content.games.length){
   saveTransferMessage('Du hast noch keinen Spielstand.');
   return;
 }
 const backup=new Blob([JSON.stringify(content,null,2)],{type:'application/json'});
 const url=URL.createObjectURL(backup);
 const link=document.createElement('a');
 link.href=url;
 link.download='Werner-Spielstaende.json';
 document.body.append(link);
 link.click();
 link.remove();
 window.setTimeout(()=>URL.revokeObjectURL(url),1000);
 saveTransferMessage('Spielstände als Datei gespeichert.');
}
function validateSaveBackup(backup){
 if(backup?.format!=='werner-simulator-saves'||backup.schema!==1||!Array.isArray(backup.games)||!backup.games.length)return [];
 const games=backup.games.map(game=>{
   const checkpoint=game?.checkpoint;
   const role=checkpoint?.role;
   if(!roles.includes(role))return null;
   const ledgers=Object.fromEntries(roles.flatMap(name=>{
     const ledger=checkedLedger(game.ledgers?.[name],name);
     return ledger?[[name,ledger]]:[];
   }));
   if(!Object.hasOwn(ledgers,role))return null;
   const {room,node,seat,returnNode,minutes,late,shirtOn,streetReturn,kerb,x,y,facing,seatIndex}=checkpoint;
   const restored={role,day:ledgers[role].day,manual:checkpoint.manual===true};
   if(typeof checkpoint.seed==='string'&&checkpoint.seed.length<=120)restored.seed=checkpoint.seed;
   if(typeof node==='string'&&Object.hasOwn(nodes,node)&&Number.isInteger(minutes)){
     Object.assign(restored,{room:['basement','street'].includes(room)?room:'ground',node,minutes,
       seat:typeof seat==='string'?seat:null,returnNode:typeof returnNode==='string'?returnNode:null,
       late:late===true,shirtOn:shirtOn!==false,streetReturn:streetReturn===true,kerb:kerb===true});
     if(Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&x<=440&&y>=0&&y<=330)Object.assign(restored,{x,y,facing:facing===-1?-1:1});
     if(Number.isInteger(seatIndex)&&seatIndex>=0&&seatIndex<(seating[seat]?.length??0))restored.seatIndex=seatIndex;
   }
   return {checkpoint:restored,ledgers};
 });
 return games.every(Boolean)?games:[];
}
function restoreSaveBackup(backup){
 const games=validateSaveBackup(backup);
 if(!games.length)throw new Error('Ungültiger Spielstand');
 const existing=savedRuns();
 const now=Date.now();
 const imported=games.map(({checkpoint,ledgers},i)=>{
   const id=newSaveId();
   for(const [role,ledger] of Object.entries(ledgers))saveWrite(gameLedgerKey(id,role),JSON.stringify(ledger));
   return {...checkpoint,id,updated:now-i};
 });
 saveWrite(saveIndexKey,JSON.stringify([...imported,...existing]));
 updateMenu();
 saveTransferMessage(imported.length===1?'Ein Spielstand importiert.':imported.length+' Spielstände importiert.');
}
async function importSaveBackup(event){
 const input=event.currentTarget;
 const file=input.files[0];
 if(!file)return;
 try{
   if(file.size>saveBackupLimit)throw new Error();
   restoreSaveBackup(JSON.parse(await file.text()));
 }catch{
   saveTransferMessage('Diese Datei konnte nicht als Werner-Spielstand geladen werden.');
 }finally{
   input.value='';
 }
}
async function encodeSaveCode(backup){
 const raw=new TextEncoder().encode(JSON.stringify(backup));
 if(raw.length>saveBackupLimit)throw new Error('Zu viele Spielstände');
 const gzip=typeof CompressionStream==='function'&&typeof DecompressionStream==='function';
 const bytes=gzip?new Uint8Array(await new Response(
   new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()):raw;
 let binary='';
 for(let i=0;i<bytes.length;i+=16384)binary+=String.fromCharCode(...bytes.subarray(i,i+16384));
 return (gzip?'WS1G-':'WS1-')+btoa(binary).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
async function decodeSaveCode(value){
 const code=value.replace(/\s/g,'');
 const match=code.length<=2800000&&code.match(/^(WS1G?)-([A-Za-z0-9_-]+)$/);
 if(!match)throw new Error('Ungültiger Code');
 const compressed=match[1]==='WS1G';
 const binary=atob(match[2].replace(/-/g,'+').replace(/_/g,'/'));
 const bytes=Uint8Array.from(binary,char=>char.charCodeAt(0));
 if(bytes.length>saveBackupLimit)throw new Error('Spielstand ist zu groß');
 const decoder=new TextDecoder('utf-8',{fatal:true});
 if(!compressed)return JSON.parse(decoder.decode(bytes));
 const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader();
 let size=0,text='';
 try{
   for(;;){
     const {done,value}=await reader.read();
     if(done)break;
     size+=value.length;
     if(size>saveBackupLimit)throw new Error('Spielstand ist zu groß');
     text+=decoder.decode(value,{stream:true});
   }
   return JSON.parse(text+decoder.decode());
 }finally{
   await reader.cancel().catch(()=>{});
 }
}

const saveCode=document.querySelector('#save-code');
document.querySelector('#save-code-create').addEventListener('click',async()=>{
 const backup=collectSaveBackup();
 if(!backup.games.length){saveTransferMessage('Du hast noch keinen Spielstand.');return;}
 try{
   saveCode.value=await encodeSaveCode(backup);
   saveCode.focus();
   saveCode.select();
   saveTransferMessage('Der Code enthält deine Spielstände. Kopiere ihn, um sie auf einem anderen Gerät zu laden.');
 }catch{
   saveTransferMessage('Der Code konnte nicht erstellt werden. Sichere deine Spielstände als Datei.');
 }
});
document.querySelector('#save-code-copy').addEventListener('click',async()=>{
 if(!saveCode.value.trim()){saveTransferMessage('Erstelle zuerst einen Spielstand-Code.');return;}
 saveCode.focus();
 saveCode.select();
 try{
   await navigator.clipboard.writeText(saveCode.value);
   saveTransferMessage('Spielstand-Code kopiert.');
 }catch{
   saveTransferMessage('Der Code ist markiert. Du kannst ihn jetzt kopieren.');
 }
});
document.querySelector('#save-code-load').addEventListener('click',async event=>{
 const button=event.currentTarget;
 button.disabled=true;
 try{
   restoreSaveBackup(await decodeSaveCode(saveCode.value));
   saveCode.value='';
   loadButton.click();
 }catch{
   saveTransferMessage('Der Code konnte nicht geladen werden. Prüfe, ob er vollständig ist und mit WS1 beginnt.');
 }finally{
   button.disabled=false;
 }
});
document.querySelector('#save-backup').addEventListener('click',downloadSaveBackup);
document.querySelector('#save-restore').addEventListener('change',importSaveBackup);
