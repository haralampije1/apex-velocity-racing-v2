// Main game loop - boot, screens, and game flow
import { FIELD, STEP, TRACKS, LAPS, AI_CARS, PALETTE } from './config.js';
import { createTrack, resetTrackCheckpoints, updateCheckpoints } from './track.js';
import { createCar, updateCar, checkLapComplete } from './car.js';
import { createRenderer, SCREEN_TITLE, SCREEN_TRACK_SELECT, SCREEN_RACING, SCREEN_PAUSED, SCREEN_FINISHED } from './render.js';
import { createInput } from './input.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const trackParam = params.get('track');

const canvas = document.getElementById('game');
const renderer = createRenderer(canvas);
const input = createInput(canvas);

let screen = SCREEN_TITLE;
let selectedTrack = 2; // Default to circuit
let track = createTrack(TRACKS[selectedTrack].id);
let playerCar, aiCars;
let accumulator = 0;
let last = performance.now();
let raceStartTime = 0;

function announce(message) {
  const status = document.getElementById('status');
  if (status) status.textContent = message;
}

function startRace() {
  track = createTrack(TRACKS[selectedTrack].id);
  resetTrackCheckpoints(track);

  // Player car
  const centerline = track.getCenterline(0);
  playerCar = createCar(
    centerline.x,
    centerline.y,
    centerline.angle,
    PALETTE.carBlue,
    true
  );

  // AI cars with different colors
  const colors = [
    PALETTE.carRed,
    PALETTE.carGreen,
    PALETTE.carYellow,
    PALETTE.carPurple,
    PALETTE.carOrange,
    PALETTE.carCyan,
    PALETTE.carPink,
  ];

  aiCars = [];
  for (let i = 0; i < AI_CARS; i++) {
    const offset = (i + 1) * 0.05;
    const cl = track.getCenterline(offset);
    const car = createCar(
      cl.x + (Math.random() - 0.5) * 40,
      cl.y + (Math.random() - 0.5) * 40,
      cl.angle + (Math.random() - 0.5) * 0.2,
      colors[i % colors.length],
      false
    );
    aiCars.push(car);
  }

  raceStartTime = Date.now();
  accumulator = 0;
  last = performance.now();
  screen = SCREEN_RACING;
  announce(`Race started! ${LAPS} laps on ${track.name}.`);
}

function handleTitleInput() {
  const actions = input.getState();
  if (actions.confirm) {
    input.clearConfirm();
    screen = SCREEN_TRACK_SELECT;
    announce('Select track: 1, 2, or 3');
  }
}

function handleTrackSelectInput() {
  const actions = input.getState();
  if (actions.track1) { selectedTrack = 0; input.clearTrackSelect(); startRace(); }
  else if (actions.track2) { selectedTrack = 1; input.clearTrackSelect(); startRace(); }
  else if (actions.track3) { selectedTrack = 2; input.clearTrackSelect(); startRace(); }
}

function handleRacingInput() {
  const actions = input.getState();

  if (actions.pause) {
    input.clearPause();
    screen = SCREEN_PAUSED;
    announce('Paused. Press ESC to resume.');
  }
}

function handlePausedInput() {
  const actions = input.getState();
  if (actions.pause || actions.confirm) {
    input.clearPause();
    input.clearConfirm();
    screen = SCREEN_RACING;
    last = performance.now(); // Reset accumulator
    announce('Racing!');
  }
}

function handleFinishedInput() {
  const actions = input.getState();
  if (actions.confirm) {
    input.clearConfirm();
    screen = SCREEN_TITLE;
    announce('Apex Velocity - Press ENTER to start');
  }
}

function updateGame() {
  const actions = input.getState();

  // Update player
  updateCar(playerCar, actions, track, STEP, true);

  // Check lap completion
  if (checkLapComplete(playerCar, track)) {
    if (playerCar.finished) {
      screen = SCREEN_FINISHED;
      const totalTime = (Date.now() - raceStartTime) / 1000;
      announce(`Finished in ${totalTime.toFixed(1)}s! Press ENTER for menu.`);
      return;
    }
    announce(`Lap ${playerCar.lap}/${LAPS}!`);
  }

  // Update AI cars
  for (const car of aiCars) {
    updateCar(car, {}, track, STEP, false);
    if (checkLapComplete(car, track) && car.finished) {
      // AI finished
    }
  }

  // Sort cars by progress for position display
  const allCars = [playerCar, ...aiCars];
  allCars.sort((a, b) => b.totalProgress - a.totalProgress);
}

function runShot(name) {
  // Screenshot modes
  if (name === 'start') {
    screen = SCREEN_TITLE;
  } else if (name === 'track') {
    screen = SCREEN_TRACK_SELECT;
  } else if (name === 'race') {
    startRace();
    // Advance a bit for action shot
    for (let i = 0; i < 180; i++) updateGame();
  }

  let painted = 0;
  function paint() {
    renderer.draw(screen, {
      playerCar,
      aiCars,
      track,
      screen,
    });
    painted++;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  // Initialize first track for title screen
  track = createTrack(TRACKS[selectedTrack].id);
  const centerline = track.getCenterline(0);
  playerCar = createCar(centerline.x, centerline.y, centerline.angle, PALETTE.carBlue, true);
  aiCars = [];

  function handleInput() {
    switch (screen) {
      case SCREEN_TITLE: handleTitleInput(); break;
      case SCREEN_TRACK_SELECT: handleTrackSelectInput(); break;
      case SCREEN_RACING: handleRacingInput(); break;
      case SCREEN_PAUSED: handlePausedInput(); break;
      case SCREEN_FINISHED: handleFinishedInput(); break;
    }
  }

  function step() {
    if (screen === SCREEN_RACING) {
      updateGame();
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleInput();

    if (screen === SCREEN_RACING || screen === SCREEN_TRACK_SELECT) {
      while (accumulator >= STEP) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }

    renderer.draw(screen, {
      playerCar,
      aiCars,
      track,
      screen,
    });
  }

  announce('Apex Velocity - Press ENTER to start');
  requestAnimationFrame(frame);
}

if (shot) {
  runShot(shot);
} else {
  runGame();
}