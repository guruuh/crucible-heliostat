# Crucible Heliostat

Phases 2–13 build a futuristic industrial main menu and a detailed, animated 2D
foundry environment with keyboard and mouse controls, a reactive sunlight
system, moving energy collectors, and an energy-management loop. The project
uses plain HTML, CSS, JavaScript, and inline SVG, with no build step or package
dependencies.

The main menu includes selectable levels, instructions, credits, and optional
synthesized ambient audio with volume control. Starting a game enters the
foundry, where the collector moves on autopilot until controlled with A/D,
the arrow keys, or mouse click-and-drag. W/S, the up/down arrows, vertical
mouse dragging, and the mirror-angle slider rotate the reflector array. The
sunbeam tracks the collector, reflects from its mirrors, and moves its impact
point as the mirror angle changes. Three moving receivers charge the array
when the reflected beam reaches them. The HUD tracks the 100-unit energy bank,
solar input, and furnace power draw; the furnace load can be enabled or shed,
and automatically shuts off when its reserve cannot cover demand. The HUD can
also return the collector to autopilot.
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
