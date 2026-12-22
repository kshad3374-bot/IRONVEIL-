'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

function detectSoftwareGl(): boolean {
  if (typeof document === 'undefined') return true;
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

type UniverseMode = 'forge' | 'vault' | 'lab';

const MODE_ACCENTS: Record<UniverseMode, number> = {
  forge: 0xff5a1f, // Ember
  vault: 0xc5cbd4, // Brushed Chrome
  lab: 0xd4ff3a, // Acid Lime
};

const _dummy = new THREE.Object3D();
const _targetColor = new THREE.Color();

/**
 * Full-viewport fixed 3D spatial universe backdrop.
 * Scrolling travels forward through an infinite brutalist monolith corridor,
 * floating metallic energy gates, shader energy floor, and dust strata.
 * Shifts architecture tint/motion smoothly based on active route.
 */
export function IronveilUniverseBackdrop() {
  const pathname = usePathname();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [failed, setFailed] = useState(false);

  const mode: UniverseMode = pathname?.startsWith('/batch')
    ? 'lab'
    : pathname?.startsWith('/products/')
      ? 'vault'
      : 'forge';

  const modeRef = useRef<UniverseMode>(mode);
  const scrollRef = useRef({ target: 0, current: 0, velocity: 0 });
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      const t = window.setTimeout(() => setFailed(true), 0);
      return () => window.clearTimeout(t);
    }

    const getSize = () => ({
      w: window.innerWidth || 1280,
      h: window.innerHeight || 720,
    });

    const { w, h } = getSize();
    renderer.setSize(w, h);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setClearColor(0x0a0a0b, 1);

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a0b);
    scene.fog = new THREE.FogExp2(0x0a0a0b, 0.022);

    // Zero-dependency procedural RoomEnvironment so chrome reflections stay rich
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(48, w / h, 0.2, 160);
    camera.position.set(0, 3.2, 12);

    const disposables: { dispose: () => void }[] = [envTex];
    const track = <T extends { dispose: () => void }>(obj: T): T => {
      disposables.push(obj);
      return obj;
    };

    // Lighting rig: warm ember key + cool hemi + route-reactive horizon point light
    const hemi = new THREE.HemisphereLight(0x8fa2bd, 0x161210, 0.45);
    scene.add(hemi);

    const keyDir = new THREE.DirectionalLight(0xffe9d2, 1.65);
    keyDir.position.set(12, 22, 14);
    scene.add(keyDir);

    const accentLight = new THREE.PointLight(MODE_ACCENTS[modeRef.current], 90, 95, 1.4);
    accentLight.position.set(0, 6.5, -24);
    scene.add(accentLight);

    const rimLight = new THREE.PointLight(0x7fa0c8, 45, 70, 1.6);
    rimLight.position.set(-14, 10, -8);
    scene.add(rimLight);

    // ── 1. Shader-driven Infinite Energy Horizon Floor ──
    const floorUniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uAccent: { value: new THREE.Color(MODE_ACCENTS[modeRef.current]) },
    };
    const floorGeo = track(new THREE.PlaneGeometry(180, 220, 1, 1));
    const floorMat = track(
      new THREE.ShaderMaterial({
        uniforms: floorUniforms,
        transparent: true,
        depthWrite: false,
        vertexShader: `
          varying vec2 vUv;
          varying vec3 vWorldPos;
          void main() {
            vUv = uv;
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform float uScroll;
          uniform vec3 uAccent;
          varying vec3 vWorldPos;
          void main() {
            vec2 p = vWorldPos.xz;
            p.y -= uScroll * 42.0;
            // Subtle architectural grid lines (WebGL1/WebGL2 safe, zero derivative ext needed)
            vec2 gv = abs(fract(p / 6.0 - 0.5) - 0.5);
            float lineX = smoothstep(0.032, 0.0, gv.x);
            float lineY = smoothstep(0.032, 0.0, gv.y);
            float line = max(lineX, lineY);
            // Major energy avenue borders
            float avenue = smoothstep(0.35, 0.0, abs(abs(vWorldPos.x) - 10.5));
            // Traveling pulse wave down the corridor
            float wave = pow(0.5 + 0.5 * sin(p.y * 0.14 - uTime * 1.6), 8.0);
            float distFade = exp(-length(vWorldPos.xz) * 0.018);
            vec3 base = vec3(0.18, 0.2, 0.24) * line * 0.28;
            vec3 pulse = uAccent * (avenue * 0.35 + line * wave * 0.55);
            float alpha = clamp((line * 0.24 + avenue * 0.26 + wave * line * 0.35) * distFade, 0.0, 0.72);
            gl_FragColor = vec4(base + pulse, alpha);
          }
        `,
      })
    );
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, -5.2, -55);
    scene.add(floor);

    // ── 2. Massive Brutalist Architectural Monolith Colonnade (InstancedMesh) ──
    const monolithCount = 36;
    const monolithGeo = track(new THREE.BoxGeometry(2.6, 26, 2.6));
    const monolithMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x15171c,
        metalness: 0.72,
        roughness: 0.34,
        clearcoat: 0.25,
      })
    );
    const monoliths = new THREE.InstancedMesh(monolithGeo, monolithMat, monolithCount);
    monoliths.frustumCulled = false;

    const monolithBase: { x: number; z: number; h: number; tilt: number }[] = [];
    for (let i = 0; i < monolithCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const row = Math.floor(i / 2);
      const x = side * (16 + (row % 3) * 5.2);
      const z = 8 - row * 7.5;
      const heightScale = 0.75 + ((row * 37) % 10) * 0.08;
      const tilt = side * (0.04 + (row % 2) * 0.04);
      monolithBase.push({ x, z, h: heightScale, tilt });
      _dummy.position.set(x, 6.2 * heightScale - 4.8, z);
      _dummy.rotation.set(0, side * 0.14, tilt);
      _dummy.scale.set(1, heightScale, 1);
      _dummy.updateMatrix();
      monoliths.setMatrixAt(i, _dummy.matrix);
    }
    monoliths.instanceMatrix.needsUpdate = true;
    monoliths.computeBoundingSphere();
    scene.add(monoliths);

    // ── 3. Floating Metallic Hexagonal Portal Gates along Z-Axis ──
    const gateGroup = new THREE.Group();
    const gateOuterGeo = track(new THREE.TorusGeometry(13.5, 0.16, 8, 6));
    const gateChromeMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xbac2cd,
        metalness: 0.94,
        roughness: 0.18,
      })
    );
    const gateAccentGeo = track(new THREE.TorusGeometry(12.8, 0.055, 8, 6));
    const gateAccentMat = track(
      new THREE.MeshStandardMaterial({
        color: MODE_ACCENTS[modeRef.current],
        emissive: MODE_ACCENTS[modeRef.current],
        emissiveIntensity: 1.5,
        metalness: 0.5,
        roughness: 0.25,
      })
    );
    const gateCount = 6;
    const gates: { g: THREE.Group; baseZ: number; rotSpeed: number }[] = [];
    for (let i = 0; i < gateCount; i++) {
      const g = new THREE.Group();
      const outer = new THREE.Mesh(gateOuterGeo, gateChromeMat);
      outer.rotation.z = Math.PI / 6;
      const inner = new THREE.Mesh(gateAccentGeo, gateAccentMat);
      inner.rotation.z = Math.PI / 6;
      g.add(outer, inner);
      const baseZ = -6 - i * 18;
      g.position.set(0, 2.2, baseZ);
      gateGroup.add(g);
      gates.push({ g, baseZ, rotSpeed: (i % 2 === 0 ? 1 : -1) * (0.04 + i * 0.012) });
    }
    scene.add(gateGroup);

    // ── 4. Floating Chrome & Obsidian Geometric Shards (InstancedMesh) ──
    const shardCount = 48;
    const shardGeo = track(new THREE.OctahedronGeometry(0.42, 0));
    const shardMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xd0d6e0,
        metalness: 0.95,
        roughness: 0.16,
      })
    );
    const shards = new THREE.InstancedMesh(shardGeo, shardMat, shardCount);
    shards.frustumCulled = false;

    const shardData = Array.from({ length: shardCount }, (_, i) => {
      const angle = (i / shardCount) * Math.PI * 2 + i * 1.1;
      const radius = 8 + (i % 7) * 2.4;
      return {
        x: Math.cos(angle) * radius,
        y: -2 + ((i * 2.3) % 14),
        z: 10 - i * 2.4,
        speed: 0.25 + (i % 5) * 0.09,
        scale: 0.45 + (i % 6) * 0.26,
        phase: i * 0.7,
      };
    });
    scene.add(shards);

    // ── 5. Deep-Space Atmospheric Particle Field (Shader Bokeh) ──
    const pCount = isSoftwareGl ? 110 : 240;
    const pPos = new Float32Array(pCount * 3);
    const pSeed = new Float32Array(pCount);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 52;
      pPos[i * 3 + 1] = (Math.random() - 0.35) * 28;
      pPos[i * 3 + 2] = 14 - Math.random() * 115;
      pSeed[i] = Math.random();
    }
    const pGeo = track(new THREE.BufferGeometry());
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('aSeed', new THREE.BufferAttribute(pSeed, 1));
    const pUniforms = {
      uTime: { value: 0 },
      uAccent: { value: new THREE.Color(MODE_ACCENTS[modeRef.current]) },
    };
    const pMat = track(
      new THREE.ShaderMaterial({
        uniforms: pUniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: `
          attribute float aSeed;
          uniform float uTime;
          varying float vSeed;
          void main() {
            vSeed = aSeed;
            vec3 pos = position;
            pos.y += sin(uTime * (0.28 + aSeed * 0.3) + aSeed * 18.0) * 0.65;
            pos.x += cos(uTime * 0.22 + aSeed * 12.0) * 0.4;
            vec4 mv = modelViewMatrix * vec4(pos, 1.0);
            gl_PointSize = clamp((36.0 + aSeed * 44.0) / -mv.z, 1.5, 9.0);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          uniform vec3 uAccent;
          varying float vSeed;
          void main() {
            float d = distance(gl_PointCoord, vec2(0.5));
            if (d > 0.5) discard;
            float glow = pow(1.0 - d * 2.0, 2.0);
            vec3 col = mix(vec3(0.88, 0.89, 0.92), uAccent, step(0.62, vSeed));
            gl_FragColor = vec4(col, glow * 0.55);
          }
        `,
      })
    );
    const stars = new THREE.Points(pGeo, pMat);
    scene.add(stars);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onResize = () => {
      const s = getSize();
      camera.aspect = s.w / s.h;
      camera.updateProjectionMatrix();
      renderer.setSize(s.w, s.h);
    };

    const onScroll = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const next = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      scrollRef.current.velocity = next - scrollRef.current.target;
      scrollRef.current.target = next;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointerRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    onScroll();

    let frameId = 0;
    let disposed = false;
    let prevTime = performance.now();
    const clock = new THREE.Clock();

    const afterDraw = (cb: () => void) => {
      try {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl || !gl.fenceSync) {
          frameId = window.setTimeout(cb, 85);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (status === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 6);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 85);
          }
        };
        frameId = window.setTimeout(poll, 6);
      } catch {
        frameId = window.setTimeout(cb, 85);
      }
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;
      const elapsed = clock.getElapsedTime();

      // Smooth route accent transition
      _targetColor.setHex(MODE_ACCENTS[modeRef.current]);
      accentLight.color.lerp(_targetColor, 1 - Math.exp(-3.5 * dt));
      gateAccentMat.color.lerp(_targetColor, 1 - Math.exp(-3.5 * dt));
      gateAccentMat.emissive.lerp(_targetColor, 1 - Math.exp(-3.5 * dt));
      floorUniforms.uAccent.value.lerp(_targetColor, 1 - Math.exp(-3.5 * dt));
      pUniforms.uAccent.value.lerp(_targetColor, 1 - Math.exp(-3.5 * dt));

      // Smooth scroll progress for camera travel
      scrollRef.current.current = THREE.MathUtils.damp(
        scrollRef.current.current,
        scrollRef.current.target,
        3.2,
        dt
      );
      const s = scrollRef.current.current;

      // Update uniforms
      if (!reducedMotion) {
        floorUniforms.uTime.value = elapsed;
        pUniforms.uTime.value = elapsed;
      }
      floorUniforms.uScroll.value = s;

      // Travel camera smoothly along the infinite monolith avenue
      const camTargetZ = 12 - s * 28;
      const camTargetY = 3.2 - s * 1.1 - pointerRef.current.y * (reducedMotion ? 0 : 0.85);
      const camTargetX = pointerRef.current.x * (reducedMotion ? 0 : 1.65) + Math.sin(s * Math.PI * 2) * 1.4;

      camera.position.x = THREE.MathUtils.damp(camera.position.x, camTargetX, 3.0, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, camTargetY, 3.0, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, camTargetZ, 3.4, dt);
      camera.lookAt(0, 1.8 - s * 0.6, camTargetZ - 26);

      // Subtle horizon banking synced with scroll velocity
      accentLight.position.z = camTargetZ - 34;

      // Animate floating portal gates with infinite wrap
      for (let i = 0; i < gates.length; i++) {
        const entry = gates[i];
        if (!reducedMotion) {
          entry.g.rotation.z += entry.rotSpeed * dt * (modeRef.current === 'lab' ? 1.8 : 1.0);
        }
        // Subtle parallax shift synced to scroll
        const loopOffset = (s * 42) % 108;
        let gz = entry.baseZ + loopOffset;
        if (gz > 16) gz -= 108;
        entry.g.position.z = gz;
      }

      // Animate metallic shards
      for (let i = 0; i < shardCount; i++) {
        const sd = shardData[i];
        const t = reducedMotion ? 0 : elapsed * sd.speed + sd.phase;
        let sz = sd.z + (s * 42) % 115;
        if (sz > 18) sz -= 115;
        _dummy.position.set(
          sd.x + Math.sin(t * 0.6) * 0.9,
          sd.y + Math.cos(t * 0.8) * 0.8,
          sz
        );
        _dummy.rotation.set(t * 0.55, t * 0.7, t * 0.25);
        _dummy.scale.set(sd.scale, sd.scale * 1.45, sd.scale * 0.65);
        _dummy.updateMatrix();
        shards.setMatrixAt(i, _dummy.matrix);
      }
      shards.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);

      if (reducedMotion) {
        // Re-render gently only when scrolled/resized under reduced motion
        frameId = window.setTimeout(tick, 220);
      } else if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, []);

  if (failed) return null;

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none opacity-80"
    />
  );
}
