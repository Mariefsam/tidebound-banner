// Staging scenes for screenshots: cover is live mid-battle gameplay, never a title screen.
export function stageShot(state, api) {
  const q = new URLSearchParams(location.search).get('shot');
  if (!q) return;
  const byId = id => state.units.find(u=>u.id===id);
  if (q==='cover' || q==='play') {
    // Mid-battle: heroes crossed to the ford, damage taken, log full, archer selected with targets.
    Object.assign(byId('knight'), {x:4,y:3,hp:26});
    Object.assign(byId('archer'), {x:3,y:5,hp:22});
    Object.assign(byId('mage'), {x:3,y:4,hp:16});
    Object.assign(byId('cleric'), {x:2,y:4,hp:24});
    Object.assign(byId('brute'), {x:6,y:4,hp:31});
    Object.assign(byId('raider1'), {x:5,y:3,hp:15});
    Object.assign(byId('raider2'), {x:7,y:5,hp:26});
    Object.assign(byId('hexer'), {x:8,y:4,hp:20});
    Object.assign(byId('stalker'), {x:7,y:2,hp:13});
    state.round = 3;
    state.logLines = [
      '<b>Round 3</b> - your turn. 5 enemies remain.',
      '<b>Ilsa</b> hits Ford Brute for <b>12</b> (90% hit). 31 HP left',
      'Ember Splash burns Ash Raider for 5.',
      '<b>Cinder Hexer</b> hits Ilsa for <b>11</b> (90% hit). 16 HP left',
      '<b>Ser Brann</b> moves to Ford crossing.',
      '<b>Wren</b> hits Ash Stalker for <b>9</b> (90% hit). 13 HP left',
    ];
    api.setSelected(byId('knight'));
  }
  if (q==='attack') {
    Object.assign(byId('knight'), {x:5,y:4,hp:20});
    Object.assign(byId('brute'), {x:6,y:4,hp:18});
    Object.assign(byId('archer'), {x:4,y:5,hp:22});
    Object.assign(byId('mage'), {x:3,y:3,hp:20});
    Object.assign(byId('cleric'), {x:2,y:4,hp:24});
    state.round = 4;
    state.logLines = ['<b>Round 4</b> - Ser Brann faces the Ford Brute.','<b>Mira</b> mends Ser Brann +12 HP (20/34).','<b>Ford Brute</b> hits Ser Brann for <b>14</b>. 20 HP left'];
    api.setSelected(byId('knight'));
  }
  if (q==='victory') {
    for (const u of state.units.filter(u=>u.side==='red')) u.hp=0;
    Object.assign(byId('knight'), {x:7,y:4,hp:18});
    Object.assign(byId('archer'), {x:6,y:5,hp:22});
    state.round = 6; state.over = true;
    document.getElementById('result').textContent='VICTORY - THE FORD HOLDS';
    document.getElementById('result').style.display='flex';
    state.logLines = ['<b>Cinder Hexer defeated!</b>','<b>Wren</b> hits Cinder Hexer for <b>13</b> - LETHAL.','The Ashen Warband breaks. The banner stands.'];
    api.render();
  }
  requestAnimationFrame(()=>requestAnimationFrame(()=>{ window.__shotReady = true; }));
}
