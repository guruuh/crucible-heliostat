"use strict";

const foundry = document.querySelector("#foundry");
const collectorToggle = document.querySelector("#collector-toggle");
const collectorState = document.querySelector("#collector-state");
const mirrorAngleInput = document.querySelector("#mirror-angle");
const mirrorAngleReadout = document.querySelector("#mirror-angle-value");
const energyMeter = document.querySelector("#energy-meter");
const energyFill = document.querySelector("#energy-fill");
const energyValue = document.querySelector("#energy-value");
const energyStatus = document.querySelector("#energy-status");
const energyInput = document.querySelector("#energy-input");
const energyLoad = document.querySelector("#energy-load");
const powerToggle = document.querySelector("#power-toggle");
const desktopScene = document.querySelector(".foundry-art:not(.foundry-art-mobile)");
const mobileScene = document.querySelector(".foundry-art-mobile");
const operationNames = {
  "01": "IGNITION",
  "02": "BLACK GLASS",
  "03": "LAST LIGHT",
};
const energyCapacity = 100;
const generationPerReceiver = 5;
const furnaceLoad = 8;

const requestedLevel = new URLSearchParams(window.location.search).get("level");
const operationName = operationNames[requestedLevel] || operationNames["01"];
const locationTitle = document.querySelector(".location-card h1");
const desktopRange = { min: -225, max: 250, left: 500, right: 1425 };
const mobileRange = { min: -72, max: 72, left: 32, right: 368 };
const lightingScenes = [
  {
    scene: desktopScene,
    source: { x: 1345, y: 214 },
    mirror: { x: 973, y: 238 },
    baseTilt: -15,
    target: { x: 300, y: 560 },
    collectorSelector: ".collector-traveler",
    mirrorSelector: ".collector-mirror",
    beamSelector: ".collector-beam-angle",
    coneSelector: ".solar-input-cone",
    lineSelector: ".solar-input-line",
    contactSelector: ".sunlight-contact",
    beamLength: 780,
    collectors: [
      { selector: ".energy-collector-alpha", x: 655, y: 540, radius: 24 },
      { selector: ".energy-collector-beta", x: 820, y: 578, radius: 26 },
      { selector: ".energy-collector-gamma", x: 950, y: 608, radius: 26 },
    ],
  },
  {
    scene: mobileScene,
    source: { x: 360, y: 252 },
    mirror: { x: 203, y: 347 },
    baseTilt: -52,
    target: { x: 96, y: 640 },
    collectorSelector: ".mobile-collector-traveler",
    mirrorSelector: ".mobile-collector-mirror",
    beamSelector: ".mobile-collector-beam-angle",
    coneSelector: ".mobile-solar-input-cone",
    lineSelector: ".mobile-solar-input-line",
    contactSelector: ".mobile-sunlight-contact",
    beamLength: 330,
    collectors: [
      { selector: ".mobile-energy-collector-alpha", x: 160, y: 470, radius: 15 },
      { selector: ".mobile-energy-collector-beta", x: 125, y: 585, radius: 15 },
      { selector: ".mobile-energy-collector-gamma", x: 96, y: 641, radius: 15 },
    ],
  },
];
let isManual = false;
let isPaused = false;
let isDragging = false;
let isLoadActive = false;
let position = 0.5;
let mirrorAngle = 0;
let dragStartY = 0;
let dragStartAngle = 0;
let storedEnergy = 0;
let lastFrameTime = 0;
let lastChargingCount = -1;
let lastDisplayedEnergy = -1;
let lastDisplayedGeneration = -1;
let lastDisplayedLoad = -1;

if (requestedLevel && operationNames[requestedLevel]) {
  locationTitle.textContent = `THE FOUNDRY / ${operationName}`;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function isMobileLayout() {
  return window.matchMedia("(max-width: 760px)").matches;
}

function getTranslation(element) {
  const transform = window.getComputedStyle(element).transform;
  const values = transform.match(/^matrix(3d)?\((.+)\)$/);
  if (!values) {
    return 0;
  }

  const parts = values[2].split(",").map(Number);
  return values[1] ? parts[12] : parts[4];
}

function applyPosition() {
  const desktopX = desktopRange.min + position * (desktopRange.max - desktopRange.min);
  const mobileX = mobileRange.min + position * (mobileRange.max - mobileRange.min);

  desktopScene.querySelector(".collector-traveler").style.transform =
    `translateX(${desktopX}px)`;
  desktopScene.querySelector(".collector-lightpath").style.transform =
    `translateX(${desktopX}px)`;
  mobileScene.querySelector(".mobile-collector-traveler").style.transform =
    `translateX(${mobileX}px)`;
  mobileScene.querySelector(".mobile-collector-lightpath").style.transform =
    `translateX(${mobileX}px)`;
  updateSunlight();
}

function normalizeDegrees(angle) {
  return ((angle + 180) % 360 + 360) % 360 - 180;
}

function updateSceneLighting(configuration) {
  const collectorX = getTranslation(
    configuration.scene.querySelector(configuration.collectorSelector),
  );
  const mirrorX = configuration.mirror.x + collectorX;
  const mirrorY = configuration.mirror.y;
  const rayX = mirrorX - configuration.source.x;
  const rayY = mirrorY - configuration.source.y;
  const rayLength = Math.hypot(rayX, rayY);
  const normalX = -rayY / rayLength;
  const normalY = rayX / rayLength;
  const halfWidth = configuration.scene === mobileScene ? 8 : 12;
  const edgeOne = {
    x: mirrorX + normalX * halfWidth,
    y: mirrorY + normalY * halfWidth,
  };
  const edgeTwo = {
    x: mirrorX - normalX * halfWidth,
    y: mirrorY - normalY * halfWidth,
  };
  const cone = configuration.scene.querySelector(configuration.coneSelector);
  const ray = configuration.scene.querySelector(configuration.lineSelector);
  const contact = configuration.scene.querySelector(configuration.contactSelector);
  const mirror = configuration.scene.querySelector(configuration.mirrorSelector);
  const reflectedBeam = configuration.scene.querySelector(configuration.beamSelector);
  const incidentAngle = Math.atan2(rayY, rayX) * (180 / Math.PI);
  const surfaceAngle = configuration.baseTilt + mirrorAngle;
  const outgoingAngle = 2 * surfaceAngle - incidentAngle;
  const targetAngle =
    Math.atan2(
      configuration.target.y - configuration.mirror.y,
      configuration.target.x - configuration.mirror.x,
    ) * (180 / Math.PI);
  const beamCorrection = normalizeDegrees(outgoingAngle - targetAngle);
  const format = (value) => Number(value.toFixed(2));

  cone.setAttribute(
    "d",
    `M${configuration.source.x} ${configuration.source.y}L${format(edgeOne.x)} ${format(edgeOne.y)}L${format(edgeTwo.x)} ${format(edgeTwo.y)}Z`,
  );
  ray.setAttribute(
    "d",
    `M${configuration.source.x} ${configuration.source.y}L${format(mirrorX)} ${mirrorY}`,
  );
  contact.setAttribute("cx", String(format(mirrorX)));
  mirror.setAttribute(
    "transform",
    `rotate(${surfaceAngle} ${configuration.mirror.x} ${configuration.mirror.y})`,
  );
  reflectedBeam.setAttribute(
    "transform",
    `rotate(${format(beamCorrection)} ${configuration.mirror.x} ${configuration.mirror.y})`,
  );
  return { configuration, mirrorX, mirrorY, outgoingAngle };
}

function updateSunlight() {
  return lightingScenes.map(updateSceneLighting);
}

function updateCollectedEnergy(sceneStates, elapsedSeconds) {
  let chargingCount = 0;
  const activeScene = isMobileLayout() ? mobileScene : desktopScene;

  sceneStates.forEach(({ configuration, mirrorX, mirrorY, outgoingAngle }) => {
    const angle = outgoingAngle * (Math.PI / 180);
    const directionX = Math.cos(angle);
    const directionY = Math.sin(angle);

    configuration.collectors.forEach((collector) => {
      const element = configuration.scene.querySelector(collector.selector);
      if (configuration.scene !== activeScene) {
        element.classList.remove("is-charging");
        return;
      }

      const collectorX = collector.x + getTranslation(element);
      const offsetX = collectorX - mirrorX;
      const offsetY = collector.y - mirrorY;
      const distanceAlongBeam = offsetX * directionX + offsetY * directionY;
      const distanceFromBeam = Math.abs(offsetX * directionY - offsetY * directionX);
      const beamRadius = collector.radius + Math.min(18 + distanceAlongBeam * 0.04, 44);
      const isReceiving =
        distanceAlongBeam > 0 &&
        distanceAlongBeam < configuration.beamLength &&
        distanceFromBeam < beamRadius;

      element.classList.toggle("is-charging", isReceiving);
      if (isReceiving) {
        chargingCount += 1;
      }
    });
  });

  lastChargingCount = chargingCount;
  const generationRate = chargingCount * generationPerReceiver;
  const loadRate = isLoadActive ? furnaceLoad : 0;
  const projectedEnergy = storedEnergy + (generationRate - loadRate) * elapsedSeconds;

  if (isLoadActive && generationRate < furnaceLoad && projectedEnergy <= 0) {
    isLoadActive = false;
    storedEnergy = 0;
    powerToggle.setAttribute("aria-pressed", "false");
    powerToggle.textContent = "POWER FURNACE";
  }

  const activeLoadRate = isLoadActive ? furnaceLoad : 0;
  if (elapsedSeconds > 0) {
    storedEnergy = clamp(
      storedEnergy + (generationRate - activeLoadRate) * elapsedSeconds,
      0,
      energyCapacity,
    );
  }

  const displayedEnergy = Math.floor(storedEnergy * 10) / 10;
  if (displayedEnergy !== lastDisplayedEnergy) {
    energyValue.textContent = `${displayedEnergy.toFixed(1)} / ${energyCapacity} U`;
    energyMeter.setAttribute("aria-valuenow", String(Math.round(displayedEnergy)));
    energyFill.style.width = `${(displayedEnergy / energyCapacity) * 100}%`;
    lastDisplayedEnergy = displayedEnergy;
  }

  if (generationRate !== lastDisplayedGeneration) {
    energyInput.textContent = `${generationRate.toFixed(1)} U/s`;
    lastDisplayedGeneration = generationRate;
  }

  if (activeLoadRate !== lastDisplayedLoad) {
    energyLoad.textContent = `${activeLoadRate.toFixed(1)} U/s`;
    lastDisplayedLoad = activeLoadRate;
  }

  powerToggle.disabled =
    !isLoadActive && storedEnergy <= 0 && generationRate < furnaceLoad;
  powerToggle.setAttribute("aria-pressed", String(isLoadActive));

  const status = isLoadActive
    ? chargingCount > 0
      ? `FURNACE POWERED · ${chargingCount} RECEIVER${chargingCount === 1 ? "" : "S"}`
      : "FURNACE POWERED · DRAWING FROM RESERVE"
    : chargingCount > 0
      ? storedEnergy >= energyCapacity
        ? "STORAGE FULL · REDIRECT BEAM"
        : `COLLECTING · ${chargingCount} RECEIVER${chargingCount === 1 ? "" : "S"}`
      : storedEnergy > 0
        ? "RESERVE STORED · LOAD OFF"
        : "ALIGN BEAM WITH A MOVING RECEIVER";

  if (energyStatus.textContent !== status) {
    energyStatus.textContent = status;
  }
}

powerToggle.addEventListener("click", () => {
  if (isLoadActive) {
    isLoadActive = false;
  } else if (storedEnergy > 0 || lastChargingCount * generationPerReceiver >= furnaceLoad) {
    isLoadActive = true;
  }

  powerToggle.textContent = isLoadActive ? "SHED FURNACE LOAD" : "POWER FURNACE";
  powerToggle.setAttribute("aria-pressed", String(isLoadActive));
});

function setMirrorAngle(nextAngle) {
  mirrorAngle = clamp(nextAngle, -35, 35);

  mirrorAngleInput.value = String(Math.round(mirrorAngle));
  mirrorAngleReadout.value = `${Math.round(mirrorAngle)}°`;
  mirrorAngleReadout.textContent = `${Math.round(mirrorAngle)}°`;
  updateSunlight();
}

function updateControlReadout() {
  if (isManual) {
    collectorState.textContent = "MANUAL CONTROL";
    collectorToggle.textContent = "ENABLE AUTOPILOT ↻";
    collectorToggle.setAttribute("aria-label", "Enable collector autopilot");
    return;
  }

  if (isPaused) {
    collectorState.textContent = "HOLDING";
    collectorToggle.innerHTML = 'RESUME COLLECTOR <span aria-hidden="true">▶</span>';
    collectorToggle.setAttribute("aria-label", "Resume collector movement");
    return;
  }

  collectorState.textContent = "TRAVERSING";
  collectorToggle.innerHTML = 'PAUSE COLLECTOR <span aria-hidden="true">Ⅱ</span>';
  collectorToggle.setAttribute("aria-label", "Pause collector movement");
}

function enterManualMode() {
  if (isManual) {
    return;
  }

  const scene = isMobileLayout() ? mobileScene : desktopScene;
  const collector = scene.querySelector(
    isMobileLayout() ? ".mobile-collector-traveler" : ".collector-traveler",
  );
  const range = isMobileLayout() ? mobileRange : desktopRange;
  const currentX = getTranslation(collector);

  position = clamp((currentX - range.min) / (range.max - range.min), 0, 1);
  isManual = true;
  isPaused = false;
  foundry.classList.remove("collector-paused");
  foundry.classList.add("collector-manual");
  applyPosition();
  updateControlReadout();
}

function setManualPosition(nextPosition) {
  enterManualMode();
  position = clamp(nextPosition, 0, 1);
  applyPosition();
}

function positionFromPointer(event, scene) {
  const screenMatrix = scene.getScreenCTM();
  if (!screenMatrix) {
    return;
  }

  const point = scene.createSVGPoint();
  point.x = event.clientX;
  point.y = event.clientY;
  const scenePoint = point.matrixTransform(screenMatrix.inverse());
  const viewBox = scene.viewBox.baseVal;
  const range = scene === mobileScene ? mobileRange : desktopRange;
  const fraction = (scenePoint.x - viewBox.x - range.left) / (range.right - range.left);
  setManualPosition(fraction);
}

mirrorAngleInput.addEventListener("input", () => {
  setMirrorAngle(Number(mirrorAngleInput.value));
});

[desktopScene, mobileScene].forEach((scene) => {
  scene.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }

    isDragging = true;
    dragStartY = event.clientY;
    dragStartAngle = mirrorAngle;
    scene.setPointerCapture(event.pointerId);
    positionFromPointer(event, scene);
    event.preventDefault();
  });

  scene.addEventListener("pointermove", (event) => {
    if (isDragging) {
      positionFromPointer(event, scene);
      setMirrorAngle(dragStartAngle + (dragStartY - event.clientY) * 0.14);
    }
  });

  scene.addEventListener("pointerup", (event) => {
    isDragging = false;
    if (scene.hasPointerCapture(event.pointerId)) {
      scene.releasePointerCapture(event.pointerId);
    }
  });

  scene.addEventListener("pointercancel", () => {
    isDragging = false;
  });
});

window.addEventListener("keydown", (event) => {
  const target = event.target;
  if (
    target instanceof HTMLElement &&
    target.closest("a, button, input, textarea, select, [contenteditable='true']")
  ) {
    return;
  }

  let direction = 0;
  let tiltDirection = 0;
  if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
    direction = -1;
  } else if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") {
    direction = 1;
  }

  if (event.key === "ArrowUp" || event.key.toLowerCase() === "w") {
    tiltDirection = 1;
  } else if (event.key === "ArrowDown" || event.key.toLowerCase() === "s") {
    tiltDirection = -1;
  }

  if (direction === 0 && tiltDirection === 0) {
    return;
  }

  event.preventDefault();
  if (direction !== 0) {
    setManualPosition(position + direction * (isMobileLayout() ? 0.06 : 0.045));
  }
  if (tiltDirection !== 0) {
    setMirrorAngle(mirrorAngle + tiltDirection * 2);
  }
});

collectorToggle.addEventListener("click", () => {
  if (isManual) {
    isManual = false;
    isPaused = false;
    foundry.classList.remove("collector-manual", "collector-paused");
    foundry.querySelectorAll(".collector-traveler, .collector-lightpath, .mobile-collector-traveler, .mobile-collector-lightpath")
      .forEach((element) => element.style.removeProperty("transform"));
  } else {
    isPaused = !isPaused;
    foundry.classList.toggle("collector-paused", isPaused);
  }

  updateControlReadout();
});

window.addEventListener("resize", () => {
  if (isManual) {
    applyPosition();
  }
});

setMirrorAngle(0);
function animateSunlight(timestamp) {
  const sceneStates = updateSunlight();
  const elapsedSeconds = lastFrameTime === 0
    ? 0
    : clamp((timestamp - lastFrameTime) / 1000, 0, 0.1);
  lastFrameTime = timestamp;
  updateCollectedEnergy(sceneStates, elapsedSeconds);
  window.requestAnimationFrame(animateSunlight);
}

window.requestAnimationFrame(animateSunlight);
