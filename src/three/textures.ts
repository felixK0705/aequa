import * as THREE from 'three';
import type { Season } from '../types/game';

/**
 * Procedural architectural & botanical canvas textures so every surface
 * feels handcrafted and tactile instead of flat untextured primitives.
 */

const textureCache = new Map<string, THREE.CanvasTexture>();

function cached(key: string, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, w = 256, h = 256, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const existing = textureCache.get(key);
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) draw(ctx, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  textureCache.set(key, tex);
  return tex;
}

export function getMeadowTexture(season: Season): THREE.CanvasTexture {
  return cached(`meadow-${season}`, (ctx, w, h) => {
    const palettes: Record<Season, [string, string, string, string]> = {
      spring: ['#8eb478', '#83ab6d', '#9dc285', '#e9c8d2'],
      summer: ['#72a160', '#679756', '#83b26f', '#c8dc88'],
      autumn: ['#b8aa69', '#aa9b5a', '#c7b878', '#d48b53'],
      winter: ['#dde6e4', '#d1dedb', '#edf3f2', '#c0d1ce'],
    };
    const [base, dark, light, accent] = palettes[season];
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);

    // Painterly botanical dabs
    let seed = season.charCodeAt(0) * 137;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 420; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = 3 + rand() * 14;
      ctx.fillStyle = i % 3 === 0 ? light : dark;
      ctx.globalAlpha = 0.22 + rand() * 0.16;
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.55, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fine grass blades / petals / snow crystals
    for (let i = 0; i < 160; i++) {
      const x = rand() * w;
      const y = rand() * h;
      ctx.fillStyle = i % 9 === 0 ? accent : light;
      ctx.globalAlpha = i % 9 === 0 ? 0.55 : 0.35;
      ctx.fillRect(x, y, 2, 4);
    }
    ctx.globalAlpha = 1;
  }, 512, 512, 8, 8);
}

export function getRoofTileTexture(tint: 'slate' | 'terracotta' | 'cedar'): THREE.CanvasTexture {
  return cached(`roof-${tint}`, (ctx, w, h) => {
    const colors = {
      slate: ['#344348', '#2a373b', '#44555b'],
      terracotta: ['#b86042', '#9e4e34', '#cc7354'],
      cedar: ['#7d553a', '#66432c', '#91674a'],
    }[tint];

    ctx.fillStyle = colors[0];
    ctx.fillRect(0, 0, w, h);

    const rows = 12;
    const cols = 10;
    const rh = h / rows;
    const cw = w / cols;

    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + offset;
        const y = r * rh;
        ctx.fillStyle = (r + c) % 2 === 0 ? colors[0] : colors[2];
        ctx.fillRect(x + 1, y + 1, cw - 2, rh - 2);
        ctx.fillStyle = colors[1];
        ctx.fillRect(x, y + rh - 3, cw, 3);
      }
    }
  }, 256, 256, 2, 2);
}

export function getShojiWindowTexture(warm = true): THREE.CanvasTexture {
  return cached(`shoji-${warm ? 'warm' : 'cool'}`, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    if (warm) {
      grad.addColorStop(0, '#fff2cf');
      grad.addColorStop(0.6, '#ffd68c');
      grad.addColorStop(1, '#f3b760');
    } else {
      grad.addColorStop(0, '#e3f4fa');
      grad.addColorStop(1, '#a9d3e3');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Delicate wooden lattice bars (Kumiko / Shoji)
    ctx.fillStyle = warm ? '#5b3f2b' : '#3a4a52';
    const vBars = 4;
    const hBars = 4;
    for (let i = 0; i <= vBars; i++) {
      ctx.fillRect((w / vBars) * i - 3, 0, 6, h);
    }
    for (let j = 0; j <= hBars; j++) {
      ctx.fillRect(0, (h / hBars) * j - 3, w, 6);
    }
  }, 128, 128, 1, 1);
}

export function getWoodPlankTexture(): THREE.CanvasTexture {
  return cached('wood-hinoki', (ctx, w, h) => {
    ctx.fillStyle = '#c49669';
    ctx.fillRect(0, 0, w, h);
    const planks = 8;
    const ph = h / planks;
    for (let i = 0; i < planks; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#c89b6e' : '#bc8f62';
      ctx.fillRect(0, i * ph, w, ph - 1);
      ctx.fillStyle = 'rgba(72, 44, 24, 0.22)';
      ctx.fillRect(0, (i + 1) * ph - 2, w, 2);
      // Subtle grain lines
      ctx.fillStyle = 'rgba(92, 58, 32, 0.08)';
      ctx.fillRect(0, i * ph + ph * 0.35, w, 2);
      ctx.fillRect(0, i * ph + ph * 0.7, w, 1);
    }
  }, 256, 256, 1, 1);
}

export function getConcreteTexture(): THREE.CanvasTexture {
  return cached('arch-concrete', (ctx, w, h) => {
    ctx.fillStyle = '#dad7ce';
    ctx.fillRect(0, 0, w, h);
    // Subtle Tadao Ando formwork panel seams & tie holes
    ctx.strokeStyle = 'rgba(70, 74, 72, 0.14)';
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, w / 2 - 4, h / 2 - 4);
    ctx.strokeRect(w / 2 + 2, 2, w / 2 - 4, h / 2 - 4);
    ctx.strokeRect(2, h / 2 + 2, w / 2 - 4, h / 2 - 4);
    ctx.strokeRect(w / 2 + 2, h / 2 + 2, w / 2 - 4, h / 2 - 4);

    ctx.fillStyle = 'rgba(65, 68, 66, 0.22)';
    for (const [x, y] of [
      [w * 0.15, h * 0.25],
      [w * 0.35, h * 0.25],
      [w * 0.65, h * 0.25],
      [w * 0.85, h * 0.25],
      [w * 0.15, h * 0.75],
      [w * 0.35, h * 0.75],
      [w * 0.65, h * 0.75],
      [w * 0.85, h * 0.75],
    ]) {
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 256, 256, 1, 1);
}

export function getSolarPanelTexture(): THREE.CanvasTexture {
  return cached('solar-cells', (ctx, w, h) => {
    ctx.fillStyle = '#18344e';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(145, 206, 240, 0.45)';
    ctx.lineWidth = 2;
    for (let x = 0; x <= w; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    // Subtle diagonal glass sheen
    const sheen = ctx.createLinearGradient(0, 0, w, h);
    sheen.addColorStop(0, 'rgba(255,255,255,0.16)');
    sheen.addColorStop(0.45, 'rgba(255,255,255,0)');
    sheen.addColorStop(1, 'rgba(130,210,255,0.12)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, w, h);
  }, 256, 128, 1, 1);
}

export function getStonePathTexture(): THREE.CanvasTexture {
  return cached('stone-pavers', (ctx, w, h) => {
    ctx.fillStyle = '#8fa478'; // mossy bed
    ctx.fillRect(0, 0, w, h);
    const stones = [
      [18, 18, 96, 86],
      [126, 20, 110, 94],
      [22, 118, 112, 116],
      [148, 128, 90, 108],
    ];
    for (const [x, y, sw, sh] of stones) {
      ctx.fillStyle = '#dcd7c9';
      ctx.beginPath();
      ctx.roundRect(x, y, sw, sh, 16);
      ctx.fill();
      ctx.strokeStyle = 'rgba(92, 86, 74, 0.25)';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }, 256, 256, 1, 1);
}

export function createSkyDome(topHex: number, midHex: number, bottomHex: number): THREE.Mesh {
  const geo = new THREE.SphereGeometry(130, 32, 20);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTopColor: { value: new THREE.Color(topHex) },
      uMidColor: { value: new THREE.Color(midHex) },
      uBottomColor: { value: new THREE.Color(bottomHex) },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uBottomColor;
      varying vec3 vWorldPos;
      void main() {
        float h = normalize(vWorldPos).y;
        vec3 col = mix(uBottomColor, uMidColor, smoothstep(-0.08, 0.24, h));
        col = mix(col, uTopColor, smoothstep(0.22, 0.78, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return new THREE.Mesh(geo, mat);
}

export function getSoftParticleTexture(): THREE.CanvasTexture {
  return cached('soft-particle', (ctx, w, h) => {
    const grad = ctx.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, w / 2);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.55, 'rgba(255,255,255,0.75)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }, 64, 64, 1, 1);
}

export function createOceanMaterial(
  shallowHex: number,
  deepHex: number,
  horizonHex: number
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: false,
    uniforms: {
      uTime: { value: 0 },
      uShallow: { value: new THREE.Color(shallowHex) },
      uDeep: { value: new THREE.Color(deepHex) },
      uHorizon: { value: new THREE.Color(horizonHex) },
      uFoam: { value: new THREE.Color(0xfbfdf9) },
    },
    vertexShader: `
      uniform float uTime;
      varying float vDist;
      varying float vWave;
      varying vec2 vWorldXZ;
      void main() {
        vec3 pos = position;
        vWorldXZ = pos.xz;
        float dist = max(abs(pos.x), abs(pos.z));
        vDist = dist;
        float wave = sin(pos.x * 0.24 + uTime * 1.15) * 0.08 + cos(pos.z * 0.21 - uTime * 0.9) * 0.07;
        pos.y += wave;
        vWave = wave;
        gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uShallow;
      uniform vec3 uDeep;
      uniform vec3 uHorizon;
      uniform vec3 uFoam;
      varying float vDist;
      varying float vWave;
      varying vec2 vWorldXZ;
      void main() {
        // Shallow sunlit turquoise hugging the island, transitioning cleanly to bright sea blue
        float shoreBlend = smoothstep(17.5, 36.0, vDist);
        vec3 col = mix(uShallow, uDeep, shoreBlend);

        // Gentle animated white shoreline wave foam rings around the island
        float waveCycle = sin(vDist * 1.45 - uTime * 1.6 + sin(vWorldXZ.x * 0.25) * 0.5) * 0.5 + 0.5;
        float nearShore = 1.0 - smoothstep(17.2, 23.0, vDist);
        float foam = nearShore * smoothstep(0.62, 0.95, waveCycle);
        col = mix(col, uFoam, foam * 0.55);

        // Subtle sunlit water caustic highlights
        float shimmer = smoothstep(0.08, 0.14, vWave);
        col += vec3(0.07, 0.08, 0.06) * shimmer;

        // Seamless atmospheric horizon mist blend
        float mist = smoothstep(55.0, 118.0, length(vWorldXZ));
        col = mix(col, uHorizon, mist);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}
