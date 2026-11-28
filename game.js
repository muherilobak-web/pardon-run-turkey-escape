// Pardon Run: the game itself. One state machine (title, playing, caught,
// escaped), one shared engine across the three acts, and deterministic
// screenshot states so the same address and seed always show the same frame.

import { freshAct, GROUND_Y, WORLD_WIDTH, DOOR_X, metersLeft } from './levels.js';
import { makeFarmer, updateFarmer, FARMER_STATES } from './farmer.js';
import { makeInput } from './input.js';
import { makeSoundBank } from './audio.js';
import { makeSeededRandom } from './rng.js';
import {
  VIEW_W,
  VIEW_H,
  drawGameFrame,
  drawTitleScreen,
  drawEndScreen,
  startButtonRect,
  againButtonRect,
} from './draw.js';

const RUN_SPEED = 235;
const SPRINT_SPEED = 375;
const JUMP_VELOCITY = -640;
const GRAVITY = 1850;
const FOOD_POINTS = { corn: 50, pumpkin: 80, acorn: 30 };

function clamp(value, low, high) {
  return Math.max(low, Math.min(high, value));
}

export class PardonRunGame {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = makeInput(canvas);
    this.sounds = makeSoundBank();
    this.mode = 'title';
    this.time = 0;
    this.bestScore = 0;
    this.resetRun();
    this.shotMode = null;
    this.rafId = 0;
    this.lastStamp = 0;
  }

  resetRun() {
    this.actIndex = 0;
    this.act = freshAct(0);
    this.score = 0;
    this.bonus = 0;
    this.progressX = 80;
    this.lives = 3;
    this.message = '';
    this.messageTime = 0;
    this.nearMissArmed = false;
    this.creakCooldown = 0;
    this.startAct(0);
  }

  startAct(index) {
    this.actIndex = index;
    this.act = freshAct(index);
    this.turkey = {
      x: 80,
      y: GROUND_Y,
      vy: 0,
      onGround: true,
      facing: 1,
      stamina: 100,
      sprinting: false,
      hidden: false,
      invulnerable: 0,
      stumble: 0,
      runPhase: 0,
      stepTimer: 0,
    };
    this.farmer = makeFarmer(this.act);
    this.farmer.x = this.act.farmerStart;
    this.cameraX = 0;
    if (index > 0) {
      this.message = this.act.name;
      this.messageTime = 2.2;
    }
  }

  get metersLeft() {
    return metersLeft(this.turkey.x);
  }

  startGame() {
    this.sounds.unlock();
    this.resetRun();
    this.mode = 'playing';
  }

  loseLife(reason) {
    this.lives -= 1;
    this.sounds.hurt();
    this.turkey.invulnerable = 2;
    this.turkey.hidden = false;
    if (this.lives <= 0) {
      this.mode = 'caught';
      this.sounds.gobble();
      return;
    }
    this.message = reason;
    this.messageTime = 1.8;
    this.turkey.x = clamp(this.turkey.x + 240, 80, WORLD_WIDTH - 80);
    this.farmer.x = this.turkey.x - 650;
    this.farmer.state = FARMER_STATES.PATROL;
    this.farmer.stateTime = 0;
  }

  hitByHazard(reason) {
    if (this.turkey.invulnerable > 0) return;
    this.loseLife(reason);
  }

  update(dt) {
    this.time += dt;
    if (this.messageTime > 0) {
      this.messageTime -= dt;
      if (this.messageTime <= 0) this.message = '';
    }
    if (this.mode === 'title') this.updateMenu(startButtonRect());
    else if (this.mode === 'playing') this.updatePlaying(dt);
    else this.updateMenu(againButtonRect());
    this.input.endFrame();
  }

  updateMenu(buttonRect) {
    const clicks = this.input.consumeClicks();
    const mouse = this.input.mouse();
    const inside =
      mouse.x >= buttonRect.x && mouse.x <= buttonRect.x + buttonRect.w &&
      mouse.y >= buttonRect.y && mouse.y <= buttonRect.y + buttonRect.h;
    const clicked = clicks.some(
      (c) => c.x >= buttonRect.x && c.x <= buttonRect.x + buttonRect.w &&
        c.y >= buttonRect.y && c.y <= buttonRect.y + buttonRect.h,
    );
    if (this.input.confirmPressed() || (clicked && inside)) {
      if (this.mode === 'title') this.startGame();
      else this.startGame();
    }
    if (this.input.wasPressed('m')) this.sounds.toggleMute();
  }

  updatePlaying(dt) {
    const turkey = this.turkey;
    const act = this.act;
    const input = this.input;
    if (this.creakCooldown > 0) this.creakCooldown -= dt;
    if (turkey.invulnerable > 0) turkey.invulnerable -= dt;
    if (turkey.stumble > 0) turkey.stumble -= dt;

    // Movement.
    let move = 0;
    if (input.left()) move -= 1;
    if (input.right()) move += 1;
    const wantSprint = input.sprintHeld() && move !== 0 && turkey.stamina > 0 && turkey.stumble <= 0;
    turkey.sprinting = wantSprint;
    let speed = wantSprint ? SPRINT_SPEED : RUN_SPEED;
    if (turkey.stumble > 0) speed *= 0.3;
    if (turkey.hidden) speed = 0;
    if (move !== 0) {
      turkey.facing = move;
      turkey.x = clamp(turkey.x + move * speed * dt, 40, WORLD_WIDTH - 40);
      if (turkey.x > this.progressX) this.progressX = turkey.x;
      if (turkey.onGround) {
        turkey.runPhase += dt * (wantSprint ? 16 : 11);
        turkey.stepTimer -= dt;
        if (turkey.stepTimer <= 0) {
          turkey.stepTimer = wantSprint ? 0.19 : 0.28;
          this.sounds.step();
        }
      }
    }
    if (wantSprint) turkey.stamina = Math.max(0, turkey.stamina - 42 * dt);
    else turkey.stamina = Math.min(100, turkey.stamina + 24 * dt);

    // Jump.
    if (input.jumpPressed() && turkey.onGround && !turkey.hidden) {
      turkey.vy = JUMP_VELOCITY;
      turkey.onGround = false;
      this.sounds.jump();
    }

    // Gravity.
    turkey.vy += GRAVITY * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= GROUND_Y) {
      turkey.y = GROUND_Y;
      turkey.vy = 0;
      turkey.onGround = true;
    } else {
      turkey.onGround = false;
    }

    // Hiding in a haystack.
    let nearHay = null;
    for (const hay of act.haystacks) {
      if (turkey.x > hay.x - 10 && turkey.x < hay.x + hay.width + 10) nearHay = hay;
    }
    if (input.hideHeld() && nearHay && turkey.onGround) {
      if (!turkey.hidden) this.sounds.gobble();
      turkey.hidden = true;
      turkey.x = clamp(turkey.x, nearHay.x + 20, nearHay.x + hayWidth(nearHay) - 20);
    } else if (!input.hideHeld() || !nearHay) {
      turkey.hidden = false;
    }

    // Fences: a low turkey bumps and stumbles.
    for (const fence of act.fences) {
      const overlap = turkey.x + 26 > fence.x && turkey.x - 26 < fence.x + fence.width;
      const low = turkey.y > GROUND_Y - fence.height + 12;
      if (overlap && low && turkey.onGround === false && turkey.vy > 0) {
        // Falling onto the fence top: bounce off it.
        turkey.x = turkey.facing > 0 ? fence.x - 26 : fence.x + fence.width + 26;
      } else if (overlap && low && turkey.onGround) {
        turkey.x = turkey.facing > 0 ? fence.x - 26 : fence.x + fence.width + 26;
        if (turkey.stumble <= 0) {
          turkey.stumble = 0.6;
          this.sounds.thud();
        }
      }
    }

    // Food.
    for (const item of act.food) {
      if (item.taken) continue;
      const dx = turkey.x - item.x;
      const dy = turkey.y - 24 - item.y;
      if (dx * dx + dy * dy < 42 * 42) {
        item.taken = true;
        this.bonus += FOOD_POINTS[item.kind] || 30;
        this.sounds.pickup();
      }
    }

    // Ovens: idle -> warning -> flame -> idle.
    for (const oven of act.ovens) {
      oven.timer -= dt;
      if (oven.state === 'idle' && oven.timer <= 0) {
        oven.state = 'warn';
        oven.timer = 1.0;
        this.sounds.ovenHiss();
      } else if (oven.state === 'warn' && oven.timer <= 0) {
        oven.state = 'fire';
        oven.timer = 0.9;
      } else if (oven.state === 'fire' && oven.timer <= 0) {
        oven.state = 'idle';
        oven.timer = 1.4 + (oven.x % 5) * 0.2;
      }
      if (oven.state === 'fire') {
        const inFlame = turkey.x > oven.x + oven.width && turkey.x < oven.x + oven.width + 135;
        if (inFlame && turkey.y > GROUND_Y - 60) this.hitByHazard('PANAS OVEN! -1 NYAWA');
      }
    }

    // Knives sliding along the floor.
    for (const knife of act.knives) {
      knife.x += knife.dir * knife.speed * dt;
      if (knife.x > knife.x2) {
        knife.x = knife.x2;
        knife.dir = -1;
      }
      if (knife.x < knife.x1) {
        knife.x = knife.x1;
        knife.dir = 1;
      }
      if (Math.abs(turkey.x - knife.x) < 34 && turkey.y > GROUND_Y - 46) {
        this.hitByHazard('KENA PISAU! -1 NYAWA');
      }
    }

    // Creaky floor: sprinting across it gives the turkey away.
    if (turkey.sprinting && this.creakCooldown <= 0) {
      for (const zone of act.creaky) {
        if (turkey.x > zone.x && turkey.x < zone.x + zone.width) {
          this.creakCooldown = 2.5;
          this.farmer.lastSeenX = turkey.x;
          this.farmer.state = FARMER_STATES.SUSPICIOUS;
          this.farmer.stateTime = 0;
          this.message = 'LANTAI BERDERIT! PETANI MENDENGAR!';
          this.messageTime = 1.6;
        }
      }
    }

    // The farmer thinks and moves.
    updateFarmer(this.farmer, turkey, act, dt, this.sounds);

    // Caught?
    const gap = Math.abs(this.farmer.x - turkey.x);
    if (gap < 46 && Math.abs(turkey.y - GROUND_Y) < 90 && !turkey.hidden && turkey.invulnerable <= 0) {
      this.loseLife('TERTANGKAP! -1 NYAWA');
      if (this.mode !== 'playing') return;
    }

    // Near miss bonus: the farmer was close, then the turkey got away.
    if (this.farmer.state === FARMER_STATES.CHASE && gap < 95) this.nearMissArmed = true;
    if (this.nearMissArmed && gap > 320) {
      this.nearMissArmed = false;
      this.bonus += 100;
      this.message = 'NYARIS TERTANGKAP! +100';
      this.messageTime = 1.6;
      this.sounds.nearMiss();
    }

    // Reached the back door?
    if (turkey.x >= DOOR_X) {
      this.bonus += 500 + this.lives * 100;
      if (this.actIndex >= 2) {
        this.mode = 'escaped';
        this.sounds.fanfare();
      } else {
        this.startAct(this.actIndex + 1);
        this.sounds.gobble();
      }
    }

    // Score: distance the turkey covered on its own feet, plus bonuses.
    // Knockbacks and teleports never count as distance. Recomputed last so
    // a door bonus earned on this very frame is already included.
    this.score = Math.round((this.progressX - 80) * 0.2) + this.bonus;
    if (this.mode === 'escaped') this.bestScore = Math.max(this.bestScore, this.score);

    // Camera follows the turkey.
    this.cameraX = clamp(turkey.x - 420, 0, WORLD_WIDTH - VIEW_W);

    if (input.wasPressed('m')) this.sounds.toggleMute();
  }

  render() {
    const ctx = this.ctx;
    const mouse = this.input.mouse();
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);
    if (this.mode === 'title') drawTitleScreen(ctx, this, this.time, mouse);
    else if (this.mode === 'playing') drawGameFrame(ctx, this, this.time);
    else drawEndScreen(ctx, this, this.time, mouse, this.mode);
  }

  frame(stamp) {
    const dt = Math.min(0.033, Math.max(0.001, (stamp - this.lastStamp) / 1000 || 0.016));
    this.lastStamp = stamp;
    this.update(dt);
    this.render();
    this.rafId = requestAnimationFrame((t) => this.frame(t));
  }

  start() {
    this.lastStamp = performance.now();
    this.rafId = requestAnimationFrame((t) => this.frame(t));
  }

  // Deterministic screenshot states: the same address and seed always
  // build the same frame, with no clock and no unseeded randomness.
  buildShotState(kind, seed) {
    const random = makeSeededRandom(seed || 7);
    this.resetRun();
    if (kind === 'title') {
      this.mode = 'title';
      this.time = 1.7;
    } else if (kind === 'play') {
      this.mode = 'playing';
      this.time = 2.3;
      this.turkey.x = 660;
      this.turkey.y = GROUND_Y - 82;
      this.turkey.vy = -220;
      this.turkey.onGround = false;
      this.turkey.runPhase = 2.1;
      this.turkey.stamina = 62;
      this.turkey.facing = 1;
      this.farmer.x = 490;
      this.farmer.facing = 1;
      this.farmer.state = FARMER_STATES.CHASE;
      this.farmer.stateTime = 1.4;
      this.score = 1250;
      this.bonus = 1136;
      this.progressX = 660;
      this.cameraX = 260;
      this.act.food[2].taken = true;
      void random;
    } else if (kind === 'kitchen') {
      this.startAct(2);
      this.mode = 'playing';
      this.time = 3.1;
      this.turkey.x = 1920;
      this.turkey.y = GROUND_Y - 58;
      this.turkey.vy = -180;
      this.turkey.onGround = false;
      this.turkey.runPhase = 3.4;
      this.turkey.stamina = 45;
      this.turkey.facing = 1;
      this.lives = 2;
      this.act.ovens[1].state = 'fire';
      this.act.ovens[1].timer = 0.5;
      this.act.ovens[0].state = 'warn';
      this.act.ovens[0].timer = 0.6;
      this.act.knives[1].x = 2380;
      this.act.knives[1].dir = -1;
      this.farmer.x = 1660;
      this.farmer.facing = 1;
      this.farmer.state = FARMER_STATES.CHASE;
      this.farmer.stateTime = 2.2;
      this.score = 3420;
      this.bonus = 3052;
      this.progressX = 1920;
      this.cameraX = 1500;
      this.message = 'DAPUR MEMANAS!';
      this.messageTime = 5;
      void random;
    } else if (kind === 'escaped') {
      this.mode = 'escaped';
      this.score = 4860;
      this.actIndex = 2;
      this.time = 1.2;
    } else {
      this.mode = 'title';
      this.time = 1.7;
    }
    this.render();
  }
}

function hayWidth(hay) {
  return hay.width;
}
