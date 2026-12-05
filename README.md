# 🌴 Vice City 3D - GTA6 Recreation

A comprehensive 3D recreation of Vice City from GTA6, built with Three.js and running entirely in the browser.

## 🎮 [PLAY NOW](https://chaoyuzhang001.github.io/ciyuan2api-claude-fable5-1-demo/)

**Live Demo:** https://chaoyuzhang001.github.io/ciyuan2api-claude-fable5-1-demo/

## ✨ Features

- **Full 3D Open World** - Explore a procedurally generated Vice City inspired by Miami
- **Art Deco Architecture** - Pastel-colored buildings (pink, turquoise, yellow, cream)
- **Realistic Ocean** - Animated water with waves, reflections, and beach areas
- **Day/Night Cycle** - Dynamic lighting and sky changes
- **Player Controls** - Walk, run, jump, swim
- **Vehicles** - Drive cars and motorcycles with realistic physics
- **Third-Person Camera** - Smooth camera following with collision avoidance
- **HUD & Minimap** - Full game interface with health, wanted level, minimap
- **Post-Processing** - Bloom, color grading, film grain for that Vice City aesthetic

## 🎮 Controls

### On Foot
- **WASD** - Move
- **Shift** - Sprint
- **Space** - Jump
- **E** - Enter/Exit Vehicle
- **Mouse** - Look around

### In Vehicle
- **W/S** - Accelerate/Brake
- **A/D** - Steer
- **Space** - Handbrake
- **E** - Exit Vehicle

### Camera
- **Mouse Drag** - Rotate camera
- **Mouse Wheel** - Zoom

## 🚀 Quick Start

### Local Testing
```bash
cd vice-city-3d
chmod +x test-local.sh
./test-local.sh
```
Then open: http://localhost:8000

### Deploy to CDN

#### Option 1: Netlify Drop (Easiest - No CLI)
1. Go to https://app.netlify.com/drop
2. Drag the `public/` folder onto the page
3. Get instant live URL

#### Option 2: Vercel
```bash
npx vercel ./public --yes
```

#### Option 3: Cloudflare Pages
1. Go to https://pages.cloudflare.com
2. Create new project
3. Upload `public/` folder

#### Option 4: Manual Upload Script
```bash
./upload-to-cdn.sh
```

## 📁 Project Structure

```
vice-city-3d/
├── public/              # Browser-ready files
│   ├── index.html      # Main entry point
│   ├── style.css       # UI styling
│   └── game.js         # Complete game code
├── src/                # Source modules (reference)
│   ├── engine/         # Rendering, physics, camera
│   ├── world/          # City, ocean, sky, props
│   ├── game/           # Player, vehicles, input
│   └── ui/             # HUD, minimap
└── assets/             # Textures, models, audio

## 🛠 Technical Details

- **Renderer**: Three.js WebGL
- **Physics**: Cannon.js (integrated)
- **Performance**: Instanced rendering, LOD system
- **Target**: Modern browsers (Chrome, Firefox, Safari, Edge)

## 🌐 Live Demo

After deployment, your game will be accessible at the CDN URL provided.

## 📝 Notes

- First load may take 10-20 seconds as assets initialize
- Best performance on desktop with dedicated GPU
- Mobile support included with touch controls
- No backend required - runs entirely client-side

## 🎨 Vice City Aesthetic

The game captures the iconic Vice City atmosphere:
- Warm, saturated colors
- Miami Art Deco architecture
- Ocean Drive waterfront
- Neon-lit nights
- Palm trees and tropical environment
- 1980s inspired visual style

## 📄 License

Built for educational and entertainment purposes.

---

**Enjoy exploring Vice City! 🌴☀️🏖**
