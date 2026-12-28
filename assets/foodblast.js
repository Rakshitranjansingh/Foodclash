/* Foodblast — VIP mini-game inside Foodclash.
   One-time unlock 150 coins (first game free demo), restart free forever.
   8x8 board, 3 shapes, match 3+ same colour to pop. No gravity, no timer.
   4 in a line = row/column blast. 5 in a line = 3x3 bomb blast.
   Earn 5 coins per 1000 points. Tools: hammer 2, swap 5, blast 10.
   Continue/reshuffle when stuck: 30 coins +10 per 1000 score. */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const ui=n=>`<img class="fbUi" src="${(window.FOOD_ICONS||{})["ui_"+n]||""}" alt="">`;
const COLORS=[
 {bg:"#e63946",food:"jalebi"},   // red
 {bg:"#2a9d3a",food:"saag"},     // green
 {bg:"#ffb300",food:"dhokla"},   // yellow
 {bg:"#4361ee",food:"kulfi"},    // blue
 {bg:"#9d4edd",food:"rosogolla"} // purple
];
const SHAPES=[
 [[0,0]],[[0,0],[0,1]],[[0,0],[1,0]],[[0,0],[0,1],[0,2]],[[0,0],[1,0],[2,0]],
 [[0,0],[0,1],[1,0],[1,1]],[[0,0],[1,0],[1,1]],[[0,1],[1,0],[1,1]],[[0,0],[0,1],[1,1]],
 [[0,0],[0,1],[0,2],[1,1]],[[0,1],[1,0],[1,1],[1,2]],[[0,0],[1,0],[1,1],[2,1]],
 [[0,1],[1,0],[1,1],[2,0]],[[0,0],[0,1],[0,2],[0,3]],[[0,0],[1,0],[2,0],[3,0]],
 [[0,0],[1,0],[2,0],[2,1]],[[0,0],[0,1],[0,2],[1,0]],[[0,0],[0,1],[1,0],[2,0]],
 [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2],[2,0],[2,1],[2,2]]
];
const SHAPE_W=[3,6,6,7,7,8,6,6,6,5,5,5,5,4,4,5,5,5,1]; // balanced difficulty
let FB=null; // {board[64], shapes[3], score, best, unlocked, demoUsed, paidMilestones, over}
let tool=null, swapFirst=-1;

function loadFB(){
  try{ FB=JSON.parse(localStorage.getItem("foodblastSave"))||null; }catch(e){ FB=null; }
  if(!FB) FB={board:Array(64).fill(-1),shapes:[null,null,null],score:0,best:0,
               unlocked:false,demoUsed:false,paidMilestones:0,over:false,started:false};
}
function saveFB(){ localStorage.setItem("foodblastSave",JSON.stringify(FB)); }
function coins(){ return loadProgress().coins||0; }
function changeCoins(n){
  const pr=loadProgress(); pr.coins=Math.max(0,(pr.coins||0)+n);
  localStorage.setItem("foodclashProgress",JSON.stringify(pr));
  renderCoins(); renderFBCoins();
}
function pickColor(){
  // bias towards colours already on the board so matches stay achievable
  const present=[...new Set(FB.board.filter(c=>c>=0))];
  if(present.length && Math.random()<0.55) return present[Math.floor(Math.random()*present.length)];
  return Math.floor(Math.random()*COLORS.length);
}
function newShape(){
  let total=SHAPE_W.reduce((a,b)=>a+b,0), r=Math.random()*total, idx=0;
  while(r>SHAPE_W[idx]){ r-=SHAPE_W[idx]; idx++; }
  return {cells:SHAPES[idx], colors:SHAPES[idx].map(()=>pickColor())};
}
function fits(shape,r0,c0,board){
  return shape.cells.every(([dr,dc])=>{
    const r=r0+dr,c=c0+dc;
    return r>=0&&r<8&&c>=0&&c<8&&(board||FB.board)[r*8+c]<0;
  });
}
function anyFit(shape){
  for(let r=0;r<8;r++)for(let c=0;c<8;c++) if(fits(shape,r,c)) return true;
  return false;
}
function refillShapes(){
  FB.shapes=[newShape(),newShape(),newShape()];
  // fairness: if nothing fits on a not-too-full board, swap one for a single tile
  if(!FB.shapes.some(anyFit) && FB.board.some(c=>c<0))
    FB.shapes[0]={cells:[[0,0]],colors:[pickColor()]};
}
function newGame(){
  FB.board=Array(64).fill(-1); FB.score=0; FB.paidMilestones=0; FB.over=false; FB.started=true;
  refillShapes(); saveFB(); renderFB();
}

/* ---------- scoring / matches ---------- */
function findRuns(board){
  const runs=[];
  for(let r=0;r<8;r++){ let c=0;
    while(c<8){ const col=board[r*8+c]; if(col<0){c++;continue;}
      let e=c; while(e<8&&board[r*8+e]===col)e++;
      if(e-c>=3) runs.push({dir:"h",r,c,len:e-c,col});
      c=e; } }
  for(let c=0;c<8;c++){ let r=0;
    while(r<8){ const col=board[r*8+c]; if(col<0){r++;continue;}
      let e=r; while(e<8&&board[e*8+c]===col)e++;
      if(e-r>=3) runs.push({dir:"v",r,c,len:e-r,col});
      r=e; } }
  return runs;
}
function say(word){
  try{ const u=new SpeechSynthesisUtterance(word); u.rate=1.05; u.pitch=1.2;
       speechSynthesis.cancel(); speechSynthesis.speak(u); }catch(e){}
}
function resolveMatches(){
  const runs=findRuns(FB.board);
  if(!runs.length) return 0;
  const clear=new Set(); let biggest=0;
  runs.forEach(run=>{
    biggest=Math.max(biggest,run.len);
    if(run.len>=5){ // bomb: 3x3 around the middle tile
      const mr=run.dir==="h"?run.r:run.r+2, mc=run.dir==="h"?run.c+2:run.c;
      for(let r=mr-1;r<=mr+1;r++)for(let c=mc-1;c<=mc+1;c++)
        if(r>=0&&r<8&&c>=0&&c<8) clear.add(r*8+c);
    } else if(run.len===4){ // line blast: whole row or column
      for(let i=0;i<8;i++) clear.add(run.dir==="h"?run.r*8+i:i*8+run.c);
    } else {
      for(let i=0;i<run.len;i++)
        clear.add(run.dir==="h"?run.r*8+run.c+i:(run.r+i)*8+run.c);
    }
  });
  let popped=0;
  clear.forEach(i=>{ if(FB.board[i]>=0){ FB.board[i]=-1; popped++; } });
  const combo=runs.length;
  const pts=popped*10*combo + (biggest>=5?100:biggest===4?50:0);
  FB.score+=pts;
  if(biggest>=5){ bigWord(Math.random()<0.5?"AWESOME!":"EXCELLENT!"); say(biggest>=5?"Awesome!":""); buzz([60,40,120]); sfx.fever(); }
  else if(biggest===4){ bigWord("GREAT!"); say("Great!"); buzz(80); sfx.vip(); }
  else if(combo>1){ bigWord("COMBO x"+combo+"!"); buzz(50); sfx.power(); }
  else { buzz(30); sfx.good(); }
  // earn 5 coins per 1000 points
  const ms=Math.floor(FB.score/1000);
  if(ms>FB.paidMilestones){ changeCoins(5*(ms-FB.paidMilestones)); FB.paidMilestones=ms;
    showBanner(ui("coin")+" +"+(5*(ms))+" coins earned!<small>1000 points = 5 coins</small>",1800); }
  FB.best=Math.max(FB.best,FB.score);
  return pts;
}
function checkStuck(){
  if(FB.shapes.every(s=>!s||!anyFit(s))){
    FB.over=true; saveFB(); renderFB(); showStuck();
  }
}
function continueCost(){ return 30+Math.floor(FB.score/1000)*10; }

/* ---------- rendering ---------- */
function tileHTML(col,cls){
  if(col<0) return `<div class="fbCell ${cls||""}"></div>`;
  const src=(window.FOOD_ICONS||{})[COLORS[col].food]||"";
  return `<div class="fbCell filled ${cls||""}" style="background:${COLORS[col].bg}">
            <img src="${src}" alt=""></div>`;
}
function renderFB(){
  $("fbScore").textContent=FB.score.toLocaleString();
  $("fbBest").textContent=FB.best.toLocaleString();
  renderFBCoins();
  const board=$("fbBoard"); board.innerHTML="";
  FB.board.forEach((col,i)=>{
    const d=document.createElement("div");
    d.innerHTML=tileHTML(col); const cell=d.firstChild;
    cell.dataset.i=i;
    cell.onclick=()=>cellTap(i);
    board.appendChild(cell);
  });
  const tray=$("fbTray"); tray.innerHTML="";
  FB.shapes.forEach((shape,si)=>{
    const box=document.createElement("div"); box.className="fbShapeBox";
    if(shape){
      const maxR=Math.max(...shape.cells.map(c=>c[0]))+1;
      const maxC=Math.max(...shape.cells.map(c=>c[1]))+1;
      const g=document.createElement("div"); g.className="fbShape";
      g.style.gridTemplateColumns=`repeat(${maxC},1fr)`;
      const grid=Array(maxR*maxC).fill(-1);
      shape.cells.forEach(([r,c],k)=>grid[r*maxC+c]=shape.colors[k]);
      grid.forEach(col=>{
        const t=document.createElement("div");
        t.className="fbTile"+(col<0?" empty":"");
        if(col>=0){ t.style.background=COLORS[col].bg;
          t.innerHTML=`<img src="${(window.FOOD_ICONS||{})[COLORS[col].food]||""}" alt="">`; }
        g.appendChild(t);
      });
      g.style.gridTemplateRows=`repeat(${maxR},var(--fbCell))`;
      g.style.gridTemplateColumns=`repeat(${maxC},var(--fbCell))`;
      box.appendChild(g);
      attachDrag(g,si);
    }
    tray.appendChild(box);
  });
  document.querySelectorAll(".fbTool").forEach(b=>
    b.classList.toggle("active",b.dataset.tool===tool));
  $("fbHint").textContent = tool==="hammer" ? "Tap a tile to break it (2 coins)"
    : tool==="swap" ? (swapFirst<0?"Tap the first tile to swap (5 coins)":"Tap the second tile")
    : tool==="blast" ? "Tap the centre of the 3x3 blast (10 coins)"
    : "Drag a shape onto the board. Match 3 same colours to pop!";
}
function renderFBCoins(){ const el=$("fbCoins"); if(el) el.innerHTML=ui("coin")+" "+coins(); }
function bigWord(w){
  const el=$("fbWord"); el.textContent=w; el.classList.remove("show");
  void el.offsetWidth; el.classList.add("show");
}

/* ---------- tools ---------- */
function cellTap(i){
  if(!tool || FB.over) return;
  if(tool==="hammer"){
    if(FB.board[i]<0) return;
    if(coins()<2) return needCoins();
    changeCoins(-2); FB.board[i]=-1; tool=null; buzz(50); sfx.power();
    resolveMatches(); afterMove();
  } else if(tool==="blast"){
    if(coins()<10) return needCoins();
    changeCoins(-10);
    const r=Math.floor(i/8),c=i%8;
    for(let rr=r-1;rr<=r+1;rr++)for(let cc=c-1;cc<=c+1;cc++)
      if(rr>=0&&rr<8&&cc>=0&&cc<8) FB.board[rr*8+cc]=-1;
    tool=null; buzz([60,40,100]); sfx.fever(); resolveMatches(); afterMove();
  } else if(tool==="swap"){
    if(FB.board[i]<0) return;
    if(swapFirst<0){ swapFirst=i; renderFB(); return; }
    if(swapFirst===i){ swapFirst=-1; renderFB(); return; }
    if(coins()<5) return needCoins();
    changeCoins(-5);
    [FB.board[swapFirst],FB.board[i]]=[FB.board[i],FB.board[swapFirst]];
    swapFirst=-1; tool=null; buzz(40); sfx.power();
    resolveMatches(); afterMove();
  }
}
function needCoins(){
  showBanner(ui("coin")+" Not enough coins!<small>Play Foodclash and finish the Daily Target to earn coins</small>",2400);
}
function afterMove(){
  if(FB.shapes.every(s=>!s)) refillShapes();
  saveFB(); renderFB(); checkStuck();
}

/* ---------- drag & drop ---------- */
function boardMetrics(){
  const board=$("fbBoard"), rect=board.getBoundingClientRect();
  const first=board.children[0].getBoundingClientRect();
  const second=board.children[1].getBoundingClientRect();
  return {rect, cell:first.width, pitch:second.left-first.left, originX:first.left, originY:first.top};
}
function attachDrag(el,si){
  el.addEventListener("pointerdown",e=>{
    if(FB.over||tool) return;
    e.preventDefault();
    const shape=FB.shapes[si]; if(!shape) return;
    const m=boardMetrics();
    const maxC=Math.max(...shape.cells.map(c=>c[1]))+1;
    const maxR=Math.max(...shape.cells.map(c=>c[0]))+1;
    const ghost=el.cloneNode(true); ghost.className="fbGhost";
    ghost.style.width=(maxC*m.pitch-3)+"px";
    ghost.style.gridTemplateColumns=`repeat(${maxC},${m.pitch-3}px)`;
    ghost.style.gridTemplateRows=`repeat(${maxR},${m.pitch-3}px)`;
    ghost.querySelectorAll(".fbTile").forEach(t=>{
      t.style.width=(m.cell)+"px"; t.style.height=(m.cell)+"px"; });
    document.body.appendChild(ghost);
    el.style.opacity="0.25";
    let target=null;
    const move=ev=>{
      const gw=maxC*m.pitch-3, gh=maxR*m.pitch-3;
      const gl=ev.clientX-gw/2, gt=ev.clientY-gh-46;
      ghost.style.left=gl+"px"; ghost.style.top=gt+"px";
      const mm=boardMetrics();
      const c=Math.round((gl-mm.originX)/mm.pitch);
      const r=Math.round((gt-mm.originY)/mm.pitch);
      target=(r>=-2&&r<8&&c>=-2&&c<8)?{r,c}:null;
      clearHighlight();
      if(target){
        const ok=fits(shape,target.r,target.c);
        shape.cells.forEach(([dr,dc])=>{
          const rr=target.r+dr, cc=target.c+dc;
          if(rr>=0&&rr<8&&cc>=0&&cc<8){
            const cell=$("fbBoard").children[rr*8+cc];
            if(cell) cell.classList.add(ok?"fbGhostOk":"fbGhostBad");
          }
        });
        // snap ghost exactly onto the highlighted cells
        ghost.style.left=(mm.originX+target.c*mm.pitch)+"px";
        ghost.style.top=(mm.originY+target.r*mm.pitch)+"px";
      }
    };
    const up=ev=>{
      document.removeEventListener("pointermove",move);
      document.removeEventListener("pointerup",up);
      ghost.remove(); el.style.opacity="1"; clearHighlight();
      if(target && fits(shape,target.r,target.c)){
        shape.cells.forEach(([dr,dc],k)=>FB.board[(target.r+dr)*8+target.c+dc]=shape.colors[k]);
        FB.shapes[si]=null; buzz(25); sfx.good();
        resolveMatches(); afterMove();
      } else { buzz(20); }
    };
    document.addEventListener("pointermove",move);
    document.addEventListener("pointerup",up);
    move(e);
  });
}
function clearHighlight(){
  document.querySelectorAll(".fbGhostOk,.fbGhostBad")
    .forEach(el=>el.classList.remove("fbGhostOk","fbGhostBad"));
}

/* ---------- screens ---------- */
function showStuck(){
  $("fbStuckScore").textContent=FB.score.toLocaleString();
  $("fbContinueBtn").innerHTML=ui("reshuffle")+" Continue & reshuffle — "+continueCost()+" coins";
  $("fbStuck").classList.remove("hidden");
}
function openFB(){
  loadFB();
  $("fbScreen").classList.remove("hidden");
  if(!FB.unlocked && FB.demoUsed){ showUnlock(); return; }
  $("fbUnlock").classList.add("hidden");
  if(!FB.started || (FB.over && !FB.board.some(c=>c>=0))) newGame();
  else {
    if(FB.shapes.every(s=>!s)){ refillShapes(); FB.over=false; saveFB(); }
    renderFB(); if(FB.over) showStuck();
  }
}
function showUnlock(){
  $("fbUnlockCoins").innerHTML=ui("coin")+" You have "+coins()+" coins";
  $("fbUnlock").classList.remove("hidden");
  renderFB();
}
function closeFB(){
  saveFB(); $("fbScreen").classList.add("hidden");
  $("fbStuck").classList.add("hidden"); refreshHigh();
}

/* ---------- build DOM ---------- */
const css=document.createElement("style");
css.textContent=`
#fbBtn{position:absolute;right:14px;top:218px;z-index:6;width:58px;height:58px;border-radius:50%;
 background:radial-gradient(circle at 35% 30%,#ffd6ff,#9d4edd);border:3px solid #5a189a;cursor:pointer;
 box-shadow:0 4px 0 #5a189a,0 8px 16px rgba(60,0,90,.35);padding:6px}
#fbBtn img{width:100%;height:100%;border-radius:50%;object-fit:cover}
#fbBtn .fbBadge{position:absolute;right:-6px;bottom:-6px;background:#e63946;color:#fff;font-size:10px;
 font-weight:900;border-radius:99px;padding:2px 6px;border:2px solid #fff}
#fbScreen{position:absolute;inset:0;z-index:60;background:linear-gradient(180deg,#2b1055,#4a1d8f 55%,#6d28b8);
 display:flex;flex-direction:column;align-items:center;padding:12px 10px;box-sizing:border-box;color:#fff}
#fbScreen.hidden,#fbUnlock.hidden,#fbStuck.hidden{display:none}
.fbUi{width:20px;height:20px;border-radius:50%;vertical-align:-4px;object-fit:cover}
#fbTop{width:100%;display:flex;justify-content:space-between;align-items:center;gap:6px}
#fbTitle{font-size:26px;font-weight:900;letter-spacing:.5px}
.fbPill{background:rgba(255,255,255,.16);border:2px solid rgba(255,255,255,.35);border-radius:99px;
 padding:4px 12px;font-weight:900;font-size:14px}
#fbScreen{--fbCell:calc((min(94vw,400px) - 39px)/8)}
#fbBoard{display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr);gap:3px;width:min(94vw,400px);height:min(94vw,400px);aspect-ratio:1;flex:none;align-self:center;box-sizing:border-box;
 background:rgba(0,0,0,.35);border:3px solid rgba(255,255,255,.35);border-radius:16px;padding:6px;margin-top:10px}
.fbCell{border-radius:7px;background:rgba(255,255,255,.10);display:flex;align-items:center;justify-content:center;aspect-ratio:1;min-height:0;min-width:0}
.fbCell.filled{box-shadow:inset 0 -3px 0 rgba(0,0,0,.25)}
.fbCell img{width:82%;height:82%;object-fit:cover;border-radius:6px;pointer-events:none}
.fbCell.fbGhostOk{outline:3px solid #7CFC00;outline-offset:-3px}
.fbCell.fbGhostBad{outline:3px solid #ff4040;outline-offset:-3px}
#fbTray{display:flex;gap:8px;width:min(94vw,400px);margin-top:12px;flex:none}
.fbShapeBox{flex:1;height:calc(var(--fbCell)*3 + 16px);box-sizing:border-box;background:rgba(255,255,255,.12);border:2px dashed rgba(255,255,255,.35);
 border-radius:14px;display:flex;align-items:center;justify-content:center}
.fbShape{display:grid;gap:3px;cursor:grab;touch-action:none;align-content:center;justify-content:center}
.fbTile{width:var(--fbCell);height:var(--fbCell);flex:none;border-radius:7px;display:flex;align-items:center;justify-content:center;
 box-shadow:inset 0 -3px 0 rgba(0,0,0,.25)}
.fbTile.empty{background:transparent;box-shadow:none}
.fbTile img{width:84%;height:84%;object-fit:cover;border-radius:5px;pointer-events:none}
.fbGhost{position:fixed;z-index:200;pointer-events:none;display:grid;gap:2px;opacity:.92;
 filter:drop-shadow(0 8px 10px rgba(0,0,0,.45))}
#fbTools{display:flex;gap:8px;margin-top:12px}
.fbTool{background:#fff;color:#3b1d66;border:3px solid #cdb4f0;border-radius:14px;font:inherit;
 font-weight:900;font-size:13px;padding:6px 10px;cursor:pointer}
.fbTool.active{border-color:#ffb300;background:#fff3d6;transform:scale(1.06)}
.fbTool img{width:26px;height:26px;border-radius:50%;vertical-align:-7px;object-fit:cover}
#fbHint{margin-top:10px;font-size:13px;font-weight:700;text-align:center;opacity:.92;min-height:18px}
#fbWord{position:absolute;top:34%;left:50%;transform:translate(-50%,-50%) scale(.6);font-size:44px;
 font-weight:900;color:#ffd60a;text-shadow:0 3px 0 #c2410c,0 8px 22px rgba(0,0,0,.5);opacity:0;pointer-events:none;z-index:70}
#fbWord.show{animation:fbWordPop 1.2s ease forwards}
@keyframes fbWordPop{25%{opacity:1;transform:translate(-50%,-50%) scale(1.15)}
 70%{opacity:1}100%{opacity:0;transform:translate(-50%,-70%) scale(1)}}
.fbOverlay{position:absolute;inset:0;z-index:65;background:rgba(20,5,45,.82);display:flex;
 align-items:center;justify-content:center;padding:18px}
.fbCard{background:linear-gradient(180deg,#fff8ec,#ffe9c4);color:#4a2400;border-radius:22px;
 padding:22px 18px;text-align:center;max-width:340px;width:100%;box-shadow:0 16px 40px rgba(0,0,0,.5)}
.fbCard h2{margin:4px 0 8px;font-size:26px}
.fbCard p{font-weight:700;font-size:14.5px;line-height:1.45}
.fbCard .bigBtn{width:100%;margin-top:12px}
.fbCard .ghostBtn{width:100%;margin-top:8px}
.fbCard img.hero{width:92px;height:92px;border-radius:50%;object-fit:cover;border:4px solid #9d4edd}
`;
document.head.appendChild(css);

const btn=document.createElement("button");
btn.id="fbBtn"; btn.setAttribute("aria-label","Foodblast VIP game");
btn.innerHTML=`<img src="${(window.FOOD_ICONS||{}).ui_blast||""}" alt=""><span class="fbBadge">VIP</span>`;
btn.onclick=openFB;
$("startScreen").appendChild(btn);

const scr=document.createElement("div");
scr.id="fbScreen"; scr.className="hidden";
scr.innerHTML=`
 <div id="fbTop">
   <button class="fbTool" id="fbHomeBtn">Home</button>
   <div id="fbTitle">Foodblast</div>
   <span class="fbPill" id="fbCoins"></span>
 </div>
 <div style="display:flex;gap:8px;margin-top:8px">
   <span class="fbPill">Score <span id="fbScore">0</span></span>
   <span class="fbPill">Best <span id="fbBest">0</span></span>
   <button class="fbTool" id="fbRestartBtn">Restart free</button>
 </div>
 <div id="fbBoard"></div>
 <div id="fbTray"></div>
 <div id="fbTools">
   <button class="fbTool" data-tool="hammer">${ui("hammer")} Hammer · 2</button>
   <button class="fbTool" data-tool="swap">${ui("swap")} Swap · 5</button>
   <button class="fbTool" data-tool="blast">${ui("bomb")} Blast · 10</button>
 </div>
 <div id="fbHint"></div>
 <div id="fbWord"></div>
 <div class="fbOverlay hidden" id="fbUnlock">
   <div class="fbCard">
     <img class="hero" src="${(window.FOOD_ICONS||{}).ui_blast||""}" alt="">
     <h2>Foodblast VIP</h2>
     <p>Your free demo is done. Unlock Foodblast forever for <b>150 coins</b> — one time only.
        After that, restart free as many times as you like.</p>
     <p id="fbUnlockCoins"></p>
     <button class="bigBtn" id="fbUnlockBtn">Unlock for 150 coins</button>
     <button class="ghostBtn" id="fbUnlockClose">Not now</button>
   </div>
 </div>
 <div class="fbOverlay hidden" id="fbStuck">
   <div class="fbCard">
     <img class="hero" src="${(window.FOOD_ICONS||{}).ui_bomb||""}" alt="">
     <h2>No moves left!</h2>
     <p>Your score: <b id="fbStuckScore">0</b><br>
        Continue this same game with a reshuffle, or restart free.</p>
     <button class="bigBtn" id="fbContinueBtn"></button>
     <button class="ghostBtn" id="fbStuckRestart">Restart free</button>
     <button class="ghostBtn" id="fbStuckHome">Home</button>
   </div>
 </div>`;
$("app").appendChild(scr);

$("fbHomeBtn").onclick=closeFB;
$("fbRestartBtn").onclick=()=>{ if(confirm("Restart this game? Your current score will reset.")) newGame(); };
document.querySelectorAll(".fbTool[data-tool]").forEach(b=>{
  b.onclick=()=>{ tool = tool===b.dataset.tool ? null : b.dataset.tool; swapFirst=-1; renderFB(); };
});
$("fbUnlockClose").onclick=closeFB;
$("fbUnlockBtn").onclick=()=>{
  if(coins()<150){ needCoins(); return; }
  changeCoins(-150); FB.unlocked=true; saveFB();
  $("fbUnlock").classList.add("hidden");
  showBanner(ui("blast")+" Foodblast unlocked forever!",2200);
  newGame();
};
$("fbContinueBtn").onclick=()=>{
  const cost=continueCost();
  if(coins()<cost){ needCoins(); return; }
  changeCoins(-cost);
  // reshuffle: shuffle colours of filled cells, clear a few, fresh shapes
  const filled=FB.board.map((c,i)=>c>=0?i:-1).filter(i=>i>=0);
  const cols=filled.map(i=>FB.board[i]).sort(()=>Math.random()-0.5);
  filled.forEach((pos,k)=>FB.board[pos]=cols[k]);
  filled.sort(()=>Math.random()-0.5).slice(0,Math.ceil(filled.length*0.25))
        .forEach(i=>FB.board[i]=-1);
  FB.over=false; refillShapes();
  $("fbStuck").classList.add("hidden");
  resolveMatches(); afterMove();
};
$("fbStuckRestart").onclick=()=>{ $("fbStuck").classList.add("hidden"); newGame(); };
$("fbStuckHome").onclick=closeFB;

/* demo tracking: first finished game uses the free demo */
const _showStuck=showStuck;
showStuck=function(){ if(!FB.unlocked) FB.demoUsed=true; saveFB(); _showStuck(); };
loadFB();
})();
