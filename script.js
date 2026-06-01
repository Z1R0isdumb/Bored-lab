const activities = [
  {
    name: "Bubble Popper",
    tag: "aim",
    description: "Fast aim-trainer targets. Pop every bubble as quickly as possible."
  },
  {
    name: "Gravity Balls",
    tag: "drag",
    description: "Drop, drag, flick, and bounce colorful balls around."
  },
  {
    name: "Particle Trail",
    tag: "draw",
    description: "Move to draw glowing particles. Click to explode them."
  },
  {
    name: "Block Stacker",
    tag: "stack",
    description: "Tap anywhere in the lane to instantly stack the moving block."
  },
  {
    name: "Color Clicker",
    tag: "click",
    description: "Click for satisfying color changes, ripples, and tones."
  },
  {
    name: "Orbit Lab",
    tag: "orbit",
    description: "Create planets and let smaller ones lock into smooth orbits."
  }
];

const boredButton = document.getElementById("boredButton");
const gameSelector = document.getElementById("gameSelector");
const tryAnotherButton = document.getElementById("tryAnotherButton");
const activityResult = document.getElementById("activityResult");
const activityName = document.getElementById("activityName");
const activityDescription = document.getElementById("activityDescription");

const bubbleGame = document.getElementById("bubbleGame");
const bubbleArea = document.getElementById("bubbleArea");
const bubbleTime = document.getElementById("bubbleTime");
const bubbleBestTime = document.getElementById("bubbleBestTime");
const resetBubbleButton = document.getElementById("resetBubbleButton");

const gravityGame = document.getElementById("gravityGame");
const gravityArea = document.getElementById("gravityArea");
const ballCount = document.getElementById("ballCount");
const dropBallButton = document.getElementById("dropBallButton");
const clearBallsButton = document.getElementById("clearBallsButton");

const particleGame = document.getElementById("particleGame");
const particleCanvas = document.getElementById("particleCanvas");
const particleCount = document.getElementById("particleCount");
const clearParticlesButton = document.getElementById("clearParticlesButton");
const particleContext = particleCanvas.getContext("2d");

const stackerGame = document.getElementById("stackerGame");
const stackerArea = document.getElementById("stackerArea");
const stackerScore = document.getElementById("stackerScore");
const stackerStatus = document.getElementById("stackerStatus");
const dropStackerButton = document.getElementById("dropStackerButton");
const resetStackerButton = document.getElementById("resetStackerButton");

const colorGame = document.getElementById("colorGame");
const colorClickArea = document.getElementById("colorClickArea");
const colorClickCount = document.getElementById("colorClickCount");
const resetColorButton = document.getElementById("resetColorButton");

const orbitGame = document.getElementById("orbitGame");
const orbitArea = document.getElementById("orbitArea");
const planetCount = document.getElementById("planetCount");
const clearSpaceButton = document.getElementById("clearSpaceButton");

let audioContext = null;
let masterGain = null;

function getAudioContext() {
  if (audioContext === null) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = audioContext.createGain();
    masterGain.gain.value = 0.2;
    masterGain.connect(audioContext.destination);
  }

  if (audioContext.state === "suspended") {
    audioContext.resume();
  }

  return audioContext;
}

function playTone(frequency, duration, type = "sine", volume = 0.1, slideTo = null) {
  const context = getAudioContext();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const now = context.currentTime;
  const end = now + duration;

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, now);

  if (slideTo !== null) {
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), end);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);

  oscillator.connect(gain);
  gain.connect(masterGain);
  oscillator.start(now);
  oscillator.stop(end + 0.03);
}

function playNoise(duration = 0.08, volume = 0.06) {
  const context = getAudioContext();
  const bufferSize = Math.floor(context.sampleRate * duration);
  const buffer = context.createBuffer(1, bufferSize, context.sampleRate);
  const data = buffer.getChannelData(0);
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();
  const now = context.currentTime;

  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }

  filter.type = "highpass";
  filter.frequency.value = 900;

  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  source.buffer = buffer;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);
  source.start(now);
}

function playSound(name) {
  if (name === "select") {
    playTone(560, 0.06, "sine", 0.07, 820);
  }

  if (name === "bubble") {
    playTone(950, 0.04, "sine", 0.08, 1320);
  }

  if (name === "complete") {
    playTone(660, 0.08, "triangle", 0.08, 880);
    setTimeout(() => playTone(990, 0.1, "triangle", 0.08, 1320), 70);
  }

  if (name === "drop") {
    playTone(210, 0.07, "triangle", 0.1, 130);
  }

  if (name === "clear") {
    playTone(320, 0.08, "sine", 0.07, 190);
  }

  if (name === "grab") {
    playTone(420, 0.045, "sine", 0.07, 520);
  }

  if (name === "release") {
    playTone(300, 0.07, "triangle", 0.08, 460);
  }

  if (name === "merge") {
    playTone(120, 0.14, "sawtooth", 0.06, 70);
    playNoise(0.11, 0.05);
  }

  if (name === "trail") {
    playTone(760, 0.035, "sine", 0.025, 920);
  }

  if (name === "explode") {
    playNoise(0.13, 0.07);
    playTone(180, 0.08, "triangle", 0.05, 360);
  }

  if (name === "stack") {
    playTone(520, 0.06, "square", 0.055, 680);
  }

  if (name === "miss") {
    playTone(180, 0.14, "sawtooth", 0.07, 80);
  }

  if (name === "color") {
    playTone(440 + colorClickTotal * 13, 0.055, "sine", 0.06, 760 + colorClickTotal * 11);
    playTone(840 + colorClickTotal * 7, 0.04, "triangle", 0.035, 1180);
  }
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function getRandomNumber(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getCurrentTime() {
  return performance.now();
}

function stopPointerDefault(event) {
  if (event && event.preventDefault) {
    event.preventDefault();
  }
}

function createGameSelector() {
  gameSelector.innerHTML = "";

  activities.forEach((activity) => {
    const button = document.createElement("button");
    const name = document.createElement("span");
    const tag = document.createElement("small");

    button.className = "game-choice";
    button.type = "button";
    button.dataset.activity = activity.name;

    name.textContent = activity.name;
    tag.textContent = activity.tag;

    button.appendChild(name);
    button.appendChild(tag);

    button.addEventListener("click", () => {
      showActivity(activity.name);
    });

    gameSelector.appendChild(button);
  });
}

function updateSelectedGame(activityNameToShow) {
  document.querySelectorAll(".game-choice").forEach((button) => {
    button.classList.toggle("selected", button.dataset.activity === activityNameToShow);
  });
}

function getRandomActivity() {
  return activities[Math.floor(Math.random() * activities.length)];
}

function showRandomActivity() {
  showActivity(getRandomActivity().name);
}

function showActivity(activityNameToShow) {
  const activity = activities.find((item) => item.name === activityNameToShow);

  if (!activity) {
    return;
  }

  playSound("select");
  stopAllGames();
  updateSelectedGame(activity.name);

  activityName.textContent = activity.name;
  activityDescription.textContent = activity.description;
  activityResult.hidden = false;

  if (activity.name === "Bubble Popper") startBubblePopper();
  if (activity.name === "Gravity Balls") startGravityBalls();
  if (activity.name === "Particle Trail") startParticleTrail();
  if (activity.name === "Block Stacker") startBlockStacker();
  if (activity.name === "Color Clicker") startColorClicker();
  if (activity.name === "Orbit Lab") startOrbitLab();
}

function stopAllGames() {
  stopBubblePopper();
  stopGravityBalls();
  stopParticleTrail();
  stopBlockStacker();
  stopColorClicker();
  stopOrbitLab();
}

/* BUBBLE POPPER */

const bubbleColors = ["#42f5d7", "#ff4f8b", "#f7c948", "#7cff6b", "#9b7cff"];
const bubbleCount = 12;
const bubbleGap = 10;
let poppedBubbleCount = 0;
let activeBubbleCount = 0;
let bubbleStartTime = 0;
let bubbleTimerId = null;
let bubbleTimerStarted = false;
let fastestBubbleTime = null;

function startBubblePopper() {
  stopBubbleTimer();
  poppedBubbleCount = 0;
  activeBubbleCount = 0;
  bubbleTimerStarted = false;
  bubbleTime.textContent = formatBubbleTime(0);
  bubbleGame.hidden = false;
  updateBubbleBestTime();
  createBubbles();
}

function stopBubblePopper() {
  stopBubbleTimer();
  bubbleGame.hidden = true;
  bubbleArea.innerHTML = "";
}

function createBubbles() {
  bubbleArea.innerHTML = "";
  activeBubbleCount = 0;

  const placedBubbles = [];

  for (let i = 0; i < bubbleCount; i++) {
    const placement = findBubblePlacement(placedBubbles);

    if (placement === null) {
      break;
    }

    const bubble = document.createElement("button");
    bubble.className = "bubble";
    bubble.type = "button";
    bubble.setAttribute("aria-label", "Pop bubble");
    bubble.style.setProperty("--bubble-size", `${placement.size}px`);
    bubble.style.setProperty("--bubble-color", bubbleColors[i % bubbleColors.length]);
    bubble.style.left = `${placement.x}px`;
    bubble.style.top = `${placement.y}px`;
    bubble.addEventListener("pointerdown", popBubble);

    bubbleArea.appendChild(bubble);
    placedBubbles.push(placement);
    activeBubbleCount++;
  }
}

function findBubblePlacement(placedBubbles) {
  const areaWidth = bubbleArea.clientWidth;
  const areaHeight = bubbleArea.clientHeight;
  const sizeRanges = [
    [54, 76],
    [44, 60],
    [34, 48],
    [28, 38]
  ];

  for (let rangeIndex = 0; rangeIndex < sizeRanges.length; rangeIndex++) {
    const [minSize, maxSize] = sizeRanges[rangeIndex];

    for (let tries = 0; tries < 55; tries++) {
      const size = getRandomNumber(minSize, maxSize);
      const maxLeft = areaWidth - size - 8;
      const maxTop = areaHeight - size - 8;

      if (maxLeft <= 8 || maxTop <= 8) {
        continue;
      }

      const placement = {
        x: getRandomNumber(8, maxLeft),
        y: getRandomNumber(8, maxTop),
        size
      };

      if (!bubbleOverlapsAnyTarget(placement, placedBubbles)) {
        return placement;
      }
    }
  }

  return null;
}

function bubbleOverlapsAnyTarget(placement, placedBubbles) {
  const firstRadius = placement.size / 2;
  const firstCenterX = placement.x + firstRadius;
  const firstCenterY = placement.y + firstRadius;

  return placedBubbles.some((bubble) => {
    const secondRadius = bubble.size / 2;
    const secondCenterX = bubble.x + secondRadius;
    const secondCenterY = bubble.y + secondRadius;
    const distanceX = secondCenterX - firstCenterX;
    const distanceY = secondCenterY - firstCenterY;
    const distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);

    return distance < firstRadius + secondRadius + bubbleGap;
  });
}

function popBubble(event) {
  stopPointerDefault(event);

  const bubble = event.currentTarget;

  if (!bubble || bubble.dataset.popped === "true") {
    return;
  }

  if (!bubbleTimerStarted) {
    startBubbleTimer();
  }

  playSound("bubble");
  bubble.dataset.popped = "true";
  poppedBubbleCount++;
  bubble.remove();

  if (poppedBubbleCount === activeBubbleCount) {
    finishBubbleRun();
  }
}

function startBubbleTimer() {
  stopBubbleTimer();
  bubbleStartTime = getCurrentTime();
  bubbleTimerStarted = true;
  updateBubbleTime();
  bubbleTimerId = setInterval(updateBubbleTime, 50);
}

function stopBubbleTimer() {
  if (bubbleTimerId !== null) {
    clearInterval(bubbleTimerId);
    bubbleTimerId = null;
  }

  bubbleTimerStarted = false;
}

function updateBubbleTime() {
  const elapsedSeconds = (getCurrentTime() - bubbleStartTime) / 1000;
  bubbleTime.textContent = formatBubbleTime(elapsedSeconds);
}

function finishBubbleRun() {
  const finalSeconds = (getCurrentTime() - bubbleStartTime) / 1000;
  stopBubbleTimer();
  playSound("complete");
  bubbleTime.textContent = formatBubbleTime(finalSeconds);

  if (fastestBubbleTime === null || finalSeconds < fastestBubbleTime) {
    fastestBubbleTime = finalSeconds;
    updateBubbleBestTime();
  }
}

function updateBubbleBestTime() {
  bubbleBestTime.textContent = fastestBubbleTime === null ? "--" : formatBubbleTime(fastestBubbleTime);
}

function formatBubbleTime(seconds) {
  return `${seconds.toFixed(2)}s`;
}

/* GRAVITY BALLS */

const gravityBallColors = ["#42f5d7", "#ff4f8b", "#f7c948", "#7cff6b", "#9b7cff"];
const gravity = 0.9;
const bottomBounce = 0.48;
const wallBounce = 0.68;
const ballBounce = 0.54;
const airSlowdown = 0.994;
const floorSlowdown = 0.9;
let gravityBalls = [];
let gravityAnimationId = null;
let draggedBall = null;

function startGravityBalls() {
  gravityGame.hidden = false;
  clearGravityBalls(false);
}

function stopGravityBalls() {
  gravityGame.hidden = true;
  clearGravityBalls(false);
  stopGravityAnimation();
}

function dropGravityBall() {
  playSound("drop");

  const radius = getRandomNumber(18, 31);
  const size = radius * 2;
  const color = gravityBallColors[gravityBalls.length % gravityBallColors.length];
  const ballElement = document.createElement("button");
  const startSpot = findOpenDropSpot(radius);

  ballElement.className = "gravity-ball";
  ballElement.type = "button";
  ballElement.setAttribute("aria-label", "Drag ball. Quick tap removes it.");
  ballElement.style.setProperty("--ball-size", `${size}px`);
  ballElement.style.setProperty("--ball-color", color);

  const ball = {
    element: ballElement,
    radius,
    x: startSpot.x,
    y: startSpot.y,
    velocityX: getRandomNumber(-18, 18) / 10,
    velocityY: getRandomNumber(0, 10) / 10,
    isDragging: false,
    wasDragged: false,
    dragOffsetX: 0,
    dragOffsetY: 0,
    dragStartX: 0,
    dragStartY: 0,
    dragStartTime: 0,
    lastDragTime: 0
  };

  ballElement.addEventListener("pointerdown", (event) => {
    startDraggingBall(event, ball);
  });

  gravityBalls.push(ball);
  gravityArea.appendChild(ballElement);
  drawGravityBall(ball);
  updateBallCount();
  startGravityAnimation();
}

function runGravityAnimation() {
  if (gravityBalls.length === 0) {
    stopGravityAnimation();
    return;
  }

  const areaWidth = gravityArea.clientWidth;
  const areaHeight = gravityArea.clientHeight;

  gravityBalls.forEach((ball) => {
    if (ball.isDragging) {
      slowStoppedDrag(ball);
      return;
    }

    ball.velocityY += gravity;
    ball.x += ball.velocityX;
    ball.y += ball.velocityY;
    ball.velocityX *= airSlowdown;
    ball.velocityY *= airSlowdown;

    bounceOffWalls(ball, areaWidth, areaHeight);
  });

  resolveBallCollisions();

  gravityBalls.forEach((ball) => {
    bounceOffWalls(ball, areaWidth, areaHeight);
    drawGravityBall(ball);
  });

  gravityAnimationId = requestAnimationFrame(runGravityAnimation);
}

function startGravityAnimation() {
  if (gravityAnimationId === null) {
    gravityAnimationId = requestAnimationFrame(runGravityAnimation);
  }
}

function stopGravityAnimation() {
  if (gravityAnimationId !== null) {
    cancelAnimationFrame(gravityAnimationId);
    gravityAnimationId = null;
  }
}

function clearGravityBalls(play = true) {
  if (play && gravityBalls.length > 0) {
    playSound("clear");
  }

  draggedBall = null;

  gravityBalls.forEach((ball) => {
    ball.element.remove();
  });

  gravityBalls = [];
  updateBallCount();
  stopGravityAnimation();
}

function updateBallCount() {
  ballCount.textContent = gravityBalls.length;
}

function findOpenDropSpot(radius) {
  const areaWidth = gravityArea.clientWidth;
  const y = radius + 10;

  for (let tries = 0; tries < 25; tries++) {
    const x = getRandomNumber(radius + 8, Math.max(radius + 8, areaWidth - radius - 8));

    if (!spotOverlapsAnotherBall(x, y, radius)) {
      return { x, y };
    }
  }

  return {
    x: getRandomNumber(radius + 8, Math.max(radius + 8, areaWidth - radius - 8)),
    y
  };
}

function spotOverlapsAnotherBall(x, y, radius) {
  return gravityBalls.some((ball) => {
    const distanceX = ball.x - x;
    const distanceY = ball.y - y;
    const distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);

    return distance < ball.radius + radius + 6;
  });
}

function bounceOffWalls(ball, areaWidth, areaHeight) {
  if (ball.x - ball.radius < 0) {
    ball.x = ball.radius;
    ball.velocityX = Math.abs(ball.velocityX) * wallBounce;
  }

  if (ball.x + ball.radius > areaWidth) {
    ball.x = areaWidth - ball.radius;
    ball.velocityX = -Math.abs(ball.velocityX) * wallBounce;
  }

  if (ball.y - ball.radius < 0) {
    ball.y = ball.radius;
    ball.velocityY = Math.abs(ball.velocityY) * wallBounce;
  }

  if (ball.y + ball.radius > areaHeight) {
    ball.y = areaHeight - ball.radius;
    ball.velocityY = -Math.abs(ball.velocityY) * bottomBounce;
    ball.velocityX *= floorSlowdown;

    if (Math.abs(ball.velocityY) < 1.1) {
      ball.velocityY = 0;
    }

    if (Math.abs(ball.velocityX) < 0.08) {
      ball.velocityX = 0;
    }
  }
}

function resolveBallCollisions() {
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < gravityBalls.length; i++) {
      for (let j = i + 1; j < gravityBalls.length; j++) {
        collideTwoBalls(gravityBalls[i], gravityBalls[j]);
      }
    }
  }
}

function collideTwoBalls(firstBall, secondBall) {
  const distanceX = secondBall.x - firstBall.x;
  const distanceY = secondBall.y - firstBall.y;
  let distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);
  const minimumDistance = firstBall.radius + secondBall.radius;

  if (distance >= minimumDistance) {
    return;
  }

  let normalX = 1;
  let normalY = 0;

  if (distance > 0) {
    normalX = distanceX / distance;
    normalY = distanceY / distance;
  } else {
    distance = 1;
  }

  const overlap = minimumDistance - distance;

  if (firstBall.isDragging && !secondBall.isDragging) {
    secondBall.x += normalX * overlap;
    secondBall.y += normalY * overlap;
  } else if (!firstBall.isDragging && secondBall.isDragging) {
    firstBall.x -= normalX * overlap;
    firstBall.y -= normalY * overlap;
  } else {
    firstBall.x -= normalX * (overlap / 2);
    firstBall.y -= normalY * (overlap / 2);
    secondBall.x += normalX * (overlap / 2);
    secondBall.y += normalY * (overlap / 2);
  }

  const relativeVelocityX = secondBall.velocityX - firstBall.velocityX;
  const relativeVelocityY = secondBall.velocityY - firstBall.velocityY;
  const speedTowardEachOther = relativeVelocityX * normalX + relativeVelocityY * normalY;

  if (speedTowardEachOther > 0) {
    return;
  }

  const firstMass = firstBall.radius * firstBall.radius;
  const secondMass = secondBall.radius * secondBall.radius;
  const firstInverseMass = firstBall.isDragging ? 0 : 1 / firstMass;
  const secondInverseMass = secondBall.isDragging ? 0 : 1 / secondMass;
  const totalInverseMass = firstInverseMass + secondInverseMass;

  if (totalInverseMass === 0) {
    return;
  }

  const impulseSize = (-(1 + ballBounce) * speedTowardEachOther) / totalInverseMass;
  const impulseX = impulseSize * normalX;
  const impulseY = impulseSize * normalY;

  firstBall.velocityX -= impulseX * firstInverseMass;
  firstBall.velocityY -= impulseY * firstInverseMass;
  secondBall.velocityX += impulseX * secondInverseMass;
  secondBall.velocityY += impulseY * secondInverseMass;
}

function startDraggingBall(event, ball) {
  stopPointerDefault(event);
  playSound("grab");

  const pointer = getGravityPointerPosition(event);

  draggedBall = ball;
  ball.isDragging = true;
  ball.wasDragged = false;
  ball.dragOffsetX = ball.x - pointer.x;
  ball.dragOffsetY = ball.y - pointer.y;
  ball.dragStartX = pointer.x;
  ball.dragStartY = pointer.y;
  ball.dragStartTime = getCurrentTime();
  ball.lastDragTime = ball.dragStartTime;
  ball.velocityX = 0;
  ball.velocityY = 0;
  ball.element.classList.add("dragging");

  if (ball.element.setPointerCapture) {
    ball.element.setPointerCapture(event.pointerId);
  }

  startGravityAnimation();
}

function dragGravityBall(event) {
  if (draggedBall === null) {
    return;
  }

  stopPointerDefault(event);

  const pointer = getGravityPointerPosition(event);
  const areaWidth = gravityArea.clientWidth;
  const areaHeight = gravityArea.clientHeight;
  const now = getCurrentTime();
  const oldX = draggedBall.x;
  const oldY = draggedBall.y;
  const nextX = pointer.x + draggedBall.dragOffsetX;
  const nextY = pointer.y + draggedBall.dragOffsetY;
  const timeSinceLastMove = Math.max(16, now - draggedBall.lastDragTime);

  draggedBall.x = clamp(nextX, draggedBall.radius, areaWidth - draggedBall.radius);
  draggedBall.y = clamp(nextY, draggedBall.radius, areaHeight - draggedBall.radius);
  draggedBall.velocityX = (draggedBall.x - oldX) * (16 / timeSinceLastMove);
  draggedBall.velocityY = (draggedBall.y - oldY) * (16 / timeSinceLastMove);
  draggedBall.lastDragTime = now;

  if (Math.abs(pointer.x - draggedBall.dragStartX) > 4 || Math.abs(pointer.y - draggedBall.dragStartY) > 4) {
    draggedBall.wasDragged = true;
  }

  resolveBallCollisions();

  gravityBalls.forEach((ball) => {
    bounceOffWalls(ball, areaWidth, areaHeight);
    drawGravityBall(ball);
  });
}

function releaseGravityBall(event) {
  if (draggedBall === null) {
    return;
  }

  stopPointerDefault(event);
  playSound("release");

  const ball = draggedBall;
  const wasQuickTap = !ball.wasDragged && getCurrentTime() - ball.dragStartTime < 220;

  ball.isDragging = false;
  ball.element.classList.remove("dragging");

  if (ball.element.releasePointerCapture) {
    ball.element.releasePointerCapture(event.pointerId);
  }

  draggedBall = null;

  if (wasQuickTap) {
    ball.element.remove();
    gravityBalls = gravityBalls.filter((item) => item !== ball);
    updateBallCount();
    return;
  }

  startGravityAnimation();
}

function slowStoppedDrag(ball) {
  if (getCurrentTime() - ball.lastDragTime < 80) {
    return;
  }

  ball.velocityX *= 0.8;
  ball.velocityY *= 0.8;
}

function getGravityPointerPosition(event) {
  const areaPosition = gravityArea.getBoundingClientRect();

  return {
    x: event.clientX - areaPosition.left,
    y: event.clientY - areaPosition.top
  };
}

function drawGravityBall(ball) {
  ball.element.style.transform = `translate(${ball.x - ball.radius}px, ${ball.y - ball.radius}px)`;
}

/* PARTICLE TRAIL */

const particleColors = ["#42f5d7", "#ff4f8b", "#f7c948", "#7cff6b", "#9b7cff", "#5ee7ff", "#ff8df3", "#b9ff66"];
let particles = [];
let particleAnimationId = null;
let isDrawingParticles = false;
let lastParticleTrailTime = 0;
let lastParticleSoundTime = 0;
const maxParticlesOnScreen = 220;

function startParticleTrail() {
  particleGame.hidden = false;
  resizeParticleCanvas();
  clearParticles(false);
}

function stopParticleTrail() {
  particleGame.hidden = true;
  clearParticles(false);
  stopParticleAnimation();
  isDrawingParticles = false;
}

function resizeParticleCanvas() {
  if (particleGame.hidden) {
    return;
  }

  const canvasPosition = particleCanvas.getBoundingClientRect();
  const pixelRatio = window.devicePixelRatio || 1;
  const width = Math.max(1, canvasPosition.width);
  const height = Math.max(1, canvasPosition.height);

  particleCanvas.width = Math.floor(width * pixelRatio);
  particleCanvas.height = Math.floor(height * pixelRatio);
  particleContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  drawParticles();
}

function startParticleDrawing(event) {
  stopPointerDefault(event);
  isDrawingParticles = true;
  addParticleTrail(event);
  addParticleExplosion(event);
}

function drawParticleMove(event) {
  if (particleGame.hidden) {
    return;
  }

  if (!isDrawingParticles && event.pointerType !== "mouse") {
    return;
  }

  stopPointerDefault(event);
  addParticleTrail(event);
}

function stopParticleDrawing() {
  isDrawingParticles = false;
}

function addParticleTrail(event) {
  const now = getCurrentTime();

  if (now - lastParticleTrailTime < 22) {
    return;
  }

  lastParticleTrailTime = now;

  const pointer = getParticlePointerPosition(event);

  if (now - lastParticleSoundTime > 180) {
    playSound("trail");
    lastParticleSoundTime = now;
  }

  for (let i = 0; i < 3; i++) {
    particles.push({
      x: pointer.x,
      y: pointer.y,
      velocityX: getRandomNumber(-10, 10) / 10,
      velocityY: getRandomNumber(-10, 10) / 10,
      radius: getRandomNumber(2, 5),
      life: 0.78,
      decay: 0.035,
      color: particleColors[getRandomNumber(0, particleColors.length - 1)]
    });
  }

  trimParticleOverflow();
  updateParticleCount();
  startParticleAnimation();
}

function addParticleExplosion(event) {
  playSound("explode");

  const pointer = getParticlePointerPosition(event);

  for (let i = 0; i < 18; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = getRandomNumber(18, 48) / 10;

    particles.push({
      x: pointer.x,
      y: pointer.y,
      velocityX: Math.cos(angle) * speed,
      velocityY: Math.sin(angle) * speed,
      radius: getRandomNumber(3, 7),
      life: 0.9,
      decay: getRandomNumber(28, 48) / 1000,
      color: particleColors[getRandomNumber(0, particleColors.length - 1)]
    });
  }

  trimParticleOverflow();
  updateParticleCount();
  startParticleAnimation();
}

function trimParticleOverflow() {
  if (particles.length > maxParticlesOnScreen) {
    particles = particles.slice(particles.length - maxParticlesOnScreen);
  }
}

function runParticleAnimation() {
  particles.forEach((particle) => {
    particle.x += particle.velocityX;
    particle.y += particle.velocityY;
    particle.velocityX *= 0.98;
    particle.velocityY *= 0.98;
    particle.life -= particle.decay;
  });

  particles = particles.filter((particle) => particle.life > 0);

  drawParticles();
  updateParticleCount();

  if (particles.length === 0) {
    stopParticleAnimation();
    return;
  }

  particleAnimationId = requestAnimationFrame(runParticleAnimation);
}

function startParticleAnimation() {
  if (particleAnimationId === null) {
    particleAnimationId = requestAnimationFrame(runParticleAnimation);
  }
}

function stopParticleAnimation() {
  if (particleAnimationId !== null) {
    cancelAnimationFrame(particleAnimationId);
    particleAnimationId = null;
  }
}

function drawParticles() {
  const canvasPosition = particleCanvas.getBoundingClientRect();

  particleContext.clearRect(0, 0, canvasPosition.width, canvasPosition.height);
  particleContext.globalCompositeOperation = "source-over";

  particles.forEach((particle) => {
    particleContext.globalAlpha = Math.max(0, particle.life);
    particleContext.fillStyle = particle.color;
    particleContext.shadowBlur = 0;
    particleContext.beginPath();
    particleContext.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    particleContext.fill();
  });

  particleContext.globalAlpha = 1;
  particleContext.shadowBlur = 0;
}

function clearParticles(play = true) {
  if (play && particles.length > 0) {
    playSound("clear");
  }

  particles = [];
  drawParticles();
  updateParticleCount();
}

function updateParticleCount() {
  particleCount.textContent = particles.length;
}

function getParticlePointerPosition(event) {
  const canvasPosition = particleCanvas.getBoundingClientRect();

  return {
    x: event.clientX - canvasPosition.left,
    y: event.clientY - canvasPosition.top
  };
}

/* BLOCK STACKER */

const stackerColors = ["#42f5d7", "#9b7cff", "#ff4f8b", "#f7c948", "#7cff6b"];
const stackerBlockHeight = 26;
const stackerBaseWidth = 190;
let stackerBlocks = [];
let movingStackerBlock = null;
let stackerAnimationId = null;
let stackerScoreValue = 0;
let stackerDirection = 1;
let stackerSpeed = 2.8;
let stackerGameOver = false;
let stackerCameraOffset = 0;
let stackerDropLocked = false;

function startBlockStacker() {
  stackerGame.hidden = false;
  resetBlockStacker(false);
}

function stopBlockStacker() {
  stackerGame.hidden = true;
  stopStackerAnimation();
  clearStackerBlocks();
  stackerDropLocked = false;
  stackerScoreValue = 0;
  stackerScore.textContent = stackerScoreValue;
  stackerStatus.textContent = "";
}

function resetBlockStacker(play = true) {
  if (play) {
    playSound("clear");
  }

  stopStackerAnimation();
  clearStackerBlocks();

  const areaWidth = stackerArea.clientWidth;
  const areaHeight = stackerArea.clientHeight;
  const baseWidth = Math.min(stackerBaseWidth, areaWidth - 32);

  const baseBlock = createStackerBlock(
    (areaWidth - baseWidth) / 2,
    areaHeight - stackerBlockHeight - 14,
    baseWidth,
    stackerColors[0]
  );

  stackerBlocks.push(baseBlock);
  stackerScoreValue = 0;
  stackerDirection = 1;
  stackerSpeed = 2.8;
  stackerGameOver = false;
  stackerCameraOffset = 0;
  stackerDropLocked = false;
  stackerStatus.textContent = "Tap anywhere";
  stackerScore.textContent = stackerScoreValue;

  createNextStackerBlock();
  startStackerAnimation();
}

function clearStackerBlocks() {
  stackerArea.querySelectorAll(".stacker-block").forEach((block) => block.remove());
  stackerBlocks = [];
  movingStackerBlock = null;
}

function createNextStackerBlock() {
  const previousBlock = stackerBlocks[stackerBlocks.length - 1];
  const areaWidth = stackerArea.clientWidth;
  const nextY = previousBlock.y - stackerBlockHeight;
  const color = stackerColors[stackerScoreValue % stackerColors.length];

  movingStackerBlock = createStackerBlock(
    getRandomNumber(0, Math.max(0, areaWidth - previousBlock.width)),
    nextY,
    previousBlock.width,
    color
  );

  updateStackerCamera();
  drawStackerBlock(movingStackerBlock);
  stackerDropLocked = false;
}

function createStackerBlock(x, y, width, color) {
  const blockElement = document.createElement("div");

  const block = {
    element: blockElement,
    x,
    y,
    width,
    color
  };

  blockElement.className = "stacker-block";
  stackerArea.appendChild(blockElement);
  drawStackerBlock(block);

  return block;
}

function runStackerAnimation() {
  if (movingStackerBlock === null || stackerGameOver) {
    stopStackerAnimation();
    return;
  }

  const areaWidth = stackerArea.clientWidth;

  movingStackerBlock.x += stackerDirection * stackerSpeed;

  if (movingStackerBlock.x <= 0) {
    movingStackerBlock.x = 0;
    stackerDirection = 1;
  }

  if (movingStackerBlock.x + movingStackerBlock.width >= areaWidth) {
    movingStackerBlock.x = areaWidth - movingStackerBlock.width;
    stackerDirection = -1;
  }

  drawStackerBlock(movingStackerBlock);
  stackerAnimationId = requestAnimationFrame(runStackerAnimation);
}

function startStackerAnimation() {
  if (stackerAnimationId === null) {
    stackerAnimationId = requestAnimationFrame(runStackerAnimation);
  }
}

function stopStackerAnimation() {
  if (stackerAnimationId !== null) {
    cancelAnimationFrame(stackerAnimationId);
    stackerAnimationId = null;
  }
}

function dropStackerBlock(event) {
  if (event) {
    stopPointerDefault(event);
  }

  if (stackerDropLocked || movingStackerBlock === null || stackerGameOver || stackerGame.hidden) {
    return;
  }

  stackerDropLocked = true;
  stopStackerAnimation();
  drawStackerBlock(movingStackerBlock);

  const previousBlock = stackerBlocks[stackerBlocks.length - 1];
  const overlapStart = Math.max(movingStackerBlock.x, previousBlock.x);
  const overlapEnd = Math.min(
    movingStackerBlock.x + movingStackerBlock.width,
    previousBlock.x + previousBlock.width
  );
  const overlapWidth = overlapEnd - overlapStart;

  if (overlapWidth <= 8) {
    playSound("miss");
    stackerGameOver = true;
    stackerStatus.textContent = "Game over";
    movingStackerBlock.element.remove();
    movingStackerBlock = null;
    return;
  }

  playSound("stack");

  movingStackerBlock.x = overlapStart;
  movingStackerBlock.width = overlapWidth;
  stackerBlocks.push(movingStackerBlock);

  stackerScoreValue++;
  stackerScore.textContent = stackerScoreValue;
  stackerStatus.textContent = "Nice";

  drawStackerBlock(movingStackerBlock);
  movingStackerBlock = null;

  stackerSpeed = Math.min(stackerSpeed + 0.12, 5.8);

  createNextStackerBlock();
  startStackerAnimation();
}

function unlockStackerDrop() {
  stackerDropLocked = false;
}

function clickStackerDrop(event) {
  if (event.detail === 0) {
    dropStackerBlock(event);
    unlockStackerDrop();
  }
}

function updateStackerCamera() {
  if (movingStackerBlock === null) {
    return;
  }

  stackerCameraOffset = Math.max(0, 82 - movingStackerBlock.y);
  stackerBlocks.forEach(drawStackerBlock);
}

function drawStackerBlock(block) {
  block.element.style.width = `${block.width}px`;
  block.element.style.setProperty("--block-height", `${stackerBlockHeight}px`);
  block.element.style.setProperty("--block-color", block.color);
  block.element.style.setProperty("--block-x", `${block.x}px`);
  block.element.style.setProperty("--block-y", `${block.y + stackerCameraOffset}px`);
}

/* COLOR CLICKER */

const colorPairs = [
  ["#42f5d7", "#9b7cff"],
  ["#ff4f8b", "#f7c948"],
  ["#7cff6b", "#42f5d7"],
  ["#9b7cff", "#ff4f8b"],
  ["#f7c948", "#7cff6b"],
  ["#00f5ff", "#ff2bd6"],
  ["#39ff14", "#00b3ff"],
  ["#ff1744", "#ffea00"],
  ["#ff7a18", "#af00ff"],
  ["#00ffa3", "#dc1fff"],
  ["#f9a8d4", "#a7f3d0"],
  ["#bfdbfe", "#fde68a"],
  ["#fecdd3", "#c4b5fd"],
  ["#d9f99d", "#bae6fd"],
  ["#fbcfe8", "#fdba74"],
  ["#111827", "#42f5d7"],
  ["#020617", "#ff4f8b"],
  ["#18181b", "#7cff6b"],
  ["#0f172a", "#f7c948"],
  ["#09090b", "#9b7cff"],
  ["#06b6d4", "#f97316"],
  ["#8b5cf6", "#22c55e"],
  ["#ec4899", "#14b8a6"],
  ["#f43f5e", "#38bdf8"],
  ["#eab308", "#6366f1"],
  ["#ffffff", "#42f5d7"],
  ["#c084fc", "#fb7185"],
  ["#2dd4bf", "#facc15"],
  ["#4ade80", "#f472b6"],
  ["#7dd3fc", "#a3e635"],
  ["#312e81", "#ff2bd6"]
];

let colorClickTotal = 0;
let colorPairIndex = 0;

function startColorClicker() {
  colorGame.hidden = false;
  resetColorClicker(false);
}

function stopColorClicker() {
  colorGame.hidden = true;
  resetColorClicker(false);
  colorClickArea.querySelectorAll(".color-ripple").forEach((ripple) => ripple.remove());
}

function resetColorClicker(play = true) {
  if (play && colorClickTotal > 0) {
    playSound("clear");
  }

  colorClickTotal = 0;
  colorPairIndex = 0;
  colorClickCount.textContent = colorClickTotal;
  setColorClickerBackground(50, 50);
}

function clickColorArea(event) {
  if (colorGame.hidden) {
    return;
  }

  const pointer = getColorPointerPosition(event);

  colorClickTotal++;
  playSound("color");
  chooseNextColorPair();
  colorClickCount.textContent = colorClickTotal;
  setColorClickerBackground(pointer.xPercent, pointer.yPercent);
  createColorRipple(pointer.x, pointer.y);
}

function chooseNextColorPair() {
  let nextIndex = colorPairIndex;

  for (let tries = 0; tries < 8 && nextIndex === colorPairIndex; tries++) {
    nextIndex = getRandomNumber(0, colorPairs.length - 1);
  }

  if (nextIndex === colorPairIndex) {
    nextIndex = (colorPairIndex + 1) % colorPairs.length;
  }

  colorPairIndex = nextIndex;
}

function setColorClickerBackground(xPercent, yPercent) {
  const colors = colorPairs[colorPairIndex];

  colorClickArea.style.setProperty("--color-a", colors[0]);
  colorClickArea.style.setProperty("--color-b", colors[1]);
  colorClickArea.style.setProperty("--color-x", `${xPercent}%`);
  colorClickArea.style.setProperty("--color-y", `${yPercent}%`);
}

function createColorRipple(x, y) {
  const ripple = document.createElement("span");
  const areaSize = Math.max(colorClickArea.clientWidth, colorClickArea.clientHeight);

  ripple.className = "color-ripple";
  ripple.style.setProperty("--ripple-x", `${x}px`);
  ripple.style.setProperty("--ripple-y", `${y}px`);
  ripple.style.setProperty("--ripple-size", `${areaSize * 1.35}px`);

  colorClickArea.appendChild(ripple);

  setTimeout(() => {
    ripple.remove();
  }, 620);
}

function getColorPointerPosition(event) {
  const areaPosition = colorClickArea.getBoundingClientRect();
  const x = event.clientX - areaPosition.left;
  const y = event.clientY - areaPosition.top;

  return {
    x,
    y,
    xPercent: clamp((x / areaPosition.width) * 100, 0, 100),
    yPercent: clamp((y / areaPosition.height) * 100, 0, 100)
  };
}

/* ORBIT LAB */

const planetColors = ["#42f5d7", "#ff4f8b", "#f7c948", "#7cff6b", "#9b7cff"];
const orbitGravity = 0.19;
const orbitSoftening = 4200;
const minPlanetRadius = 10;
const aimDeadZone = 8;
const maxOrbitSpeed = 22;
const orbitAssistBlend = 0.72;
const orbitCorrectionStrength = 0.002;
const orbitCollisionPadding = 0.82;
const sunAnchorRatio = 0.7;
const minOrbitZoom = 0.35;
const maxOrbitZoom = 2.4;

let orbitPlanets = [];
let orbitAnimationId = null;
let growingPlanet = null;
let orbitCameraX = 0;
let orbitCameraY = 0;
let orbitZoom = 1;

function startOrbitLab() {
  document.body.classList.add("orbit-mode");
  orbitGame.hidden = false;
  clearOrbitSpace(false);
}

function stopOrbitLab() {
  document.body.classList.remove("orbit-mode");
  orbitGame.hidden = true;
  clearOrbitSpace(false);
  stopOrbitAnimation();
}

function startGrowingPlanet(event) {
  if (event.pointerType === "mouse" && event.button !== 0) {
    return;
  }

  if (growingPlanet !== null) {
    return;
  }

  stopPointerDefault(event);

  const pointer = getOrbitPointerPosition(event);
  const color = planetColors[orbitPlanets.length % planetColors.length];
  const planetElement = document.createElement("div");
  const aimLine = document.createElement("span");

  planetElement.className = "orbit-planet growing";
  aimLine.className = "orbit-aim-line";
  aimLine.hidden = true;

  growingPlanet = {
    element: planetElement,
    aimLine,
    x: pointer.x,
    y: pointer.y,
    aimX: pointer.x,
    aimY: pointer.y,
    pointerId: event.pointerId,
    radius: minPlanetRadius,
    mass: minPlanetRadius * minPlanetRadius,
    color,
    velocityX: 0,
    velocityY: 0,
    startTime: getCurrentTime()
  };

  orbitArea.appendChild(aimLine);
  orbitArea.appendChild(planetElement);
  updateGrowingPlanet();

  if (orbitArea.setPointerCapture) {
    orbitArea.setPointerCapture(event.pointerId);
  }

  startOrbitAnimation();
}

function releaseGrowingPlanet(event) {
  if (growingPlanet === null || event.pointerId !== growingPlanet.pointerId) {
    return;
  }

  stopPointerDefault(event);
  updateGrowingPlanet();
  placeGrownPlanet();
  playSound("release");

  if (orbitArea.releasePointerCapture) {
    orbitArea.releasePointerCapture(event.pointerId);
  }

  startOrbitAnimation();
}

function updateGrowingPlanet() {
  if (growingPlanet === null) {
    return;
  }

  const holdTime = getCurrentTime() - growingPlanet.startTime;

  growingPlanet.radius = minPlanetRadius + holdTime * 0.022;
  growingPlanet.mass = getPlanetMass(growingPlanet.radius);

  setOrbitPlanetStyle(growingPlanet.element, growingPlanet.radius, growingPlanet.color);
  drawOrbitPlanet(growingPlanet);
  updateOrbitAimLine();
}

function placeGrownPlanet() {
  const userVelocity = getThrowVelocity();

  const planet = {
    element: growingPlanet.element,
    x: growingPlanet.x,
    y: growingPlanet.y,
    radius: growingPlanet.radius,
    mass: getPlanetMass(growingPlanet.radius),
    color: growingPlanet.color,
    velocityX: userVelocity.x,
    velocityY: userVelocity.y
  };

  const assistedVelocity = getOrbitAssistVelocity(planet, userVelocity);

  planet.velocityX = assistedVelocity.x;
  planet.velocityY = assistedVelocity.y;
  planet.element.classList.remove("growing");

  if (growingPlanet.aimLine) {
    growingPlanet.aimLine.remove();
  }

  orbitPlanets.push(planet);
  growingPlanet = null;
  updatePlanetCount();
}

function runOrbitAnimation() {
  if (growingPlanet !== null) {
    updateGrowingPlanet();
  }

  if (orbitPlanets.length > 0) {
    applyOrbitGravity();
    stabilizeOrbitingPlanets();
    moveOrbitPlanets();
    separateOverlappingPlanets();
    mergeCollidingPlanets();

    orbitPlanets.forEach(drawOrbitPlanet);
  }

  if (orbitPlanets.length === 0 && growingPlanet === null) {
    stopOrbitAnimation();
    return;
  }

  orbitAnimationId = requestAnimationFrame(runOrbitAnimation);
}

function startOrbitAnimation() {
  if (orbitAnimationId === null) {
    orbitAnimationId = requestAnimationFrame(runOrbitAnimation);
  }
}

function stopOrbitAnimation() {
  if (orbitAnimationId !== null) {
    cancelAnimationFrame(orbitAnimationId);
    orbitAnimationId = null;
  }
}

function applyOrbitGravity() {
  for (let i = 0; i < orbitPlanets.length; i++) {
    for (let j = i + 1; j < orbitPlanets.length; j++) {
      const firstPlanet = orbitPlanets[i];
      const secondPlanet = orbitPlanets[j];

      const distanceX = secondPlanet.x - firstPlanet.x;
      const distanceY = secondPlanet.y - firstPlanet.y;
      const distanceSquared = distanceX * distanceX + distanceY * distanceY;
      const distance = Math.sqrt(distanceSquared);

      if (distance < 1) {
        continue;
      }

      const normalX = distanceX / distance;
      const normalY = distanceY / distance;

      let firstAcceleration = (orbitGravity * secondPlanet.mass) / (distanceSquared + orbitSoftening);
      let secondAcceleration = (orbitGravity * firstPlanet.mass) / (distanceSquared + orbitSoftening);

      if (actsLikeSun(firstPlanet, secondPlanet)) {
        firstAcceleration = 0;
      }

      if (actsLikeSun(secondPlanet, firstPlanet)) {
        secondAcceleration = 0;
      }

      firstPlanet.velocityX += normalX * firstAcceleration;
      firstPlanet.velocityY += normalY * firstAcceleration;
      secondPlanet.velocityX -= normalX * secondAcceleration;
      secondPlanet.velocityY -= normalY * secondAcceleration;
    }
  }
}

function actsLikeSun(bigPlanet, otherPlanet) {
  return bigPlanet.mass > otherPlanet.mass && otherPlanet.mass < bigPlanet.mass * sunAnchorRatio;
}

function stabilizeOrbitingPlanets() {
  orbitPlanets.forEach((planet) => {
    const targetPlanet = findOrbitAssistSource(planet);

    if (targetPlanet === null) {
      return;
    }

    if (planet.mass >= targetPlanet.mass * sunAnchorRatio) {
      return;
    }

    const assistedVelocity = getOrbitAssistVelocity(planet, {
      x: planet.velocityX,
      y: planet.velocityY
    });

    planet.velocityX = planet.velocityX * (1 - orbitCorrectionStrength) + assistedVelocity.x * orbitCorrectionStrength;
    planet.velocityY = planet.velocityY * (1 - orbitCorrectionStrength) + assistedVelocity.y * orbitCorrectionStrength;
  });
}

function moveOrbitPlanets() {
  orbitPlanets.forEach((planet) => {
    limitOrbitSpeed(planet);

    planet.x += planet.velocityX;
    planet.y += planet.velocityY;
    planet.velocityX *= 0.9998;
    planet.velocityY *= 0.9998;
  });
}

function separateOverlappingPlanets() {
  for (let i = 0; i < orbitPlanets.length; i++) {
    for (let j = i + 1; j < orbitPlanets.length; j++) {
      const firstPlanet = orbitPlanets[i];
      const secondPlanet = orbitPlanets[j];

      const distanceX = secondPlanet.x - firstPlanet.x;
      const distanceY = secondPlanet.y - firstPlanet.y;
      const distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);
      const minimumDistance = (firstPlanet.radius + secondPlanet.radius) * 0.72;

      if (distance >= minimumDistance || distance < 0.001) {
        continue;
      }

      const normalX = distanceX / distance;
      const normalY = distanceY / distance;
      const overlap = minimumDistance - distance;

      if (firstPlanet.mass > secondPlanet.mass * 1.8) {
        secondPlanet.x += normalX * overlap;
        secondPlanet.y += normalY * overlap;
      } else if (secondPlanet.mass > firstPlanet.mass * 1.8) {
        firstPlanet.x -= normalX * overlap;
        firstPlanet.y -= normalY * overlap;
      } else {
        firstPlanet.x -= normalX * overlap * 0.5;
        firstPlanet.y -= normalY * overlap * 0.5;
        secondPlanet.x += normalX * overlap * 0.5;
        secondPlanet.y += normalY * overlap * 0.5;
      }
    }
  }
}

function mergeCollidingPlanets() {
  let didMerge = true;

  while (didMerge) {
    didMerge = false;

    for (let i = 0; i < orbitPlanets.length; i++) {
      for (let j = i + 1; j < orbitPlanets.length; j++) {
        if (planetsAreColliding(orbitPlanets[i], orbitPlanets[j])) {
          mergePlanets(orbitPlanets[i], orbitPlanets[j]);
          didMerge = true;
          break;
        }
      }

      if (didMerge) {
        break;
      }
    }
  }
}

function planetsAreColliding(firstPlanet, secondPlanet) {
  const distanceX = secondPlanet.x - firstPlanet.x;
  const distanceY = secondPlanet.y - firstPlanet.y;
  const distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);
  const collisionDistance = (firstPlanet.radius + secondPlanet.radius) * orbitCollisionPadding;

  return distance < collisionDistance;
}

function mergePlanets(firstPlanet, secondPlanet) {
  playSound("merge");

  const mergedColor = firstPlanet.mass >= secondPlanet.mass ? firstPlanet.color : secondPlanet.color;
  const totalMass = firstPlanet.mass + secondPlanet.mass;

  const mergedX = (firstPlanet.x * firstPlanet.mass + secondPlanet.x * secondPlanet.mass) / totalMass;
  const mergedY = (firstPlanet.y * firstPlanet.mass + secondPlanet.y * secondPlanet.mass) / totalMass;
  const mergedVelocityX = (firstPlanet.velocityX * firstPlanet.mass + secondPlanet.velocityX * secondPlanet.mass) / totalMass;
  const mergedVelocityY = (firstPlanet.velocityY * firstPlanet.mass + secondPlanet.velocityY * secondPlanet.mass) / totalMass;

  firstPlanet.mass = totalMass;
  firstPlanet.radius = Math.sqrt(totalMass);
  firstPlanet.x = mergedX;
  firstPlanet.y = mergedY;
  firstPlanet.velocityX = mergedVelocityX;
  firstPlanet.velocityY = mergedVelocityY;
  firstPlanet.color = mergedColor;

  createCrashEffect(mergedX, mergedY, firstPlanet.radius);
  setOrbitPlanetStyle(firstPlanet.element, firstPlanet.radius, firstPlanet.color);
  secondPlanet.element.remove();

  orbitPlanets = orbitPlanets.filter((planet) => planet !== secondPlanet);
  updatePlanetCount();
}

function aimGrowingPlanet(event) {
  if (growingPlanet === null || event.pointerId !== growingPlanet.pointerId) {
    return;
  }

  stopPointerDefault(event);

  const pointer = getOrbitPointerPosition(event);

  growingPlanet.aimX = pointer.x;
  growingPlanet.aimY = pointer.y;
  updateOrbitAimLine();
}

function getThrowVelocity() {
  const aimX = growingPlanet.aimX - growingPlanet.x;
  const aimY = growingPlanet.aimY - growingPlanet.y;
  const aimDistance = Math.sqrt(aimX * aimX + aimY * aimY);

  if (aimDistance < aimDeadZone) {
    return { x: 0, y: 0 };
  }

  const sizeFactor = clamp(34 / growingPlanet.radius, 0.35, 1.35);
  const launchScale = 0.038 * sizeFactor;

  return limitVelocity({
    x: aimX * launchScale,
    y: aimY * launchScale
  }, maxOrbitSpeed);
}

function getOrbitAssistVelocity(planet, userVelocity) {
  const targetPlanet = findOrbitAssistSource(planet);

  if (targetPlanet === null) {
    return userVelocity;
  }

  const toTargetX = targetPlanet.x - planet.x;
  const toTargetY = targetPlanet.y - planet.y;
  const distance = Math.sqrt(toTargetX * toTargetX + toTargetY * toTargetY);

  if (distance < 1) {
    return userVelocity;
  }

  const normalX = toTargetX / distance;
  const normalY = toTargetY / distance;

  let tangentX = -normalY;
  let tangentY = normalX;

  const userSpeed = Math.sqrt(userVelocity.x * userVelocity.x + userVelocity.y * userVelocity.y);

  if (userSpeed > 0.1 && userVelocity.x * tangentX + userVelocity.y * tangentY < 0) {
    tangentX = -tangentX;
    tangentY = -tangentY;
  }

  const tunedDistance = Math.max(distance, targetPlanet.radius * 3.8);
  const circularSpeed = Math.sqrt((orbitGravity * targetPlanet.mass) / tunedDistance) * 0.88;

  const circularVelocity = {
    x: tangentX * circularSpeed,
    y: tangentY * circularSpeed
  };

  const assistAmount = userSpeed < 0.1 ? 0.86 : orbitAssistBlend;

  return limitVelocity({
    x: userVelocity.x * (1 - assistAmount) + circularVelocity.x * assistAmount,
    y: userVelocity.y * (1 - assistAmount) + circularVelocity.y * assistAmount
  }, maxOrbitSpeed);
}

function findOrbitAssistSource(planet) {
  let bestSource = null;
  let bestScore = -Infinity;

  orbitPlanets.forEach((sourcePlanet) => {
    if (sourcePlanet === planet || sourcePlanet.mass <= planet.mass) {
      return;
    }

    const distanceX = sourcePlanet.x - planet.x;
    const distanceY = sourcePlanet.y - planet.y;
    const distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);
    const minimumOrbitDistance = (sourcePlanet.radius + planet.radius) * 1.05;

    if (distance < minimumOrbitDistance || distance > 2800) {
      return;
    }

    const score = sourcePlanet.mass * 3 - distance * 0.2;

    if (score > bestScore) {
      bestScore = score;
      bestSource = sourcePlanet;
    }
  });

  return bestSource;
}

function updateOrbitAimLine() {
  if (growingPlanet === null || growingPlanet.aimLine === null) {
    return;
  }

  const start = orbitWorldToScreen(growingPlanet.x, growingPlanet.y);
  const end = orbitWorldToScreen(growingPlanet.aimX, growingPlanet.aimY);
  const aimX = end.x - start.x;
  const aimY = end.y - start.y;
  const aimDistance = Math.sqrt(aimX * aimX + aimY * aimY);

  if (aimDistance < aimDeadZone) {
    growingPlanet.aimLine.hidden = true;
    return;
  }

  const aimAngle = Math.atan2(aimY, aimX);

  growingPlanet.aimLine.hidden = false;
  growingPlanet.aimLine.style.setProperty("--aim-x", `${start.x}px`);
  growingPlanet.aimLine.style.setProperty("--aim-y", `${start.y}px`);
  growingPlanet.aimLine.style.setProperty("--aim-length", `${aimDistance}px`);
  growingPlanet.aimLine.style.setProperty("--aim-angle", `${aimAngle}rad`);
}

function limitOrbitSpeed(planet) {
  const limitedVelocity = limitVelocity({
    x: planet.velocityX,
    y: planet.velocityY
  }, maxOrbitSpeed);

  planet.velocityX = limitedVelocity.x;
  planet.velocityY = limitedVelocity.y;
}

function limitVelocity(velocity, maxSpeed) {
  const speed = Math.sqrt(velocity.x * velocity.x + velocity.y * velocity.y);

  if (speed <= maxSpeed) {
    return velocity;
  }

  return {
    x: (velocity.x / speed) * maxSpeed,
    y: (velocity.y / speed) * maxSpeed
  };
}

function clearOrbitSpace(play = true) {
  if (play && orbitPlanets.length > 0) {
    playSound("clear");
  }

  orbitPlanets = [];
  growingPlanet = null;
  orbitCameraX = 0;
  orbitCameraY = 0;
  orbitZoom = 1;
  orbitArea.innerHTML = "";
  updatePlanetCount();
  stopOrbitAnimation();
}

function updatePlanetCount() {
  planetCount.textContent = orbitPlanets.length;
}

function createCrashEffect(x, y, radius) {
  const crash = document.createElement("span");
  const screen = orbitWorldToScreen(x, y);

  crash.className = "crash-effect";
  crash.style.left = `${screen.x}px`;
  crash.style.top = `${screen.y}px`;
  crash.style.setProperty("--crash-size", `${Math.max(44, radius * 2.4 * orbitZoom)}px`);

  orbitArea.appendChild(crash);

  setTimeout(() => {
    crash.remove();
  }, 520);
}

function getPlanetMass(radius) {
  return radius * radius;
}

function setOrbitPlanetStyle(element, radius, color) {
  element.style.setProperty("--planet-size", `${radius * 2 * orbitZoom}px`);
  element.style.setProperty("--planet-color", color);
  element.style.setProperty("--planet-glow", `${clamp(radius * orbitZoom * 1.15, 12, 90)}px`);
}

function drawOrbitPlanet(planet) {
  const screen = orbitWorldToScreen(planet.x, planet.y);
  const screenRadius = planet.radius * orbitZoom;

  setOrbitPlanetStyle(planet.element, planet.radius, planet.color);
  planet.element.style.transform = `translate(${screen.x - screenRadius}px, ${screen.y - screenRadius}px)`;
}

function getOrbitPointerPosition(event) {
  const areaPosition = orbitArea.getBoundingClientRect();
  const screenX = event.clientX - areaPosition.left;
  const screenY = event.clientY - areaPosition.top;

  return orbitScreenToWorld(screenX, screenY);
}

function orbitWorldToScreen(worldX, worldY) {
  return {
    x: (worldX - orbitCameraX) * orbitZoom,
    y: (worldY - orbitCameraY) * orbitZoom
  };
}

function orbitScreenToWorld(screenX, screenY) {
  return {
    x: screenX / orbitZoom + orbitCameraX,
    y: screenY / orbitZoom + orbitCameraY
  };
}

function zoomOrbitArea(event) {
  if (orbitGame.hidden) {
    return;
  }

  stopPointerDefault(event);

  const areaPosition = orbitArea.getBoundingClientRect();
  const screenX = event.clientX - areaPosition.left;
  const screenY = event.clientY - areaPosition.top;
  const worldBeforeZoom = orbitScreenToWorld(screenX, screenY);
  const zoomDirection = event.deltaY < 0 ? 1.1 : 0.9;

  orbitZoom = clamp(orbitZoom * zoomDirection, minOrbitZoom, maxOrbitZoom);

  const worldAfterZoom = orbitScreenToWorld(screenX, screenY);

  orbitCameraX += worldBeforeZoom.x - worldAfterZoom.x;
  orbitCameraY += worldBeforeZoom.y - worldAfterZoom.y;

  orbitPlanets.forEach(drawOrbitPlanet);

  if (growingPlanet !== null) {
    drawOrbitPlanet(growingPlanet);
    updateOrbitAimLine();
  }
}

/* EVENTS */

createGameSelector();

boredButton.addEventListener("click", showRandomActivity);
tryAnotherButton.addEventListener("click", showRandomActivity);

resetBubbleButton.addEventListener("click", startBubblePopper);

dropBallButton.addEventListener("click", dropGravityBall);
clearBallsButton.addEventListener("click", () => clearGravityBalls(true));

particleCanvas.addEventListener("pointerdown", startParticleDrawing);
particleCanvas.addEventListener("pointermove", drawParticleMove);
particleCanvas.addEventListener("pointerleave", stopParticleDrawing);
clearParticlesButton.addEventListener("click", () => clearParticles(true));

stackerArea.addEventListener("pointerdown", dropStackerBlock);
dropStackerButton.addEventListener("pointerdown", dropStackerBlock);
dropStackerButton.addEventListener("click", clickStackerDrop);
resetStackerButton.addEventListener("click", () => resetBlockStacker(true));

colorClickArea.addEventListener("click", clickColorArea);
resetColorButton.addEventListener("click", () => resetColorClicker(true));

orbitArea.addEventListener("pointerdown", startGrowingPlanet);
orbitArea.addEventListener("wheel", zoomOrbitArea, { passive: false });
clearSpaceButton.addEventListener("click", () => clearOrbitSpace(true));

window.addEventListener("pointermove", dragGravityBall);
window.addEventListener("pointermove", aimGrowingPlanet);

window.addEventListener("pointerup", releaseGravityBall);
window.addEventListener("pointerup", releaseGrowingPlanet);
window.addEventListener("pointerup", stopParticleDrawing);
window.addEventListener("pointerup", unlockStackerDrop);

window.addEventListener("pointercancel", releaseGravityBall);
window.addEventListener("pointercancel", releaseGrowingPlanet);
window.addEventListener("pointercancel", stopParticleDrawing);
window.addEventListener("pointercancel", unlockStackerDrop);

window.addEventListener("resize", resizeParticleCanvas);
