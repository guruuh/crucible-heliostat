"use strict";

const foundry = document.querySelector("#foundry");
const gameStartButton = document.querySelector("#game-start");
const gamePauseButton = document.querySelector("#game-pause");
const gameResetButton = document.querySelector("#game-reset");
const gameStateReadout = document.querySelector("#game-state");
const collectorToggle = document.querySelector("#collector-toggle");
const collectorState = document.querySelector("#collector-state");
const effectsToggle = document.querySelector("#effects-toggle");
const mirrorAngleInput = document.querySelector("#mirror-angle");
const mirrorAngleReadout = document.querySelector("#mirror-angle-value");
const energyMeter = document.querySelector("#energy-meter");
const energyFill = document.querySelector("#energy-fill");
const energyValue = document.querySelector("#energy-value");
const energyStatus = document.querySelector("#energy-status");
const energyInput = document.querySelector("#energy-input");
const energyLoad = document.querySelector("#energy-load");
const powerToggle = document.querySelector("#power-toggle");
const gravityDirection = document.querySelector("#gravity-direction");
const gravityArrow = document.querySelector("#gravity-arrow");
const gravityActionReadout = document.querySelector("#gravity-action-readout");
const gravityProgress = [...document.querySelectorAll(".gravity-progress > span")];
const slagTemperatureReadout = document.querySelector("#slag-temperature");
const slagStatus = document.querySelector("#slag-status");
const stageObjectives = document.querySelector("#stage-objectives");
const objectiveHeading = document.querySelector("#objective-heading");
const objectiveCount = document.querySelector("#objective-count");
const objectiveCharge = document.querySelector("#objective-charge");
const objectivePower = document.querySelector("#objective-power");
const objectiveFlow = document.querySelector("#objective-flow");
const objectiveChargeLabel = document.querySelector("#objective-charge-label");
const objectivePowerLabel = document.querySelector("#objective-power-label");
const objectiveFlowLabel = document.querySelector("#objective-flow-label");
const objectiveHoldProgress = document.querySelector("#objective-hold-progress");
const stageCompleteDialog = document.querySelector("#stage-complete-dialog");
const stageCompleteKicker = document.querySelector("#stage-complete-kicker");
const stageCompleteTitle = document.querySelector("#stage-complete-title");
const stageCompleteDescription = document.querySelector("#stage-complete-description");
const replayLevelButton = document.querySelector("#replay-level");
const desktopScene = document.querySelector(".foundry-art:not(.foundry-art-mobile)");
const mobileScene = document.querySelector(".foundry-art-mobile");
const svgNamespace = "http://www.w3.org/2000/svg";
const maxEffectParticles = 72;
const soundEffectPresets = {
  charge: { type: "sine", start: 520, end: 820, duration: 0.16, volume: 0.08 },
  impact: { type: "triangle", start: 190, end: 58, duration: 0.24, volume: 0.2 },
  surge: { type: "sawtooth", start: 155, end: 55, duration: 0.48, volume: 0.13 },
  victory: { type: "sine", start: 440, end: 880, duration: 0.5, volume: 0.15 },
};
const operationNames = {
  "01": "IGNITION",
  "02": "BLACK GLASS",
  "03": "LAST LIGHT",
};
const requestedLevel = new URLSearchParams(window.location.search).get("level");
const activeLevel = operationNames[requestedLevel] ? requestedLevel : "01";
const operationName = operationNames[activeLevel];
const isBeginnerStage = activeLevel === "01";
const isDualCollectionStage = activeLevel === "02";
const isCoreStage = activeLevel === "03";
const hasCollectionChallenge = isDualCollectionStage || isCoreStage;
const hasStageObjectives = isBeginnerStage || hasCollectionChallenge;
const energyCapacity = 100;
const startingEnergy = isBeginnerStage ? 35 : 0;
const generationPerReceiver = isBeginnerStage ? 7 : 5;
const furnaceLoad = isBeginnerStage ? 6 : 8;
const slagCoolingRate = isBeginnerStage ? 4 : 8;
const slagHeatingRate = isBeginnerStage ? 30 : 24;
const slagBlockTemperature = isBeginnerStage ? 650 : 800;
const slagRecoveryTemperature = isBeginnerStage ? 850 : 1000;
const slagWarningTemperature = isBeginnerStage ? 1000 : 1100;
const slagTemperatureLimit = 1600;
const gravityDirections = ["DOWN", "LEFT", "UP", "RIGHT"];
const energyObjectiveTarget = 50;
const flowHoldTarget = 15;
const collectionEnergyTarget = isCoreStage ? 70 : 60;
const collectionHoldTarget = isCoreStage ? 15 : 12;
const coreArcCycleSeconds = 22;
const coreArcWarningStartSeconds = 13;
const coreArcActiveStartSeconds = 17;
const coreArcExtraLoad = 4;

const locationTitle = document.querySelector(".location-card h1");
const locationCoordinate = document.querySelector(".location-coordinate");
const stageBriefing = document.querySelector("#stage-briefing");
const collectorAcceleration = 1.8;
const collectorMaximumSpeed = 0.65;
const collectorFriction = 2.5;
const railRestitution = 0.35;
const railImpactDuration = 0.32;
const desktopRange = { min: -225, max: 250, left: 500, right: 1425 };
const mobileRange = { min: -72, max: 72, left: 32, right: 368 };
const lightingScenes = [
  {
    scene: desktopScene,
    source: { x: 1345, y: 214 },
    mirror: { x: 973, y: 238 },
    collectorRailY: 300,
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
    collectorRailY: 380,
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
let isGamePaused = true;
let hasGameStarted = false;
let isDragging = false;
let isLoadActive = false;
let isSlagBlocked = false;
let collectorVelocity = 0;
let railImpactSeconds = 0;
let isCoreArcWarning = false;
let isCoreArcActive = false;
let hasChargedEnergy = false;
let hasPoweredFurnace = false;
let hasCollectedDual = false;
let hasBankedDualEnergy = false;
let isStageComplete = false;
let gravityActions = 0;
let gravityIndex = 0;
let position = 0.5;
let mirrorAngle = 0;
let dragStartY = 0;
let dragStartAngle = 0;
let storedEnergy = startingEnergy;
let currentSlagTemperature = 1284;
let stableFlowSeconds = 0;
let stableDualInputSeconds = 0;
let coreArcElapsedSeconds = 0;
let coreArcSecondsUntilBurst = 0;
let soundEffectsEnabled = false;
let soundEffectsAudioContext;
let soundEffectsGain;
let lastChargeSoundTime = -Infinity;
let lastRailEffectTime = -Infinity;
let lastFrameTime = 0;
let lastChargingCount = -1;
let lastDisplayedEnergy = -1;
let lastDisplayedGeneration = -1;
let lastDisplayedLoad = -1;
let lastDisplayedSlagTemperature = -1;
let lastDisplayedFlowSeconds = -1;
let lastDisplayedObjectiveCount = -1;
let lastDisplayedDualInputSeconds = -1;
const heldSteeringKeys = new Set();

locationTitle.textContent = `THE FOUNDRY / ${operationName}`;
locationCoordinate.textContent = `N 37° 14' 08" / ARRAY LEVEL ${activeLevel}`;
stageBriefing.hidden = !hasStageObjectives;
stageObjectives.hidden = !hasStageObjectives;
if (hasCollectionChallenge) {
  objectiveHeading.textContent = isCoreStage
    ? "LAST LIGHT // CORE LOAD"
    : "BLACK GLASS // DUAL ARRAY";
  objectiveChargeLabel.textContent = "2 RECEIVERS";
  objectivePowerLabel.textContent = `BANK ${collectionEnergyTarget} U`;
  objectiveFlowLabel.textContent = isCoreStage ? "CORE HOLD" : "DUAL HOLD";
  objectiveHoldProgress.textContent = `0 / ${collectionHoldTarget} SEC`;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function createSoundEffectsAudio() {
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) {
    throw new Error("This browser does not support game sound effects.");
  }

  soundEffectsAudioContext = new AudioContextConstructor();
  soundEffectsGain = soundEffectsAudioContext.createGain();
  soundEffectsGain.gain.value = 0.65;
  soundEffectsGain.connect(soundEffectsAudioContext.destination);
}

function playSoundEffect(name) {
  if (
    !soundEffectsEnabled ||
    !soundEffectsAudioContext ||
    soundEffectsAudioContext.state !== "running"
  ) {
    return;
  }

  const preset = soundEffectPresets[name];
  const now = soundEffectsAudioContext.currentTime;
  if (name === "charge") {
    if (now - lastChargeSoundTime < 0.24) {
      return;
    }
    lastChargeSoundTime = now;
  }

  const oscillator = soundEffectsAudioContext.createOscillator();
  const voiceGain = soundEffectsAudioContext.createGain();
  oscillator.type = preset.type;
  oscillator.frequency.setValueAtTime(preset.start, now);
  oscillator.frequency.exponentialRampToValueAtTime(
    preset.end,
    now + preset.duration,
  );
  voiceGain.gain.setValueAtTime(0.0001, now);
  voiceGain.gain.exponentialRampToValueAtTime(preset.volume, now + 0.012);
  voiceGain.gain.exponentialRampToValueAtTime(
    0.0001,
    now + preset.duration,
  );
  oscillator.connect(voiceGain);
  voiceGain.connect(soundEffectsGain);
  oscillator.start(now);
  oscillator.stop(now + preset.duration);
}

function spawnParticleBurst(scene, x, y, color, count, spread) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  const particleLayer = scene.querySelector(".effect-particles");
  if (!particleLayer) {
    return;
  }

  const availableSlots = maxEffectParticles - particleLayer.childElementCount;
  const particleCount = Math.min(count, availableSlots);
  for (let index = 0; index < particleCount; index += 1) {
    const angle =
      (Math.PI * 2 * index) / particleCount + (Math.random() - 0.5) * 0.4;
    const distance = spread * (0.55 + Math.random() * 0.75);
    const duration = 0.52 + Math.random() * 0.18;
    const particle = document.createElementNS(svgNamespace, "circle");
    const movement = document.createElementNS(svgNamespace, "animateTransform");
    const fade = document.createElementNS(svgNamespace, "animate");

    particle.setAttribute("class", "effect-particle");
    particle.setAttribute("cx", String(x));
    particle.setAttribute("cy", String(y));
    particle.setAttribute("r", String(1.2 + Math.random() * 1.5));
    particle.setAttribute("fill", color);

    movement.setAttribute("attributeName", "transform");
    movement.setAttribute("type", "translate");
    movement.setAttribute("from", "0 0");
    const deltaX = (Math.cos(angle) * distance).toFixed(1);
    const deltaY = (Math.sin(angle) * distance).toFixed(1);
    movement.setAttribute("to", `${deltaX} ${deltaY}`);
    movement.setAttribute("dur", `${duration}s`);
    movement.setAttribute("fill", "freeze");

    fade.setAttribute("attributeName", "opacity");
    fade.setAttribute("from", "1");
    fade.setAttribute("to", "0");
    fade.setAttribute("dur", `${duration}s`);
    fade.setAttribute("fill", "freeze");

    particle.append(movement, fade);
    particleLayer.appendChild(particle);
    window.setTimeout(() => particle.remove(), duration * 1000 + 100);
  }
}

effectsToggle.addEventListener("click", async () => {
  effectsToggle.disabled = true;
  try {
    if (soundEffectsEnabled) {
      await soundEffectsAudioContext.suspend();
      soundEffectsEnabled = false;
    } else {
      if (!soundEffectsAudioContext) {
        createSoundEffectsAudio();
      }
      await soundEffectsAudioContext.resume();
      soundEffectsEnabled = true;
    }

    effectsToggle.textContent = soundEffectsEnabled ? "SFX ON" : "SFX OFF";
    effectsToggle.setAttribute("aria-pressed", String(soundEffectsEnabled));
    effectsToggle.setAttribute(
      "aria-label",
      soundEffectsEnabled
        ? "Turn game sound effects off"
        : "Turn game sound effects on",
    );
    effectsToggle.removeAttribute("title");
  } catch (error) {
    soundEffectsEnabled = false;
    effectsToggle.textContent = "SFX ERROR";
    effectsToggle.setAttribute("aria-pressed", "false");
    effectsToggle.setAttribute("aria-label", "Game sound effects unavailable");
    effectsToggle.title = `Game sound effects could not start: ${error.message}`;
  } finally {
    effectsToggle.disabled = false;
  }
});

function isMobileLayout() {
  return window.matchMedia("(max-width: 760px)").matches;
}

function updateGameControls() {
  const isComplete = isStageComplete;
  gameStartButton.disabled = !isGamePaused || isComplete;
  gamePauseButton.disabled = isGamePaused || isComplete;
  gameStartButton.textContent = hasGameStarted ? "RESUME" : "START";
  gameStartButton.setAttribute(
    "aria-label",
    hasGameStarted ? "Resume game" : "Start game",
  );
  gameStateReadout.textContent = isComplete
    ? "COMPLETE"
    : isGamePaused
      ? hasGameStarted
        ? "PAUSED"
        : "READY"
      : "RUNNING";
  collectorToggle.disabled = isGamePaused || isComplete;
  mirrorAngleInput.disabled = isGamePaused || isComplete;
  powerToggle.disabled =
    isGamePaused ||
    isComplete ||
    (!isLoadActive &&
      storedEnergy <= 0 &&
      lastChargingCount * generationPerReceiver < getFurnaceLoadRate());
}

function setGamePaused(shouldPause) {
  const nextPausedState = shouldPause || isStageComplete;
  if (isGamePaused === nextPausedState) {
    updateGameControls();
    return;
  }

  isGamePaused = nextPausedState;
  if (isGamePaused) {
    heldSteeringKeys.clear();
    collectorVelocity = 0;
    isDragging = false;
  } else {
    hasGameStarted = true;
    lastFrameTime = 0;
  }

  foundry.classList.toggle("game-paused", isGamePaused);
  updateGameControls();
  updateControlReadout();
}

gameStartButton.addEventListener("click", () => setGamePaused(false));
gamePauseButton.addEventListener("click", () => setGamePaused(true));
gameResetButton.addEventListener("click", () => window.location.reload());
updateGameControls();
updateControlReadout();

function updateGravityReadout() {
  const direction = gravityDirections[gravityIndex];
  foundry.dataset.gravity = direction.toLowerCase();
  gravityDirection.textContent = direction;
  gravityArrow.style.transform = `rotate(${gravityIndex * 90}deg)`;
  gravityActionReadout.textContent = `NEXT SHIFT ${gravityActions} / 5 ACTIONS`;
  gravityProgress.forEach((segment, index) => {
    segment.classList.toggle("is-complete", index < gravityActions);
  });
}

function updateSlagSystem(elapsedSeconds) {
  if (elapsedSeconds > 0) {
    const temperatureChange = isLoadActive ? slagHeatingRate : -slagCoolingRate;
    currentSlagTemperature = clamp(
      currentSlagTemperature + temperatureChange * elapsedSeconds,
      250,
      slagTemperatureLimit,
    );
  }

  if (!isSlagBlocked && currentSlagTemperature <= slagBlockTemperature) {
    isSlagBlocked = true;
  } else if (isSlagBlocked && currentSlagTemperature >= slagRecoveryTemperature) {
    isSlagBlocked = false;
  }

  const isCooling = !isSlagBlocked && currentSlagTemperature <= slagWarningTemperature;
  foundry.classList.toggle("slag-cooling", isCooling);
  foundry.classList.toggle("slag-blocked", isSlagBlocked);

  const nextStatus = isSlagBlocked ? "BLOCKED" : isCooling ? "COOLING" : "FLOWING";
  if (slagStatus.textContent !== nextStatus) {
    slagStatus.textContent = nextStatus;
    slagStatus.classList.toggle("is-cooling", isCooling);
    slagStatus.classList.toggle("is-blocked", isSlagBlocked);
  }

  const displayedTemperature = Math.round(currentSlagTemperature);
  if (displayedTemperature !== lastDisplayedSlagTemperature) {
    slagTemperatureReadout.textContent = displayedTemperature.toLocaleString("en-US");
    lastDisplayedSlagTemperature = displayedTemperature;
  }
}

function registerPlayerAction() {
  gravityActions += 1;
  if (gravityActions === 5) {
    gravityActions = 0;
    gravityIndex = (gravityIndex + 1) % gravityDirections.length;
  }

  updateGravityReadout();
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

function applyPosition(updateLighting = true) {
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
  if (updateLighting) {
    updateSunlight();
  }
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

function updateCoreArcHazard(elapsedSeconds) {
  if (!isCoreStage) {
    return;
  }

  const wasCoreArcActive = isCoreArcActive;
  coreArcElapsedSeconds =
    (coreArcElapsedSeconds + elapsedSeconds) % coreArcCycleSeconds;
  isCoreArcWarning =
    coreArcElapsedSeconds >= coreArcWarningStartSeconds &&
    coreArcElapsedSeconds < coreArcActiveStartSeconds;
  isCoreArcActive = coreArcElapsedSeconds >= coreArcActiveStartSeconds;
  coreArcSecondsUntilBurst = isCoreArcWarning
    ? Math.ceil(coreArcActiveStartSeconds - coreArcElapsedSeconds)
    : 0;

  foundry.classList.toggle("core-arc-warning", isCoreArcWarning);
  foundry.classList.toggle("core-arc-active", isCoreArcActive);
  if (isCoreArcActive && !wasCoreArcActive) {
    playSoundEffect("surge");
    const scene = isMobileLayout() ? mobileScene : desktopScene;
    const configuration = lightingScenes.find((item) => item.scene === scene);
    configuration.collectors.forEach((collector) => {
      const element = scene.querySelector(collector.selector);
      spawnParticleBurst(
        scene,
        collector.x + getTranslation(element),
        collector.y,
        "#ff765f",
        5,
        18,
      );
    });
  }
}

function getFurnaceLoadRate() {
  return furnaceLoad + (isCoreArcActive ? coreArcExtraLoad : 0);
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

      const wasReceiving = element.classList.contains("is-charging");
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
      if (isReceiving && !wasReceiving) {
        spawnParticleBurst(
          configuration.scene,
          collectorX,
          collector.y,
          "#fff0a6",
          6,
          19,
        );
        playSoundEffect("charge");
      }
      if (isReceiving) {
        chargingCount += 1;
      }
    });
  });

  lastChargingCount = chargingCount;
  const generationRate = chargingCount * generationPerReceiver;
  const loadRate = isLoadActive ? getFurnaceLoadRate() : 0;
  const projectedEnergy = storedEnergy + (generationRate - loadRate) * elapsedSeconds;

  if (isLoadActive && generationRate < loadRate && projectedEnergy <= 0) {
    isLoadActive = false;
    storedEnergy = 0;
    powerToggle.setAttribute("aria-pressed", "false");
    powerToggle.textContent = "POWER FURNACE";
  }

  const activeLoadRate = isLoadActive ? getFurnaceLoadRate() : 0;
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
    isGamePaused ||
    isStageComplete ||
    (!isLoadActive && storedEnergy <= 0 && generationRate < getFurnaceLoadRate());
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
        : hasCollectionChallenge
          ? "ALIGN BEAM WITH TWO RECEIVERS"
        : "ALIGN BEAM WITH A MOVING RECEIVER";

  if (energyStatus.textContent !== status) {
    energyStatus.textContent = status;
  }

  updateStageBriefing(chargingCount);
}

function updateStageBriefing(chargingCount) {
  if (!hasStageObjectives) {
    return;
  }

  const hazardMessage = isCoreArcActive
    ? `CORE ARC ACTIVE. POWERED LOAD +${coreArcExtraLoad} U/S.`
    : isCoreArcWarning
      ? `CORE ARC IN ${coreArcSecondsUntilBurst} SEC. BUILD ENERGY RESERVE.`
      : null;
  const message = hazardMessage ?? (
    hasCollectionChallenge
      ? isSlagBlocked
        ? "SLAG BLOCKED. RESTORE POWER AND HOLD TWO RECEIVERS TOGETHER."
        : isLoadActive
          ? chargingCount >= 2
            ? `${isCoreStage ? "CORE" : "DUAL"} INPUT LOCKED. HOLD FOR ${Math.max(0, Math.ceil(collectionHoldTarget - stableDualInputSeconds))} MORE SEC.`
            : `${isCoreStage ? "CORE" : "DUAL"} INPUT LOST. REALIGN THE BEAM WITH TWO RECEIVERS.`
          : chargingCount >= 2
            ? storedEnergy >= collectionEnergyTarget
              ? `${isCoreStage ? "CORE ARRAY" : "DUAL ARRAY"} LOCKED. POWER THE FURNACE TO BEGIN THE HOLD.`
              : `${isCoreStage ? "CORE ARRAY" : "DUAL ARRAY"} LOCKED. BANK ${collectionEnergyTarget} U BEFORE POWERING.`
            : `${isCoreStage ? "CORE" : "DUAL"} COLLECTION REQUIRED. ALIGN THE BEAM WITH TWO RECEIVERS AT ONCE.`
      : isSlagBlocked
        ? "SLAG BLOCKED. KEEP THE FURNACE POWERED UNTIL FLOW RECOVERS."
        : isLoadActive
          ? "FURNACE POWERED. ONE ALIGNED RECEIVER CAN SUSTAIN THIS LOAD."
          : chargingCount > 0
            ? "SOLAR ENERGY COLLECTING. POWER THE FURNACE TO SLOW COOLING."
            : storedEnergy >= 20
              ? "BEGINNER BRIEF. START WITH 35 U; POWER THE FURNACE TO HOLD FLOW."
              : "ALIGN SUNLIGHT WITH A RECEIVER TO RECHARGE THE FURNACE."
  );

  if (stageBriefing.textContent !== message) {
    stageBriefing.textContent = message;
  }
}

function updateStageObjectives(elapsedSeconds, chargingCount) {
  if (!hasStageObjectives || isStageComplete) {
    return;
  }

  let objectiveStates;
  let holdSeconds;
  let holdTarget;
  if (isBeginnerStage) {
    if (storedEnergy >= energyObjectiveTarget) {
      hasChargedEnergy = true;
    }
    if (isLoadActive) {
      hasPoweredFurnace = true;
    }

    const stableFlow =
      hasChargedEnergy &&
      hasPoweredFurnace &&
      isLoadActive &&
      !isSlagBlocked &&
      currentSlagTemperature > slagWarningTemperature;
    stableFlowSeconds = stableFlow
      ? Math.min(flowHoldTarget, stableFlowSeconds + elapsedSeconds)
      : 0;
    objectiveStates = [
      { element: objectiveCharge, complete: hasChargedEnergy },
      { element: objectivePower, complete: hasPoweredFurnace },
      { element: objectiveFlow, complete: stableFlowSeconds >= flowHoldTarget },
    ];
    holdSeconds = stableFlowSeconds;
    holdTarget = flowHoldTarget;
  } else {
    if (chargingCount >= 2) {
      hasCollectedDual = true;
    }
    if (storedEnergy >= collectionEnergyTarget) {
      hasBankedDualEnergy = true;
    }

    const stableDualInput =
      hasCollectedDual &&
      hasBankedDualEnergy &&
      isLoadActive &&
      chargingCount >= 2 &&
      !isSlagBlocked &&
      currentSlagTemperature > slagWarningTemperature;
    stableDualInputSeconds = stableDualInput
      ? Math.min(collectionHoldTarget, stableDualInputSeconds + elapsedSeconds)
      : 0;
    objectiveStates = [
      { element: objectiveCharge, complete: hasCollectedDual },
      { element: objectivePower, complete: hasBankedDualEnergy },
      { element: objectiveFlow, complete: stableDualInputSeconds >= collectionHoldTarget },
    ];
    holdSeconds = stableDualInputSeconds;
    holdTarget = collectionHoldTarget;
  }

  const completedCount = objectiveStates.filter(({ complete }) => complete).length;
  if (completedCount !== lastDisplayedObjectiveCount) {
    objectiveCount.textContent = `${completedCount} / 3 COMPLETE`;
    lastDisplayedObjectiveCount = completedCount;
  }

  const activeIndex = objectiveStates.findIndex(({ complete }) => !complete);
  objectiveStates.forEach(({ element, complete }, index) => {
    element.classList.toggle("is-complete", complete);
    element.classList.toggle("is-current", !complete && index === activeIndex);
    if (!complete && index === activeIndex) {
      element.setAttribute("aria-current", "step");
    } else {
      element.removeAttribute("aria-current");
    }
  });

  const displayedHoldSeconds = Math.floor(holdSeconds);
  if (isBeginnerStage && displayedHoldSeconds !== lastDisplayedFlowSeconds) {
    objectiveHoldProgress.textContent = `${displayedHoldSeconds} / ${holdTarget} SEC`;
    lastDisplayedFlowSeconds = displayedHoldSeconds;
  } else if (hasCollectionChallenge && displayedHoldSeconds !== lastDisplayedDualInputSeconds) {
    objectiveHoldProgress.textContent = `${displayedHoldSeconds} / ${holdTarget} SEC`;
    lastDisplayedDualInputSeconds = displayedHoldSeconds;
  }

  if (completedCount === objectiveStates.length) {
    isStageComplete = true;
    setGamePaused(true);
    stageCompleteKicker.textContent = `OPERATION ${activeLevel} // COMPLETE`;
    stageCompleteTitle.textContent = `${operationName} COMPLETE`;
    stageCompleteDescription.textContent = isCoreStage
      ? "The heliostat core is synchronized and the Last Light array is stable."
      : hasCollectionChallenge
        ? "Both solar receivers are synchronized and the Ashen Basin is stable."
        : "The furnace is stable and slag is flowing. The outer foundry is secure.";
    replayLevelButton.textContent = `REPLAY ${operationName}`;
    playSoundEffect("victory");
    stageCompleteDialog.showModal();
  }
}

powerToggle.addEventListener("click", () => {
  registerPlayerAction();
  if (isLoadActive) {
    isLoadActive = false;
  } else if (
    storedEnergy > 0 ||
    lastChargingCount * generationPerReceiver >= getFurnaceLoadRate()
  ) {
    isLoadActive = true;
  }

  powerToggle.textContent = isLoadActive ? "SHED FURNACE LOAD" : "POWER FURNACE";
  powerToggle.setAttribute("aria-pressed", String(isLoadActive));
});

stageCompleteDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
});

replayLevelButton.addEventListener("click", () => {
  window.location.reload();
});

function setMirrorAngle(nextAngle) {
  mirrorAngle = clamp(nextAngle, -35, 35);

  mirrorAngleInput.value = String(Math.round(mirrorAngle));
  mirrorAngleReadout.value = `${Math.round(mirrorAngle)}°`;
  mirrorAngleReadout.textContent = `${Math.round(mirrorAngle)}°`;
  updateSunlight();
}

function updateControlReadout() {
  if (isGamePaused) {
    collectorState.textContent = "HOLDING";
    collectorToggle.textContent = "GAME PAUSED";
    collectorToggle.setAttribute(
      "aria-label",
      "Collector movement paused with the game",
    );
    return;
  }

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
  collectorVelocity = 0;
  heldSteeringKeys.clear();
  isManual = true;
  isPaused = false;
  foundry.classList.remove("collector-paused");
  foundry.classList.add("collector-manual");
  applyPosition();
  updateControlReadout();
}

function setManualPosition(nextPosition) {
  enterManualMode();
  collectorVelocity = 0;
  const hitRail = nextPosition < 0 || nextPosition > 1;
  position = clamp(nextPosition, 0, 1);
  if (hitRail) {
    showRailImpact();
  }
  applyPosition();
}

function showRailImpact() {
  railImpactSeconds = railImpactDuration;
  collectorState.textContent = "RAIL IMPACT";
  const now = performance.now();
  if (now - lastRailEffectTime < 280) {
    return;
  }

  lastRailEffectTime = now;
  const scene = isMobileLayout() ? mobileScene : desktopScene;
  const configuration = lightingScenes.find((item) => item.scene === scene);
  const collectorSelector = isMobileLayout()
    ? ".mobile-collector-traveler"
    : ".collector-traveler";
  const collector = scene.querySelector(collectorSelector);
  const range = isMobileLayout() ? mobileRange : desktopRange;
  const collectorX =
    configuration.mirror.x +
    range.min +
    position * (range.max - range.min);
  spawnParticleBurst(
    scene,
    collectorX,
    configuration.collectorRailY,
    "#ff796d",
    12,
    27,
  );
  playSoundEffect("impact");
}

function updateCollectorPhysics(elapsedSeconds) {
  railImpactSeconds = Math.max(0, railImpactSeconds - elapsedSeconds);

  if (isManual && !isDragging && elapsedSeconds > 0) {
    const steeringDirection =
      Number(heldSteeringKeys.has("d") || heldSteeringKeys.has("arrowright")) -
      Number(heldSteeringKeys.has("a") || heldSteeringKeys.has("arrowleft"));

    if (
      (position <= 0 && steeringDirection < 0) ||
      (position >= 1 && steeringDirection > 0)
    ) {
      collectorVelocity = 0;
    } else if (steeringDirection !== 0) {
      collectorVelocity = clamp(
        collectorVelocity + steeringDirection * collectorAcceleration * elapsedSeconds,
        -collectorMaximumSpeed,
        collectorMaximumSpeed,
      );
    } else {
      const speedLoss = collectorFriction * elapsedSeconds;
      collectorVelocity =
        Math.sign(collectorVelocity) *
        Math.max(0, Math.abs(collectorVelocity) - speedLoss);
    }

    const nextPosition = position + collectorVelocity * elapsedSeconds;
    if (nextPosition < 0) {
      position = 0;
      collectorVelocity = Math.abs(collectorVelocity) * railRestitution;
      showRailImpact();
    } else if (nextPosition > 1) {
      position = 1;
      collectorVelocity = -Math.abs(collectorVelocity) * railRestitution;
      showRailImpact();
    } else {
      position = nextPosition;
    }

    applyPosition(false);
  }

  foundry.classList.toggle("rail-impact", railImpactSeconds > 0);
  if (railImpactSeconds > 0) {
    collectorState.textContent = "RAIL IMPACT";
  } else if (collectorState.textContent === "RAIL IMPACT") {
    updateControlReadout();
  }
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

mirrorAngleInput.addEventListener("change", registerPlayerAction);

[desktopScene, mobileScene].forEach((scene) => {
  scene.addEventListener("pointerdown", (event) => {
    if (isGamePaused || isStageComplete) {
      return;
    }

    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }

    isDragging = true;
    registerPlayerAction();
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

  if (isStageComplete) {
    return;
  }

  if (event.key === "Escape" && !isGamePaused) {
    event.preventDefault();
    setGamePaused(true);
    return;
  }

  if (event.key.toLowerCase() === "p") {
    event.preventDefault();
    setGamePaused(!isGamePaused);
    return;
  }

  if (isGamePaused) {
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
  if (!event.repeat) {
    registerPlayerAction();
  }
  if (direction !== 0) {
    enterManualMode();
    heldSteeringKeys.add(event.key.toLowerCase());
  }
  if (tiltDirection !== 0) {
    setMirrorAngle(mirrorAngle + tiltDirection * 2);
  }
});

window.addEventListener("keyup", (event) => {
  heldSteeringKeys.delete(event.key.toLowerCase());
});

window.addEventListener("blur", () => {
  heldSteeringKeys.clear();
});

collectorToggle.addEventListener("click", () => {
  registerPlayerAction();
  if (isManual) {
    collectorVelocity = 0;
    heldSteeringKeys.clear();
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

setMirrorAngle(isBeginnerStage && !isMobileLayout() ? -19 : 0);
function animateSunlight(timestamp) {
  if (isGamePaused || isStageComplete) {
    lastFrameTime = timestamp;
    window.requestAnimationFrame(animateSunlight);
    return;
  }

  const elapsedSeconds = lastFrameTime === 0
    ? 0
    : clamp((timestamp - lastFrameTime) / 1000, 0, 0.1);
  lastFrameTime = timestamp;
  updateCollectorPhysics(elapsedSeconds);
  const sceneStates = updateSunlight();
  updateCoreArcHazard(elapsedSeconds);
  updateCollectedEnergy(sceneStates, elapsedSeconds);
  updateSlagSystem(elapsedSeconds);
  updateStageObjectives(elapsedSeconds, lastChargingCount);
  window.requestAnimationFrame(animateSunlight);
}

window.requestAnimationFrame(animateSunlight);
