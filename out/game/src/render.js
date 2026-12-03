// Renderer - draws track, cars, UI, particles
import { FIELD, PALETTE, FONT, CAMERA, TRACKS } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_TRACK_SELECT = 'track_select';
export const SCREEN_RACING = 'racing';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_FINISHED = 'finished';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const camera = { x: 0, y: 0, zoom: 1, targetX: 0, targetY: 0, targetZoom: 1 };

  const fonts = new Map();
  function text(value, x, y, size, color, align = 'left', baseline = 'top') {
    if (!fonts.has(size)) fonts.set(size, `${size}px ${FONT}`);
    ctx.font = fonts.get(size);
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = baseline;
    ctx.fillText(value, x, y);
  }

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
  }

  function worldToScreen(x, y) {
    return {
      x: (x - camera.x) * camera.zoom + canvas.width / 2,
      y: (y - camera.y) * camera.zoom + canvas.height / 2,
    };
  }

  function drawTrack(track) {
    ctx.fillStyle = track.color;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    // Draw grass/sand outside track
    ctx.fillStyle = PALETTE.grass;
    // This is simplified - in reality would draw track shape

    if (track.id === 'oval') {
      drawOvalTrack(track);
    } else if (track.id === 'figure8') {
      drawFigure8Track(track);
    } else {
      drawCircuitTrack(track);
    }

    // Draw checkpoints/start-finish line
    drawStartFinishLine(track);
  }

  function drawOvalTrack(track) {
    const { centerX, centerY, innerRadius, outerRadius } = track;

    // Track surface
    ctx.beginPath();
    ctx.arc(centerX, centerY, outerRadius, 0, Math.PI * 2);
    ctx.arc(centerX, centerY, innerRadius, 0, Math.PI * 2, true);
    ctx.fillStyle = PALETTE.track;
    ctx.fill();

    // Track edges
    ctx.strokeStyle = track.lineColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(centerX, centerY, outerRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(centerX, centerY, innerRadius, 0, Math.PI * 2);
    ctx.stroke();

    // Inner grass
    ctx.fillStyle = PALETTE.grass;
    ctx.beginPath();
    ctx.arc(centerX, centerY, innerRadius, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFigure8Track(track) {
    const { centerX, centerY, loopRadius, offset } = track;

    // Left loop
    drawLoop(centerX - offset, centerY, loopRadius);
    // Right loop
    drawLoop(centerX + offset, centerY, loopRadius);
    // Crossover
    drawCrossover(centerX, centerY, 80);
  }

  function drawLoop(cx, cy, radius) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 80, 0, Math.PI * 2);
    ctx.arc(cx, cy, radius - 80, 0, Math.PI * 2, true);
    ctx.fillStyle = PALETTE.track;
    ctx.fill();

    ctx.strokeStyle = '#ffff00';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 80, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, radius - 80, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = PALETTE.grass;
    ctx.beginPath();
    ctx.arc(cx, cy, radius - 80, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCrossover(cx, cy, size) {
    ctx.fillStyle = PALETTE.track;
    ctx.fillRect(cx - size, cy - size, size * 2, size * 2);

    ctx.strokeStyle = '#ffff00';
    ctx.lineWidth = 4;
    ctx.strokeRect(cx - size, cy - size, size * 2, size * 2);
  }

  function drawCircuitTrack(track) {
    const { centerX, centerY } = track;
    const trackWidth = 160;
    const corners = [
      { x: centerX - 500, y: centerY - 300, radius: 200 },
      { x: centerX + 500, y: centerY - 300, radius: 150 },
      { x: centerX + 600, y: centerY, radius: 180 },
      { x: centerX + 500, y: centerY + 300, radius: 220 },
      { x: centerX - 500, y: centerY + 300, radius: 160 },
      { x: centerX - 600, y: centerY, radius: 190 },
    ];

    // Draw corners
    for (const corner of corners) {
      ctx.beginPath();
      ctx.arc(corner.x, corner.y, corner.radius + trackWidth/2, 0, Math.PI * 2);
      ctx.arc(corner.x, corner.y, corner.radius - trackWidth/2, 0, Math.PI * 2, true);
      ctx.fillStyle = PALETTE.track;
      ctx.fill();
    }

    // Draw straights
    ctx.fillStyle = PALETTE.track;
    // Top
    ctx.fillRect(centerX - 500, centerY - 300 - trackWidth/2, 1000, trackWidth);
    // Right
    ctx.fillRect(centerX + 500 - trackWidth/2, centerY - 300, trackWidth, 600);
    // Bottom
    ctx.fillRect(centerX - 500, centerY + 300 - trackWidth/2, 1000, trackWidth);
    // Left
    ctx.fillRect(centerX - 500 - trackWidth/2, centerY - 300, trackWidth, 600);

    // Track edges
    ctx.strokeStyle = track.lineColor;
    ctx.lineWidth = 4;
    for (const corner of corners) {
      ctx.beginPath();
      ctx.arc(corner.x, corner.y, corner.radius + trackWidth/2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(corner.x, corner.y, corner.radius - trackWidth/2, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawStartFinishLine(track) {
    const centerline = track.getCenterline(0);
    const screen = worldToScreen(centerline.x, centerline.y);
    ctx.save();
    ctx.translate(screen.x, screen.y);
    ctx.rotate(centerline.angle);

    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 10; i++) {
      if (i % 2 === 0) {
        ctx.fillRect(-60, -2 + i * 4, 120, 3);
      }
    }
    ctx.restore();
  }

  function drawCar(car) {
    const screen = worldToScreen(car.x, car.y);
    ctx.save();
    ctx.translate(screen.x, screen.y);
    ctx.rotate(car.angle);

    // Car body
    ctx.fillStyle = car.color;
    ctx.beginPath();
    ctx.roundRect(-CAR.width/2, -CAR.height/2, CAR.width, CAR.height, 4);
    ctx.fill();

    // Car details
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-CAR.width/2 + 4, -CAR.height/2 + 4, CAR.width - 8, 4); // Windshield

    // Rear lights
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(-CAR.width/2 + 4, CAR.height/2 - 6, 8, 4);
    ctx.fillRect(CAR.width/2 - 12, CAR.height/2 - 6, 8, 4);

    // Drift indicator
    if (car.drift > 0.3) {
      ctx.strokeStyle = `rgba(255, 170, 0, ${car.drift})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, CAR.height/2);
      ctx.lineTo(Math.sin(car.driftAngle) * 30, CAR.height/2 + Math.cos(car.driftAngle) * 30);
      ctx.stroke();
    }

    ctx.restore();

    // Smoke particles
    for (const p of car.smokeParticles) {
      const screen = worldToScreen(p.x, p.y);
      ctx.globalAlpha = p.life;
      ctx.fillStyle = PALETTE.smoke;
      ctx.beginPath();
      ctx.arc(screen.x, screen.y, p.size * camera.zoom, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  function drawUI(state, playerCar, aiCars, track, screen) {
    const { lap, speed, nitro, progress } = playerCar;

    // Speedometer
    ctx.fillStyle = PALETTE.uiBg;
    ctx.fillRect(20, 20, 220, 100);
    ctx.strokeStyle = PALETTE.uiAccent;
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, 220, 100);

    text('SPEED', 40, 30, 18, PALETTE.uiText);
    text(`${Math.round(Math.abs(speed))} km/h`, 40, 55, 36, PALETTE.uiAccent);

    // Lap counter
    text(`LAP ${Math.min(lap + 1, LAPS)}/${LAPS}`, 40, 90, 18, PALETTE.uiText);

    // Nitro bar
    ctx.fillStyle = PALETTE.uiBg;
    ctx.fillRect(20, 140, 220, 30);
    ctx.fillStyle = '#00ffff';
    ctx.fillRect(20, 140, 220 * (nitro / 100), 30);
    ctx.strokeStyle = PALETTE.uiAccent;
    ctx.strokeRect(20, 140, 220, 30);
    text('NITRO', 40, 145, 14, PALETTE.uiText);

    // Position
    const positions = [playerCar, ...aiCars].sort((a, b) => b.totalProgress - a.totalProgress);
    const playerPos = positions.findIndex(c => c === playerCar) + 1;
    text(`POS: ${playerPos}/${positions.length}`, canvas.width - 180, 20, 24, PALETTE.uiAccent, 'right');

    // Minimap
    drawMinimap(track, playerCar, aiCars);

    // Lap times
    if (state === SCREEN_RACING) {
      drawLapTimes(playerCar, aiCars);
    }
  }

  function drawMinimap(track, playerCar, aiCars) {
    const mapSize = 180;
    const margin = 20;
    const x = canvas.width - mapSize - margin;
    const y = margin;

    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(x, y, mapSize, mapSize);
    ctx.strokeStyle = PALETTE.uiAccent;
    ctx.strokeRect(x, y, mapSize, mapSize);

    const scale = mapSize / Math.max(track.width, track.height);
    const offsetX = x + mapSize / 2;
    const offsetY = y + mapSize / 2;

    // Draw track outline
    ctx.strokeStyle = '#ffff00';
    ctx.lineWidth = 2;
    ctx.beginPath();

    if (track.id === 'oval') {
      ctx.arc(offsetX, offsetY, (track.outerRadius + track.innerRadius) / 2 * scale, 0, Math.PI * 2);
    } else if (track.id === 'figure8') {
      ctx.arc(offsetX - track.offset * scale, offsetY, track.loopRadius * scale, 0, Math.PI * 2);
      ctx.moveTo(offsetX + track.offset * scale + track.loopRadius * scale, offsetY);
      ctx.arc(offsetX + track.offset * scale, offsetY, track.loopRadius * scale, 0, Math.PI * 2);
    } else {
      // Simplified circuit
      ctx.ellipse(offsetX, offsetY, track.width/2 * scale * 0.8, track.height/2 * scale * 0.8, 0, 0, Math.PI * 2);
    }
    ctx.stroke();

    // Player position
    const pScreen = worldToScreen(playerCar.x, playerCar.y);
    const px = offsetX + (pScreen.x - canvas.width/2) * scale;
    const py = offsetY + (pScreen.y - canvas.height/2) * scale;
    ctx.fillStyle = '#3498db';
    ctx.beginPath();
    ctx.arc(px, py, 4, 0, Math.PI * 2);
    ctx.fill();

    // AI cars
    ctx.fillStyle = '#e74c3c';
    for (const car of aiCars) {
      const cScreen = worldToScreen(car.x, car.y);
      const cx = offsetX + (cScreen.x - canvas.width/2) * scale;
      const cy = offsetY + (cScreen.y - canvas.height/2) * scale;
      ctx.beginPath();
      ctx.arc(cx, cy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawLapTimes(playerCar, aiCars) {
    // Simplified - would show lap times in a real implementation
  }

  function drawScreen(state, screenName, title, lines, prompt) {
    ctx.fillStyle = 'rgba(0,0,0,0.9)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    text(title, canvas.width/2, canvas.height/2 - 120, 56, PALETTE.uiAccent, 'center');

    for (let i = 0; i < lines.length; i++) {
      text(lines[i], canvas.width/2, canvas.height/2 - 40 + i * 36, 24, PALETTE.uiText, 'center');
    }

    text(prompt, canvas.width/2, canvas.height/2 + 120, 28, PALETTE.uiAccent, 'center');
  }

  const TRACK_SELECT_LINES = [
    'Choose your track:',
    '1. Speed Oval - High speed banking',
    '2. Figure Eight - Technical crossover',
    '3. Grand Circuit - Mixed corners',
  ];

  const TITLE_LINES = [
    'Apex Velocity - Arcade Racing',
    'Three unique tracks, eight cars',
    'Drift, boost, and overtake to victory',
  ];

  const PAUSED_LINES = ['Race paused.'];
  const FINISHED_LINES = ['Race complete!'];

  function draw(state, data) {
    const { playerCar, aiCars, track, screen } = data;

    // Update camera
    const target = {
      x: playerCar.x + Math.cos(playerCar.angle) * CAMERA.lookAhead,
      y: playerCar.y + Math.sin(playerCar.angle) * CAMERA.lookAhead,
      zoom: Math.max(CAMERA.minZoom, Math.min(CAMERA.maxZoom, 0.6 + Math.abs(playerCar.speed) / CAR.maxSpeed * 0.4)),
    };
    camera.x += (target.x - camera.x) * CAMERA.lerp;
    camera.y += (target.y - camera.y) * CAMERA.lerp;
    camera.zoom += (target.zoom - camera.zoom) * CAMERA.lerp;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.sky;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (state === SCREEN_TITLE) {
      drawScreen(state, 'title', 'APEX VELOCITY', TITLE_LINES, 'Press ENTER to start');
      return;
    }

    if (state === SCREEN_TRACK_SELECT) {
      drawScreen(state, 'track', 'SELECT TRACK', TRACK_SELECT_LINES, 'Press 1, 2, or 3');
      return;
    }

    // Draw track
    drawTrack(track);

    // Draw cars
    for (const car of aiCars) drawCar(car);
    drawCar(playerCar);

    // Draw UI
    drawUI(state, playerCar, aiCars, track);

    if (state === SCREEN_PAUSED) {
      drawScreen(state, 'paused', 'PAUSED', PAUSED_LINES, 'Press ESC to resume');
    } else if (state === SCREEN_FINISHED) {
      drawScreen(state, 'finished', 'RACE COMPLETE', FINISHED_LINES, 'Press ENTER for menu');
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}