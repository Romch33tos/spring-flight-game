import { BIRD_TYPES } from '../config/birds.js';

export function createBird() {
  return {
    x: 0,
    y: 0,
    vy: 0,
    radius: 15,
    rotation: 0,
    wingPhase: 0,
    flapBoost: 0,
    dizzyPhase: 0,
    phrase: 'Ой-ой-ой!'
  };
}

export function flapBird(bird, birdId, sound) {
  const cfg = BIRD_TYPES[birdId];
  bird.vy = cfg.flapVelocity;
  bird.flapBoost = 1.0;
  sound.playFlap();
}

export function updateBirdPlaying(bird, birdId, dt, groundHeight, height) {
  const cfg = BIRD_TYPES[birdId];
  bird.vy = Math.min(bird.vy + cfg.gravity * dt, 680);
  bird.y += bird.vy * dt;
  const tRot = bird.vy < 0 ? -0.42 : Math.min((bird.vy / 680) * 1.1, 1.1);
  bird.rotation += (tRot - bird.rotation) * Math.min(1, dt * 12);

  if (bird.flapBoost > 0) {
    bird.flapBoost = Math.max(0, bird.flapBoost - dt * 3.8);
    bird.wingPhase += dt * 26;
  } else {
    bird.wingPhase += dt * (bird.vy > 180 ? 4 : 12);
  }

  if (bird.y < bird.radius + 8) {
    bird.y = bird.radius + 8;
    bird.vy = 0;
  }
}

export function updateBirdMenu(bird, globalTime, dt, height, groundHeight) {
  bird.y = (height - groundHeight) * 0.40 + Math.sin(globalTime * 4.2) * 10;
  bird.wingPhase += dt * 11;
  bird.rotation = Math.sin(globalTime * 4.2 - 0.5) * 0.08;
}

export function updateBirdDying(bird, dt, height, groundHeight, onSit) {
  bird.vy = Math.min(bird.vy + 1150 * dt, 580);
  bird.y += bird.vy * dt;
  bird.rotation += (0 - bird.rotation) * Math.min(1, dt * 6);
  bird.wingPhase += dt * 18;
  const stopY = height - groundHeight - bird.radius + 3;
  if (bird.y >= stopY) {
    bird.y = stopY;
    bird.vy = 0;
    bird.rotation = 0;
    onSit(stopY);
  }
}

export function updateBirdSitting(bird, dt) {
  bird.dizzyPhase += dt * 5;
  bird.wingPhase += dt * 10;
}

export function resetBirdToMenu(bird, width, height, groundHeight) {
  bird.x = width * 0.5;
  bird.y = (height - groundHeight) * 0.40;
  bird.vy = 0;
  bird.rotation = 0;
}
