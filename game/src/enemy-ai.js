// Enemy AI: advance on the weakest reachable hero, prefer kills, use cover.
import { reachableTiles, manhattan, terrainAt } from './map-terrain.js';
import { damagePreview } from './unit-classes.js';
export function enemyTakeTurn(state, log, strike) {
  for (const e of state.units.filter(u=>u.side==='red'&&u.hp>0)) {
    if (state.over) return;
    const heroes = state.units.filter(u=>u.side==='blue'&&u.hp>0);
    if (!heroes.length) return;
    let target = heroes.sort((a,b)=>a.hp-b.hp)[0];
    if (manhattan(e,target) > e.range) {
      const tiles = reachableTiles(e, state.units);
      tiles.sort((a,b)=>{
        const da=Math.abs(a[0]-target.x)+Math.abs(a[1]-target.y), db=Math.abs(b[0]-target.x)+Math.abs(b[1]-target.y);
        const cover = t => terrainAt(t[0],t[1])==='F' ? -0.5 : 0;
        return (da+cover(a))-(db+cover(b));
      });
      if (tiles.length) { e.x=tiles[0][0]; e.y=tiles[0][1]; log(`${e.name} advances to the ford.`); }
    }
    const inRange = heroes.filter(h=>manhattan(e,h)<=e.range)
      .sort((a,b)=>damagePreview(e,b,terrainAt).dmg-b.hp - (damagePreview(e,a,terrainAt).dmg-a.hp));
    if (inRange.length) strike(e, inRange[0]);
    e.moved = e.acted = true;
  }
}
