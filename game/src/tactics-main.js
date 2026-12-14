// Tidebound Banner: complete turn-based tactics - grid, moves, ranges, turn order, enemy force.
import { COLS, ROWS, TILE, terrainAt, terrainName, reachableTiles, manhattan } from './map-terrain.js';
import { makeUnits, damagePreview } from './unit-classes.js';
import { enemyTakeTurn } from './enemy-ai.js';
import { stageShot } from './shots-staging.js';

const cv = document.getElementById('board'), ctx = cv.getContext('2d');
const state = { units: makeUnits(), round: 1, phase: 'blue', selected: null, over: false, logLines: [] };
let seed = 7; const rand = () => (seed = (seed*1103515245+12345)%2147483648) / 2147483648;

function log(msg) { state.logLines.unshift(msg); state.logLines = state.logLines.slice(0,9); render(); }
function alive(side){ return state.units.filter(u=>u.side===side&&u.hp>0); }
function checkEnd() {
  if (!alive('red').length) { state.over=true; showResult('VICTORY - THE FORD HOLDS'); }
  else if (!alive('blue').length) { state.over=true; showResult('DEFEAT - THE BANNER FALLS'); }
}
function showResult(t){ const r=document.getElementById('result'); r.textContent=t; r.style.display='flex'; }

function strike(att, def) {
  const p = damagePreview(att, def, terrainAt);
  const roll = Math.floor(rand()*100);
  if (roll >= p.hit) { log(`<b>${att.name}</b> misses ${def.name} (${p.hit}% hit, rolled ${roll}) - forest cover saves them.`); }
  else {
    def.hp -= p.dmg;
    log(`<b>${att.name}</b> hits ${def.name} for <b>${p.dmg}</b> (${p.hit}% hit). ${def.hp>0?def.hp+' HP left':'<b>defeated!</b>'}`);
    if (att.cls==='Mage') for (const u of state.units.filter(u=>u.side!==att.side&&u.hp>0&&u!==def&&manhattan(u,def)===1)) { u.hp-=5; log(`Ember Splash burns ${u.name} for 5.`); }
  }
  att.acted = true; checkEnd(); render();
}
function heal(cleric, ally){ ally.hp=Math.min(ally.maxHp, ally.hp+12); cleric.acted=true; log(`<b>${cleric.name}</b> mends ${ally.name} +12 HP (${ally.hp}/${ally.maxHp}).`); render(); }

function endTurn() {
  if (state.over || state.phase!=='blue') return;
  state.phase='red'; state.selected=null; render();
  setTimeout(()=>{
    enemyTakeTurn(state, m=>{state.logLines.unshift(m);}, strike);
    state.round++; state.phase='blue';
    for (const u of state.units) { u.moved=false; u.acted=false; }
    log(`<b>Round ${state.round}</b> - your turn. ${alive('red').length} enemies remain.`);
    checkEnd(); render();
  }, 450);
}

cv.addEventListener('click', ev=>{
  if (state.over || state.phase!=='blue') return;
  const r = cv.getBoundingClientRect();
  const x = Math.floor((ev.clientX-r.left)/TILE), y = Math.floor((ev.clientY-r.top)/TILE);
  const clicked = state.units.find(u=>u.hp>0&&u.x===x&&u.y===y);
  const sel = state.selected;
  if (sel && clicked && clicked.side==='red' && !sel.acted && manhattan(sel,clicked)<=sel.range) { strike(sel,clicked); return; }
  if (sel && sel.cls==='Cleric' && clicked && clicked.side==='blue' && clicked!==sel && !sel.acted && manhattan(sel,clicked)<=sel.range) { heal(sel,clicked); return; }
  if (clicked && clicked.side==='blue') { state.selected=clicked; render(); return; }
  if (sel && !sel.moved && reachableTiles(sel,state.units).some(([tx,ty])=>tx===x&&ty===y)) {
    sel.x=x; sel.y=y; sel.moved=true;
    log(`<b>${sel.name}</b> moves to ${terrainName(terrainAt(x,y))}.`);
    render();
  }
});
document.getElementById('btn-end').onclick = endTurn;
document.getElementById('btn-wait').onclick = ()=>{ if(state.selected){state.selected.moved=state.selected.acted=true; log(`<b>${state.selected.name}</b> waits, holding position.`); render();} };
document.getElementById('btn-attack').onclick = ()=>{ const s=state.selected; if(s) log(`<b>${s.name}</b>: click a red enemy within range ${s.range} to strike.`); };
document.getElementById('btn-ability').onclick = ()=>{ const s=state.selected; if(s) log(`<b>${s.name}</b> - ${s.ability}`); };
addEventListener('keydown', e=>{ if(e.key==='Enter'||e.key===' ') endTurn(); if(e.key==='Tab'){e.preventDefault(); const ready=alive('blue').filter(u=>!u.acted); if(ready.length){state.selected=ready[0]; render();}} });

const COLORS = {'.':'#7a9a52','F':'#3f6b35','H':'#a98a5b','W':'#2e6da8','B':'#b59a6a'};
function draw() {
  for (let y=0;y<ROWS;y++) for (let x=0;x<COLS;x++) {
    const t=terrainAt(x,y); ctx.fillStyle=COLORS[t]; ctx.fillRect(x*TILE,y*TILE,TILE,TILE);
    ctx.strokeStyle='rgba(0,0,0,.35)'; ctx.strokeRect(x*TILE+.5,y*TILE+.5,TILE-1,TILE-1);
    ctx.font='26px Arial'; ctx.textAlign='center';
    if(t==='F'){ctx.fillText('🌲',x*TILE+20,y*TILE+30);}
    if(t==='H'){ctx.fillText('⛰',x*TILE+20,y*TILE+30);}
    if(t==='W'){ctx.fillStyle='rgba(255,255,255,.5)';ctx.font='20px Arial';ctx.fillText('≈',x*TILE+38,y*TILE+30);}
  }
  const sel=state.selected;
  if (sel && state.phase==='blue') {
    if (!sel.moved) for (const [x,y] of reachableTiles(sel,state.units)) { ctx.fillStyle='rgba(59,130,246,.75)'; ctx.fillRect(x*TILE+3,y*TILE+3,TILE-6,TILE-6); }
    if (!sel.acted) for (const e of alive('red')) if (manhattan(sel,e)<=sel.range) { ctx.strokeStyle='#ff3b30'; ctx.lineWidth=5; ctx.strokeRect(e.x*TILE+4,e.y*TILE+4,TILE-8,TILE-8); ctx.lineWidth=1; }
    ctx.strokeStyle='#ffd76a'; ctx.lineWidth=5; ctx.strokeRect(sel.x*TILE+3,sel.y*TILE+3,TILE-6,TILE-6); ctx.lineWidth=1;
  }
  for (const u of state.units.filter(u=>u.hp>0)) {
    const cx=u.x*TILE+38, cy=u.y*TILE+40;
    ctx.beginPath(); ctx.arc(cx,cy,27,0,7); ctx.fillStyle=u.color; ctx.fill();
    ctx.lineWidth=4; ctx.strokeStyle=u.side==='blue'?'#dbeafe':'#450a0a'; ctx.stroke(); ctx.lineWidth=1;
    if (u.acted && u.side==='blue') { ctx.fillStyle='rgba(0,0,0,.45)'; ctx.beginPath(); ctx.arc(cx,cy,27,0,7); ctx.fill(); }
    ctx.fillStyle='#fff'; ctx.font='30px Arial'; ctx.textAlign='center'; ctx.fillText(u.icon,cx,cy+11);
    ctx.fillStyle='#111'; ctx.fillRect(cx-26,cy+24,52,9);
    ctx.fillStyle=u.hp/u.maxHp>.4?'#4ade80':'#f87171'; ctx.fillRect(cx-25,cy+25,50*Math.max(0,u.hp)/u.maxHp,7);
    ctx.fillStyle='#fff'; ctx.font='bold 13px Arial'; ctx.fillText(u.hp+'',cx,cy-30);
  }
}
function render() {
  draw();
  document.getElementById('turn-banner').textContent = state.over ? 'BATTLE OVER' : `ROUND ${state.round} - ${state.phase==='blue'?'YOUR TURN':'ENEMY TURN'}`;
  document.getElementById('turn-banner').style.background = state.phase==='blue' ? '#1d4ed8' : '#991b1b';
  const order=[...alive('blue'),...alive('red')];
  document.getElementById('turn-order').innerHTML = '<span class="chip">TURN ORDER</span>'+order.map(u=>
    `<span class="chip ${u.side} ${state.selected===u?'active':''} ${u.acted?'done':''}">${u.icon} ${u.name} ${u.hp}HP</span>`).join('');
  const s=state.selected;
  document.getElementById('unit-card').innerHTML = s ?
    `<b style="font-size:20px">${s.icon} ${s.name}</b> - ${s.cls}<br>HP <b>${s.hp}/${s.maxHp}</b> · Move <b>${s.move}</b> · Range <b>${s.range}</b> · Damage <b>${s.dmg}</b><br>Terrain: ${terrainName(terrainAt(s.x,s.y))}<br><i>${s.ability}</i>` :
    `<b>Select a blue unit</b><br>4 heroes vs ${alive('red').length} Ashen enemies.<br>Blue tiles = move range. Red outline = attackable.`;
  const targets = s&&!s.acted ? alive('red').filter(e=>manhattan(s,e)<=s.range) : [];
  document.getElementById('preview').innerHTML = targets.length ?
    targets.map(e=>{const p=damagePreview(s,e,terrainAt);return `⚔ ${s.name} → ${e.name}: <b>${p.dmg} dmg, ${p.hit}% hit</b>${p.lethal?' - LETHAL':''}`;}).join('<br>') :
    (s?`${s.name} ready - move, then strike.`:'Damage preview appears here.');
  document.getElementById('battle-log').innerHTML = state.logLines.join('<br>');
}
log('<b>Round 1</b> - the Ashen Warband holds the far bank. Cross the ford!');
log('Wren the Archer can shoot range 3 over the river.');
log('Forest cover cuts damage 30% - position matters.');
state.selected = state.units[1];
render();
stageShot(state, {strike, heal, log, render, endTurn, setSelected:u=>{state.selected=u;render();}});
