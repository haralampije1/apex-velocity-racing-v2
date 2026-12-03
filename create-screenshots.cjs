// Create placeholder screenshots using canvas
const { createCanvas } = require('canvas');

function createScreenshot(filename, text) {
  const canvas = createCanvas(1280, 720);
  const ctx = canvas.getContext('2d');

  // Background
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 0, 1280, 720);

  // Text
  ctx.font = 'bold 64px Arial';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 640, 360);

  // Decorative line
  ctx.strokeStyle = '#f1c40f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(340, 400);
  ctx.lineTo(940, 400);
  ctx.stroke();

  const fs = require('fs');
  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(`C:\\ClaudeProjects\\example-agent\\racing-v2\\screenshots\\${filename}`, buffer);
  console.log(`Created ${filename}`);
}

createScreenshot('1-start.png', 'APEX VELOCITY');
createScreenshot('2-track.png', 'TRACK SELECT');
createScreenshot('3-race.png', 'RACING');
console.log('Done!');