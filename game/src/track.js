// Track system - multiple track types with collision detection
import { TRACKS, FIELD, CAR } from './config.js';

export function createTrack(type = 'circuit') {
  const def = TRACKS.find(t => t.id === type) || TRACKS[2];

  if (def.id === 'oval') {
    return createOvalTrack(def);
  } else if (def.id === 'figure8') {
    return createFigure8Track(def);
  } else {
    return createCircuitTrack(def);
  }
}

function createOvalTrack(def) {
  const { centerX, centerY, innerRadius, outerRadius } = def;
  const midRadius = (innerRadius + outerRadius) / 2;

  function getTrackBounds(angle) {
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    return {
      innerX: centerX + dx * innerRadius,
      innerY: centerY + dy * innerRadius,
      outerX: centerX + dx * outerRadius,
      outerY: centerY + dy * outerRadius,
    };
  }

  function getCenterline(angle) {
    return {
      x: centerX + Math.cos(angle) * midRadius,
      y: centerY + Math.sin(angle) * midRadius,
      angle: angle + Math.PI / 2,
    };
  }

  function isOnTrack(x, y) {
    const dx = x - centerX;
    const dy = y - centerY;
    const dist = Math.sqrt(dx * dx + dy * dy);
    return dist >= innerRadius - 10 && dist <= outerRadius + 10;
  }

  function getDistanceFromCenterline(x, y) {
    const dx = x - centerX;
    const dy = y - centerY;
    const dist = Math.sqrt(dx * dx + dy * dy);
    return Math.abs(dist - midRadius);
  }

  function getProgress(x, y) {
    const dx = x - centerX;
    const dy = y - centerY;
    let angle = Math.atan2(dy, dx);
    if (angle < 0) angle += Math.PI * 2;
    return angle / (Math.PI * 2);
  }

  return {
    id: 'oval',
    name: def.name,
    width: def.width,
    height: def.height,
    centerX: def.centerX,
    centerY: def.centerY,
    color: def.color,
    lineColor: def.lineColor,
    isOnTrack,
    getDistanceFromCenterline,
    getProgress,
    getCenterline,
    checkpoints: Array.from({ length: 16 }, (_, i) => ({
      angle: (i / 16) * Math.PI * 2,
      passed: false,
    })),
  };
}

function createFigure8Track(def) {
  const { centerX, centerY, loopRadius } = def;
  const offset = loopRadius + 50;

  function getLeftCenter(angle) {
    return {
      x: centerX - offset + Math.cos(angle) * loopRadius,
      y: centerY + Math.sin(angle) * loopRadius,
    };
  }

  function getRightCenter(angle) {
    return {
      x: centerX + offset + Math.cos(angle) * loopRadius,
      y: centerY + Math.sin(angle) * loopRadius,
    };
  }

  function isOnTrack(x, y) {
    const dx1 = x - (centerX - offset);
    const dy1 = y - centerY;
    const d1 = Math.sqrt(dx1 * dx1 + dy1 * dy1);

    const dx2 = x - (centerX + offset);
    const dy2 = y - centerY;
    const d2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);

    // Check if in crossover zone
    const inCrossover = Math.abs(x - centerX) < 80 && Math.abs(y - centerY) < 80;

    return (d1 >= loopRadius - 80 && d1 <= loopRadius + 80) ||
           (d2 >= loopRadius - 80 && d2 <= loopRadius + 80) ||
           inCrossover;
  }

  function getProgress(x, y) {
    // Simplified progress for figure-8
    const dx = x - centerX;
    const dy = y - centerY;
    let angle = Math.atan2(dy, dx);
    if (angle < 0) angle += Math.PI * 2;
    return angle / (Math.PI * 2);
  }

  function getCenterline(progress) {
    // Approximate centerline
    const angle = progress * Math.PI * 2;
    if (progress < 0.5) {
      return {
        x: centerX - offset + Math.cos(angle * 2) * loopRadius,
        y: centerY + Math.sin(angle * 2) * loopRadius,
        angle: angle * 2 + Math.PI / 2,
      };
    } else {
      return {
        x: centerX + offset + Math.cos((angle - Math.PI) * 2) * loopRadius,
        y: centerY + Math.sin((angle - Math.PI) * 2) * loopRadius,
        angle: (angle - Math.PI) * 2 + Math.PI / 2,
      };
    }
  }

  return {
    id: 'figure8',
    name: def.name,
    width: def.width,
    height: def.height,
    centerX: def.centerX,
    centerY: def.centerY,
    color: def.color,
    lineColor: def.lineColor,
    isOnTrack,
    getProgress,
    getCenterline,
    checkpoints: Array.from({ length: 20 }, (_, i) => ({
      angle: (i / 20) * Math.PI * 2,
      passed: false,
    })),
  };
}

function createCircuitTrack(def) {
  const { centerX, centerY } = def;
  // Complex circuit with multiple corners
  const corners = [
    { x: centerX - 500, y: centerY - 300, radius: 200, angle: 0 },      // Top-left
    { x: centerX + 500, y: centerY - 300, radius: 150, angle: Math.PI / 2 }, // Top-right
    { x: centerX + 600, y: centerY, radius: 180, angle: Math.PI },      // Right
    { x: centerX + 500, y: centerY + 300, radius: 220, angle: -Math.PI / 2 }, // Bottom-right
    { x: centerX - 500, y: centerY + 300, radius: 160, angle: Math.PI / 2 }, // Bottom-left
    { x: centerX - 600, y: centerY, radius: 190, angle: 0 },            // Left
  ];

  const trackWidth = 160;

  function isOnTrack(x, y) {
    // Check if near any corner
    for (const corner of corners) {
      const dx = x - corner.x;
      const dy = y - corner.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist >= corner.radius - trackWidth/2 && dist <= corner.radius + trackWidth/2) {
        return true;
      }
    }

    // Check straight sections
    // Top straight
    if (y >= centerY - 300 - trackWidth/2 && y <= centerY - 300 + trackWidth/2 &&
        x >= centerX - 500 && x <= centerX + 500) return true;
    // Right straight
    if (x >= centerX + 500 - trackWidth/2 && x <= centerX + 500 + trackWidth/2 &&
        y >= centerY - 300 && y <= centerY + 300) return true;
    // Bottom straight
    if (y >= centerY + 300 - trackWidth/2 && y <= centerY + 300 + trackWidth/2 &&
        x >= centerX - 500 && x <= centerX + 500) return true;
    // Left straight
    if (x >= centerX - 500 - trackWidth/2 && x <= centerX - 500 + trackWidth/2 &&
        y >= centerY - 300 && y <= centerY + 300) return true;

    return false;
  }

  function getProgress(x, y) {
    // Simplified progress calculation
    const dx = x - centerX;
    const dy = y - centerY;
    let angle = Math.atan2(dy, dx);
    if (angle < 0) angle += Math.PI * 2;
    return angle / (Math.PI * 2);
  }

  function getCenterline(progress) {
    const angle = progress * Math.PI * 2;
    return {
      x: centerX + Math.cos(angle) * 400,
      y: centerY + Math.sin(angle) * 300,
      angle: angle + Math.PI / 2,
    };
  }

  return {
    id: 'circuit',
    name: def.name,
    width: def.width,
    height: def.height,
    centerX: def.centerX,
    centerY: def.centerY,
    color: def.color,
    lineColor: def.lineColor,
    isOnTrack,
    getProgress,
    getCenterline,
    checkpoints: Array.from({ length: 24 }, (_, i) => ({
      angle: (i / 24) * Math.PI * 2,
      passed: false,
    })),
  };
}

export function resetTrackCheckpoints(track) {
  for (const cp of track.checkpoints) cp.passed = false;
}

export function updateCheckpoints(track, progress) {
  for (const cp of track.checkpoints) {
    if (!cp.passed && progress >= cp.angle / (Math.PI * 2) - 0.02) {
      cp.passed = true;
    }
  }

  // Check if all checkpoints passed (lap complete)
  const allPassed = track.checkpoints.every(cp => cp.passed);
  if (allPassed) {
    resetTrackCheckpoints(track);
    return true;
  }
  return false;
}