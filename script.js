const activities = [
  {
    name: "Bubble Popper",
    description: "A calm little screen where you tap bubbles and watch them vanish."
  },
  {
    name: "Gravity Balls",
    description: "A playful sandbox where colorful balls bounce and tumble around."
  },
  {
    name: "Particle Trail",
    description: "A tiny drawing toy that leaves a glowing trail wherever you move."
  },
  {
    name: "Block Stacker",
    description: "A simple stacking challenge where the goal is to build upward."
  },
  {
    name: "Color Clicker",
    description: "A fast, satisfying button that changes the screen into surprise colors."
  },
  {
    name: "Orbit Lab",
    description: "Create planets, grow their mass, and watch them pull each other into orbit."
  }
];

const boredButton = document.getElementById("boredButton");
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
const orbitGame = document.getElementById("orbitGame");
const orbitArea = document.getElementById("orbitArea");
const planetCount = document.getElementById("planetCount");
const clearSpaceButton = document.getElementById("clearSpaceButton");
const particleGame = document.getElementById("particleGame");
const particleCanvas = document.getElementById("particleCanvas");
const particleCount = document.getElementById("particleCount");
const clearParticlesButton = document.getElementById("clearParticlesButton");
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
const particleContext = particleCanvas.getContext("2d");

const bubbleColors = ["#42f5d7", "#ff4f8b", "#f7c948", "#7cff6b", "#9b7cff"];
const bubbleCount = 12;
const bubbleGap = 10;
let poppedBubbleCount = 0;
let activeBubbleCount = 0;
let bubbleStartTime = 0;
let bubbleTimerId = null;
let bubbleTimerStarted = false;
let fastestBubbleTime = null;

const gravityBallColors = ["#42f5d7", "#ff4f8b", "#f7c948", "#7cff6b", "#9b7cff"];
const gravity = 0.45;
const bottomBounce = 0.78;
const wallBounce = 0.86;
const ballBounce = 0.92;
const airSlowdown = 0.999;
const floorSlowdown = 0.985;
let gravityBalls = [];
let gravityAnimationId = null;
let draggedBall = null;

const planetColors = ["#42f5d7", "#ff4f8b", "#f7c948", "#7cff6b", "#9b7cff"];
const orbitGravity = 0.3;
const orbitSoftening = 2200;
const minPlanetRadius = 10;
const maxPlanetRadius = 52;
const maxMergedPlanetRadius = 86;
const aimDeadZone = 8;
const maxOrbitSpeed = 10;
const orbitAssistBlend = 0.9;
const orbitCollisionPadding = 0.65;
let orbitPlanets = [];
let orbitAnimationId = null;
let growingPlanet = null;

const particleColors = [
  "#42f5d7",
  "#ff4f8b",
  "#f7c948",
  "#7cff6b",
  "#9b7cff",
  "#5ee7ff",
  "#ff8df3",
  "#b9ff66"
];
let particles = [];
let particleAnimationId = null;
let isDrawingParticles = false;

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

function getRandomActivity() {
  const randomIndex = Math.floor(Math.random() * activities.length);
  return activities[randomIndex];
}

function showRandomActivity() {
  const activity = getRandomActivity();

  activityName.textContent = activity.name;
  activityDescription.textContent = activity.description;
  activityResult.hidden = false;
  stopAllGames();

  if (activity.name === "Bubble Popper") {
    startBubblePopper();
  } else if (activity.name === "Gravity Balls") {
    startGravityBalls();
  } else if (activity.name === "Orbit Lab") {
    startOrbitLab();
  } else if (activity.name === "Particle Trail") {
    startParticleTrail();
  } else if (activity.name === "Block Stacker") {
    startBlockStacker();
  } else if (activity.name === "Color Clicker") {
    startColorClicker();
  }
}

function stopAllGames() {
  stopBubblePopper();
  stopGravityBalls();
  stopOrbitLab();
  stopParticleTrail();
  stopBlockStacker();
  stopColorClicker();
}

// This starts a fresh Bubble Popper game every time the activity appears.
function startBubblePopper() {
  stopBubbleTimer();
  poppedBubbleCount = 0;
  activeBubbleCount = 0;
  bubbleTimerStarted = false;
  bubbleTime.textContent = formatBubbleTime(0);
  bubbleGame.hidden = false;
  createBubbles();
  updateBubbleBestTime();
}

// This hides the game area when a different placeholder activity is selected.
function stopBubblePopper() {
  stopBubbleTimer();
  bubbleGame.hidden = true;
  bubbleArea.innerHTML = "";
}

// This creates a group of bubbles in random spots inside the game area.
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
    const color = bubbleColors[i % bubbleColors.length];

    bubble.className = "bubble";
    bubble.type = "button";
    bubble.setAttribute("aria-label", "Pop bubble");
    bubble.style.setProperty("--bubble-size", `${placement.size}px`);
    bubble.style.setProperty("--bubble-color", color);
    bubble.style.left = `${placement.x}px`;
    bubble.style.top = `${placement.y}px`;

    bubble.addEventListener("click", popBubble);
    bubbleArea.appendChild(bubble);
    placedBubbles.push(placement);
    activeBubbleCount = activeBubbleCount + 1;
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
    const minSize = sizeRanges[rangeIndex][0];
    const maxSize = sizeRanges[rangeIndex][1];

    for (let tries = 0; tries < 45; tries++) {
      const size = getRandomNumber(minSize, maxSize);
      const maxLeft = areaWidth - size - 8;
      const maxTop = areaHeight - size - 8;

      if (maxLeft <= 8 || maxTop <= 8) {
        continue;
      }

      const placement = {
        x: getRandomNumber(8, maxLeft),
        y: getRandomNumber(8, maxTop),
        size: size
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

  return placedBubbles.some(function (bubble) {
    const secondRadius = bubble.size / 2;
    const secondCenterX = bubble.x + secondRadius;
    const secondCenterY = bubble.y + secondRadius;
    const distanceX = secondCenterX - firstCenterX;
    const distanceY = secondCenterY - firstCenterY;
    const distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);

    return distance < firstRadius + secondRadius + bubbleGap;
  });
}

// This handles one bubble pop. The timer starts on the first hit and stops
// when every target has been cleared.
function popBubble(event) {
  const bubble = event.currentTarget;

  if (bubble.classList.contains("popped")) {
    return;
  }

  if (!bubbleTimerStarted) {
    startBubbleTimer();
  }

  poppedBubbleCount = poppedBubbleCount + 1;
  bubble.classList.add("popped");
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
  bubbleTime.textContent = formatBubbleTime(finalSeconds);

  if (fastestBubbleTime === null || finalSeconds < fastestBubbleTime) {
    fastestBubbleTime = finalSeconds;
    updateBubbleBestTime();
  }
}

function updateBubbleBestTime() {
  bubbleBestTime.textContent = fastestBubbleTime === null
    ? "--"
    : formatBubbleTime(fastestBubbleTime);
}

function formatBubbleTime(seconds) {
  return `${seconds.toFixed(2)}s`;
}

// This shows Gravity Balls. The animation starts when a ball is dropped.
function startGravityBalls() {
  gravityGame.hidden = false;
  clearGravityBalls();
}

// This hides Gravity Balls when another activity is chosen.
function stopGravityBalls() {
  gravityGame.hidden = true;
  clearGravityBalls();
  stopGravityAnimation();
}

function dropGravityBall() {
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
    radius: radius,
    x: startSpot.x,
    y: startSpot.y,
    velocityX: getRandomNumber(-4, 4),
    velocityY: 0,
    isDragging: false,
    wasDragged: false,
    dragOffsetX: 0,
    dragOffsetY: 0,
    dragStartX: 0,
    dragStartY: 0,
    dragStartTime: 0,
    lastDragTime: 0
  };

  ballElement.addEventListener("pointerdown", function (event) {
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

  gravityBalls.forEach(function (ball) {
    if (ball.isDragging) {
      slowStoppedDrag(ball);
      return;
    }

    // Gravity adds a little downward speed on every frame.
    ball.velocityY = ball.velocityY + gravity;

    // Velocity is the ball's speed and direction. Add it to move the ball.
    ball.x = ball.x + ball.velocityX;
    ball.y = ball.y + ball.velocityY;
    ball.velocityX = ball.velocityX * airSlowdown;
    ball.velocityY = ball.velocityY * airSlowdown;

    bounceOffWalls(ball, areaWidth, areaHeight);
  });

  resolveBallCollisions();

  gravityBalls.forEach(function (ball) {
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

function removeGravityBall(ballToRemove) {
  if (draggedBall === ballToRemove) {
    draggedBall = null;
  }

  gravityBalls = gravityBalls.filter(function (ball) {
    return ball !== ballToRemove;
  });

  ballToRemove.element.remove();
  updateBallCount();

  if (gravityBalls.length === 0) {
    stopGravityAnimation();
  }
}

function clearGravityBalls() {
  draggedBall = null;

  gravityBalls.forEach(function (ball) {
    ball.isDragging = false;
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
      return { x: x, y: y };
    }
  }

  return {
    x: getRandomNumber(radius + 8, Math.max(radius + 8, areaWidth - radius - 8)),
    y: y
  };
}

function spotOverlapsAnotherBall(x, y, radius) {
  return gravityBalls.some(function (ball) {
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

    // A floor bounce flips the vertical velocity upward and makes it smaller.
    // That lost energy is why the ball slowly settles down over time.
    ball.velocityY = -Math.abs(ball.velocityY) * bottomBounce;
    ball.velocityX = ball.velocityX * floorSlowdown;

    if (Math.abs(ball.velocityY) < 0.6) {
      ball.velocityY = 0;
    }
  }
}

function resolveBallCollisions() {
  // Running the collision pass a few times keeps stacked balls from sinking
  // into each other when several are touching at once.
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

  // First, move overlapping balls apart so they cannot pass through each other.
  // A dragged ball acts like it is held by your finger, so the other ball moves.
  if (firstBall.isDragging && !secondBall.isDragging) {
    secondBall.x = secondBall.x + normalX * overlap;
    secondBall.y = secondBall.y + normalY * overlap;
  } else if (!firstBall.isDragging && secondBall.isDragging) {
    firstBall.x = firstBall.x - normalX * overlap;
    firstBall.y = firstBall.y - normalY * overlap;
  } else {
    firstBall.x = firstBall.x - normalX * (overlap / 2);
    firstBall.y = firstBall.y - normalY * (overlap / 2);
    secondBall.x = secondBall.x + normalX * (overlap / 2);
    secondBall.y = secondBall.y + normalY * (overlap / 2);
  }

  const relativeVelocityX = secondBall.velocityX - firstBall.velocityX;
  const relativeVelocityY = secondBall.velocityY - firstBall.velocityY;
  const speedTowardEachOther = relativeVelocityX * normalX + relativeVelocityY * normalY;

  if (speedTowardEachOther > 0) {
    return;
  }

  // The impulse is the tiny shove exchanged during a bounce.
  // Bigger balls act heavier, and a dragged ball acts fixed in place.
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

  firstBall.velocityX = firstBall.velocityX - impulseX * firstInverseMass;
  firstBall.velocityY = firstBall.velocityY - impulseY * firstInverseMass;
  secondBall.velocityX = secondBall.velocityX + impulseX * secondInverseMass;
  secondBall.velocityY = secondBall.velocityY + impulseY * secondInverseMass;
}

function startDraggingBall(event, ball) {
  stopPointerDefault(event);

  const pointer = getPointerPosition(event);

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

  const pointer = getPointerPosition(event);
  const areaWidth = gravityArea.clientWidth;
  const areaHeight = gravityArea.clientHeight;
  const now = getCurrentTime();
  const oldX = draggedBall.x;
  const oldY = draggedBall.y;
  const nextX = pointer.x + draggedBall.dragOffsetX;
  const nextY = pointer.y + draggedBall.dragOffsetY;
  const timeSinceLastMove = Math.max(16, now - draggedBall.lastDragTime);

  // While dragging, the ball follows the pointer but stays inside the game box.
  draggedBall.x = clamp(nextX, draggedBall.radius, areaWidth - draggedBall.radius);
  draggedBall.y = clamp(nextY, draggedBall.radius, areaHeight - draggedBall.radius);

  // The release speed comes from recent drag movement, so flicks keep moving.
  draggedBall.velocityX = (draggedBall.x - oldX) * (16 / timeSinceLastMove);
  draggedBall.velocityY = (draggedBall.y - oldY) * (16 / timeSinceLastMove);
  draggedBall.lastDragTime = now;

  if (Math.abs(pointer.x - draggedBall.dragStartX) > 4 || Math.abs(pointer.y - draggedBall.dragStartY) > 4) {
    draggedBall.wasDragged = true;
  }

  resolveBallCollisions();
  gravityBalls.forEach(function (ball) {
    bounceOffWalls(ball, areaWidth, areaHeight);
    drawGravityBall(ball);
  });
}

function releaseGravityBall(event) {
  if (draggedBall === null) {
    return;
  }

  stopPointerDefault(event);

  const ball = draggedBall;
  const wasQuickTap = !ball.wasDragged && getCurrentTime() - ball.dragStartTime < 220;

  ball.isDragging = false;
  ball.element.classList.remove("dragging");

  if (ball.element.releasePointerCapture) {
    ball.element.releasePointerCapture(event.pointerId);
  }

  draggedBall = null;

  if (wasQuickTap) {
    removeGravityBall(ball);
    return;
  }

  startGravityAnimation();
}

function slowStoppedDrag(ball) {
  if (getCurrentTime() - ball.lastDragTime < 80) {
    return;
  }

  ball.velocityX = ball.velocityX * 0.8;
  ball.velocityY = ball.velocityY * 0.8;
}

function getPointerPosition(event) {
  const areaPosition = gravityArea.getBoundingClientRect();

  return {
    x: event.clientX - areaPosition.left,
    y: event.clientY - areaPosition.top
  };
}

function drawGravityBall(ball) {
  const left = ball.x - ball.radius;
  const top = ball.y - ball.radius;

  ball.element.style.transform = `translate(${left}px, ${top}px)`;
}

function stopPointerDefault(event) {
  if (event.preventDefault) {
    event.preventDefault();
  }
}

function getCurrentTime() {
  return performance.now();
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

// This shows Orbit Lab and starts with an empty patch of space.
function startOrbitLab() {
  document.body.classList.add("orbit-mode");
  orbitGame.hidden = false;
  clearOrbitSpace();
}

// This hides Orbit Lab and clears any planets or growing preview.
function stopOrbitLab() {
  document.body.classList.remove("orbit-mode");
  orbitGame.hidden = true;
  clearOrbitSpace();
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
  planetElement.style.setProperty("--planet-color", color);
  aimLine.className = "orbit-aim-line";
  aimLine.hidden = true;

  growingPlanet = {
    element: planetElement,
    aimLine: aimLine,
    x: pointer.x,
    y: pointer.y,
    aimX: pointer.x,
    aimY: pointer.y,
    pointerId: event.pointerId,
    radius: minPlanetRadius,
    color: color,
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
  if (growingPlanet === null) {
    return;
  }

  if (event.pointerId !== growingPlanet.pointerId) {
    return;
  }

  stopPointerDefault(event);
  updateGrowingPlanet();
  placeGrownPlanet();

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
  growingPlanet.radius = clamp(
    minPlanetRadius + holdTime * 0.022,
    minPlanetRadius,
    maxPlanetRadius
  );

  setOrbitPlanetStyle(
    growingPlanet.element,
    growingPlanet.radius,
    growingPlanet.color
  );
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
    moveOrbitPlanets();
    mergeCollidingPlanets();

    orbitPlanets.forEach(function (planet) {
      drawOrbitPlanet(planet);
    });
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

      // Mass is how strongly a planet pulls other planets.
      // Bigger planets get more mass, so they bend nearby paths more.
      let firstAcceleration = (
        orbitGravity * secondPlanet.mass
      ) / (distanceSquared + orbitSoftening);
      let secondAcceleration = (
        orbitGravity * firstPlanet.mass
      ) / (distanceSquared + orbitSoftening);

      if (firstPlanet.mass > secondPlanet.mass * 3) {
        firstAcceleration = firstAcceleration * 0.28;
      }

      if (secondPlanet.mass > firstPlanet.mass * 3) {
        secondAcceleration = secondAcceleration * 0.28;
      }

      // Gravity pull changes velocity a little every frame.
      // Over time, that steady pull curves straight movement into orbit-like arcs.
      firstPlanet.velocityX = firstPlanet.velocityX + normalX * firstAcceleration;
      firstPlanet.velocityY = firstPlanet.velocityY + normalY * firstAcceleration;
      secondPlanet.velocityX = secondPlanet.velocityX - normalX * secondAcceleration;
      secondPlanet.velocityY = secondPlanet.velocityY - normalY * secondAcceleration;
    }
  }
}

function moveOrbitPlanets() {
  orbitPlanets.forEach(function (planet) {
    limitOrbitSpeed(planet);

    planet.x = planet.x + planet.velocityX;
    planet.y = planet.y + planet.velocityY;
    planet.velocityX = planet.velocityX * 0.999;
    planet.velocityY = planet.velocityY * 0.999;
  });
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
  const softerCollisionDistance = (
    firstPlanet.radius + secondPlanet.radius
  ) * orbitCollisionPadding;

  return distance < softerCollisionDistance;
}

function mergePlanets(firstPlanet, secondPlanet) {
  const mergedColor = firstPlanet.mass >= secondPlanet.mass
    ? firstPlanet.color
    : secondPlanet.color;
  const totalMass = firstPlanet.mass + secondPlanet.mass;
  const mergedX = (
    firstPlanet.x * firstPlanet.mass +
    secondPlanet.x * secondPlanet.mass
  ) / totalMass;
  const mergedY = (
    firstPlanet.y * firstPlanet.mass +
    secondPlanet.y * secondPlanet.mass
  ) / totalMass;
  const mergedVelocityX = (
    firstPlanet.velocityX * firstPlanet.mass +
    secondPlanet.velocityX * secondPlanet.mass
  ) / totalMass;
  const mergedVelocityY = (
    firstPlanet.velocityY * firstPlanet.mass +
    secondPlanet.velocityY * secondPlanet.mass
  ) / totalMass;

  // Collision/merging combines mass and momentum into one larger planet.
  // Radius grows with mass, so merged planets look and feel heavier.
  firstPlanet.mass = totalMass;
  firstPlanet.radius = Math.min(Math.sqrt(totalMass), maxMergedPlanetRadius);
  firstPlanet.x = mergedX;
  firstPlanet.y = mergedY;
  firstPlanet.velocityX = mergedVelocityX;
  firstPlanet.velocityY = mergedVelocityY;
  firstPlanet.color = mergedColor;

  createCrashEffect(mergedX, mergedY, firstPlanet.radius);
  setOrbitPlanetStyle(firstPlanet.element, firstPlanet.radius, firstPlanet.color);
  secondPlanet.element.remove();

  orbitPlanets = orbitPlanets.filter(function (planet) {
    return planet !== secondPlanet;
  });

  updatePlanetCount();
}

function aimGrowingPlanet(event) {
  if (growingPlanet === null) {
    return;
  }

  if (event.pointerId !== growingPlanet.pointerId) {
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

  // Throw velocity comes from the direction and length of your drag.
  // Smaller planets get more speed, while bigger heavy planets launch slower.
  const sizeFactor = clamp(34 / growingPlanet.radius, 0.38, 1.55);
  const launchScale = 0.052 * sizeFactor;
  const velocity = {
    x: aimX * launchScale,
    y: aimY * launchScale
  };

  return limitVelocity(velocity, maxOrbitSpeed);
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
  const userSpeed = Math.sqrt(
    userVelocity.x * userVelocity.x + userVelocity.y * userVelocity.y
  );

  // Orbit assist aims the launch sideways around the larger planet.
  // Sideways velocity plus gravity pull is what makes a circular orbit.
  if (
    userSpeed > 0.1 &&
    userVelocity.x * tangentX + userVelocity.y * tangentY < 0
  ) {
    tangentX = -tangentX;
    tangentY = -tangentY;
  }

  const tunedDistance = Math.max(distance, targetPlanet.radius * 2.8);
  const circularSpeed = Math.sqrt(
    orbitGravity * targetPlanet.mass / tunedDistance
  ) * 1.03;
  const circularVelocity = {
    x: tangentX * circularSpeed,
    y: tangentY * circularSpeed
  };
  const assistAmount = userSpeed < 0.1 ? 1 : orbitAssistBlend;
  const assistedVelocity = {
    x: userVelocity.x * (1 - assistAmount) + circularVelocity.x * assistAmount,
    y: userVelocity.y * (1 - assistAmount) + circularVelocity.y * assistAmount
  };

  return limitVelocity(assistedVelocity, maxOrbitSpeed);
}

function findOrbitAssistSource(planet) {
  let bestSource = null;
  let bestMass = 0;
  let bestDistance = Infinity;

  orbitPlanets.forEach(function (sourcePlanet) {
    const distanceX = sourcePlanet.x - planet.x;
    const distanceY = sourcePlanet.y - planet.y;
    const distanceSquared = distanceX * distanceX + distanceY * distanceY;
    const distance = Math.sqrt(distanceSquared);
    const minimumOrbitDistance = (
      sourcePlanet.radius + planet.radius
    ) * 1.05;

    if (sourcePlanet.mass <= planet.mass) {
      return;
    }

    if (distance < minimumOrbitDistance || distance > 780) {
      return;
    }

    // Pick the largest nearby planet as the orbit target.
    // Distance only breaks ties, so big planets behave more like suns.
    if (
      sourcePlanet.mass > bestMass ||
      (sourcePlanet.mass === bestMass && distance < bestDistance)
    ) {
      bestMass = sourcePlanet.mass;
      bestDistance = distance;
      bestSource = sourcePlanet;
    }
  });

  return bestSource;
}

function updateOrbitAimLine() {
  if (growingPlanet === null || growingPlanet.aimLine === null) {
    return;
  }

  const aimX = growingPlanet.aimX - growingPlanet.x;
  const aimY = growingPlanet.aimY - growingPlanet.y;
  const aimDistance = Math.sqrt(aimX * aimX + aimY * aimY);

  if (aimDistance < aimDeadZone) {
    growingPlanet.aimLine.hidden = true;
    return;
  }

  const aimAngle = Math.atan2(aimY, aimX);

  growingPlanet.aimLine.hidden = false;
  growingPlanet.aimLine.style.setProperty("--aim-x", `${growingPlanet.x}px`);
  growingPlanet.aimLine.style.setProperty("--aim-y", `${growingPlanet.y}px`);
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
    x: velocity.x / speed * maxSpeed,
    y: velocity.y / speed * maxSpeed
  };
}

function clearOrbitSpace() {
  orbitPlanets = [];
  growingPlanet = null;
  orbitArea.innerHTML = "";
  updatePlanetCount();
  stopOrbitAnimation();
}

function updatePlanetCount() {
  planetCount.textContent = orbitPlanets.length;
}

function createCrashEffect(x, y, radius) {
  const crash = document.createElement("span");

  crash.className = "crash-effect";
  crash.style.left = `${x}px`;
  crash.style.top = `${y}px`;
  crash.style.setProperty("--crash-size", `${Math.max(44, radius * 2.4)}px`);

  orbitArea.appendChild(crash);

  setTimeout(function () {
    crash.remove();
  }, 520);
}

function getPlanetMass(radius) {
  // Mass comes from size. A planet twice as wide is much heavier,
  // so it pulls other planets more strongly.
  return radius * radius;
}

function setOrbitPlanetStyle(element, radius, color) {
  element.style.setProperty("--planet-size", `${radius * 2}px`);
  element.style.setProperty("--planet-color", color);
  element.style.setProperty("--planet-glow", `${clamp(radius * 1.15, 18, 72)}px`);
}

function drawOrbitPlanet(planet) {
  const left = planet.x - planet.radius;
  const top = planet.y - planet.radius;

  planet.element.style.transform = `translate(${left}px, ${top}px)`;
}

function getOrbitPointerPosition(event) {
  const areaPosition = orbitArea.getBoundingClientRect();

  return {
    x: event.clientX - areaPosition.left,
    y: event.clientY - areaPosition.top
  };
}

function startParticleTrail() {
  particleGame.hidden = false;
  resizeParticleCanvas();
  clearParticles();
}

function stopParticleTrail() {
  particleGame.hidden = true;
  clearParticles();
  stopParticleAnimation();
  isDrawingParticles = false;
}

function resizeParticleCanvas() {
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
  const pointer = getParticlePointerPosition(event);

  for (let i = 0; i < 8; i++) {
    particles.push({
      x: pointer.x,
      y: pointer.y,
      velocityX: getRandomNumber(-18, 18) / 10,
      velocityY: getRandomNumber(-18, 18) / 10,
      radius: getRandomNumber(3, 8),
      life: 1,
      decay: 0.025,
      color: particleColors[getRandomNumber(0, particleColors.length - 1)]
    });
  }

  updateParticleCount();
  startParticleAnimation();
}

function addParticleExplosion(event) {
  const pointer = getParticlePointerPosition(event);

  // A click/tap burst shoots particles outward in random directions.
  // Each particle gets its own speed, size, color, and fade speed.
  for (let i = 0; i < 32; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = getRandomNumber(20, 76) / 10;

    particles.push({
      x: pointer.x,
      y: pointer.y,
      velocityX: Math.cos(angle) * speed,
      velocityY: Math.sin(angle) * speed,
      radius: getRandomNumber(3, 11),
      life: 1,
      decay: getRandomNumber(18, 36) / 1000,
      color: particleColors[getRandomNumber(0, particleColors.length - 1)]
    });
  }

  updateParticleCount();
  startParticleAnimation();
}

function runParticleAnimation() {
  particles.forEach(function (particle) {
    particle.x = particle.x + particle.velocityX;
    particle.y = particle.y + particle.velocityY;
    particle.velocityX = particle.velocityX * 0.98;
    particle.velocityY = particle.velocityY * 0.98;
    particle.life = particle.life - (particle.decay || 0.025);
  });

  particles = particles.filter(function (particle) {
    return particle.life > 0;
  });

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
  const width = particleCanvas.clientWidth || particleCanvas.width;
  const height = particleCanvas.clientHeight || particleCanvas.height;

  particleContext.clearRect(0, 0, width, height);

  particles.forEach(function (particle) {
    particleContext.globalAlpha = particle.life;
    particleContext.fillStyle = particle.color;
    particleContext.shadowBlur = 18;
    particleContext.shadowColor = particle.color;
    particleContext.beginPath();
    particleContext.arc(
      particle.x,
      particle.y,
      particle.radius,
      0,
      Math.PI * 2
    );
    particleContext.fill();
  });

  particleContext.globalAlpha = 1;
  particleContext.shadowBlur = 0;
}

function clearParticles() {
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

function startBlockStacker() {
  stackerGame.hidden = false;
  resetBlockStacker();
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

function resetBlockStacker() {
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
  stackerStatus.textContent = "Line it up";
  stackerScore.textContent = stackerScoreValue;
  createNextStackerBlock();
  startStackerAnimation();
}

function clearStackerBlocks() {
  stackerArea.querySelectorAll(".stacker-block").forEach(function (block) {
    block.remove();
  });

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
}

function createStackerBlock(x, y, width, color) {
  const blockElement = document.createElement("div");
  const block = {
    element: blockElement,
    x: x,
    y: y,
    width: width,
    color: color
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

  movingStackerBlock.x = movingStackerBlock.x + stackerDirection * stackerSpeed;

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

  if (stackerDropLocked) {
    return;
  }

  if (movingStackerBlock === null || stackerGameOver || stackerGame.hidden) {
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
    stackerGameOver = true;
    stackerStatus.textContent = "Game over";
    movingStackerBlock.element.remove();
    movingStackerBlock = null;
    stopStackerAnimation();
    return;
  }

  movingStackerBlock.x = overlapStart;
  movingStackerBlock.width = overlapWidth;
  stackerBlocks.push(movingStackerBlock);
  stackerScoreValue = stackerScoreValue + 1;
  stackerScore.textContent = stackerScoreValue;
  stackerStatus.textContent = "Nice stack";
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

function startColorClicker() {
  colorGame.hidden = false;
  resetColorClicker();
}

function stopColorClicker() {
  colorGame.hidden = true;
  resetColorClicker();
  colorClickArea.querySelectorAll(".color-ripple").forEach(function (ripple) {
    ripple.remove();
  });
}

function resetColorClicker() {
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

  colorClickTotal = colorClickTotal + 1;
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
  const areaSize = Math.max(
    colorClickArea.clientWidth,
    colorClickArea.clientHeight
  );

  ripple.className = "color-ripple";
  ripple.style.setProperty("--ripple-x", `${x}px`);
  ripple.style.setProperty("--ripple-y", `${y}px`);
  ripple.style.setProperty("--ripple-size", `${areaSize * 1.35}px`);

  colorClickArea.appendChild(ripple);

  setTimeout(function () {
    ripple.remove();
  }, 620);
}

function getColorPointerPosition(event) {
  const areaPosition = colorClickArea.getBoundingClientRect();
  const x = event.clientX - areaPosition.left;
  const y = event.clientY - areaPosition.top;

  return {
    x: x,
    y: y,
    xPercent: clamp(x / areaPosition.width * 100, 0, 100),
    yPercent: clamp(y / areaPosition.height * 100, 0, 100)
  };
}

function getRandomNumber(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

boredButton.addEventListener("click", showRandomActivity);
tryAnotherButton.addEventListener("click", showRandomActivity);
resetBubbleButton.addEventListener("click", startBubblePopper);
dropBallButton.addEventListener("click", dropGravityBall);
clearBallsButton.addEventListener("click", clearGravityBalls);
clearSpaceButton.addEventListener("click", clearOrbitSpace);
orbitArea.addEventListener("pointerdown", startGrowingPlanet);
clearParticlesButton.addEventListener("click", clearParticles);
particleCanvas.addEventListener("pointerdown", startParticleDrawing);
particleCanvas.addEventListener("pointermove", drawParticleMove);
particleCanvas.addEventListener("pointerleave", stopParticleDrawing);
stackerArea.addEventListener("pointerdown", dropStackerBlock);
dropStackerButton.addEventListener("pointerdown", dropStackerBlock);
dropStackerButton.addEventListener("click", clickStackerDrop);
resetStackerButton.addEventListener("click", resetBlockStacker);
colorClickArea.addEventListener("click", clickColorArea);
resetColorButton.addEventListener("click", resetColorClicker);
window.addEventListener("pointermove", dragGravityBall);
window.addEventListener("pointermove", aimGrowingPlanet);
window.addEventListener("pointerup", releaseGravityBall);
window.addEventListener("pointerup", stopParticleDrawing);
window.addEventListener("pointerup", releaseGrowingPlanet);
window.addEventListener("pointerup", unlockStackerDrop);
window.addEventListener("pointercancel", releaseGravityBall);
window.addEventListener("pointercancel", stopParticleDrawing);
window.addEventListener("pointercancel", releaseGrowingPlanet);
window.addEventListener("pointercancel", unlockStackerDrop);
window.addEventListener("resize", resizeParticleCanvas);
