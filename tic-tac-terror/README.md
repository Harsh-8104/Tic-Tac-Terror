# 🏴‍☠️☣️ Tic-Tac-Terror

A dual-themed Tic-Tac-Toe experience inspired by **One Piece** and **Resident Evil**.

---

## 🚀 How to Run Locally

### Option 1 — Open directly in browser
Just open `index.html` in any modern browser (Chrome, Firefox, Safari, Edge).

> ⚠️ Note: Audio requires a user interaction before it works (browser security). Click anything first.

### Option 2 — Local dev server (recommended)
If you have Node.js installed:

```bash
npx serve .
```

Or with Python:
```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.

---

## 📁 Project Structure

```
tic-tac-terror/
├── index.html          # Home page
├── game.html           # Game page
├── about.html          # About page
├── css/
│   └── styles.css      # All styles + both themes
├── js/
│   ├── theme.js        # Theme toggle, particles, localStorage
│   ├── ai.js           # Medium-difficulty AI (Win > Block > Strategy)
│   ├── game.js         # Full game logic, scoreboard, sounds, animations
│   └── home.js         # Home page interactions
└── README.md
```

---

## 🎮 Features

| Feature | Details |
|---|---|
| **Two Themes** | One Piece (ocean blue + gold) / Resident Evil (black + blood red) |
| **Game Modes** | Player vs Player, Player vs AI |
| **AI Difficulty** | Medium: blocks wins, attacks, prefers center/corners |
| **Scoreboard** | X wins, O wins, Draws — persisted via localStorage |
| **Sound Effects** | Web Audio API — pirate sounds or horror sounds per theme |
| **Animations** | Cell pop, win line draw, logo spin, particle float |
| **Responsive** | Desktop, tablet, mobile |

---

## 🌐 Deployment

### Deploy to Netlify

1. Go to [netlify.com](https://netlify.com) and log in / sign up
2. Click **"Add new site"** → **"Deploy manually"**
3. Drag and drop the entire `tic-tac-terror/` folder into the upload zone
4. Netlify will give you a live URL instantly (e.g. `https://tic-tac-terror-xyz.netlify.app`)

**OR via Netlify CLI:**
```bash
npm install -g netlify-cli
netlify deploy --dir . --prod
```

---

### Deploy to Vercel

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. From inside the project folder:
```bash
vercel
```

3. Follow the prompts — Vercel auto-detects a static site.
4. Your site will be live at `https://tic-tac-terror.vercel.app` (or similar).

---

### Deploy to GitHub Pages

1. Push the project folder to a GitHub repository
2. Go to **Settings → Pages**
3. Set source to **main branch / root**
4. Your site will be at `https://yourusername.github.io/tic-tac-terror/`

---

## 🛠️ Technologies

- **HTML5** — semantic structure
- **CSS3** — CSS variables, Grid, Flexbox, keyframe animations
- **Vanilla JavaScript** — zero dependencies
- **Web Audio API** — synthesized sound effects (no audio files needed)
- **localStorage** — score and theme persistence

---

## 🎨 Themes

### One Piece Mode (Light)
- Palette: deep ocean blue, gold, white
- X = ⚓ Marine  |  O = 🌊 Straw Hat
- Pirate-style UI, treasure accent colors

### Resident Evil Mode (Dark)
- Palette: pitch black, blood red, dark crimson
- X = 🧟 Zombie  |  O = 🔫 Gun
- Horror atmosphere, red glow effects

Toggle anytime with the 🏴‍☠️/☣️ button (top right). Also click the logo on the home page.

---

Built with 💀 by Ghost
