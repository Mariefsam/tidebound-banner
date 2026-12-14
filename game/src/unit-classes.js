// Unit classes with distinct silhouettes, moves, ranges and combining abilities.
export function makeUnits() {
  const U = (id,name,side,cls,x,y,hp,move,range,dmg,icon,color,ability) =>
    ({id,name,side,cls,x,y,hp,maxHp:hp,move,range,dmg,icon,color,ability,moved:false,acted:false});
  return [
    U('knight','Ser Brann','blue','Knight',1,3,34,4,1,11,'♞','#3b82f6','Shield Wall: adjacent allies take -4 damage'),
    U('archer','Wren','blue','Archer',1,5,22,4,3,9,'➶','#38bdf8','Long Shot: +4 damage from a hill'),
    U('mage','Ilsa','blue','Mage',0,4,20,3,2,12,'✦','#a78bfa','Ember Splash: hits neighbours for 5'),
    U('cleric','Mira','blue','Cleric',0,2,24,4,2,6,'✚','#34d399','Mend: heal an ally for 12 instead of attacking'),
    U('raider1','Ash Raider','red','Raider',8,3,26,4,1,10,'♟','#ef4444',''),
    U('raider2','Ash Raider','red','Raider',8,5,26,4,1,10,'♟','#ef4444',''),
    U('hexer','Cinder Hexer','red','Hexer',9,4,20,3,2,11,'☠','#f97316',''),
    U('brute','Ford Brute','red','Brute',7,4,42,3,1,14,'♜','#dc2626',''),
    U('stalker','Ash Stalker','red','Stalker',9,1,22,5,1,9,'♝','#fb7185',''),
  ];
}
export function damagePreview(attacker, defender, terrainAt) {
  let dmg = attacker.dmg;
  if (terrainAt(attacker.x, attacker.y) === 'H') dmg += 2;
  if (attacker.cls === 'Archer' && terrainAt(attacker.x, attacker.y) === 'H') dmg += 4;
  if (terrainAt(defender.x, defender.y) === 'F') dmg = Math.round(dmg * 0.7);
  const hit = terrainAt(defender.x, defender.y) === 'F' ? 75 : 90;
  return { dmg, hit, lethal: dmg >= defender.hp };
}
