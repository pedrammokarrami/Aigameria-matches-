import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { BACKDROP_SCENES } from '../../utils/visionLogic';

interface HolographicBackdropStageProps {
  sceneIndex: number;
  accentHex?: string;
}

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  uniform sampler2D uTexFrom;
  uniform sampler2D uTexTo;
  uniform float uHasFrom;
  uniform float uHasTo;
  uniform float uTransition;
  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uTexResolution;
  uniform vec3 uAccent;

  varying vec2 vUv;

  vec2 coverUv(vec2 uv, vec2 res, vec2 texRes) {
    float screenAspect = res.x / max(res.y, 1.0);
    float texAspect = texRes.x / max(texRes.y, 1.0);
    vec2 scale = vec2(1.0);
    if (screenAspect > texAspect) {
      scale.y = texAspect / screenAspect;
    } else {
      scale.x = screenAspect / texAspect;
    }
    return (uv - 0.5) * scale + 0.5;
  }

  void main() {
    vec2 cuv = coverUv(vUv, uResolution, uTexResolution);

    // Subtle parallax drift
    vec2 drift = vec2(sin(uTime * 0.18) * 0.004, cos(uTime * 0.14) * 0.003);
    vec2 sampleUv = clamp(cuv + drift, 0.002, 0.998);

    vec3 fallbackBg = vec3(0.02, 0.032, 0.07);
    vec3 colFrom = uHasFrom > 0.5 ? texture2D(uTexFrom, sampleUv).rgb : fallbackBg;
    vec3 colTo = uHasTo > 0.5 ? texture2D(uTexTo, sampleUv).rgb : colFrom;

    // Holographic scan-wave sweep from bottom to top during transition
    float scanCenter = mix(-0.15, 1.15, uTransition);
    float wave = sin(sampleUv.x * 16.0 + uTime * 3.0) * 0.015;
    float dist = (sampleUv.y + wave) - scanCenter;

    float mask = smoothstep(0.08, -0.08, dist);
    vec3 morphed = mix(colFrom, colTo, mask);

    // Glowing holographic scanline edge during active morph
    float activeMorph = sin(uTransition * 3.14159265);
    float scanBeam = exp(-abs(dist) * 34.0) * activeMorph;
    morphed += uAccent * scanBeam * 0.85;

    // Subtle holographic micro-grid & atmospheric depth vignette
    float scanLines = sin(vUv.y * uResolution.y * 0.5) * 0.014;
    morphed -= scanLines;

    float vignette = smoothstep(1.15, 0.25, distance(vUv, vec2(0.5)));
    morphed *= mix(0.45, 0.88, vignette);

    // Keep background deep enough for crisp HUD legibility
    morphed = mix(morphed, fallbackBg, 0.32);

    gl_FragColor = vec4(morphed, 1.0);
  }
`;

export function HolographicBackdropStage({
  sceneIndex,
  accentHex = '#38bdf8',
}: HolographicBackdropStageProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const targetIndexRef = useRef<number>(sceneIndex);
  const accentColorRef = useRef<THREE.Color>(new THREE.Color(accentHex));

  useEffect(() => {
    targetIndexRef.current = Math.max(0, Math.min(BACKDROP_SCENES.length - 1, sceneIndex));
  }, [sceneIndex]);

  useEffect(() => {
    accentColorRef.current.set(accentHex);
  }, [accentHex]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL per threejs skill
    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const textures: Array<THREE.Texture | null> = new Array(BACKDROP_SCENES.length).fill(null);
    const loader = new THREE.TextureLoader();

    let currentIdx = targetIndexRef.current;
    let nextIdx = currentIdx;
    let transitionProgress = 1.0;

    const uniforms = {
      uTexFrom: { value: new THREE.Texture() },
      uTexTo: { value: new THREE.Texture() },
      uHasFrom: { value: 0 },
      uHasTo: { value: 0 },
      uTransition: { value: 1 },
      uTime: { value: 0 },
      uResolution: {
        value: new THREE.Vector2(
          container.clientWidth || window.innerWidth,
          container.clientHeight || window.innerHeight
        ),
      },
      uTexResolution: { value: new THREE.Vector2(16, 9) },
      uAccent: { value: accentColorRef.current.clone() },
    };

    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      depthTest: false,
      depthWrite: false,
    });

    const geometry = new THREE.PlaneGeometry(2, 2);
    const quad = new THREE.Mesh(geometry, material);
    scene.add(quad);

    // Progressive texture preload: load initial scene immediately, then stagger rest
    const loadSceneTexture = (idx: number) => {
      if (textures[idx]) return;
      const entry = BACKDROP_SCENES[idx];
      if (!entry) return;
      loader.load(
        entry.url,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.generateMipmaps = false;
          textures[idx] = tex;
          if (idx === currentIdx) {
            uniforms.uTexFrom.value = tex;
            uniforms.uHasFrom.value = 1;
          }
          if (idx === nextIdx) {
            uniforms.uTexTo.value = tex;
            uniforms.uHasTo.value = 1;
          }
        },
        undefined,
        () => {}
      );
    };

    loadSceneTexture(currentIdx);
    const preloadTimers: number[] = [];
    BACKDROP_SCENES.forEach((_, idx) => {
      if (idx !== currentIdx) {
        const t = window.setTimeout(() => loadSceneTexture(idx), 120 * (idx + 1));
        preloadTimers.push(t);
      }
    });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      renderer.setSize(w, h);
      uniforms.uResolution.value.set(w, h);
    };
    window.addEventListener('resize', handleResize);

    let lastTimeMs = performance.now();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const nowMs = performance.now();
      const dt = Math.min(0.1, Math.max(0.001, (nowMs - lastTimeMs) / 1000));
      lastTimeMs = nowMs;
      uniforms.uTime.value += dt;
      uniforms.uAccent.value.lerp(accentColorRef.current, Math.min(1, dt * 6));

      const desiredIdx = targetIndexRef.current;
      if (desiredIdx !== nextIdx) {
        loadSceneTexture(desiredIdx);
        const activeTex = textures[nextIdx] ?? textures[currentIdx];
        if (activeTex) {
          uniforms.uTexFrom.value = activeTex;
          uniforms.uHasFrom.value = 1;
        }
        currentIdx = nextIdx;
        nextIdx = desiredIdx;
        const targetTex = textures[nextIdx];
        if (targetTex) {
          uniforms.uTexTo.value = targetTex;
          uniforms.uHasTo.value = 1;
        } else {
          uniforms.uHasTo.value = 0;
        }
        transitionProgress = 0;
      }

      if (transitionProgress < 1) {
        if (textures[nextIdx]) {
          uniforms.uTexTo.value = textures[nextIdx]!;
          uniforms.uHasTo.value = 1;
          transitionProgress = Math.min(1, transitionProgress + dt * 1.45);
          uniforms.uTransition.value = transitionProgress;
        }
      } else {
        uniforms.uTransition.value = 1;
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      preloadTimers.forEach((t) => clearTimeout(t));
      window.removeEventListener('resize', handleResize);
      geometry.dispose();
      material.dispose();
      textures.forEach((tex) => tex?.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none bg-[#050811] overflow-hidden"
    >
      <div
        ref={mountRef}
        data-testid="holographic-backdrop-canvas"
        className="w-full h-full"
      />
      {/* Subtle top-to-bottom readability scrim */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#050811]/75 via-[#050811]/35 to-[#050811]/85" />
    </div>
  );
}
