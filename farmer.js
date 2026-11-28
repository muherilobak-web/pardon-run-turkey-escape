// The farmer of Pardon Run: patrols his ground, grows suspicious when the
// turkey crosses his line of sight, chases when he is sure, and searches
// the last place he saw feathers when the trail goes cold.

export const FARMER_STATES = {
  PATROL: 'patrol',
  SUSPICIOUS: 'suspicious',
  CHASE: 'chase',
  SEARCH: 'search',
};

export function makeFarmer(act) {
  return {
    x: act.farmerStart,
    y: 400,
    facing: 1,
    state: FARMER_STATES.PATROL,
    stateTime: 0,
    patrolTarget: act.patrolCenter + act.patrolRange,
    lastSeenX: 0,
    chaseTime: 0,
    stumbleTime: 0,
    searchTime: 0,
    speed: 0,
  };
}

export function farmerLabel(state) {
  if (state === FARMER_STATES.PATROL) return 'PETANI: BERPATROLI';
  if (state === FARMER_STATES.SUSPICIOUS) return 'PETANI: CURIGA!';
  if (state === FARMER_STATES.CHASE) return 'PETANI: MENGEJAR!!';
  return 'PETANI: MENCARI...';
}

function canSeeFarmer(farmer, turkey, act) {
  if (turkey.hidden) return false;
  if (turkey.invulnerable > 0 && turkey.x < farmer.x) return false;
  const dx = turkey.x - farmer.x;
  if (dx * farmer.facing <= 0) return false;
  if (Math.abs(dx) > act.farmerSight) return false;
  if (Math.abs(turkey.y - 400) > 130) return false;
  return true;
}

function setState(farmer, next, sounds) {
  if (farmer.state === next) return;
  farmer.state = next;
  farmer.stateTime = 0;
  if (next === FARMER_STATES.SUSPICIOUS && sounds) sounds.alert();
  if (next === FARMER_STATES.CHASE && sounds) sounds.alert();
}

export function updateFarmer(farmer, turkey, act, dt, sounds) {
  farmer.stateTime += dt;
  if (farmer.stumbleTime > 0) farmer.stumbleTime -= dt;

  const sees = canSeeFarmer(farmer, turkey, act);
  if (sees) {
    farmer.lastSeenX = turkey.x;
    if (farmer.state === FARMER_STATES.PATROL || farmer.state === FARMER_STATES.SEARCH) {
      setState(farmer, FARMER_STATES.SUSPICIOUS, sounds);
    }
  }

  if (farmer.state === FARMER_STATES.PATROL) {
    const speed = 70;
    const dir = farmer.patrolTarget > farmer.x ? 1 : -1;
    farmer.facing = dir;
    farmer.x += dir * speed * dt;
    if (Math.abs(farmer.x - farmer.patrolTarget) < 12) {
      farmer.patrolTarget =
        farmer.patrolTarget > act.patrolCenter
          ? act.patrolCenter - act.patrolRange
          : act.patrolCenter + act.patrolRange;
    }
    farmer.speed = speed;
    if (turkey.x - farmer.x > 900) farmer.x = turkey.x - 700;
  } else if (farmer.state === FARMER_STATES.SUSPICIOUS) {
    farmer.facing = turkey.x >= farmer.x ? 1 : -1;
    farmer.speed = 0;
    if (farmer.stateTime > 0.7) {
      if (sees) setState(farmer, FARMER_STATES.CHASE, sounds);
      else setState(farmer, FARMER_STATES.PATROL, sounds);
    }
  } else if (farmer.state === FARMER_STATES.CHASE) {
    farmer.chaseTime += dt;
    farmer.facing = turkey.x >= farmer.x ? 1 : -1;
    let speed = act.farmerSpeed;
    if (farmer.stumbleTime > 0) speed *= 0.35;
    farmer.x += farmer.facing * speed * dt;
    farmer.speed = speed;
    const gap = Math.abs(turkey.x - farmer.x);
    if (turkey.hidden && farmer.stateTime > 1.2) {
      setState(farmer, FARMER_STATES.SEARCH, sounds);
      farmer.searchTime = 0;
    } else if (!sees && gap > 520 && farmer.stateTime > 2.0) {
      setState(farmer, FARMER_STATES.SEARCH, sounds);
      farmer.searchTime = 0;
    }
  } else if (farmer.state === FARMER_STATES.SEARCH) {
    farmer.searchTime += dt;
    const dir = farmer.lastSeenX > farmer.x ? 1 : -1;
    if (Math.abs(farmer.x - farmer.lastSeenX) > 24 && farmer.searchTime < 2.2) {
      farmer.facing = dir;
      farmer.x += dir * 120 * dt;
      farmer.speed = 120;
    } else {
      farmer.speed = 0;
      farmer.facing = farmer.searchTime % 1.2 < 0.6 ? 1 : -1;
      if (farmer.searchTime > 3.0) {
        farmer.patrolTarget = farmer.x + 200;
        setState(farmer, FARMER_STATES.PATROL, sounds);
      }
    }
  }

  // The farmer hops fences clumsily and loses a beat each time.
  for (const fence of act.fences) {
    if (Math.abs(farmer.x - (fence.x + fence.width / 2)) < 20 && farmer.stumbleTime <= 0) {
      if (farmer.state === FARMER_STATES.CHASE) farmer.stumbleTime = 0.45;
    }
  }
  if (farmer.x < 20) farmer.x = 20;
  if (farmer.x > 3380) farmer.x = 3380;
}
