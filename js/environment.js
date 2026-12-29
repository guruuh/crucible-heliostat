"use strict";

const foundry = document.querySelector("#foundry");
const collectorToggle = document.querySelector("#collector-toggle");
const collectorState = document.querySelector("#collector-state");
const mirrorAngleInput = document.querySelector("#mirror-angle");
const mirrorAngleReadout = document.querySelector("#mirror-angle-value");
const desktopScene = document.querySelector(".foundry-art:not(.foundry-art-mobile)");
const mobileScene = document.querySelector(".foundry-art-mobile");
const operationNames = {
  "01": "IGNITION",
  "02": "BLACK GLASS",
  "03": "LAST LIGHT",
};

const requestedLevel = new URLSearchParams(window.location.search).get("level");
const operationName = operationNames[requestedLevel] || operationNames["01"];
const locationTitle = document.querySelector(".location-card h1");
const desktopRange = { min: -225, max: 250, left: 500, right: 1425 };
const mobileRange = { min: -72, max: 72, left: 32, right: 368 };
let isManual = false;
let isPaused = false;
let isDragging = false;
let position = 0.5;
let mirrorAngle = 0;
let dragStartY = 0;
let dragStartAngle = 0;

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
}

function setMirrorAngle(nextAngle) {
  mirrorAngle = clamp(nextAngle, -35, 35);
  const reflectedAngle = mirrorAngle * 2;

  desktopScene.querySelector(".collector-mirror")
    .setAttribute("transform", `rotate(${mirrorAngle} 973 238)`);
  desktopScene.querySelector(".collector-beam-angle")
    .setAttribute("transform", `rotate(${reflectedAngle} 973 238)`);
  mobileScene.querySelector(".mobile-collector-mirror")
    .setAttribute("transform", `rotate(${mirrorAngle} 203 347)`);
  mobileScene.querySelector(".mobile-collector-beam-angle")
    .setAttribute("transform", `rotate(${reflectedAngle} 203 347)`);

  mirrorAngleInput.value = String(Math.round(mirrorAngle));
  mirrorAngleReadout.value = `${Math.round(mirrorAngle)}°`;
  mirrorAngleReadout.textContent = `${Math.round(mirrorAngle)}°`;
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
