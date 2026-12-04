# 🌌 Master Patterns — CS Pattern Learning & Interactive Visualizer

> An aesthetic, interactive educational web platform designed to help Computer Science students and interview candidates master nested loops, pattern printing, dynamic symbol customization, and multi-language implementations visually.

🔗 **Live Website**: [https://master-patterns.vercel.app/](https://master-patterns.vercel.app/)  
🎥 **Product Video**: [Watch on Google Drive](https://drive.google.com/file/d/1mU8Hh9iPweJ85pVpNEeHj-cuLJSV2lPF/view?usp=sharing)  
👨‍💻 **Developer**: [Asifur Rahaman](https://asifur-rahaman-portfolio.vercel.app/)

---

## 🎬 Product Showcase Video

[![Master Patterns Product Showcase Video](public/product-showcase.jpg)](https://drive.google.com/file/d/1mU8Hh9iPweJ85pVpNEeHj-cuLJSV2lPF/view?usp=sharing)

> 📹 **[Watch the Full HD Walkthrough on Google Drive](https://drive.google.com/file/d/1mU8Hh9iPweJ85pVpNEeHj-cuLJSV2lPF/view?usp=sharing)**  
> Experience the full feature tour: 27 DSA patterns, live row/spacing/symbol controls, in-browser Python WASM & JS sandboxes, and multi-language exports.

---

## ✨ Features

- 🎯 **Comprehensive 27-Pattern Library**: 
  - Extensive catalog of classic CS and placement interview patterns across **Star**, **Pyramid**, **Number**, **Character**, and **Advanced Matrix** categories.
  - Includes university staples and DSA interview favorites: Right-Angled Pyramids, Inverted Pyramids, Diamonds, Floyd's Triangle, Pascal's Triangle, Palindromic Pyramids, **Binary (0-1) Triangle**, **Number Crown / Bridge**, **Concentric Number Squares (Striver #22)**, **Reverse Alphabet Triangle**, **Hollow Diamonds**, **Heart Shape Patterns**, and the seasonal **❄️ Winter Special Snowflake**.
  - Search and filter by category or pattern ID (`ast_001`, `num_007`, `chr_004`, etc.).

- 🎛️ **Interactive Pattern Lab**:
  - **Dynamic Controls**: `Increase Rows (+)`, `Decrease Rows (-)`, `Increase Space (+)`, and `Decrease Space (-)`.
  - **Direct Numeric Input & Range Slider**: Fine-tune row count on the fly.
  - **"Change Your Symbol"**: Real-time symbol replacement (swap `*` for `❄`, `%`, `@`, `#`, emoji `🐱`, or multi-character tokens) with quick symbol chips and alignment math.

- 💻 **Multi-Language Code Generators & Line-by-Line Breakdown**:
  - Production-ready, runnable source code in **C**, **C++**, **Java**, **Python**, and **JavaScript** with full `#include` headers, classes, and `main()` routines.
  - **Clickable Line Explanations**: Click any line of code to see an instant educational breakdown explaining *how* that exact line connects to outer loops, inner spaces, character printing, or line breaks.

- ⚡ **Live In-Browser Code Playground (Dual JavaScript & Python WASM Sandbox)**:
  - **"Edit & Run" Mode**: Switch from read-only explanation mode into a live in-browser code editor supporting dual-language execution:
    - **🐍 Python 3.12 (Pyodide WebAssembly)**: Client-side Python runtime compiled to WebAssembly running in an isolated background Web Worker with a **4.0-second infinite loop watchdog timer** and zero backend servers.
    - **🟨 JavaScript Sandbox**: Runs in a background Web Worker with a **1.5-second watchdog timer** for instant scripting.
  - **Integrated Console Output**: Real-time terminal output capturing `stdout`, `print()` statements (including dynamic `end=""` spacing), `console.log()` results, execution timing benchmarks (e.g. `⚡ 14ms`), and formatted syntax/runtime error badges.
  - **Developer-Friendly Editor**: Synchronized line numbers gutter, smart <kbd>Tab</kbd> key indentation (4 spaces for Python PEP 8, 2 spaces for JS), and <kbd>Ctrl</kbd> + <kbd>Enter</kbd> (or <kbd>Cmd</kbd> + <kbd>Enter</kbd>) to run instantly.
  - **Reset to Default**: One-click restore to original pattern code for the active sandbox language.

- 💾 **One-Click Code File Downloader**:
  - Download runnable code directly to your local computer:
    - **C**: `pattern_<id>.c`
    - **C++**: `pattern_<id>.cpp`
    - **Java**: `BinaryTriangle.java`, `HeartPattern.java`, etc. (intelligently matched to the declared public class name).
    - **Python**: `pattern_<id>.py` (exports custom playground edits when in Python playground mode).
    - **JavaScript**: `pattern_<id>.js` (exports custom playground edits when in JavaScript playground mode).

- 🎞️ **Step-by-Step Execution Visualizer**:
  - Interactive playback controls (Play, Pause, Step Forward, Step Back, Reset) and execution scrubber to watch nested loops print row-by-row with explanatory captions.

- 📬 **Community Feedback & Error Reporting**:
  - Integrated `/report` page powered by Web3Forms for submitting bug reports, broken pattern notices, or new pattern suggestions with auto-generated pattern IDs and tracking.

- 🗺️ **Platform Sitemap & Agentic Discovery**:
  - Interactive `/sitemap` navigation page.
  - Machine-readable `llms.txt` and ARD (`ai-catalog.json`) integration for AI agents and LLM crawlers.

- 🔊 **Tactile UI Sound Engine (`uisfx`)**:
  - Interactive audio feedback system powered by the Web Audio API with zero external audio assets.
  - **3 Audio Themes**: Switch between **Sci-Fi** (default FM harmonics), **Glass** (crisp acoustic resonance), and **Minimal** (subtle mechanical clicks) by right-clicking the sound button in the navbar.
  - **Comprehensive Interactive Cues**: Audio feedback on button clicks, card selections, symbol chips, code execution, download actions, theme switches, and interactive hover effects.
  - **Browser Policy & SSR Compliant**: 100% Chrome Autoplay compliant with gesture-unlocked audio contexts, mute state persistence in `localStorage`, and fine pointer detection.

- 💎 **Brand Identity & Custom Favicon System**:
  - Custom vector SVG favicon (`favicon.svg`) featuring the signature cyan-indigo-purple brand squircle and 3-tier CS pattern layers.
  - High-resolution Apple Touch Icon ($180\times180\text{px}$) for iOS/Android home screens and $32\times32\text{px}$ raster fallback.
  - Dynamic mobile browser `<meta name="theme-color">` syncing across Dark (`#0f172a`), Light (`#f5f7fc`), and Winter (`#071324`) themes.

- 🌙 **3 Themes, Animated Winter Mode & Responsive Navigation**:
  - **Dark Mode**, **Hazy Bluish-Pink Light Theme**, and **❄️ Winter Mode** (arctic frost palette, frosted glass highlights, and a fullscreen animated 60fps snowfall canvas with pre-rendered ice crystal sprites, pointer wind reactivity, tab-visibility pause, and zero idle CPU overhead).
  - **Responsive Navbar Switcher**: Segmented 3-theme pill switcher (`🌙 Dark` | `☀️ Light` | `❄️ Winter`) that automatically adapts into a 2-row layout on mobile/tablet so theme and sound controls never clip off-screen, persisted via `localStorage` (`master-patterns-theme`).
  - **Self-Hosted Privacy-First Fonts**: Compact Latin WOFF2 subsets (`Poppins`, `Inter`, `Fira Code`) served directly from `/fonts/` with `<link rel="preload">` and immutable edge caching — zero third-party font tracking requests.

---

## 🛠️ Tech Stack

- **Framework**: React 19 + Vite 8
- **In-Browser Code Runtimes**: Isolated Web Workers + **Pyodide WebAssembly (Python 3.12)** with infinite-loop timeout watchdogs
- **Canvas & Graphics**: HTML5 2D Canvas (`WinterSnowfall` offscreen crystal/bokeh sprite engine)
- **Audio Engine**: Web Audio API via `uisfx` (procedural synthesized sound packs)
- **Styling**: Vanilla CSS Design System with CSS Custom Properties, Glassmorphism, and Responsive Flexbox/Grid
- **Icons**: Lucide React & Custom Brand Vector Favicon
- **Typography**: Self-hosted Latin WOFF2 (`Poppins`, `Inter`, `Fira Code`)
- **Testing & Quality**: Node.js Test Runner (`node --test`), Oxlint
- **Deployment & Caching**: Vercel Single-Page App (SPA) with rewrite routing & immutable asset caching (`vercel.json`)

---

## 📂 Project Structure

```text
pattern_program/
├── public/
│   ├── fonts/                 # Self-hosted Latin WOFF2 font files (Fira Code, Inter, Poppins)
│   ├── .well-known/           # Agentic Resource Discovery (ai-catalog.json, ard.json)
│   ├── pyodideWorker.js       # Isolated Web Worker running Python 3.12 via Pyodide WASM
│   ├── favicon.svg / .png     # Custom brand vector favicon & Apple Touch Icon
│   ├── llms.txt               # Structured markdown index for LLMs & AI crawlers
│   └── product-showcase.jpg   # HD video preview poster
├── src/
│   ├── components/
│   │   ├── CodeViewer.jsx     # 5-language code viewer, line explanations & dual JS/Python sandbox
│   │   ├── Navbar.jsx         # Responsive header with 3-theme switcher & sound toggle
│   │   ├── PatternCard.jsx    # Gallery cards with live previews & Winter Special badges
│   │   ├── PatternControls.jsx# Row, spacing, and quick/custom symbol controls
│   │   ├── PatternGallery.jsx # Search & category filtering across 27 patterns
│   │   ├── PatternLab.jsx     # Interactive lab workspace
│   │   ├── PatternOutput.jsx  # Live visual monospace canvas with zoom & copy
│   │   ├── ReportForm.jsx     # Web3Forms bug & pattern suggestion form
│   │   ├── SitemapPage.jsx    # Platform sitemap & pattern collection index
│   │   ├── StepVisualizer.jsx # Row-by-row step playback & scrubber
│   │   └── WinterSnowfall.jsx # 60fps offscreen-sprite snowfall canvas for Winter Mode
│   ├── data/
│   │   ├── codeGenerators.js  # Multi-language code + line-by-line explanation generators
│   │   └── patterns.js        # 27 pattern definitions, output math, & step data
│   └── services/
│       ├── pythonRunner.js    # Pyodide worker lifecycle & 4.0s infinite-loop watchdog
│       └── sound.js           # Web Audio API tactile sound engine (Sci-Fi, Glass, Minimal)
├── index.html                 # Entry HTML with font preloads & OpenGraph metadata
├── README.md                  # Project documentation
└── vercel.json                # SPA rewrites & immutable edge caching headers
```

---

## 🚀 Quick Start

1. **Clone the repository**:
   ```bash
   git clone https://github.com/YOUR_USERNAME/master-patterns.git
   cd master-patterns
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run the local development server**:
   ```bash
   npm run dev
   ```

4. **Run unit tests**:
   ```bash
   npm test
   ```

5. **Run code quality checks (linter)**:
   ```bash
   npm run lint
   ```

6. **Build for production**:
   ```bash
   npm run build
   ```

---

## 📜 License

MIT License. Free to use for students, teachers, and developers worldwide!
