// The ford map: terrain changes the plan - forest cover, hill damage, water chokepoint.
export const COLS = 10, ROWS = 8, TILE = 76;
// . plain  F forest  H hill  W water  B bridge/ford
export const MAP = [
  "..F....F..",
  ".F..WW..H.",
  "....WW.F..",
  ".H..BB....",
  "....BB..F.",
  "..F.WW....",
  ".H..WW..F.",
  "..F....H..",
];
export const terrainAt = (x, y) => MAP[y][x];
export const terrainName = t => ({'.':'Plain','F':'Forest cover -30% dmg','H':'Hill +2 dmg','W':'River (blocked)','B':'Ford crossing'}[t]);
export const moveCost = t => t === 'W' ? 99 : t === 'F' ? 2 : 1;
export function reachableTiles(unit, units) {
  const dist = new Map(), key = (x,y)=>x+','+y;
  const queue = [[unit.x, unit.y, 0]]; dist.set(key(unit.x,unit.y), 0);
  while (queue.length) {
    const [x,y,d] = queue.shift();
    for (const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx=x+dx, ny=y+dy;
      if (nx<0||ny<0||nx>=COLS||ny>=ROWS) continue;
      if (units.some(u=>u.hp>0&&u.x===nx&&u.y===ny)) continue;
      const nd = d + moveCost(terrainAt(nx,ny));
      if (nd <= unit.move && (dist.get(key(nx,ny)) ?? 99) > nd) { dist.set(key(nx,ny), nd); queue.push([nx,ny,nd]); }
    }
  }
  dist.delete(key(unit.x,unit.y));
  return [...dist.keys()].map(k=>k.split(',').map(Number));
}
export const manhattan = (a,b) => Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
