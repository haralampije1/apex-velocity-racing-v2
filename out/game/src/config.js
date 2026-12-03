// Game configuration - all tuning in one place
export const TRACKS = [
  {
    id: 'oval',
    name: 'Speed Oval',
    width: 2000,
    height: 1400,
    centerX: 1000,
    centerY: 700,
    innerRadius: 300,
    outerRadius: 500,
    color: '#2d4a2d',
    lineColor: '#ffff00',
  },
  {
    id: 'figure8',
    name: 'Figure Eight',
    width: 2200,
    height: 1600,
    centerX: 1100,
    centerY: 800,
    loopRadius: 350,
    color: '#2d3a4a',
    lineColor: '#ffff00',
  },
  {
    id: 'circuit',
    name: 'Grand Circuit',
    width: 2400,
    height: 1600,
    centerX: 1200,
    centerY: 800,
    color: '#3a2d2d',
    lineColor: '#ffff00',
  },
];

export const FIELD = { width: 2400, height: 1600 };

export const STEP = 1 / 60;

export const CAR = {
  width: 48,
  height: 28,
  maxSpeed: 600,
  acceleration: 1200,
  brakeForce: 1800,
  turnSpeed: 3.5,
  driftThreshold: 0.7,
  driftFactor: 0.85,
  grip: 0.95,
};

export const AI_CARS = 7;

export const LAPS = 3;

export const PALETTE = {
  sky: '#1a1a2e',
  track: '#2a2a3e',
  trackEdge: '#1a1a1a',
  grass: '#0d3d0d',
  sand: '#3d3520',
  carRed: '#e74c3c',
  carBlue: '#3498db',
  carGreen: '#2ecc71',
  carYellow: '#f1c40f',
  carPurple: '#9b59b6',
  carOrange: '#e67e22',
  carCyan: '#1abc9c',
  carPink: '#e91e63',
  uiBg: 'rgba(0,0,0,0.7)',
  uiText: '#ffffff',
  uiAccent: '#f1c40f',
  particle: '#ffaa00',
  smoke: '#555555',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

export const CAMERA = {
  lerp: 0.12,
  lookAhead: 150,
  minZoom: 0.3,
  maxZoom: 1.2,
};

export const PARTICLE_COUNT = 200;