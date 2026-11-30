/**
 * Sal-unitech - 3D WebGL Particle System
 * Built with Three.js
 * Featuring procedural 3D particle models: Rocket, Satellite, Cosmic Sphere, Astronaut, Vortex
 */

class ParticleEngine {
  constructor(canvasContainer) {
    this.container = canvasContainer;
    this.count = 22000;
    this.currentShapeIndex = 0;
    this.targetShapeIndex = 0;
    this.morphProgress = 1.0;
    this.morphSpeed = 0.035;

    // Mouse and interaction state
    this.mouse = { x: 0, y: 0, targetX: 0, targetY: 0, worldX: 0, worldY: 0 };
    this.isDragging = false;
    this.dragStart = { x: 0, y: 0 };
    this.rotation = { x: 0.1, y: -0.2, targetX: 0.1, targetY: -0.2 };
    this.autoRotateSpeed = 0.002;
    this.dampening = 0.05;

    this.initThree();
    this.generateAllShapes();
    this.createParticleSystem();
    this.createBackgroundStarfield();
    this.initEvents();
    this.animate();
  }

  initThree() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x060609, 0.0018);

    this.camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      1,
      2000
    );
    this.camera.position.z = 180;
    this.camera.position.y = 0;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;

    this.container.appendChild(this.renderer.domElement);
  }

  // Create a soft glowing circular particle texture
  createParticleTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');

    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.2, 'rgba(240, 245, 255, 0.9)');
    gradient.addColorStop(0.45, 'rgba(120, 180, 255, 0.4)');
    gradient.addColorStop(0.8, 'rgba(80, 140, 255, 0.1)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(32, 32, 32, 0, Math.PI * 2);
    ctx.fill();

    const texture = new THREE.CanvasTexture(canvas);
    return texture;
  }

  // Generate 3D procedural geometries for all 5 modes
  generateAllShapes() {
    this.shapes = [
      this.generateRocket(),
      this.generateSatellite(),
      this.generateSphere(),
      this.generateAstronaut(),
      this.generateVortex()
    ];
  }

  /**
   * 1. 3D ROCKET (Hero section)
   * As seen in the reference video:
   * Angled rocket with golden amber body, glowing electric cyan dome/cockpit, and fiery particle thrusters.
   */
  generateRocket() {
    const positions = new Float32Array(this.count * 3);
    const colors = new Float32Array(this.count * 3);

    // Color definitions
    const colorGold = new THREE.Color(0xffaa22);
    const colorAmber = new THREE.Color(0xf59e0b);
    const colorWhite = new THREE.Color(0xffffff);
    const colorCyan = new THREE.Color(0x00e5ff);
    const colorDeepBlue = new THREE.Color(0x3b82f6);
    const colorOrange = new THREE.Color(0xff5500);

    let idx = 0;

    for (let i = 0; i < this.count; i++) {
      let x = 0, y = 0, z = 0;
      let particleColor = colorGold;
      const rVal = Math.random();

      if (rVal < 0.40) {
        // Fuselage (Tapered Cylinder)
        const t = Math.random(); // 0 to 1 from bottom to nose
        const angle = Math.random() * Math.PI * 2;
        const length = 75;
        const radius = 12 * (1 - 0.5 * Math.pow(t, 1.8));

        // Hollow shell with slight thickness
        const rad = radius * (0.85 + Math.random() * 0.15);
        x = Math.cos(angle) * rad;
        z = Math.sin(angle) * rad;
        y = (t - 0.5) * length;

        // Nose cone rounding
        if (t > 0.75) {
          const coneT = (t - 0.75) / 0.25;
          const coneRad = radius * (1 - coneT);
          x = Math.cos(angle) * coneRad;
          z = Math.sin(angle) * coneRad;
        }

        // Gold & amber flecks with white starlight
        if (Math.random() < 0.25) particleColor = colorWhite;
        else if (Math.random() < 0.5) particleColor = colorAmber;
        else particleColor = colorGold;

      } else if (rVal < 0.60) {
        // Glowing Center Capsule / Round Observation Window (Electric Cyan)
        // Prominently shown in the reference video as a vivid cyan circular sphere on the rocket
        const sphereRad = 11 + Math.random() * 2;
        const u = Math.random();
        const v = Math.random();
        const theta = u * 2.0 * Math.PI;
        const phi = Math.acos(2.0 * v - 1.0);
        const sinPhi = Math.sin(phi);

        x = sphereRad * sinPhi * Math.cos(theta);
        y = 6 + sphereRad * Math.cos(phi) * 0.85; // Placed on upper torso
        z = sphereRad * sinPhi * Math.sin(theta) + 3;

        particleColor = Math.random() < 0.7 ? colorCyan : colorDeepBlue;

      } else if (rVal < 0.78) {
        // Delta Stabilizer Wings / Fins (3 or 4 aerodynamic wings)
        const wing = Math.floor(Math.random() * 4);
        const wingAngle = (wing * Math.PI) / 2;
        const span = Math.random(); // 0 (near body) to 1 (outer tip)
        const chord = Math.random(); // 0 (bottom) to 1 (top of fin)

        const distOut = 12 + span * 18;
        const wingY = -35 + chord * 26 * (1 - span * 0.7);
        const wingThick = (Math.random() - 0.5) * 1.8;

        const rawX = Math.cos(wingAngle) * distOut - Math.sin(wingAngle) * wingThick;
        const rawZ = Math.sin(wingAngle) * distOut + Math.cos(wingAngle) * wingThick;

        x = rawX;
        y = wingY;
        z = rawZ;

        particleColor = Math.random() < 0.4 ? colorWhite : colorGold;

      } else {
        // Thruster Exhaust Plume (Flaring jet stream)
        const exhaustT = Math.random(); // 0 (nozzle) to 1 (tail end)
        const flareAngle = Math.random() * Math.PI * 2;
        const flareRadius = (3 + exhaustT * 22) * Math.sqrt(Math.random());

        x = Math.cos(flareAngle) * flareRadius + (Math.random() - 0.5) * 4;
        z = Math.sin(flareAngle) * flareRadius + (Math.random() - 0.5) * 4;
        y = -38 - Math.pow(exhaustT, 1.4) * 55;

        // Flame colors: White at nozzle, hot cyan/orange gradient, amber tips
        if (exhaustT < 0.2) {
          particleColor = colorWhite;
        } else if (exhaustT < 0.5) {
          particleColor = Math.random() < 0.5 ? colorCyan : colorOrange;
        } else {
          particleColor = Math.random() < 0.5 ? colorAmber : colorOrange;
        }
      }

      // Rotate rocket into iconic diagonal heroic flight posture (tilt 35 deg around Z, 20 deg around X)
      const rotZ = 0.55;
      const rotX = 0.25;
      const rotY = 0.15;

      // Apply initial rotation matrix
      let x1 = x * Math.cos(rotZ) - y * Math.sin(rotZ);
      let y1 = x * Math.sin(rotZ) + y * Math.cos(rotZ);
      let z1 = z;

      let y2 = y1 * Math.cos(rotX) - z1 * Math.sin(rotX);
      let z2 = y1 * Math.sin(rotX) + z1 * Math.cos(rotX);
      let x2 = x1;

      // Center offset
      positions[idx] = x2 + 10;
      positions[idx + 1] = y2 + 5;
      positions[idx + 2] = z2;

      colors[idx] = particleColor.r;
      colors[idx + 1] = particleColor.g;
      colors[idx + 2] = particleColor.b;

      idx += 3;
    }

    return { positions, colors };
  }

  /**
   * 2. 3D SATELLITE / ORBITAL STATION (Agency section)
   * Detailed rectangular solar array wings, hexagonal avionics core, parabolic communications dish
   */
  generateSatellite() {
    const positions = new Float32Array(this.count * 3);
    const colors = new Float32Array(this.count * 3);

    const colorGold = new THREE.Color(0xffaa22);
    const colorAmber = new THREE.Color(0xf59e0b);
    const colorCyan = new THREE.Color(0x00e5ff);
    const colorWhite = new THREE.Color(0xffffff);
    const colorBlue = new THREE.Color(0x3b82f6);

    let idx = 0;

    for (let i = 0; i < this.count; i++) {
      let x = 0, y = 0, z = 0;
      let particleColor = colorGold;
      const rVal = Math.random();

      if (rVal < 0.30) {
        // Central Avionics Bus (Hexagonal / Boxy Core)
        const width = 24, height = 30, depth = 22;
        x = (Math.random() - 0.5) * width;
        y = (Math.random() - 0.5) * height;
        z = (Math.random() - 0.5) * depth;

        particleColor = Math.random() < 0.3 ? colorWhite : (Math.random() < 0.5 ? colorAmber : colorGold);

      } else if (rVal < 0.70) {
        // Solar Array Wings (Left & Right) with Distinct Grid Lattice Lines
        const side = Math.random() < 0.5 ? -1 : 1;
        const wingW = 48;
        const wingH = 26;

        // Position on left or right wing
        const localX = 16 + Math.random() * wingW;
        const localY = (Math.random() - 0.5) * wingH;
        const localZ = (Math.random() - 0.5) * 2;

        x = side * localX;
        y = localY;
        z = localZ;

        // Distinct solar cell grid highlight
        const isGrid = Math.abs(localX % 8) < 0.6 || Math.abs(localY % 6) < 0.6;
        if (isGrid) {
          particleColor = colorWhite;
        } else {
          particleColor = Math.random() < 0.6 ? colorGold : colorAmber;
        }

      } else if (rVal < 0.88) {
        // Parabolic Communications Dish (Prominent Glowing Cyan Dish)
        const dishRadius = 16;
        const rad = Math.sqrt(Math.random()) * dishRadius;
        const angle = Math.random() * Math.PI * 2;
        const dishDepth = (rad * rad) / (2 * 12); // Paraboloid z = r^2 / (2p)

        x = Math.cos(angle) * rad - 12;
        y = Math.sin(angle) * rad + 24;
        z = dishDepth + 14;

        particleColor = Math.random() < 0.75 ? colorCyan : colorBlue;

      } else {
        // Communication feed horn and sensor mast
        const mastT = Math.random();
        x = -12;
        y = 24;
        z = 14 + mastT * 18;

        if (mastT > 0.85) {
          // Feed tip cluster
          x += (Math.random() - 0.5) * 4;
          y += (Math.random() - 0.5) * 4;
          particleColor = colorWhite;
        } else {
          particleColor = colorCyan;
        }
      }

      // Angled tilt for dynamic composition
      const rotY = -0.35;
      const rotX = 0.25;
      const rotZ = -0.15;

      let x1 = x * Math.cos(rotY) + z * Math.sin(rotY);
      let z1 = -x * Math.sin(rotY) + z * Math.cos(rotY);
      let y1 = y;

      let y2 = y1 * Math.cos(rotX) - z1 * Math.sin(rotX);
      let z2 = y1 * Math.sin(rotX) + z1 * Math.cos(rotX);

      positions[idx] = x1 - 10;
      positions[idx + 1] = y2 + 2;
      positions[idx + 2] = z2;

      colors[idx] = particleColor.r;
      colors[idx + 1] = particleColor.g;
      colors[idx + 2] = particleColor.b;

      idx += 3;
    }

    return { positions, colors };
  }

  /**
   * 3. 3D HOLOGRAPHIC GLOBE / NEBULA SPHERE (Solutions & Expertise section)
   * Pulsing planetary matrix with latitude/longitude coordinate rings, glowing core, and orbital halos
   */
  generateSphere() {
    const positions = new Float32Array(this.count * 3);
    const colors = new Float32Array(this.count * 3);

    const colorGold = new THREE.Color(0xffaa22);
    const colorCyan = new THREE.Color(0x00e5ff);
    const colorWhite = new THREE.Color(0xffffff);
    const colorBlue = new THREE.Color(0x2563eb);
    const colorAmber = new THREE.Color(0xf59e0b);

    let idx = 0;
    const baseRadius = 42;

    for (let i = 0; i < this.count; i++) {
      let x = 0, y = 0, z = 0;
      let particleColor = colorGold;
      const rVal = Math.random();

      if (rVal < 0.45) {
        // Sphere Shell with slight atmospheric depth
        const u = Math.random();
        const v = Math.random();
        const theta = u * 2.0 * Math.PI;
        const phi = Math.acos(2.0 * v - 1.0);
        const r = baseRadius * (0.94 + Math.random() * 0.12);

        x = r * Math.sin(phi) * Math.cos(theta);
        y = r * Math.cos(phi);
        z = r * Math.sin(phi) * Math.sin(theta);

        // Continental density / dual-tone hemisphere coloring
        if (y > 5) {
          particleColor = Math.random() < 0.6 ? colorCyan : colorBlue;
        } else {
          particleColor = Math.random() < 0.7 ? colorGold : colorAmber;
        }
        if (Math.random() < 0.15) particleColor = colorWhite;

      } else if (rVal < 0.70) {
        // Equatorial & Inclined Orbital Particle Rings
        const ringAngle = Math.random() * Math.PI * 2;
        const ringRadius = baseRadius * (1.15 + Math.random() * 0.55);

        const ringType = Math.random();
        if (ringType < 0.5) {
          // Ring 1: Equatorial with slight tilt
          x = Math.cos(ringAngle) * ringRadius;
          z = Math.sin(ringAngle) * ringRadius;
          y = (Math.random() - 0.5) * 4;

          // Apply 25 deg tilt
          const tilt = 0.45;
          const newY = y * Math.cos(tilt) - z * Math.sin(tilt);
          const newZ = y * Math.sin(tilt) + z * Math.cos(tilt);
          y = newY;
          z = newZ;

          particleColor = Math.random() < 0.5 ? colorGold : colorWhite;
        } else {
          // Ring 2: Polar orbital loop
          x = Math.cos(ringAngle) * ringRadius * 0.85;
          y = Math.sin(ringAngle) * ringRadius * 1.1;
          z = (Math.random() - 0.5) * 6;

          particleColor = colorCyan;
        }

      } else if (rVal < 0.88) {
        // Latitude Coordinate Rings (Holographic grid lines)
        const latStep = (Math.floor(Math.random() * 7) - 3) * 0.28;
        const latRadius = baseRadius * Math.cos(latStep);
        const theta = Math.random() * Math.PI * 2;

        x = latRadius * Math.cos(theta) + (Math.random() - 0.5) * 1.5;
        y = baseRadius * Math.sin(latStep) + (Math.random() - 0.5) * 1.5;
        z = latRadius * Math.sin(theta) + (Math.random() - 0.5) * 1.5;

        particleColor = Math.random() < 0.4 ? colorWhite : colorCyan;

      } else {
        // Inner Dense Glowing Singularity Core
        const coreRad = Math.random() * 16;
        const u = Math.random();
        const v = Math.random();
        const theta = u * 2.0 * Math.PI;
        const phi = Math.acos(2.0 * v - 1.0);

        x = coreRad * Math.sin(phi) * Math.cos(theta);
        y = coreRad * Math.cos(phi);
        z = coreRad * Math.sin(phi) * Math.sin(theta);

        particleColor = Math.random() < 0.6 ? colorWhite : colorGold;
      }

      positions[idx] = x + 15;
      positions[idx + 1] = y;
      positions[idx + 2] = z;

      colors[idx] = particleColor.r;
      colors[idx + 1] = particleColor.g;
      colors[idx + 2] = particleColor.b;

      idx += 3;
    }

    return { positions, colors };
  }

  /**
   * 4. 3D ASTRONAUT / COSMONAUT (Team section)
   * Spacewalking astronaut with spherical helmet, spacesuit torso, floating arms, thruster backpack
   */
  generateAstronaut() {
    const positions = new Float32Array(this.count * 3);
    const colors = new Float32Array(this.count * 3);

    const colorGold = new THREE.Color(0xffaa22);
    const colorCyan = new THREE.Color(0x00e5ff);
    const colorWhite = new THREE.Color(0xffffff);
    const colorBlue = new THREE.Color(0x3b82f6);
    const colorAmber = new THREE.Color(0xf59e0b);

    let idx = 0;

    for (let i = 0; i < this.count; i++) {
      let x = 0, y = 0, z = 0;
      let particleColor = colorWhite;
      const rVal = Math.random();

      if (rVal < 0.22) {
        // 1. Helmet & Gold/Cyan Visor
        const helmetRad = 13 + Math.random() * 1.5;
        const u = Math.random();
        const v = Math.random();
        const theta = u * 2.0 * Math.PI;
        const phi = Math.acos(2.0 * v - 1.0);

        x = helmetRad * Math.sin(phi) * Math.cos(theta);
        y = 30 + helmetRad * Math.cos(phi);
        z = helmetRad * Math.sin(phi) * Math.sin(theta);

        // Front face visor arc
        if (z > 4 && Math.abs(x) < 10 && y > 24 && y < 38) {
          particleColor = Math.random() < 0.7 ? colorGold : colorAmber;
        } else {
          particleColor = Math.random() < 0.3 ? colorCyan : colorWhite;
        }

      } else if (rVal < 0.50) {
        // 2. Torso and Life-Support Suit
        const torsoH = 26;
        const t = Math.random();
        const torsoY = 4 + t * torsoH;
        const torsoRadius = 14 * (1 - 0.2 * t);
        const angle = Math.random() * Math.PI * 2;

        x = Math.cos(angle) * torsoRadius * (0.8 + Math.random() * 0.2);
        y = torsoY;
        z = Math.sin(angle) * torsoRadius * (0.8 + Math.random() * 0.2);

        // Chest command module
        if (z > 6 && Math.abs(x) < 8 && y > 10 && y < 24) {
          particleColor = Math.random() < 0.5 ? colorCyan : colorBlue;
        } else {
          particleColor = Math.random() < 0.4 ? colorGold : colorWhite;
        }

      } else if (rVal < 0.70) {
        // 3. Arms (Outstretched floating pose)
        const side = Math.random() < 0.5 ? -1 : 1;
        const armT = Math.random(); // 0 (shoulder) to 1 (glove)
        const armRadius = 4.5 * (1 - armT * 0.25);
        const ringAngle = Math.random() * Math.PI * 2;

        if (side === -1) {
          // Left arm raised in friendly cosmic gesture
          const startX = -13, startY = 24, startZ = 2;
          const endX = -28, endY = 36, endZ = 12;

          const cx = startX + armT * (endX - startX);
          const cy = startY + armT * (endY - startY);
          const cz = startZ + armT * (endZ - startZ);

          x = cx + Math.cos(ringAngle) * armRadius;
          y = cy + Math.sin(ringAngle) * armRadius;
          z = cz + (Math.random() - 0.5) * armRadius;

          particleColor = armT > 0.8 ? colorGold : colorCyan;
        } else {
          // Right arm relaxed floating downward
          const startX = 13, startY = 24, startZ = 2;
          const endX = 26, endY = 8, endZ = 10;

          const cx = startX + armT * (endX - startX);
          const cy = startY + armT * (endY - startY);
          const cz = startZ + armT * (endZ - startZ);

          x = cx + Math.cos(ringAngle) * armRadius;
          y = cy + Math.sin(ringAngle) * armRadius;
          z = cz + (Math.random() - 0.5) * armRadius;

          particleColor = armT > 0.8 ? colorGold : colorCyan;
        }

      } else if (rVal < 0.86) {
        // 4. Legs and Lunar Boots
        const side = Math.random() < 0.5 ? -1 : 1;
        const legT = Math.random(); // 0 (hip) to 1 (boot)
        const legRadius = 5.5 * (1 - legT * 0.15);
        const ringAngle = Math.random() * Math.PI * 2;

        const hipX = side * 7;
        const kneeX = side * 10;
        const footX = side * 12;

        const hipY = 4, kneeY = -14, footY = -34;
        const hipZ = 0, kneeZ = 3, footZ = -4;

        let cx, cy, cz;
        if (legT < 0.5) {
          const subT = legT / 0.5;
          cx = hipX + subT * (kneeX - hipX);
          cy = hipY + subT * (kneeY - hipY);
          cz = hipZ + subT * (kneeZ - hipZ);
        } else {
          const subT = (legT - 0.5) / 0.5;
          cx = kneeX + subT * (footX - kneeX);
          cy = kneeY + subT * (footY - kneeY);
          cz = kneeZ + subT * (footZ - kneeZ);
        }

        x = cx + Math.cos(ringAngle) * legRadius;
        y = cy + Math.sin(ringAngle) * legRadius;
        z = cz + (Math.random() - 0.5) * legRadius;

        // Boots are glowing amber/gold
        if (legT > 0.85) {
          particleColor = Math.random() < 0.7 ? colorGold : colorAmber;
        } else {
          particleColor = Math.random() < 0.5 ? colorWhite : colorBlue;
        }

      } else {
        // 5. Backpack Thruster Unit (PLSS) with Twin Vapor Particle Jets
        const packW = 16, packH = 22, packD = 8;
        x = (Math.random() - 0.5) * packW;
        y = 12 + (Math.random() - 0.5) * packH;
        z = -11 - Math.random() * packD;

        if (Math.random() < 0.4) {
          // Thruster vapor sparks
          y -= Math.random() * 20;
          particleColor = colorCyan;
        } else {
          particleColor = colorWhite;
        }
      }

      positions[idx] = x;
      positions[idx + 1] = y - 4;
      positions[idx + 2] = z;

      colors[idx] = particleColor.r;
      colors[idx + 1] = particleColor.g;
      colors[idx + 2] = particleColor.b;

      idx += 3;
    }

    return { positions, colors };
  }

  /**
   * 5. 3D COSMIC SINGULARITY / WARP VORTEX (Contact & Footer section)
   * Hyper-dimensional swirling torus galaxy with radiant accretion disk
   */
  generateVortex() {
    const positions = new Float32Array(this.count * 3);
    const colors = new Float32Array(this.count * 3);

    const colorGold = new THREE.Color(0xffaa22);
    const colorCyan = new THREE.Color(0x00e5ff);
    const colorWhite = new THREE.Color(0xffffff);
    const colorBlue = new THREE.Color(0x3b82f6);
    const colorPurple = new THREE.Color(0x8b5cf6);

    let idx = 0;

    for (let i = 0; i < this.count; i++) {
      let x = 0, y = 0, z = 0;
      let particleColor = colorCyan;
      const rVal = Math.random();

      // Logarithmic / Archimedean spiral arms
      const armIndex = Math.floor(Math.random() * 3);
      const armOffset = (armIndex * 2 * Math.PI) / 3;

      const t = Math.pow(Math.random(), 0.7); // bias towards center
      const dist = 6 + t * 58;
      const angle = armOffset + dist * 0.12 + (Math.random() - 0.5) * 0.6;

      const spread = (1 - t) * 12 + 2;
      x = Math.cos(angle) * dist + (Math.random() - 0.5) * spread;
      z = Math.sin(angle) * dist + (Math.random() - 0.5) * spread;
      y = (Math.random() - 0.5) * (18 * (1 - t * 0.7)) + Math.sin(dist * 0.2) * 4;

      if (dist < 18) {
        // Hot core
        particleColor = Math.random() < 0.6 ? colorWhite : colorGold;
      } else if (dist < 38) {
        particleColor = Math.random() < 0.5 ? colorCyan : colorGold;
      } else {
        particleColor = Math.random() < 0.5 ? colorBlue : colorPurple;
      }

      // Tilt vortex
      const tilt = 0.85;
      const newY = y * Math.cos(tilt) - z * Math.sin(tilt);
      const newZ = y * Math.sin(tilt) + z * Math.cos(tilt);

      positions[idx] = x;
      positions[idx + 1] = newY;
      positions[idx + 2] = newZ;

      colors[idx] = particleColor.r;
      colors[idx + 1] = particleColor.g;
      colors[idx + 2] = particleColor.b;

      idx += 3;
    }

    return { positions, colors };
  }

  // Create the Three.js BufferGeometry and Points
  createParticleSystem() {
    this.geometry = new THREE.BufferGeometry();

    // Current working positions and colors
    this.currentPositions = new Float32Array(this.count * 3);
    this.currentColors = new Float32Array(this.count * 3);
    this.originalSizes = new Float32Array(this.count);

    // Initial shape: Rocket
    const initial = this.shapes[0];
    for (let i = 0; i < this.count * 3; i++) {
      this.currentPositions[i] = initial.positions[i];
      this.currentColors[i] = initial.colors[i];
    }
    for (let i = 0; i < this.count; i++) {
      this.originalSizes[i] = 1.4 + Math.random() * 2.2;
    }

    this.geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(this.currentPositions, 3)
    );
    this.geometry.setAttribute(
      'color',
      new THREE.BufferAttribute(this.currentColors, 3)
    );
    this.geometry.setAttribute(
      'size',
      new THREE.BufferAttribute(this.originalSizes, 1)
    );

    // Custom point sprite material with additive blending for cinematic glow
    this.material = new THREE.PointsMaterial({
      size: 2.8,
      vertexColors: true,
      map: this.createParticleTexture(),
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true
    });

    this.particleSystem = new THREE.Points(this.geometry, this.material);
    this.scene.add(this.particleSystem);
  }

  // Background deep space starfield (2,500 twinkling stars)
  createBackgroundStarfield() {
    const starCount = 3000;
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(starCount * 3);
    const starCol = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount; i++) {
      const idx = i * 3;
      starPos[idx] = (Math.random() - 0.5) * 1200;
      starPos[idx + 1] = (Math.random() - 0.5) * 1200;
      starPos[idx + 2] = -150 - Math.random() * 800;

      const brightness = 0.4 + Math.random() * 0.6;
      if (Math.random() < 0.2) {
        // Cyan star
        starCol[idx] = 0.4 * brightness;
        starCol[idx + 1] = 0.8 * brightness;
        starCol[idx + 2] = 1.0 * brightness;
      } else if (Math.random() < 0.4) {
        // Amber star
        starCol[idx] = 1.0 * brightness;
        starCol[idx + 1] = 0.7 * brightness;
        starCol[idx + 2] = 0.3 * brightness;
      } else {
        // Diamond white
        starCol[idx] = brightness;
        starCol[idx + 1] = brightness;
        starCol[idx + 2] = brightness;
      }
    }

    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));

    const starMat = new THREE.PointsMaterial({
      size: 1.6,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      map: this.createParticleTexture(),
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.starfield = new THREE.Points(starGeo, starMat);
    this.scene.add(this.starfield);
  }

  // Set target shape index for seamless morphing
  morphToShape(index) {
    if (index === this.targetShapeIndex && this.morphProgress >= 1.0) return;
    this.targetShapeIndex = index % this.shapes.length;
    this.morphProgress = 0.0;
  }

  initEvents() {
    window.addEventListener('resize', () => this.onResize());

    // Mouse move for subtle camera tracking and particle repulsion
    window.addEventListener('pointermove', (e) => {
      this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

      // Calculate approximate 3D world coordinates for pointer
      const vector = new THREE.Vector3(this.mouse.x, this.mouse.y, 0.5);
      vector.unproject(this.camera);
      const dir = vector.sub(this.camera.position).normalize();
      const distance = -this.camera.position.z / dir.z;
      const pos = this.camera.position.clone().add(dir.multiplyScalar(distance));
      this.mouse.worldX = pos.x;
      this.mouse.worldY = pos.y;

      if (this.isDragging) {
        const deltaX = e.clientX - this.dragStart.x;
        const deltaY = e.clientY - this.dragStart.y;
        this.rotation.targetY += deltaX * 0.005;
        this.rotation.targetX += deltaY * 0.005;
        this.dragStart.x = e.clientX;
        this.dragStart.y = e.clientY;
      }
    });

    window.addEventListener('pointerdown', (e) => {
      // Don't drag if clicking interactive UI buttons or links
      if (e.target.closest('button, a, input, textarea, .nav-item, .shape-pill, .interactive-card')) return;
      this.isDragging = true;
      this.dragStart.x = e.clientX;
      this.dragStart.y = e.clientY;
    });

    window.addEventListener('pointerup', () => {
      this.isDragging = false;
    });
  }

  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const time = performance.now() * 0.001;

    // Smooth camera / rotation inertia
    this.rotation.targetY += this.autoRotateSpeed;
    this.rotation.x += (this.rotation.targetX - this.rotation.x) * this.dampening;
    this.rotation.y += (this.rotation.targetY - this.rotation.y) * this.dampening;

    this.particleSystem.rotation.x = this.rotation.x + Math.sin(time * 0.5) * 0.03;
    this.particleSystem.rotation.y = this.rotation.y;
    this.particleSystem.rotation.z = Math.cos(time * 0.4) * 0.02;

    // Slow ambient drift for stars
    if (this.starfield) {
      this.starfield.rotation.y = time * 0.004;
      this.starfield.rotation.x = time * 0.002;
    }

    // Morphing progress calculation
    if (this.morphProgress < 1.0) {
      this.morphProgress += this.morphSpeed;
      if (this.morphProgress >= 1.0) {
        this.morphProgress = 1.0;
        this.currentShapeIndex = this.targetShapeIndex;
      }
    }

    // Update individual particle positions and colors
    const posAttr = this.geometry.attributes.position;
    const colAttr = this.geometry.attributes.color;
    const pArr = posAttr.array;
    const cArr = colAttr.array;

    const sourceShape = this.shapes[this.currentShapeIndex];
    const targetShape = this.shapes[this.targetShapeIndex];

    const ease = this.easeInOutCubic(this.morphProgress);

    // Particle displacement and organic floating
    for (let i = 0; i < this.count; i++) {
      const idx = i * 3;

      const sx = sourceShape.positions[idx];
      const sy = sourceShape.positions[idx + 1];
      const sz = sourceShape.positions[idx + 2];

      const tx = targetShape.positions[idx];
      const ty = targetShape.positions[idx + 1];
      const tz = targetShape.positions[idx + 2];

      // Morph interpolation
      let px = sx + (tx - sx) * ease;
      let py = sy + (ty - sy) * ease;
      let pz = sz + (tz - sz) * ease;

      // Add gentle floating noise
      const noise = Math.sin(time * 1.5 + i * 0.1) * 0.4;
      py += noise;

      // Subtle mouse magnetic repulsion
      const dx = px - this.mouse.worldX * 0.4;
      const dy = py - this.mouse.worldY * 0.4;
      const distSq = dx * dx + dy * dy;
      if (distSq < 1600 && distSq > 1) {
        const force = (1 - Math.sqrt(distSq) / 40) * 4.5;
        px += (dx / Math.sqrt(distSq)) * force;
        py += (dy / Math.sqrt(distSq)) * force;
      }

      pArr[idx] = px;
      pArr[idx + 1] = py;
      pArr[idx + 2] = pz;

      // Color interpolation
      const scR = sourceShape.colors[idx];
      const scG = sourceShape.colors[idx + 1];
      const scB = sourceShape.colors[idx + 2];

      const tcR = targetShape.colors[idx];
      const tcG = targetShape.colors[idx + 1];
      const tcB = targetShape.colors[idx + 2];

      cArr[idx] = scR + (tcR - scR) * ease;
      cArr[idx + 1] = scG + (tcG - scG) * ease;
      cArr[idx + 2] = scB + (tcB - scB) * ease;
    }

    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;

    this.renderer.render(this.scene, this.camera);
  }

  easeInOutCubic(x) {
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }
}

window.ParticleEngine = ParticleEngine;
