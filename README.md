<div align="center">

# 🚀 SAL-UNITECH

### Future-Ready 3D Creative & Technology Agency

[![Vercel Deployment](https://img.shields.io/badge/Vercel-Deployed-black?style=for-the-badge&logo=vercel)](https://sal-unitech-3d-agency.vercel.app)
[![Three.js](https://img.shields.io/badge/Three.js-r128-black?style=for-the-badge&logo=three.js)](https://threejs.org/)
[![WebGL](https://img.shields.io/badge/WebGL-3.0_Enabled-990000?style=for-the-badge&logo=webgl)](https://www.khronos.org/webgl/)
[![Vite](https://img.shields.io/badge/Vite-6.x-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)

<p align="center">
  <b>An immersive, next-generation digital experience powered by a procedural 3D particle engine morphing across 22,000+ WebGL particles.</b><br>
  🌐 <b>Live URL:</b> <a href="https://sal-unitech-3d-agency.vercel.app"><b>https://sal-unitech-3d-agency.vercel.app</b></a>
</p>

</div>

---

## 📽️ Live Demonstration & Video Showcase

Here is a live preview showing the preloader initialization, dynamic mouse particle physics, and scroll-triggered 3D model morphing:

<div align="center">
  <img src="./assets/demo.gif" alt="Sal-unitech Live Demo Animation" width="100%" style="border-radius: 12px; box-shadow: 0 10px 30px rgba(0, 240, 255, 0.2);" />
</div>

> 🎬 **High-Definition Video Recording:**
> A full HD MP4 recording of the live site is available in this repository:
> 👉 **[Watch / Download demo.mp4](./assets/demo.mp4)**

---

## 📸 Visual Walkthrough & Screenshots

### 1. Hero Section — 3D Particle Rocket & Orbit Field

Featuring 22,000 glowing particles configured into an angled orbital rocket with electric cyan thruster trails and interactive mouse rotation physics.

![01 Hero Section - 3D Particle Rocket](./screenshots/01-hero-rocket.png)

---

### 2. Agency Section — Morphing Satellite & Mission Narrative

As you scroll, the particle matrix smoothly interpolates into a deep-space communications satellite with solar array geometries.

![02 Agency Section - Satellite](./screenshots/02-agency-satellite.png)

---

### 3. Solutions & Interactive Capabilities

Glassmorphic cards detailing immersive digital solutions, spatial computing, AI interfaces, and brand acceleration.

![03 Solutions Grid](./screenshots/03-solutions-grid.png)

---

### 4. Technical Expertise — 3D Cosmic Particle Sphere

The particle system morphs into a pulsating cosmic sphere, highlighting technical proficiencies, latency metrics, and architecture.

![04 Expertise - Cosmic Sphere](./screenshots/04-expertise-sphere.png)

---

### 5. Creative Leadership & Team — 3D Astronaut

A procedural particle astronaut formation visualizing the creative technologists and architects behind the agency.

![05 Team - Astronaut Formation](./screenshots/05-team-astronaut.png)

---

### 6. Contact & Cosmic Vortex

An infinite gravitational particle vortex with an interactive project inquiry console.

![06 Contact - Cosmic Vortex](./screenshots/06-contact-vortex.png)

---

## ✨ Key Features

- **22,000+ Real-Time WebGL Particles**: High-performance Three.js particle system with custom radial glow textures, depth sorting, and additive blending.
- **5 Procedural 3D Formations**:
  1. 🚀 **Rocket** (Hero landing)
  2. 🛰️ **Satellite** (Agency & Solutions)
  3. 🌐 **Cosmic Sphere** (Technical Expertise)
  4. 👨‍🚀 **Astronaut** (Team & Vision)
  5. 🌀 **Gravitational Vortex** (Contact Console)
- **Fluid Morphing Physics**: Seamless mathematical interpolation between target geometries based on scroll depth or active navigation.
- **Interactive Mouse Physics**: Magnetic cursor tracking, interactive mouse drag rotation, and proximity particle repulsion.
- **Generative Cosmic Audio**: Built-in procedural ambient synthesizer using the native Web Audio API with zero external audio assets.
- **Futuristic UI Architecture**: Cyberpunk-inspired aesthetic featuring Syne, Space Grotesk, and Outfit typography, neon cyan and amber glow accents, and glassmorphic panels.
- **Multi-Language Support**: Interactive language switcher (English / Italian).

---

## 🛠️ Tech Stack

| Technology                                                                          | Purpose                                                          |
| :---------------------------------------------------------------------------------- | :--------------------------------------------------------------- |
| **[Three.js](https://threejs.org/)**                                                | WebGL 3D rendering, particle shaders, camera mathematics         |
| **[Vite](https://vitejs.dev/)**                                                     | High-performance build tool and local development environment    |
| **[Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)** | Real-time procedural ambient sound generator                     |
| **Vanilla JavaScript (ES6+)**                                                       | Modular logic, custom cursor, scroll observers, particle engines |
| **CSS3 / PostCSS**                                                                  | Cyberpunk design system, CSS variables, glassmorphism filters    |

---

## 🚀 Quick Start Guide

### Prerequisites

- [Node.js](https://nodejs.org/) (version 18+ recommended)
- [npm](https://www.npmjs.com/) (version 9+ recommended)

### 1. Clone the Repository

```bash
git clone https://github.com/Yuvansh-thx/sal-unitech-3d-agency.git
cd sal-unitech-3d-agency
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Launch Development Server

```bash
npm run dev
```

Open [http://localhost:5174/](http://localhost:5174/) in your browser to explore the 3D universe.

### 4. Build for Production

```bash
npm run build
npm run preview
```

---

## 📂 Project Structure

```
├── assets/
│   ├── demo.gif              # Animated demonstration for README preview
│   └── demo.mp4              # Full HD live video recording
├── screenshots/
│   ├── 01-hero-rocket.png        # Hero section with 3D rocket
│   ├── 02-agency-satellite.png   # Agency section with 3D satellite
│   ├── 03-solutions-grid.png     # Solutions interactive cards
│   ├── 04-expertise-sphere.png   # Technical expertise with cosmic sphere
│   ├── 05-team-astronaut.png     # Creative team with 3D astronaut
│   └── 06-contact-vortex.png     # Contact section with cosmic vortex
├── js/
│   ├── app.js                # App orchestration, cursor, navigation, modals
│   ├── audio.js              # Procedural Web Audio API sound synthesizer
│   ├── particles.js          # Three.js 22k particle system & 5 shape generators
│   └── three.min.js          # Three.js WebGL library
├── index.html                # Main application entry point & semantic markup
├── package.json              # Project scripts and dependencies
├── style.css                 # Cyberpunk futuristic glassmorphism styles
└── README.md                 # Project documentation & showcases
```

---

## 🕹️ Controls & Interactions

- **Mouse Move**: Move around the screen to distort and interact with the particle field.
- **Click & Drag**: Orbit and rotate the 3D formations in real-time.
- **Scroll**: Trigger smooth mathematical morphing between all 5 geometric models.
- **Audio Toggle**: Activate the ambient procedural audio generator in the header.
- **Language Switch**: Toggle between English and Italian text.

---

## 📄 License

This project is open-source and distributed under the [MIT License](LICENSE).
