// All canvas drawing for Pardon Run: the farmyard, the barn, the kitchen,
// the turkey, the farmer, the HUD and the menus. Everything is drawn from
// shapes, so the game needs no image files at all.

import { GROUND_Y, DOOR_X } from './levels.js';
import { FARMER_STATES, farmerLabel } from './farmer.js';

export const VIEW_W = 1280;
export const VIEW_H = 480;

export function startButtonRect() {
  return { x: 490, y: 356, w: 300, h: 62 };
}

export function againButtonRect() {
  return { x: 490, y: 372, w: 300, h: 62 };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align, weight, font) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 'bold'} ${size}px ${font || 'Trebuchet MS, Verdana, sans-serif'}`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function textOutlined(ctx, str, x, y, size, color, align, weight) {
  ctx.font = `${weight || 'bold'} ${size}px Trebuchet MS, Verdana, sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(32,18,8,0.9)';
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 20, size / 20);
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-11, -4, -6, -12, 0, -6);
  ctx.bezierCurveTo(6, -12, 11, -4, 0, 6);
  ctx.closePath();
  ctx.fillStyle = filled ? '#e83a3a' : '#5a3a30';
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#fff2dd';
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------- turkey

export function drawTurkey(ctx, turkey, time, hidden) {
  const x = turkey.x;
  const y = turkey.y;
  const sprinting = turkey.sprinting;
  const phase = turkey.runPhase;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(turkey.facing, 1);

  const legSwing = turkey.onGround ? Math.sin(phase) * 10 : 4;
  const bodyBob = turkey.onGround ? Math.abs(Math.sin(phase)) * -3 : 0;

  // Legs.
  ctx.strokeStyle = '#e8a13c';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -22);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(8, -22);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();

  // Fanned tail.
  const fan = sprinting ? 1.25 : 1;
  for (let i = -2; i <= 2; i++) {
    const angle = (i * 0.42) / fan;
    ctx.save();
    ctx.translate(-26, -46 + bodyBob);
    ctx.rotate(-Math.PI / 2 + angle - 0.5);
    ctx.fillStyle = i % 2 === 0 ? '#8a4a1e' : '#b06a2c';
    ctx.beginPath();
    ctx.ellipse(0, -26, 9, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8b93c';
    ctx.beginPath();
    ctx.ellipse(0, -48, 5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Body.
  ctx.fillStyle = '#6b3a17';
  ctx.beginPath();
  ctx.ellipse(0, -34 + bodyBob, 34, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a4a1e';
  ctx.beginPath();
  ctx.ellipse(4, -28 + bodyBob, 26, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing.
  ctx.fillStyle = '#a05a24';
  ctx.beginPath();
  ctx.ellipse(-2, -34 + bodyBob, 20, 12, -0.4, 0, Math.PI * 2);
  ctx.fill();

  // Neck and head.
  ctx.fillStyle = '#7a3c14';
  ctx.fillRect(20, -72 + bodyBob, 10, 26);
  ctx.fillStyle = '#c96a3a';
  ctx.beginPath();
  ctx.arc(26, -76 + bodyBob, 13, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#f2b705';
  ctx.beginPath();
  ctx.moveTo(36, -78 + bodyBob);
  ctx.lineTo(50, -73 + bodyBob);
  ctx.lineTo(36, -69 + bodyBob);
  ctx.closePath();
  ctx.fill();
  // Wattle.
  ctx.fillStyle = '#e83a3a';
  ctx.beginPath();
  ctx.ellipse(38, -66 + bodyBob, 4, 7, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(29, -80 + bodyBob, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#201409';
  ctx.beginPath();
  ctx.arc(30, -80 + bodyBob, 2.2, 0, Math.PI * 2);
  ctx.fill();

  if (turkey.invulnerable > 0 && Math.floor(time * 10) % 2 === 0) {
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(0, -40, 44, 40, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  if (hidden) {
    text(ctx, '...', x - 30, y - 108, 22, '#fff2dd', 'left', 'bold');
  }
}

// ---------------------------------------------------------------- farmer

export function drawFarmer(ctx, farmer, act, time) {
  const x = farmer.x;
  const y = farmer.y;
  const walking = farmer.speed > 5;
  const phase = time * (farmer.state === FARMER_STATES.CHASE ? 14 : 8);
  const legSwing = walking ? Math.sin(phase) * 9 : 0;
  const angry = farmer.state === FARMER_STATES.CHASE || farmer.state === FARMER_STATES.SUSPICIOUS;

  // Vision cone.
  if (farmer.state === FARMER_STATES.PATROL || farmer.state === FARMER_STATES.SUSPICIOUS) {
    const len = act.farmerSight;
    ctx.save();
    ctx.translate(x, y - 96);
    ctx.scale(farmer.facing, 1);
    const grad = ctx.createLinearGradient(0, 0, len, 0);
    grad.addColorStop(0, farmer.state === FARMER_STATES.SUSPICIOUS ? 'rgba(255,60,30,0.30)' : 'rgba(255,220,90,0.20)');
    grad.addColorStop(1, 'rgba(255,220,90,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(len, -52);
    ctx.lineTo(len, 52);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(farmer.facing, 1);

  // Legs (overalls).
  ctx.strokeStyle = '#3a5a8a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-7, -58);
  ctx.lineTo(-7 + legSwing, 0);
  ctx.moveTo(7, -58);
  ctx.lineTo(7 - legSwing, 0);
  ctx.stroke();

  // Body: shirt + overalls.
  ctx.fillStyle = '#c94f2c';
  roundRect(ctx, -24, -108, 48, 54, 10);
  ctx.fill();
  ctx.fillStyle = '#3a5a8a';
  roundRect(ctx, -22, -82, 44, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#f2c94c';
  ctx.fillRect(-14, -82, 6, 12);
  ctx.fillRect(8, -82, 6, 12);

  // Arms, one holding a pitchfork.
  ctx.strokeStyle = '#c94f2c';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(18, -96);
  ctx.lineTo(34, -66 + (angry ? -8 : 0));
  ctx.moveTo(-18, -96);
  ctx.lineTo(-30, -70);
  ctx.stroke();
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(34, -118);
  ctx.lineTo(40, -52);
  ctx.stroke();
  ctx.strokeStyle = '#d8d8d8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(34, -118);
  ctx.lineTo(28, -132);
  ctx.moveTo(34, -118);
  ctx.lineTo(34, -134);
  ctx.moveTo(34, -118);
  ctx.lineTo(40, -132);
  ctx.stroke();

  // Head + beard + straw hat.
  ctx.fillStyle = '#f2c79a';
  ctx.beginPath();
  ctx.arc(0, -122, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e0cc';
  ctx.beginPath();
  ctx.ellipse(0, -108, 15, 10, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#201409';
  ctx.beginPath();
  ctx.arc(7, -126, 2.4, 0, Math.PI * 2);
  ctx.fill();
  if (angry) {
    ctx.strokeStyle = '#201409';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(2, -132);
    ctx.lineTo(12, -130);
    ctx.stroke();
  }
  ctx.fillStyle = '#e8c93c';
  ctx.beginPath();
  ctx.ellipse(0, -136, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8b52c';
  ctx.beginPath();
  ctx.ellipse(0, -144, 17, 9, 0, 0, Math.PI);
  ctx.fill();
  ctx.restore();

  // State bubble.
  const bubble = farmer.state === FARMER_STATES.SUSPICIOUS || farmer.state === FARMER_STATES.CHASE
    ? '!'
    : farmer.state === FARMER_STATES.SEARCH
      ? '?'
      : '';
  if (bubble) {
    ctx.save();
    const bob = Math.sin(time * 6) * 3;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x + 34, y - 168 + bob, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c94f2c';
    ctx.lineWidth = 3;
    ctx.stroke();
    text(ctx, bubble, x + 34, y - 167 + bob, 26, '#c0392b', 'center', 'bold');
    ctx.restore();
  }
}

// ---------------------------------------------------------------- scenery

function drawBackground(ctx, act, camX, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, act.skyTop);
  grad.addColorStop(1, act.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Sun / lamp glow.
  ctx.fillStyle = act.sunColor;
  ctx.beginPath();
  ctx.arc(1080, 66, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.25;
  ctx.beginPath();
  ctx.arc(1080, 66, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 340 - camX * 0.2) % 1400 + 1400) % 1400 - 60;
    const cy = 52 + i * 26;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 4, 36, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant hills / barn silhouette.
  ctx.fillStyle = act.hillColor;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 80) {
    const wx = x + camX;
    ctx.lineTo(x, GROUND_Y - 46 - Math.sin(wx * 0.002) * 26);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  if (act.id === 0) {
    // Farmhouse + barn in the distance.
    const bx = 900 - camX * 0.5;
    ctx.fillStyle = '#a03a22';
    ctx.fillRect(bx, GROUND_Y - 120, 150, 120);
    ctx.fillStyle = '#7a2a16';
    ctx.beginPath();
    ctx.moveTo(bx - 12, GROUND_Y - 118);
    ctx.lineTo(bx + 75, GROUND_Y - 168);
    ctx.lineTo(bx + 162, GROUND_Y - 118);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff3cf';
    ctx.fillRect(bx + 58, GROUND_Y - 78, 34, 78);
  }
  if (act.id === 1) {
    // Barn beams and hanging lantern.
    ctx.fillStyle = 'rgba(40,22,10,0.55)';
    for (let x = -((camX * 0.6) % 180); x < VIEW_W; x += 180) {
      ctx.fillRect(x, 0, 26, GROUND_Y);
    }
    ctx.fillRect(0, 0, VIEW_W, 26);
    const lx = 640;
    ctx.strokeStyle = '#2a1808';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx, 26);
    ctx.lineTo(lx, 74);
    ctx.stroke();
    ctx.fillStyle = '#ffdf8a';
    ctx.beginPath();
    ctx.arc(lx, 92, 16 + Math.sin(time * 3) * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.22;
    ctx.beginPath();
    ctx.arc(lx, 92, 70, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (act.id === 2) {
    // Kitchen: tiled wall band, window, hanging pots.
    ctx.fillStyle = '#f6e8c8';
    ctx.fillRect(0, 0, VIEW_W, 150);
    ctx.strokeStyle = '#d8b98a';
    ctx.lineWidth = 2;
    for (let x = -((camX * 0.4) % 64); x < VIEW_W; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 150);
      ctx.stroke();
    }
    for (let y = 0; y < 150; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(VIEW_W, y);
      ctx.stroke();
    }
    ctx.fillStyle = '#bfe3f2';
    roundRect(ctx, 120, 26, 150, 100, 8);
    ctx.fill();
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(195, 26);
    ctx.lineTo(195, 126);
    ctx.moveTo(120, 76);
    ctx.lineTo(270, 76);
    ctx.stroke();
    // Hanging pots.
    for (let i = 0; i < 3; i++) {
      const px = 480 + i * 130;
      ctx.strokeStyle = '#5a3a20';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, 46);
      ctx.stroke();
      ctx.fillStyle = i === 1 ? '#c96a2c' : '#7a7a7a';
      ctx.beginPath();
      ctx.arc(px, 62, 22, 0, Math.PI);
      ctx.fill();
    }
    // Thanksgiving table silhouette at the back.
    ctx.fillStyle = '#8a4a1e';
    ctx.fillRect(880, GROUND_Y - 96, 260, 14);
    ctx.fillRect(900, GROUND_Y - 82, 14, 82);
    ctx.fillRect(1106, GROUND_Y - 82, 14, 82);
    ctx.fillStyle = '#e8b93c';
    ctx.beginPath();
    ctx.ellipse(1010, GROUND_Y - 108, 42, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ground.
  const ggrad = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW_H);
  ggrad.addColorStop(0, act.groundTop);
  ggrad.addColorStop(1, act.groundBottom);
  ctx.fillStyle = ggrad;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  if (act.id === 2) {
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    for (let x = -((camX) % 96); x < VIEW_W; x += 96) {
      ctx.fillRect(x, GROUND_Y + 40, 48, VIEW_H - GROUND_Y - 40);
    }
  } else {
    ctx.fillStyle = act.grassColor;
    ctx.fillRect(0, GROUND_Y, VIEW_W, 12);
    ctx.strokeStyle = act.grassColor;
    ctx.lineWidth = 3;
    for (let x = -((camX) % 90); x < VIEW_W; x += 90) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y + 2);
      ctx.lineTo(x - 6, GROUND_Y - 10);
      ctx.moveTo(x + 8, GROUND_Y + 2);
      ctx.lineTo(x + 14, GROUND_Y - 9);
      ctx.stroke();
    }
  }
}

function drawFence(ctx, fence, camX) {
  const x = fence.x - camX;
  ctx.fillStyle = '#a06a32';
  ctx.fillRect(x, GROUND_Y - fence.height, 8, fence.height);
  ctx.fillRect(x + fence.width - 8, GROUND_Y - fence.height, 8, fence.height);
  ctx.fillStyle = '#c98a4a';
  ctx.fillRect(x - 6, GROUND_Y - fence.height + 8, fence.width + 12, 9);
  ctx.fillRect(x - 6, GROUND_Y - fence.height + 34, fence.width + 12, 9);
}

function drawHaystack(ctx, hay, camX, time) {
  const x = hay.x - camX;
  ctx.fillStyle = '#d8a93c';
  ctx.beginPath();
  ctx.moveTo(x, GROUND_Y);
  ctx.quadraticCurveTo(x + hay.width / 2, GROUND_Y - hay.height - 26, x + hay.width, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#a87a1e';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 6; i++) {
    const hx = x + 14 + i * 15;
    ctx.beginPath();
    ctx.moveTo(hx, GROUND_Y - 8);
    ctx.quadraticCurveTo(hx + 4, GROUND_Y - 44 - (i % 3) * 10, hx + 10, GROUND_Y - 62 - (i % 2) * 8);
    ctx.stroke();
  }
  textOutlined(ctx, 'SEMBUNYI ↓', x + hay.width / 2, GROUND_Y - hay.height - 34, 13, '#fff2dd', 'center', 'bold');
}

function drawFood(ctx, item, camX, time) {
  const x = item.x - camX;
  const y = item.y + Math.sin(time * 3 + item.x) * 3;
  if (item.kind === 'corn') {
    ctx.fillStyle = '#f2c94c';
    ctx.beginPath();
    ctx.ellipse(x, y, 10, 18, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 6, y - 10);
    ctx.lineTo(x + 4, y + 8);
    ctx.moveTo(x + 2, y - 12);
    ctx.lineTo(x + 8, y + 4);
    ctx.stroke();
    ctx.fillStyle = '#5a8a2c';
    ctx.beginPath();
    ctx.moveTo(x - 4, y + 14);
    ctx.lineTo(x - 12, y + 28);
    ctx.lineTo(x + 2, y + 22);
    ctx.closePath();
    ctx.fill();
  } else if (item.kind === 'pumpkin') {
    ctx.fillStyle = '#e86a1e';
    ctx.beginPath();
    ctx.ellipse(x, y, 20, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b34a10';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y, 11, 16, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#5a8a2c';
    ctx.fillRect(x - 2, y - 22, 5, 8);
  } else {
    ctx.fillStyle = '#a06a32';
    ctx.beginPath();
    ctx.arc(x, y + 4, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a4a1e';
    ctx.beginPath();
    ctx.ellipse(x, y - 4, 11, 6, 0, Math.PI, 0);
    ctx.fill();
  }
}

function drawOven(ctx, oven, camX, time) {
  const x = oven.x - camX;
  const firing = oven.state === 'fire';
  const warning = oven.state === 'warn';
  ctx.fillStyle = '#5a5a5a';
  roundRect(ctx, x, GROUND_Y - oven.height, oven.width, oven.height, 8);
  ctx.fill();
  ctx.fillStyle = '#3a3a3a';
  roundRect(ctx, x + 10, GROUND_Y - 96, oven.width - 20, 62, 6);
  ctx.fill();
  if (firing) {
    ctx.fillStyle = '#ff9a1e';
    roundRect(ctx, x + 14, GROUND_Y - 92, oven.width - 28, 54, 4);
    ctx.fill();
    ctx.fillStyle = '#fff3a0';
    roundRect(ctx, x + 22, GROUND_Y - 84, oven.width - 44, 38, 4);
    ctx.fill();
  } else if (warning) {
    ctx.fillStyle = Math.floor(time * 8) % 2 === 0 ? '#ff3b1e' : '#7a1e10';
    roundRect(ctx, x + 14, GROUND_Y - 92, oven.width - 28, 54, 4);
    ctx.fill();
  } else {
    ctx.fillStyle = '#2a2a2a';
    roundRect(ctx, x + 14, GROUND_Y - 92, oven.width - 28, 54, 4);
    ctx.fill();
  }
  ctx.fillStyle = '#e8e8e8';
  ctx.fillRect(x + 8, GROUND_Y - 122, oven.width - 16, 8);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.arc(x + 24 + i * 24, GROUND_Y - 118, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  text(ctx, 'OVEN', x + oven.width / 2, GROUND_Y - oven.height - 14, 15, '#fff2dd', 'center', 'bold');
  if (warning) {
    textOutlined(ctx, '⚠ AWAS PANAS! ⚠', x + oven.width / 2, GROUND_Y - oven.height - 36, 15, '#ffdf3a', 'center', 'bold');
  }
  if (firing) {
    // Flame jets across the floor in front of the oven.
    for (let i = 0; i < 5; i++) {
      const fx = x + oven.width + 8 + i * 26;
      const fh = 34 + Math.sin(time * 22 + i * 1.7) * 14;
      ctx.fillStyle = i % 2 === 0 ? '#ff7a1e' : '#ffc93c';
      ctx.beginPath();
      ctx.moveTo(fx, GROUND_Y);
      ctx.quadraticCurveTo(fx + 8, GROUND_Y - fh - 16, fx + 20, GROUND_Y - fh);
      ctx.quadraticCurveTo(fx + 26, GROUND_Y - fh / 2, fx + 22, GROUND_Y);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function drawKnife(ctx, knife, camX, time) {
  const x = knife.x - camX;
  ctx.save();
  ctx.translate(x, GROUND_Y - 12);
  ctx.scale(knife.dir, 1);
  ctx.fillStyle = '#d8d8d8';
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(44, -4);
  ctx.lineTo(52, 0);
  ctx.lineTo(44, 4);
  ctx.lineTo(0, 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(6, -5);
  ctx.lineTo(40, -2);
  ctx.lineTo(6, 1);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5a3a20';
  ctx.fillRect(-22, -6, 22, 12);
  ctx.restore();
  textOutlined(ctx, 'PISAU!', x, GROUND_Y - 42, 12, '#ffdf3a', 'center', 'bold');
}

function drawDoor(ctx, camX, time) {
  const x = DOOR_X - camX;
  const glow = 0.5 + Math.sin(time * 3) * 0.2;
  ctx.fillStyle = `rgba(255,240,180,${glow})`;
  ctx.beginPath();
  ctx.arc(x + 40, GROUND_Y - 130, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a4a26';
  roundRect(ctx, x, GROUND_Y - 190, 80, 190, 8);
  ctx.fill();
  ctx.fillStyle = '#e8c93c';
  ctx.beginPath();
  ctx.arc(x + 62, GROUND_Y - 95, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff2dd';
  roundRect(ctx, x - 26, GROUND_Y - 236, 132, 30, 6);
  ctx.fill();
  text(ctx, 'PINTU BELAKANG', x + 40, GROUND_Y - 220, 13, '#7a3a10', 'center', 'bold');
}

// ---------------------------------------------------------------- HUD

export function drawHUD(ctx, game) {
  const act = game.act;
  ctx.fillStyle = 'rgba(32,18,8,0.82)';
  ctx.fillRect(0, 0, VIEW_W, 56);
  ctx.fillStyle = act.accent;
  ctx.fillRect(0, 56, VIEW_W, 4);

  text(ctx, `SKOR ${String(game.score).padStart(5, '0')}`, 18, 22, 24, '#fff2dd', 'left', 'bold');
  text(ctx, act.name, 18, 46, 13, '#ffd98a', 'left', 'bold');

  // Distance bar.
  const barX = 420;
  const barW = 440;
  const progress = Math.min(1, game.turkey.x / DOOR_X);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, barX, 14, barW, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#7fae4c';
  roundRect(ctx, barX, 14, barW * progress, 16, 8);
  ctx.fill();
  text(ctx, '🦃', barX + barW * progress - 8, 22, 18, '#fff', 'center');
  text(ctx, '🚪', barX + barW + 16, 22, 18, '#fff', 'center');
  text(ctx, `JARAK ${game.metersLeft}m KE PINTU`, barX + barW / 2, 46, 13, '#fff2dd', 'center', 'bold');

  // Lives.
  for (let i = 0; i < 3; i++) {
    drawHeart(ctx, 950 + i * 30, 22, 24, i < game.lives);
  }
  text(ctx, 'NYAWA', 920, 46, 12, '#fff2dd', 'center', 'bold');

  // Stamina.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, 1050, 14, 150, 14, 7);
  ctx.fill();
  ctx.fillStyle = game.turkey.stamina > 25 ? '#4caf50' : '#ff9800';
  roundRect(ctx, 1050, 14, 150 * (game.turkey.stamina / 100), 14, 7);
  ctx.fill();
  text(ctx, 'SPRINT (SHIFT)', 1125, 46, 12, '#fff2dd', 'center', 'bold');

  // Farmer state pill.
  const state = game.farmer.state;
  const pillColor =
    state === FARMER_STATES.CHASE ? '#c0392b' : state === FARMER_STATES.SUSPICIOUS ? '#e67e22' : state === FARMER_STATES.SEARCH ? '#2980b9' : '#27ae60';
  ctx.fillStyle = pillColor;
  roundRect(ctx, 18, 66, 210, 26, 13);
  ctx.fill();
  text(ctx, farmerLabel(state), 123, 80, 13, '#fff', 'center', 'bold');

  if (game.message) {
    textOutlined(ctx, game.message, VIEW_W / 2, 108, 26, '#fff2dd', 'center', 'bold');
  }
  text(ctx, '← → gerak   SPASI lompat   SHIFT sprint   ↓ sembunyi di jerami   M suara', VIEW_W / 2, VIEW_H - 12, 13, 'rgba(255,242,221,0.85)', 'center');
}

// ---------------------------------------------------------------- full frames

export function drawGameFrame(ctx, game, time) {
  const act = game.act;
  const camX = game.cameraX;
  drawBackground(ctx, act, camX, time);

  // Creaky floor zones.
  for (const zone of act.creaky) {
    const x = zone.x - camX;
    ctx.fillStyle = 'rgba(60,30,10,0.5)';
    ctx.fillRect(x, GROUND_Y - 4, zone.width, 8);
    ctx.strokeStyle = '#e8b93c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 10, GROUND_Y - 2);
    ctx.lineTo(x + zone.width / 2, GROUND_Y + 4);
    ctx.lineTo(x + zone.width - 10, GROUND_Y - 2);
    ctx.stroke();
    text(ctx, 'LANTAI BERDERIT', x + zone.width / 2, GROUND_Y - 18, 11, '#ffdf8a', 'center', 'bold');
  }

  drawDoor(ctx, camX, time);
  for (const fence of act.fences) drawFence(ctx, fence, camX);
  for (const oven of act.ovens) drawOven(ctx, oven, camX, time);
  for (const knife of act.knives) drawKnife(ctx, knife, camX, time);
  for (const item of act.food) {
    if (!item.taken) drawFood(ctx, item, camX, time);
  }

  // Farmer behind the turkey in draw order when he is left of it.
  const farmerScreenX = game.farmer.x - camX;
  const turkeyScreenX = game.turkey.x - camX;
  if (farmerScreenX < turkeyScreenX) {
    drawFarmer(ctx, { ...game.farmer, x: farmerScreenX }, act, time);
    drawTurkey(ctx, { ...game.turkey, x: turkeyScreenX }, time, game.turkey.hidden);
  } else {
    drawTurkey(ctx, { ...game.turkey, x: turkeyScreenX }, time, game.turkey.hidden);
    drawFarmer(ctx, { ...game.farmer, x: farmerScreenX }, act, time);
  }
  // Haystacks cover a hiding turkey.
  for (const hay of act.haystacks) drawHaystack(ctx, hay, camX, time);

  drawHUD(ctx, game);
}

function drawButton(ctx, rect, label, hover) {
  ctx.fillStyle = hover ? '#ff8c2c' : '#e86a1e';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 14);
  ctx.fill();
  ctx.strokeStyle = '#fff2dd';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, 24, '#fff', 'center', 'bold');
}

export function drawTitleScreen(ctx, game, time, mouse) {
  const fakeAct = game.act;
  drawBackground(ctx, fakeAct, 200 + Math.sin(time * 0.2) * 60, time);
  // Big friendly turkey on the left, farmer far right.
  const demoTurkey = { x: 330, y: GROUND_Y, vy: 0, onGround: true, facing: 1, runPhase: time * 6, sprinting: false, invulnerable: 0 };
  drawTurkey(ctx, demoTurkey, time, false);
  const demoFarmer = { x: 1120, y: GROUND_Y, facing: -1, state: FARMER_STATES.PATROL, speed: 0 };
  drawFarmer(ctx, demoFarmer, fakeAct, time);

  ctx.fillStyle = 'rgba(32,18,8,0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, '🦃', 640, 92, 64, '#fff', 'center');
  text(ctx, 'PARDON RUN', 640, 158, 72, '#ffd98a', 'center', 'bold');
  text(ctx, 'PELARIAN KALKUN THANKSGIVING', 640, 208, 26, '#fff2dd', 'center', 'bold');
  text(ctx, 'Tiga babak pelarian: halaman → gudang → dapur. Lolos ke pintu belakang dan dapatkan pengampunan!', 640, 244, 17, '#fff2dd', 'center');
  text(ctx, 'Petani mengejar — lompat pagar, sembunyi di jerami, hindari oven & pisau ukir!', 640, 270, 17, '#fff2dd', 'center');

  const rect = startButtonRect();
  const hover = mouse.x >= rect.x && mouse.x <= rect.x + rect.w && mouse.y >= rect.y && mouse.y <= rect.y + rect.h;
  drawButton(ctx, rect, '▶  MULAI PELARIAN', hover);
  text(ctx, 'atau tekan ENTER / SPASI', 640, 440, 15, '#fff2dd', 'center');
  text(ctx, '← → gerak   •   SPASI lompat   •   SHIFT sprint   •   ↓ sembunyi di jerami', 640, 338, 16, '#ffd98a', 'center', 'bold');
  if (game.bestScore > 0) text(ctx, `Skor terbaik: ${game.bestScore}`, 640, 336, 15, '#fff2dd', 'center');
}

export function drawEndScreen(ctx, game, time, mouse, kind) {
  const escaped = kind === 'escaped';
  ctx.fillStyle = escaped ? '#3a2a08' : '#2a0e08';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const grad = ctx.createRadialGradient(640, 200, 40, 640, 200, 480);
  grad.addColorStop(0, escaped ? 'rgba(255,200,60,0.5)' : 'rgba(200,60,30,0.4)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  if (escaped) {
    const demoTurkey = { x: 300, y: 352, vy: 0, onGround: true, facing: 1, runPhase: 0, sprinting: true, invulnerable: 0 };
    drawTurkey(ctx, demoTurkey, time, false);
    text(ctx, '🎉  LOLOS!  🎉', 640, 92, 56, '#ffd98a', 'center', 'bold');
    text(ctx, 'KALKUN RESMI DIAMPUNI — BUKAN SANTAPAN TAHUN INI!', 640, 140, 22, '#fff2dd', 'center', 'bold');
    // Pardon stamp.
    ctx.save();
    ctx.translate(640, 250);
    ctx.rotate(-0.12);
    ctx.strokeStyle = '#ff5a3c';
    ctx.lineWidth = 5;
    roundRect(ctx, -190, -34, 380, 68, 10);
    ctx.stroke();
    text(ctx, '★ PARDONED ★', 0, 2, 34, '#ff5a3c', 'center', 'bold');
    ctx.restore();
  } else {
    text(ctx, 'TERTANGKAP!', 640, 92, 56, '#ff8a6a', 'center', 'bold');
    text(ctx, 'Petani berhasil menangkap kalkun... santapan Thanksgiving jadi kenyataan.', 640, 140, 20, '#fff2dd', 'center');
    text(ctx, '🍗', 640, 220, 72, '#fff', 'center');
    text(ctx, 'Tapi kalkun pemberani selalu mencoba lagi!', 640, 300, 18, '#ffd98a', 'center');
  }
  text(ctx, `SKOR AKHIR: ${game.score}    •    Babak tercapai: ${game.actIndex + 1} dari 3`, 640, 340, 20, '#fff2dd', 'center', 'bold');
  const rect = againButtonRect();
  const hover = mouse.x >= rect.x && mouse.x <= rect.x + rect.w && mouse.y >= rect.y && mouse.y <= rect.y + rect.h;
  drawButton(ctx, rect, '↻  MAIN LAGI', hover);
  text(ctx, 'atau tekan ENTER / SPASI', 640, 458, 15, '#fff2dd', 'center');
}
