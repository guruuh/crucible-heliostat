"use strict";

const dialogs = {
  levels: document.querySelector("#levels-dialog"),
  instructions: document.querySelector("#instructions-dialog"),
  credits: document.querySelector("#credits-dialog"),
  launch: document.querySelector("#launch-dialog"),
};

const currentYear = document.querySelector("#current-year");
const selectedLevelReadout = document.querySelector("#selected-level");
const launchLevelReadout = document.querySelector("#launch-level");
const levelSelectionStatus = document.querySelector("#level-selection-status");
const levelOptions = [...document.querySelectorAll(".level-option")];
const soundToggle = document.querySelector("#sound-toggle");
const soundState = document.querySelector("#sound-state");
const volumeControl = document.querySelector("#volume-control");
const volumeOutput = document.querySelector("#volume-output");

let selectedLevel = levelOptions[0];
let pendingLevel = selectedLevel;
let audioContext;
let ambienceGain;
let isSoundEnabled = false;

function openDialog(dialog) {
  if (dialog && !dialog.open) {
    dialog.showModal();
  }
}

document.querySelector("#start-button").addEventListener("click", () => {
  launchLevelReadout.textContent = `${selectedLevel.dataset.level} — ${selectedLevel.dataset.name}`;
  openDialog(dialogs.launch);
});

document.querySelector("#levels-button").addEventListener("click", () => {
  pendingLevel = selectedLevel;
  updateLevelSelection();
  openDialog(dialogs.levels);
});

document.querySelector("#instructions-button").addEventListener("click", () => {
  openDialog(dialogs.instructions);
});

document.querySelector("#credits-button").addEventListener("click", () => {
  openDialog(dialogs.credits);
});

document.querySelectorAll(".dialog-close").forEach((button) => {
  button.addEventListener("click", () => button.closest("dialog").close());
});

function updateLevelSelection() {
  levelOptions.forEach((option) => {
    const isSelected = option === pendingLevel;
    option.classList.toggle("is-selected", isSelected);
    option.setAttribute("aria-pressed", String(isSelected));
    option.querySelector(".level-check").textContent = isSelected ? "●" : "○";
  });
  levelSelectionStatus.textContent =
    `DEPLOYMENT SET: ${pendingLevel.dataset.level} — ${pendingLevel.dataset.name}`;
}

levelOptions.forEach((option) => {
  option.addEventListener("click", () => {
    pendingLevel = option;
    updateLevelSelection();
  });
});

document.querySelector("#confirm-level").addEventListener("click", () => {
  selectedLevel = pendingLevel;
  selectedLevelReadout.textContent =
    `${selectedLevel.dataset.level} — ${selectedLevel.dataset.name}`;
  dialogs.levels.close();
});

function updateSoundReadout() {
  const volume = Number(volumeControl.value);
  volumeOutput.value = `${volume}%`;
  volumeOutput.textContent = `${volume}%`;

  const state = isSoundEnabled ? (volume === 0 ? "MUTED" : "ON") : "OFF";
  soundState.textContent = state;
  soundToggle.setAttribute("aria-pressed", String(isSoundEnabled));
  soundToggle.setAttribute(
    "aria-label",
    isSoundEnabled ? "Turn ambient sound off" : "Turn ambient sound on",
  );

  if (ambienceGain && audioContext) {
    ambienceGain.gain.setTargetAtTime(
      (volume / 100) * 0.035,
      audioContext.currentTime,
      0.12,
    );
  }
}

function createAmbientAudio() {
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) {
    throw new Error("This browser does not support ambient audio.");
  }

  audioContext = new AudioContextConstructor();
  ambienceGain = audioContext.createGain();
  ambienceGain.gain.value = 0;
  ambienceGain.connect(audioContext.destination);

  [
    { frequency: 55, volume: 0.2 },
    { frequency: 82.4, volume: 0.08 },
  ].forEach(({ frequency, volume }) => {
    const oscillator = audioContext.createOscillator();
    const oscillatorGain = audioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    oscillatorGain.gain.value = volume;
    oscillator.connect(oscillatorGain);
    oscillatorGain.connect(ambienceGain);
    oscillator.start();
  });
}

soundToggle.addEventListener("click", async () => {
  try {
    if (isSoundEnabled) {
      await audioContext.suspend();
      isSoundEnabled = false;
    } else {
      if (!audioContext) {
        createAmbientAudio();
      }
      await audioContext.resume();
      isSoundEnabled = true;
    }
    soundToggle.removeAttribute("title");
    updateSoundReadout();
  } catch (error) {
    isSoundEnabled = false;
    soundState.textContent = "ERROR";
    soundToggle.setAttribute("aria-pressed", "false");
    soundToggle.setAttribute("aria-label", "Ambient sound unavailable");
    soundToggle.title = `Ambient audio could not start: ${error.message}`;
  }
});

volumeControl.addEventListener("input", updateSoundReadout);
updateSoundReadout();

if (currentYear) {
  currentYear.textContent = String(new Date().getFullYear());
}
