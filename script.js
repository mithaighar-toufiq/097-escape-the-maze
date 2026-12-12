"use strict";
var $=function(id){return document.getElementById(id);};
var level=1, cols=0, rows=0, walls=null, player={x:0,y:0}, steps=0;
var startAt=null, elapsed=0, timerId=null, won=false;
function sizeForLevel(l){return Math.min(9+(l-1)*2,31);}
function generate(c,r){
  // Recursive-backtracker perfect maze. walls[y][x] = {n,e,s,w}
  var grid=[],visited=[],stack=[{x:0,y:0}];
  for(var y=0;y<r;y++){grid.push([]);visited.push([]);
    for(var x=0;x<c;x++){grid[y].push({n:1,e:1,s:1,w:1});visited[y].push(false);}}
  visited[0][0]=true;
  var DIRS=[{dx:0,dy:-1,a:"n",b:"s"},{dx:1,dy:0,a:"e",b:"w"},{dx:0,dy:1,a:"s",b:"n"},{dx:-1,dy:0,a:"w",b:"e"}];
  while(stack.length){
    var cur=stack[stack.length-1], options=[];
    DIRS.forEach(function(d){
      var nx=cur.x+d.dx,ny=cur.y+d.dy;
      if(nx>=0&&ny>=0&&nx<c&&ny<r&&!visited[ny][nx])options.push({d:d,nx:nx,ny:ny});
    });
    if(!options.length){stack.pop();continue;}
    var pick=options[Math.floor(Math.random()*options.length)];
    grid[cur.y][cur.x][pick.d.a]=0;
    grid[pick.ny][pick.nx][pick.d.b]=0;
    visited[pick.ny][pick.nx]=true;
    stack.push({x:pick.nx,y:pick.ny});
  }
  return grid;
}
function bestKey(){return "maze-best-level-"+level;}
function showBest(){
  var b=localStorage.getItem(bestKey());
  $("best").textContent=b?(+b).toFixed(1)+"s":"—";
}
function draw(){
  var cv=$("game"),ctx=cv.getContext("2d");
  var cw=cv.width/cols,ch=cv.height/rows;
  ctx.fillStyle="#0a120b";ctx.fillRect(0,0,cv.width,cv.height);
  // exit cell
  ctx.fillStyle="#e8710a";ctx.fillRect((cols-1)*cw+3,(rows-1)*ch+3,cw-6,ch-6);
  ctx.fillStyle="#fff";ctx.font="bold "+Math.max(10,cw*0.42)+"px Arial";
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillText("EXIT",(cols-0.5)*cw,(rows-0.5)*ch);
  // start marker
  ctx.fillStyle="#33543a";ctx.fillRect(3,3,cw-6,ch-6);
  // walls
  ctx.strokeStyle="#57a773";ctx.lineWidth=Math.max(2,cw*0.09);ctx.lineCap="round";
  ctx.beginPath();
  for(var y=0;y<rows;y++)for(var x=0;x<cols;x++){
    var w=walls[y][x],px=x*cw,py=y*ch;
    if(w.n){ctx.moveTo(px,py);ctx.lineTo(px+cw,py);}
    if(w.w){ctx.moveTo(px,py);ctx.lineTo(px,py+ch);}
    if(y===rows-1&&w.s){ctx.moveTo(px,py+ch);ctx.lineTo(px+cw,py+ch);}
    if(x===cols-1&&w.e){ctx.moveTo(px+cw,py);ctx.lineTo(px+cw,py+ch);}
  }
  ctx.stroke();
  // player
  ctx.fillStyle="#ffd166";ctx.beginPath();
  ctx.arc((player.x+0.5)*cw,(player.y+0.5)*ch,Math.min(cw,ch)*0.3,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle="#8a6414";ctx.lineWidth=2;ctx.stroke();
}
function stopTimer(){if(timerId){clearInterval(timerId);timerId=null;}}
function startLevel(keepMaze){
  stopTimer();
  var n=sizeForLevel(level);cols=n;rows=n;
  if(!keepMaze||!walls||walls.length!==n)walls=generate(cols,rows);
  player={x:0,y:0};steps=0;startAt=null;elapsed=0;won=false;
  $("level").textContent=level;$("time").textContent="0.0s";$("steps").textContent="0";
  $("msg").textContent="Level "+level+" — "+n+"×"+n+" maze. Reach the orange exit.";
  showBest();draw();
}
function move(dx,dy,wall){
  if(won)return;
  if(walls[player.y][player.x][wall])return;
  if(startAt===null){
    startAt=Date.now();
    timerId=setInterval(function(){
      elapsed=(Date.now()-startAt)/1000;
      $("time").textContent=elapsed.toFixed(1)+"s";
    },100);
  }
  player.x+=dx;player.y+=dy;steps++;
  $("steps").textContent=steps;draw();
  if(player.x===cols-1&&player.y===rows-1){
    won=true;stopTimer();
    elapsed=startAt?(Date.now()-startAt)/1000:0;
    $("time").textContent=elapsed.toFixed(1)+"s";
    var prev=localStorage.getItem(bestKey());
    var record=!prev||elapsed<+prev;
    if(record)localStorage.setItem(bestKey(),String(elapsed));
    showBest();
    $("msg").textContent="Escaped level "+level+" in "+elapsed.toFixed(1)+"s with "+steps+" steps."+(record?" New best time!":"")+" Press Level + for a bigger maze.";
  }
}
var MOVES={up:[0,-1,"n"],down:[0,1,"s"],left:[-1,0,"w"],right:[1,0,"e"]};
document.addEventListener("keydown",function(e){
  var map={ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right",w:"up",s:"down",a:"left",d:"right",W:"up",S:"down",A:"left",D:"right"};
  var dir=map[e.key];
  if(dir){e.preventDefault();var m=MOVES[dir];move(m[0],m[1],m[2]);}
});
Array.prototype.forEach.call(document.querySelectorAll(".pad button"),function(b){
  b.addEventListener("click",function(){var m=MOVES[b.dataset.dir];move(m[0],m[1],m[2]);});
});
var touchStart=null;
$("game").addEventListener("touchstart",function(e){touchStart=e.touches[0];},{passive:true});
$("game").addEventListener("touchend",function(e){
  if(!touchStart)return;
  var t=e.changedTouches[0],dx=t.clientX-touchStart.clientX,dy=t.clientY-touchStart.clientY;
  touchStart=null;
  if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;
  var dir=Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up");
  var m=MOVES[dir];move(m[0],m[1],m[2]);
},{passive:true});
$("newMaze").onclick=function(){walls=null;startLevel(false);};
$("restart").onclick=function(){startLevel(true);};
$("levelUp").onclick=function(){level=Math.min(12,level+1);walls=null;startLevel(false);};
$("levelDown").onclick=function(){level=Math.max(1,level-1);walls=null;startLevel(false);};
startLevel(false);
