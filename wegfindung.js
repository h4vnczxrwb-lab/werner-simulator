'use strict';

const walkableAreas={
 ground:[
   [15,150,43,326],[15,286,385,326],[235,270,265,289],
   [115,54,384,274],[43,180,116,193],
   [51,104,108,148],[106,137,116,145],
   [245,15,383,46],[264,44,283,55],
 ],
 basement:[
   [97,103,213,144],[220,103,343,144],[97,150,343,267],
   [145,143,167,151],[275,143,299,151],
 ],
 street:[[14,274,426,313],[82,233,114,274]],
};
const walkingObstacles={
 ground:[
   [146,56,171,143],[146,124,216,143],[116,136,142,176],
   [143,186,181,261],[161,184,181,186],
   ...tableRows.map(y=>[windowTableX,y-1,windowTableX+43,y+14]),
 ],
};
Object.assign(nodes,{
 benchWalkNorth:[141,179],benchWalkWest:[125,202],benchWalkSouth:[141,264],
});
// The right-hand aisle needs waypoints on both sides of each tabletop.
for(const [i,y] of tableRows.entries()){
 nodes['windowWalk'+i+'Top']=[windowTableX+45,y-2];
 nodes['windowWalk'+i+'Bottom']=[windowTableX+45,y+15];
 nodes['tableWalk'+i+'Top']=[windowTableX-2,y-2];
 nodes['tableWalk'+i+'Bottom']=[windowTableX-2,y+15];
}
function pointInWalkArea([left,top,right,bottom],x,y){
 return x>=left&&x<=right&&y>=top&&y<=bottom;
}
function walkablePoint(room,x,y){
 return walkableAreas[room].some(area=>pointInWalkArea(area,x,y))&&
   !walkingObstacles[room]?.some(area=>pointInWalkArea(area,x,y));
}
function inOuterPassage(x,y){
 return y>=282||x<=43&&y>=150||x<=109&&y>=178&&y<=195;
}
function walkDistance([x,y],[toX,toY]){
 return Math.hypot(x-toX,y-toY);
}
function clearWalk(room,from,to,passageOnly=false){
 if(!walkablePoint(room,...from)||!walkablePoint(room,...to))return false;
 const n=Math.max(1,Math.ceil(walkDistance(from,to)));
 for(let step=0;step<=n;step++){
   const x=from[0]+(to[0]-from[0])*step/n,y=from[1]+(to[1]-from[1])*step/n;
   if(!walkablePoint(room,x,y)||passageOnly&&!inOuterPassage(x,y))return false;
 }
 return true;
}
function shortestWalk(from,to,neighbors,point){
 const pending=new Set([from]),parents=new Map(),lengths=new Map([[from,0]]);
 while(pending.size){
   let current=null;
   for(const node of pending){
     if(current===null||lengths.get(node)<lengths.get(current))current=node;
   }
   if(current===to){
     const path=[];
     for(let node=to;node!==from;node=parents.get(node))path.unshift(node);
     return path;
   }
   pending.delete(current);
   for(const next of neighbors(current)){
     const length=lengths.get(current)+walkDistance(point(current),point(next));
     if(length>=(lengths.get(next)??Infinity))continue;
     parents.set(next,current);
     lengths.set(next,length);
     pending.add(next);
   }
 }
 return null;
}
function route(from,to){
 return shortestWalk(from,to,id=>graph[id],id=>nodes[id]);
}

const streetWalkNodes=new Set(['frontStreet','frontSteps','frontDoor','frontYard']);
const basementWalkNodes=new Set(['landing','lower','condoms','wcDoor1','wcDoor2','wc1','wc2']);
const walkNodeRoom=id=>streetWalkNodes.has(id)?'street':basementWalkNodes.has(id)?'basement':'ground';
const playerWalkLinks=new Map();

function playerNeighbors(id){
 if(!playerWalkLinks.has(id)){
   const room=walkNodeRoom(id);
   const shortcuts=Object.keys(nodes).filter(next=>next!==id&&walkNodeRoom(next)===room&&
     clearWalk(room,nodes[id],nodes[next]));
   playerWalkLinks.set(id,[...new Set([...(graph[id]??[]),...shortcuts])]);
 }
 return playerWalkLinks.get(id);
}
function playerWalkPath(id,target,passageOnly,from){
 const {room,node,trail}=state;
 const start=Symbol('start'),end=Symbol('end');
 const destination=target?end:id;
 const point=key=>key===start?from:key===end?target:nodes[key];
 const allowed=key=>!passageOnly||inOuterPassage(...point(key));
 const visible=(a,b)=>clearWalk(room,point(a),point(b),passageOnly);
 const neighbors=key=>{
   if(key===start){
     if(target&&(visible(start,end)||id&&id===node&&walkDistance(from,nodes[id])<.01))return [end];
     const nearby=Object.keys(nodes).filter(next=>walkNodeRoom(next)===room&&visible(start,next));
     const fallback=trail[0]??(nearby.length?null:node);
     if(fallback&&walkNodeRoom(fallback)===room&&allowed(fallback))nearby.push(fallback);
     return nearby;
   }
   const next=playerNeighbors(key).filter(other=>allowed(other)&&
     (!passageOnly||graph[key]?.includes(other)||visible(key,other)));
   if(target&&(visible(key,end)||key===id))next.push(end);
   return next;
 };
 const path=shortestWalk(start,destination,neighbors,point);
 if(!path)return null;
 if(target)path.pop();
 if(path.length&&path[0]===node&&walkDistance(from,nodes[node])<.01)path.shift();
 return path;
}
