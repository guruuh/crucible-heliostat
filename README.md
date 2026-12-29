# Crucible Heliostat

Phases 2–7 build a futuristic industrial main menu and a detailed, animated 2D
foundry environment with keyboard and mouse controls, a reactive sunlight
system, and moving energy collectors. The project uses plain HTML, CSS,
JavaScript, and inline SVG, with no build step or package dependencies.

The main menu includes selectable levels, instructions, credits, and optional
synthesized ambient audio with volume control. Starting a game enters the
foundry, where the collector moves on autopilot until controlled with A/D,
the arrow keys, or mouse click-and-drag. W/S, the up/down arrows, vertical
mouse dragging, and the mirror-angle slider rotate the reflector array. The
sunbeam tracks the collector, reflects from its mirrors, and moves its impact
point as the mirror angle changes. Three moving receivers charge the array
when the reflected beam reaches them. The HUD can return the collector to
autopilot and shows collected energy.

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
