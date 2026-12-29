# Crucible Heliostat

Phases 2–19 build a futuristic industrial main menu and a detailed, animated 2D
foundry environment with keyboard and mouse controls, a reactive sunlight
system, moving energy collectors, and an energy-management loop. The project
uses plain HTML, CSS, JavaScript, and inline SVG, with no build step or package
dependencies.

The main menu includes selectable levels, instructions, credits, and optional
synthesized ambient audio with volume control. Starting a game enters the
foundry in a ready pause state. Start/resume and pause controls stop or continue
the simulation; press P to toggle pause/resume or Escape to pause, and reset reloads the
selected level. Once started, the
collector moves on autopilot until controlled with A/D,
the arrow keys, or mouse click-and-drag. W/S, the up/down arrows, vertical
mouse dragging, and the mirror-angle slider rotate the reflector array. The
sunbeam tracks the collector, reflects from its mirrors, and moves its impact
point as the mirror angle changes. Three moving receivers charge the array
when the reflected beam reaches them. The HUD tracks the 100-unit energy bank,
solar input, and furnace power draw; the furnace load can be enabled or shed,
and automatically shuts off when its reserve cannot cover demand. The HUD can
also return the collector to autopilot.
Holding A/D or the left/right arrows accelerates manual collector movement;
releasing the keys lets it coast to a stop. The rail ends clamp and rebound the
collector with a visible impact cue, while mouse dragging remains direct.
Receiver locks, rail impacts, and core-arc surges emit animated particle bursts
with optional synthesized sound; stage completion also plays a short victory
cue. Sound effects are opt-in through the gameplay SFX toggle, and particles
respect the system reduced-motion preference.
Receiver rails now show independently moving chain treads and spinning drive
rollers in both desktop and portrait scenes.
Every five discrete player actions, gravity rotates clockwise by 90 degrees;
the HUD shows the current direction and action count, and foundry sparks drift
with the updated field.
Slag cools while the furnace is idle, warning before it solidifies and blocks
the channel. Restoring furnace power reheats the flow and clears the blockage.
Level 01, IGNITION, is tuned as a beginner stage with startup energy, a
pre-aligned desktop mirror, lower furnace demand, stronger receiver output, and
slower slag cooling. Its briefing guides players through collecting energy and
keeping the slag flowing; other levels retain their existing balance.
Its three objectives are to bank 50 energy units, power the furnace, and
maintain flowing slag for 15 seconds. Completing all three opens a victory
dialog with replay and command-deck options.
Level 02, BLACK GLASS, adds a dual-collection challenge: align two receivers
simultaneously, bank 60 energy units, then keep the powered furnace supplied by
both receivers for 12 seconds. Its objective tracker and completion dialog are
specific to the selected operation; Level 01 keeps its original objectives.
Level 03, LAST LIGHT, raises the bank target to 70 units and requires a
15-second powered dual-input hold, with its own core briefing and completion
dialog. A repeating core-arc hazard gives a four-second warning before adding
4 U/s to the furnace load for five seconds; the receiver tracks flash during
the surge. Keep an energy reserve to prevent the extra draw from shedding
furnace power and interrupting the hold.

## Project structure

```text
.
├── index.html
├── environment.html
├── README.md
├── assets/
│   ├── icons/
│   └── images/
├── css/
│   ├── environment.css
│   └── style.css
└── js/
    ├── environment.js
    └── script.js
```

## Run locally

Open `index.html` in a browser. For a local development server, run this
command from the project folder:

```powershell
python -m http.server 8000
```

Then visit <http://localhost:8000>.
