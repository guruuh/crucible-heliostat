# Crucible Heliostat

Phase 2 builds a futuristic industrial main menu on the project's static web
foundation. It uses plain HTML, CSS, and JavaScript, with no build step or
package dependencies.

The menu includes an animated background, start-game briefing, selectable
levels, instructions, credits, and optional synthesized ambient audio with
volume control.

## Project structure

```text
.
├── index.html
├── README.md
├── assets/
│   ├── icons/
│   └── images/
├── css/
│   └── style.css
└── js/
    └── script.js
```

## Run locally

Open `index.html` in a browser. For a local development server, run this
command from the project folder:

```powershell
python -m http.server 8000
```

Then visit <http://localhost:8000>.
