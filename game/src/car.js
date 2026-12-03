// Car physics - player and AI cars with drift mechanics
import { CAR, FIELD, STEP } from './config.js';

export function createCar(x, y, angle, color, isPlayer = false) {
  return {
    x,
    y,
    angle,
    speed: 0,
    targetSpeed: 0,
    drift: 0,
    driftAngle: 0,
    color,
    isPlayer,
    lap: 0,
    checkpointIndex: 0,
    progress: 0,
    totalProgress: 0,
    finished: false,
    finishTime: 0,
    nitro: 100,
    smokeParticles: [],
  };
}

export function updateCar(car, input, track, dt, isPlayer = true) {
  const { maxSpeed, acceleration, brakeForce, turnSpeed, driftThreshold, driftFactor, grip } = CAR;

  // Handle input
  let accel = 0;
  let steer = 0;
  let brake = 0;

  if (isPlayer) {
    if (input.up) accel = 1;
    if (input.down) brake = 1;
    if (input.left) steer = -1;
    if (input.right) steer = 1;
    if (input.nitro && car.nitro > 0) {
      car.nitro = Math.max(0, car.nitro - dt * 30);
      accel = 1.5;
    } else {
      car.nitro = Math.min(100, car.nitro + dt * 10);
    }
  } else {
    // AI control
    const ai = updateAI(car, track, dt);
    accel = ai.accel;
    steer = ai.steer;
    brake = ai.brake;
  }

  // Apply acceleration
  if (accel > 0) {
    car.speed += acceleration * accel * dt;
  } else if (brake > 0) {
    car.speed -= brakeForce * brake * dt;
  } else {
    // Natural deceleration
    car.speed *= 0.98;
  }

  // Nitro boost
  if (input.nitro && car.nitro > 0 && isPlayer) {
    car.speed += 200 * dt;
  }

  // Clamp speed
  car.speed = Math.max(-maxSpeed * 0.3, Math.min(maxSpeed, car.speed));

  // Steering - more effective at higher speeds
  const steerEffectiveness = Math.min(1, Math.abs(car.speed) / (maxSpeed * 0.3));
  const turnAmount = steer * turnSpeed * steerEffectiveness * dt;

  // Drift mechanics
  const lateralForce = Math.abs(car.speed) * Math.sin(turnAmount);
  const shouldDrift = lateralForce > maxSpeed * driftThreshold && Math.abs(car.speed) > maxSpeed * 0.4;

  if (shouldDrift) {
    car.drift = Math.min(1, car.drift + dt * 3);
    car.driftAngle += (turnAmount - car.driftAngle) * 0.1;
    // Drift reduces grip
    car.angle += turnAmount * (1 + car.drift * 0.5);
  } else {
    car.drift = Math.max(0, car.drift - dt * 2);
    car.driftAngle *= 0.9;
    car.angle += turnAmount;
  }

  // Apply grip
  car.speed *= grip;

  // Move car
  car.x += Math.cos(car.angle) * car.speed * dt;
  car.y += Math.sin(car.angle) * car.speed * dt;

  // Track collision and boundary
  handleTrackCollision(car, track);

  // Update progress
  car.progress = track.getProgress(car.x, car.y);
  car.totalProgress = car.lap + car.progress;

  // Generate smoke particles when drifting
  if (car.drift > 0.5 && Math.abs(car.speed) > 100) {
    generateSmoke(car);
  }

  // Update smoke particles
  updateSmoke(car, dt);
}

function updateAI(car, track, dt) {
  // Simple but effective AI: follow centerline with lookahead
  const centerline = track.getCenterline(car.progress);
  const targetAngle = centerline.angle;

  // Add some randomness to make AI cars feel different
  const personality = car.aiPersonality || {
    aggression: 0.8 + Math.random() * 0.4,
    skill: 0.7 + Math.random() * 0.3,
    reactionTime: 0.1 + Math.random() * 0.2,
  };
  car.aiPersonality = personality;

  // Look ahead on track
  const lookaheadProgress = (car.progress + 0.02) % 1;
  const lookahead = track.getCenterline(lookaheadProgress);

  // Calculate angle to target
  let angleDiff = lookahead.angle - car.angle;
  while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
  while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

  // Steering with personality
  const steer = Math.max(-1, Math.min(1, angleDiff * personality.skill * 3));

  // Speed control - slow down for corners
  const nextCenterline = track.getCenterline((car.progress + 0.05) % 1);
  const curvature = Math.abs(nextCenterline.angle - centerline.angle);
  const targetSpeed = CAR.maxSpeed * (1 - curvature * 0.5) * personality.aggression;

  let accel = 0;
  let brake = 0;

  if (car.speed < targetSpeed - 50) {
    accel = 1;
  } else if (car.speed > targetSpeed + 50) {
    brake = 1;
  }

  // Add some randomness
  if (Math.random() < 0.01) {
    accel = Math.random();
  }

  return { accel, steer, brake };
}

function handleTrackCollision(car, track) {
  if (!track.isOnTrack(car.x, car.y)) {
    // Off track - slow down significantly and push back
    car.speed *= 0.5;

    // Push towards track center
    const centerline = track.getCenterline(car.progress);
    const dx = centerline.x - car.x;
    const dy = centerline.y - car.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > 0) {
      car.x += (dx / dist) * 5;
      car.y += (dy / dist) * 5;
    }
  }

  // World boundaries
  const margin = 50;
  if (car.x < margin) car.x = margin;
  if (car.x > FIELD.width - margin) car.x = FIELD.width - margin;
  if (car.y < margin) car.y = margin;
  if (car.y > FIELD.height - margin) car.y = FIELD.height - margin;
}

function generateSmoke(car) {
  if (car.smokeParticles.length > 20) return;

  const backX = car.x - Math.cos(car.angle) * CAR.width / 2;
  const backY = car.y - Math.sin(car.angle) * CAR.height / 2;

  car.smokeParticles.push({
    x: backX + (Math.random() - 0.5) * 10,
    y: backY + (Math.random() - 0.5) * 10,
    vx: (Math.random() - 0.5) * 20 - Math.cos(car.angle) * car.speed * 0.1,
    vy: (Math.random() - 0.5) * 20 - Math.sin(car.angle) * car.speed * 0.1,
    life: 1,
    size: 5 + Math.random() * 10,
  });
}

function updateSmoke(car, dt) {
  for (let i = car.smokeParticles.length - 1; i >= 0; i--) {
    const p = car.smokeParticles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt * 2;
    p.size += dt * 20;
    p.vx *= 0.98;
    p.vy *= 0.98;

    if (p.life <= 0) {
      car.smokeParticles.splice(i, 1);
    }
  }
}

export function checkLapComplete(car, track) {
  if (updateCheckpoints(track, car.progress)) {
    car.lap++;
    if (car.lap > LAPS) {
      car.finished = true;
      car.finishTime = Date.now();
    }
    return true;
  }
  return false;
}

import { LAPS, updateCheckpoints } from './track.js';