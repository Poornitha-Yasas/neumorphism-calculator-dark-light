# Neumorphism Calculator Dark & Light

> A soft-UI neumorphic calculator (SoftCalc) with dual light/dark themes, tactile pressed shadows, persistent calculation history, and full keyboard support.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)

---

## Overview

Neumorphism Calculator Dark & Light (`SoftCalc`) pairs sculpted soft-UI dual shadows and softly drifting ambient orbs with a crisp `JetBrains Mono` display. It automatically honors your system color scheme, lets you toggle cleanly between Light and Dark surfaces with no flash on reload, and stores recent calculations in a collapsible history strip.

## Features

- **System-Aware Dual Light & Dark Themes** — Uses `<meta name="color-scheme">` paired with CSS `:has()` selectors, pre-paint restoration from `localStorage` (`calc-color-scheme`), and cross-tab `storage` event syncing.
- **Tactile Neumorphic Surfaces** — Layered raised and inset soft shadows create physical depth across the topbar pill, recessed display, toggle track, and keypad buttons, including active operator highlighting and keyboard press animations.
- **Smart Precision Arithmetic** — Supports `+`, `−`, `×`, `÷`, context-aware `%` (percent of previous operand for `+`/`−`), `+/−` sign toggle, chained operations, repeated `=` evaluation, dynamic `AC`/`C` clearing, 12-digit precision rounding, and division-by-zero / overflow error handling.
- **Persistent Recent History Strip** — Collapsible panel displaying up to 5 saved calculations from `localStorage` (`calc-history`); clicking any entry loads its result straight back into the display, with a one-click `Clear` button.
- **Adaptive Readout & Accessibility** — Auto-scales display font size (`is-med` / `is-small`) and switches to scientific notation for extreme values (`>= 1e12` or `< 1e-8`), with `<output aria-live="polite">`, `role="switch"`, focus-visible rings, and `prefers-reduced-motion` support.

## Controls & Interactions

| Input / Control | Action |
| :--- | :--- |
| `0`–`9`, `.` (or `,`) | Enters digits or a decimal point (up to 12 digits) |
| `+`, `-`, `*` (`x`/`X`), `/` | Selects an arithmetic operator and chains any pending calculation |
| `%` | Computes percentage of the previous operand for `+`/`−`, otherwise divides current value by `100` |
| `+/−` button | Toggles the sign of the current number |
| `=` button / `Enter` key | Evaluates the current expression (or repeats the last operation) |
| Backspace button / `Backspace` key | Deletes the last digit (or resets a pending screen back to `0`) |
| `AC`/`C` button / `Escape`, `Delete`, `C` keys | Clears current input, expression, and operator state |
| Theme toggle switch (`#themeToggle`) | Switches between Light and Dark mode and persists overrides that differ from the OS preference |
| History toggle (`#historyToggle`) / `Clear` / entry click | Opens/closes the last 5 calculations, clears saved history, or reloads a past result |

## Project Structure

```text
neumorphism-calculator-dark-light/
├── index.html   # SoftCalc header, theme switch, display, history strip, and keypad
├── style.css    # Dual light/dark neumorphic tokens, shadows, ambient orbs, and responsive rules
├── script.js    # Theme syncing, arithmetic engine, localStorage history, and keyboard bindings
└── README.md    # Project documentation
```

## Getting Started

No build step or package installation required.

1. **Open directly**: Open `index.html` in any modern browser.
2. **Local server** (optional, from this folder):
   ```bash
   python -m http.server 8000
   ```
   Then open `http://localhost:8000`.

## Tech Stack

- **HTML5** — Semantic `<main>`/`<section>`, `<output aria-live="polite">`, accessible `role="switch"` toggle, and inline SVG icons
- **CSS3** — `:has()` + `color-scheme` theming, dual inset/outset neumorphic `box-shadow` stacks, ambient blurred orb keyframes, CSS Grid keypad, `tabular-nums`, and `prefers-reduced-motion` support
- **JavaScript (ES6+)** — `localStorage` persistence with cross-tab `storage` listener, `matchMedia` theme sync, precision arithmetic & number formatting, and full keyboard mapping
