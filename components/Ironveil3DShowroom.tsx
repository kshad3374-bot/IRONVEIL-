'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { ChevronDown, ChevronUp, Layers, RotateCcw } from 'lucide-react';
import {
  createCapTopTexture,
  createContactShadowTexture,
  createKnurlBumpTexture,
  createPlinthTexture,
  createPowderTexture,
  createTubLabelTexture,
} from '@/lib/ironveil3dTextures';

export interface ShowroomProps {
  mode?: 'hero' | 'showroom';
  title?: string;
  subtitle?: string;
  flavor?: string;
  accentHex?: string;
  metricValue?: string;
  metricLabel?: string;
  lotCode?: string;
  servings?: string;
  className?: string;
  showDock?: boolean;
}

type LightingPreset = 'ember' | 'chrome' | 'midnight';
type CameraPreset = 'hero' | 'macro' | 'exploded';

const CAMERA_TARGETS: Record<
  CameraPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  hero: { pos: [0.35, 1.55, 5.1], target: [0, 1.25, 0] },
  macro: { pos: [1.45, 2.55, 2.95], target: [0, 1.9, 0] },
  exploded: { pos: [1.9, 2.65, 5.8], target: [0, 1.75, 0] },
};

const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _shardDummy = new THREE.Object3D();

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

export function Ironveil3DShowroom({
  mode = 'showroom',
  title = 'Whey Isolate 01',
  subtitle = 'Grass-Fed Formula',
  flavor = 'Obsidian Cocoa',
  accentHex = '#FF5A1F',
  metricValue = '25g',
  metricLabel = 'Whey Protein',
  lotCode = 'IV-2026-084',
  servings = '30 Servings',
  className = '',
  showDock = true,
}: ShowroomProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [dockOpen, setDockOpen] = useState(mode === 'showroom');
  const [exploded, setExploded] = useState(false);
  const [lighting, setLighting] = useState<LightingPreset>('ember');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('hero');

  // Mutable refs so React UI updates never rebuild WebGL context
  const stateRef = useRef({
    exploded: 0,
    lighting: 'ember' as LightingPreset,
    cameraPreset: 'hero' as CameraPreset,
    scriptedCamActive: false,
    accentHex,
    pointerX: 0,
    pointerY: 0,
    labelDirty: false,
    labelConfig: {
      title,
      subtitle,
      flavor,
      accentHex,
      metricValue,
      metricLabel,
      lotCode,
      servings,
    },
  });

  useEffect(() => {
    stateRef.current.exploded = exploded ? 1 : 0;
  }, [exploded]);

  useEffect(() => {
    stateRef.current.lighting = lighting;
  }, [lighting]);

  useEffect(() => {
    stateRef.current.cameraPreset = cameraPreset;
    stateRef.current.scriptedCamActive = true;
  }, [cameraPreset]);

  useEffect(() => {
    stateRef.current.accentHex = accentHex;
    stateRef.current.labelConfig = {
      title,
      subtitle,
      flavor,
      accentHex,
      metricValue,
      metricLabel,
      lotCode,
      servings,
    };
    stateRef.current.labelDirty = true;
  }, [title, subtitle, flavor, accentHex, metricValue, metricLabel, lotCode, servings]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      const t = window.setTimeout(() => setWebglFailed(true), 0);
      return () => window.clearTimeout(t);
    }

    const width = container.clientWidth || 540;
    const height = container.clientHeight || 480;
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0a0a0b, 0.068);

    // Zero-dependency procedural Studio Environment Map (RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);
    camera.position.set(
      mode === 'hero' ? 0.55 : 0.35,
      mode === 'hero' ? 1.55 : 1.55,
      mode === 'hero' ? 5.25 : 5.1
    );

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.enableZoom = mode === 'showroom';
    controls.minDistance = 2.6;
    controls.maxDistance = 8.0;
    controls.maxPolarAngle = Math.PI * 0.52;
    controls.minPolarAngle = Math.PI * 0.14;
    controls.target.set(0, 1.25, 0);
    controls.addEventListener('start', () => {
      stateRef.current.scriptedCamActive = false;
    });

    // Studio Lighting Rig (warm key + cool hemi + electric ember rim + optional softboxes)
    const hemiLight = new THREE.HemisphereLight(0xc2cad6, 0x161412, 0.55);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1e0, 2.3);
    keyLight.position.set(3.8, 5.8, 4.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -3.2;
      keyLight.shadow.camera.right = 3.2;
      keyLight.shadow.camera.top = 4.2;
      keyLight.shadow.camera.bottom = -1.5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(new THREE.Color(accentHex), 28, 12, 2);
    rimLight.position.set(-2.6, 2.2, -2.1);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0x9fb4cc, 0.95);
    fillLight.position.set(-4.2, 2.0, 2.5);
    scene.add(fillLight);

    const softboxes: THREE.RectAreaLight[] = [];
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const sb1 = new THREE.RectAreaLight(0xffffff, 2.4, 2.5, 4.5);
      sb1.position.set(3.8, 2.5, 1.6);
      sb1.lookAt(0, 1.3, 0);
      scene.add(sb1);
      softboxes.push(sb1);

      const sb2 = new THREE.RectAreaLight(new THREE.Color(accentHex), 2.8, 1.4, 4.2);
      sb2.position.set(-3.4, 2.0, -1.2);
      sb2.lookAt(0, 1.3, 0);
      scene.add(sb2);
      softboxes.push(sb2);
    }

    // Track disposable resources
    const disposables: { dispose: () => void }[] = [envTex];
    const track = <T extends { dispose: () => void }>(obj: T): T => {
      disposables.push(obj);
      return obj;
    };

    // Architectural Machined Plinth Base (grounded at y = 0)
    const plinthTex = track(createPlinthTexture(accentHex, maxAniso));
    const plinthGeo = track(new THREE.CylinderGeometry(1.95, 2.15, 0.24, 72));
    const plinthMat = track(
      new THREE.MeshPhysicalMaterial({
        map: plinthTex,
        color: 0xffffff,
        metalness: 0.72,
        roughness: 0.28,
        clearcoat: 0.35,
      })
    );
    const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
    plinthMesh.position.y = -0.12;
    plinthMesh.receiveShadow = true;
    scene.add(plinthMesh);

    const plinthRingGeo = track(new THREE.TorusGeometry(1.98, 0.018, 16, 96));
    const plinthRingMat = track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(accentHex),
        emissive: new THREE.Color(accentHex),
        emissiveIntensity: 1.4,
        metalness: 0.6,
        roughness: 0.22,
      })
    );
    const plinthRing = new THREE.Mesh(plinthRingGeo, plinthRingMat);
    plinthRing.rotation.x = Math.PI / 2;
    plinthRing.position.y = 0.004;
    scene.add(plinthRing);

    // Soft radial contact shadow directly beneath tub
    const shadowTex = track(createContactShadowTexture());
    const shadowGeo = track(new THREE.PlaneGeometry(2.8, 2.8));
    const shadowMat = track(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.62,
      })
    );
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.01;
    scene.add(shadowPlane);

    // ── Brutalist Architectural Sanctum: 4 Framing Monolith Pylons + Accent Light Strips ──
    const pylonGeo = track(new THREE.BoxGeometry(0.28, 3.8, 0.42));
    const pylonMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x16181d,
        metalness: 0.78,
        roughness: 0.32,
        clearcoat: 0.3,
      })
    );
    const stripGeo = track(new THREE.BoxGeometry(0.035, 3.2, 0.05));
    const stripMat = track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(accentHex),
        emissive: new THREE.Color(accentHex),
        emissiveIntensity: 1.65,
        metalness: 0.5,
        roughness: 0.2,
      })
    );
    const pylonAngles = [Math.PI * 0.26, Math.PI * 0.74, Math.PI * 1.26, Math.PI * 1.74];
    const pylonRadius = 3.1;
    for (let i = 0; i < pylonAngles.length; i++) {
      const a = pylonAngles[i];
      const pylonGroup = new THREE.Group();
      const body = new THREE.Mesh(pylonGeo, pylonMat);
      const strip = new THREE.Mesh(stripGeo, stripMat);
      strip.position.set(0, 0.05, 0.215);
      pylonGroup.add(body, strip);
      pylonGroup.position.set(Math.cos(a) * pylonRadius, 1.45, Math.sin(a) * pylonRadius);
      pylonGroup.lookAt(0, 1.45, 0);
      scene.add(pylonGroup);
    }

    // ── GLSL Animated Radial Shockwave Energy Floor Ring ──
    const waveUniforms = {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(accentHex) },
    };
    const waveGeo = track(new THREE.PlaneGeometry(7.2, 7.2));
    const waveMat = track(
      new THREE.ShaderMaterial({
        uniforms: waveUniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform vec3 uColor;
          varying vec2 vUv;
          void main() {
            vec2 p = vUv * 2.0 - 1.0;
            float r = length(p);
            if (r > 1.0 || r < 0.34) discard;
            float ripple = smoothstep(0.92, 1.0, sin(r * 22.0 - uTime * 2.6));
            float outerRing = smoothstep(0.025, 0.0, abs(r - 0.86));
            float fade = smoothstep(1.0, 0.55, r) * smoothstep(0.34, 0.44, r);
            float alpha = (ripple * 0.26 + outerRing * 0.38) * fade;
            gl_FragColor = vec4(uColor, alpha);
          }
        `,
      })
    );
    const waveDisc = new THREE.Mesh(waveGeo, waveMat);
    waveDisc.rotation.x = -Math.PI / 2;
    waveDisc.position.y = -0.22;
    scene.add(waveDisc);

    // ── Floating Chrome Orbital Shards (expand radially on Exploded View) ──
    const shardCount = 24;
    const shardGeo = track(new THREE.OctahedronGeometry(0.11, 0));
    const shardMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xd4dae2,
        metalness: 0.96,
        roughness: 0.14,
      })
    );
    const shardMesh = new THREE.InstancedMesh(shardGeo, shardMat, shardCount);
    shardMesh.frustumCulled = false;
    const shardMeta = Array.from({ length: shardCount }, (_, i) => ({
      angle: (i / shardCount) * Math.PI * 2,
      radius: 1.55 + (i % 4) * 0.34,
      y: 0.55 + ((i * 0.47) % 2.15),
      scale: 0.6 + (i % 3) * 0.32,
      speed: (i % 2 === 0 ? 1 : -1) * (0.28 + (i % 5) * 0.07),
      phase: i * 0.9,
    }));
    scene.add(shardMesh);

    // Orbiting precision chrome gimbal rings around hero
    const orbitRingGroup = new THREE.Group();
    orbitRingGroup.position.y = 1.25;
    const outerArcGeo = track(new THREE.TorusGeometry(1.62, 0.01, 12, 128));
    const chromeArcMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xd9dde4,
        metalness: 0.96,
        roughness: 0.14,
      })
    );
    const outerArc = new THREE.Mesh(outerArcGeo, chromeArcMat);
    outerArc.rotation.set(Math.PI * 0.44, 0.22, 0);
    orbitRingGroup.add(outerArc);

    const innerArcGeo = track(new THREE.TorusGeometry(1.42, 0.008, 12, 128));
    const innerArc = new THREE.Mesh(innerArcGeo, plinthRingMat);
    innerArc.rotation.set(Math.PI * 0.56, -0.35, 0.18);
    orbitRingGroup.add(innerArc);
    scene.add(orbitRingGroup);

    // COMPOSITE 9-PART PROCEDURAL SUPPLEMENT VESSEL (THREE.Group)
    const tubGroup = new THREE.Group();
    tubGroup.position.y = 0.02;
    scene.add(tubGroup);

    const obsidianMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x141519,
        metalness: 0.28,
        roughness: 0.56,
        clearcoat: 0.25,
        clearcoatRoughness: 0.4,
      })
    );

    const brushedChromeMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xc5cbd4,
        metalness: 0.94,
        roughness: 0.2,
        anisotropy: 0.75,
      })
    );

    // Part 1: Machined lower base foot (LatheGeometry)
    const footPoints = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.84, 0.0),
      new THREE.Vector2(0.92, 0.06),
      new THREE.Vector2(0.92, 0.16),
      new THREE.Vector2(0.88, 0.2),
    ];
    const footGeo = track(new THREE.LatheGeometry(footPoints, 64));
    const footMesh = new THREE.Mesh(footGeo, brushedChromeMat);
    footMesh.castShadow = !isSoftwareGl;
    tubGroup.add(footMesh);

    // Part 2: Main Matte Obsidian Body with Procedural Wraparound IRONVEIL Label
    let labelTex = track(createTubLabelTexture(stateRef.current.labelConfig, maxAniso));
    const bodyGeo = track(new THREE.CylinderGeometry(0.92, 0.92, 1.56, 72, 1, false));
    const labelMat = track(
      new THREE.MeshPhysicalMaterial({
        map: labelTex,
        metalness: 0.18,
        roughness: 0.48,
        clearcoat: 0.35,
        clearcoatRoughness: 0.32,
      })
    );
    const bodyMesh = new THREE.Mesh(bodyGeo, [labelMat, obsidianMat, obsidianMat]);
    bodyMesh.position.y = 0.96;
    bodyMesh.castShadow = !isSoftwareGl;
    tubGroup.add(bodyMesh);

    // Part 3: Upper Metallic Tapered Shoulder Collar
    const shoulderPoints = [
      new THREE.Vector2(0.92, 0.0),
      new THREE.Vector2(0.91, 0.08),
      new THREE.Vector2(0.84, 0.18),
      new THREE.Vector2(0.72, 0.24),
      new THREE.Vector2(0.7, 0.26),
    ];
    const shoulderGeo = track(new THREE.LatheGeometry(shoulderPoints, 64));
    const shoulderMesh = new THREE.Mesh(shoulderGeo, obsidianMat);
    shoulderMesh.position.y = 1.73;
    shoulderMesh.castShadow = !isSoftwareGl;
    tubGroup.add(shoulderMesh);

    // Part 4: Floating Anodized Accent Ring (separates during exploded view)
    const accentBandGeo = track(new THREE.TorusGeometry(0.895, 0.022, 18, 84));
    const accentBandMat = track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(accentHex),
        emissive: new THREE.Color(accentHex),
        emissiveIntensity: 0.85,
        metalness: 0.72,
        roughness: 0.22,
      })
    );
    const accentBand = new THREE.Mesh(accentBandGeo, accentBandMat);
    accentBand.rotation.x = Math.PI / 2;
    accentBand.position.y = 1.76;
    tubGroup.add(accentBand);

    // Part 5: Threaded Neck Collar (exposed in exploded view)
    const neckGeo = track(new THREE.CylinderGeometry(0.69, 0.69, 0.24, 56));
    const neckMesh = new THREE.Mesh(neckGeo, obsidianMat);
    neckMesh.position.y = 2.04;
    tubGroup.add(neckMesh);

    const threadGeo = track(new THREE.TorusGeometry(0.705, 0.012, 8, 64));
    for (let i = 0; i < 3; i++) {
      const th = new THREE.Mesh(threadGeo, brushedChromeMat);
      th.rotation.x = Math.PI / 2;
      th.position.y = 1.98 + i * 0.055;
      tubGroup.add(th);
    }

    // Part 6: Sculpted Powder Mound Core (visible when cap & seal lift!)
    const powderTex = track(createPowderTexture());
    const powderGeo = track(new THREE.SphereGeometry(0.64, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.45));
    powderGeo.scale(1, 0.45, 1);
    const powderMat = track(
      new THREE.MeshStandardMaterial({
        map: powderTex,
        color: 0xf2eee5,
        roughness: 0.96,
        metalness: 0.0,
      })
    );
    const powderMound = new THREE.Mesh(powderGeo, powderMat);
    powderMound.position.y = 2.04;
    tubGroup.add(powderMound);

    // Part 7: Inner Brushed Induction Foil Seal Disc (lifts in exploded view)
    const sealGroup = new THREE.Group();
    const sealGeo = track(new THREE.CylinderGeometry(0.675, 0.675, 0.025, 48));
    const sealMesh = new THREE.Mesh(sealGeo, brushedChromeMat);
    sealGroup.add(sealMesh);
    sealGroup.position.y = 2.165;
    tubGroup.add(sealGroup);

    // Parts 8 & 9: Heavy Knurled Metallic Chrome Lid + Embossed IV Medallion Top
    const capGroup = new THREE.Group();
    const knurlTex = track(createKnurlBumpTexture(maxAniso));
    const capTopTex = track(createCapTopTexture(accentHex, maxAniso));
    const capBodyGeo = track(new THREE.CylinderGeometry(0.75, 0.77, 0.34, 72));
    const capSideMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x2c3037,
        metalness: 0.92,
        roughness: 0.24,
        bumpMap: knurlTex,
        bumpScale: 0.04,
      })
    );
    const capTopMat = track(
      new THREE.MeshPhysicalMaterial({
        map: capTopTex,
        metalness: 0.88,
        roughness: 0.2,
        clearcoat: 0.45,
      })
    );
    const capBody = new THREE.Mesh(capBodyGeo, [capSideMat, capTopMat, obsidianMat]);
    capBody.castShadow = !isSoftwareGl;
    capGroup.add(capBody);

    // Chamfered top rim ring
    const capRimGeo = track(new THREE.TorusGeometry(0.742, 0.018, 12, 72));
    const capRim = new THREE.Mesh(capRimGeo, brushedChromeMat);
    capRim.rotation.x = Math.PI / 2;
    capRim.position.y = 0.162;
    capGroup.add(capRim);

    capGroup.position.y = 2.28;
    tubGroup.add(capGroup);

    // Volumetric Shader Light Beam Cone behind the tub
    const beamUniforms = {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(accentHex) },
    };
    const beamGeo = track(new THREE.ConeGeometry(2.35, 6.4, 48, 1, true));
    const beamMat = track(
      new THREE.ShaderMaterial({
        uniforms: beamUniforms,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        vertexShader: `
          varying vec2 vUv;
          varying vec3 vNormalView;
          varying vec3 vViewPos;
          void main() {
            vUv = uv;
            vNormalView = normalize(normalMatrix * normal);
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vViewPos = -mv.xyz;
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform vec3 uColor;
          varying vec2 vUv;
          varying vec3 vNormalView;
          varying vec3 vViewPos;
          void main() {
            float fresnel = abs(dot(normalize(vNormalView), normalize(vViewPos)));
            float verticalFade = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.1, vUv.y);
            float pulse = 0.78 + 0.22 * sin(uTime * 1.4 + vUv.y * 5.0);
            float alpha = pow(fresnel, 1.8) * verticalFade * 0.14 * pulse;
            gl_FragColor = vec4(uColor, alpha);
          }
        `,
      })
    );
    const beamMesh = new THREE.Mesh(beamGeo, beamMat);
    beamMesh.position.set(0, 2.2, -0.5);
    scene.add(beamMesh);

    // Floating Powder & Ember Micro-Particles with custom GLSL Bokeh Shader
    const pCount = isSoftwareGl ? 60 : 120;
    const pPositions = new Float32Array(pCount * 3);
    const pSeeds = new Float32Array(pCount);
    for (let i = 0; i < pCount; i++) {
      const r = 1.1 + Math.random() * 2.2;
      const theta = Math.random() * Math.PI * 2;
      pPositions[i * 3] = Math.cos(theta) * r;
      pPositions[i * 3 + 1] = 0.15 + Math.random() * 3.1;
      pPositions[i * 3 + 2] = Math.sin(theta) * r;
      pSeeds[i] = Math.random();
    }
    const pGeo = track(new THREE.BufferGeometry());
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    pGeo.setAttribute('aSeed', new THREE.BufferAttribute(pSeeds, 1));

    const pUniforms = {
      uTime: { value: 0 },
      uAccent: { value: new THREE.Color(accentHex) },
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
            pos.y += sin(uTime * (0.4 + aSeed * 0.5) + aSeed * 20.0) * 0.18;
            pos.x += cos(uTime * 0.35 + aSeed * 15.0) * 0.08;
            vec4 mv = modelViewMatrix * vec4(pos, 1.0);
            gl_PointSize = (18.0 + aSeed * 26.0) / -mv.z;
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          uniform vec3 uAccent;
          varying float vSeed;
          void main() {
            float d = distance(gl_PointCoord, vec2(0.5));
            if (d > 0.5) discard;
            float glow = pow(1.0 - d * 2.0, 2.2);
            vec3 col = mix(vec3(0.95, 0.94, 0.9), uAccent, step(0.68, vSeed));
            gl_FragColor = vec4(col, glow * 0.65);
          }
        `,
      })
    );
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // ResizeObserver for crisp layout across desktop & mobile
    const ro = new ResizeObserver(() => {
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      stateRef.current.pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      stateRef.current.pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    if (mode === 'hero') {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }

    // Animation loop with software WebGL afterDraw pacing
    let frameId = 0;
    let disposed = false;
    let explodeCur = 0;
    let prevTime = performance.now();
    const clock = new THREE.Clock();

    const afterDraw = (cb: () => void) => {
      try {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl || !gl.fenceSync) {
          frameId = window.setTimeout(cb, 80);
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
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 6);
      } catch {
        frameId = window.setTimeout(cb, 80);
      }
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;
      const elapsed = clock.getElapsedTime();

      // Rebuild label texture cleanly when flavor/product props change
      if (stateRef.current.labelDirty) {
        stateRef.current.labelDirty = false;
        const oldTex = labelTex;
        labelTex = createTubLabelTexture(stateRef.current.labelConfig, maxAniso);
        labelMat.map = labelTex;
        labelMat.needsUpdate = true;
        oldTex.dispose();

        const nextCol = new THREE.Color(stateRef.current.accentHex);
        accentBandMat.color.copy(nextCol);
        accentBandMat.emissive.copy(nextCol);
        plinthRingMat.color.copy(nextCol);
        plinthRingMat.emissive.copy(nextCol);
        stripMat.color.copy(nextCol);
        stripMat.emissive.copy(nextCol);
        waveUniforms.uColor.value.copy(nextCol);
        beamUniforms.uColor.value.copy(nextCol);
        pUniforms.uAccent.value.copy(nextCol);
        rimLight.color.copy(nextCol);
        if (softboxes[1]) softboxes[1].color.copy(nextCol);
      }

      // Smooth lighting preset shifts
      const targetRim =
        stateRef.current.lighting === 'chrome'
          ? 12
          : stateRef.current.lighting === 'midnight'
            ? 38
            : 28;
      const targetKey =
        stateRef.current.lighting === 'chrome'
          ? 3.1
          : stateRef.current.lighting === 'midnight'
            ? 1.15
            : 2.3;
      rimLight.intensity = THREE.MathUtils.damp(rimLight.intensity, targetRim, 4, dt);
      keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, targetKey, 4, dt);

      // Smooth exploded-view kinematics
      explodeCur = THREE.MathUtils.damp(explodeCur, stateRef.current.exploded, 5.2, dt);
      capGroup.position.y = 2.28 + explodeCur * 0.95;
      sealGroup.position.y = 2.165 + explodeCur * 0.56;
      accentBand.position.y = 1.76 + explodeCur * 0.24;
      powderMound.position.y = 2.04 + explodeCur * 0.14;

      if (!reducedMotion) {
        // Subtle theatrical idle spin + float
        tubGroup.rotation.y += dt * (mode === 'hero' ? 0.34 : 0.16);
        tubGroup.position.y = 0.02 + Math.sin(elapsed * 1.4) * (mode === 'hero' ? 0.06 : 0.025);
        orbitRingGroup.rotation.y -= dt * 0.22;
        orbitRingGroup.rotation.z = Math.sin(elapsed * 0.6) * 0.06;
        beamUniforms.uTime.value = elapsed;
        waveUniforms.uTime.value = elapsed;
        pUniforms.uTime.value = elapsed;
      }

      // Animate floating chrome orbital shards; expand outward during exploded view
      for (let i = 0; i < shardCount; i++) {
        const sm = shardMeta[i];
        const t = reducedMotion ? 0 : elapsed * sm.speed + sm.phase;
        const r = sm.radius + explodeCur * 0.85;
        const a = sm.angle + (reducedMotion ? 0 : elapsed * 0.16);
        _shardDummy.position.set(
          Math.cos(a) * r,
          sm.y + Math.sin(t * 1.2) * 0.14 + explodeCur * 0.28,
          Math.sin(a) * r
        );
        _shardDummy.rotation.set(t * 0.7, t * 0.9, t * 0.4);
        _shardDummy.scale.set(sm.scale, sm.scale * 1.6, sm.scale * 0.65);
        _shardDummy.updateMatrix();
        shardMesh.setMatrixAt(i, _shardDummy.matrix);
      }
      shardMesh.instanceMatrix.needsUpdate = true;

      if (mode === 'hero' && !reducedMotion) {
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          0.55 + stateRef.current.pointerX * 0.5,
          3.2,
          dt
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          1.55 - stateRef.current.pointerY * 0.25,
          3.2,
          dt
        );
      } else if (stateRef.current.scriptedCamActive) {
        const preset = CAMERA_TARGETS[stateRef.current.cameraPreset];
        _targetPos.set(...preset.pos);
        _targetLook.set(...preset.target);
        camera.position.lerp(_targetPos, 1 - Math.exp(-5.0 * dt));
        controls.target.lerp(_targetLook, 1 - Math.exp(-5.0 * dt));
        if (camera.position.distanceTo(_targetPos) < 0.03) {
          stateRef.current.scriptedCamActive = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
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
      ro.disconnect();
      if (mode === 'hero') {
        window.removeEventListener('pointermove', onPointerMove);
      }
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      labelTex.dispose();
      renderer.dispose();
    };
  }, [mode]); // Intentionally mount WebGL context once per mode

  if (webglFailed) {
    return (
      <div
        className={`relative w-full h-full flex items-center justify-center bg-gradient-to-br from-surface-container via-obsidian to-surface-container-low border border-outline-variant rounded-lg p-8 text-center ${className}`}
      >
        <div>
          <p className="font-display text-3xl uppercase text-bone">{title}</p>
          <p className="text-xs uppercase tracking-widest text-primary mt-1">{flavor}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full overflow-hidden select-none ${className}`}>
      {/* Isolated WebGL mount container (no sibling HUD interference) */}
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        aria-label={`Interactive 3D model of IRONVEIL ${title}`}
      />

      {/* Quiet Spec Label (Top-Left, no pulsating dot, no backdrop blur over WebGL) */}
      <div className="pointer-events-none absolute top-3.5 left-4 z-10 flex flex-col gap-0.5">
        <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-secondary">
          Interactive 3D Render
        </span>
        <span className="text-xs font-medium uppercase tracking-wider text-bone/90">
          {flavor} · Drag to rotate
        </span>
      </div>

      {/* Collapsible Unified Bottom Control Dock (Zero Viewport Occlusion, solid rgba) */}
      {showDock && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center max-w-[94%]">
          <button
            type="button"
            onClick={() => setDockOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-t-md border border-b-0 border-outline-variant bg-[#121215]/92 text-[10px] font-semibold uppercase tracking-widest text-on-surface-variant hover:text-bone transition-colors"
          >
            {dockOpen ? (
              <>
                <ChevronDown className="w-3 h-3" />
                <span>Hide Controls</span>
              </>
            ) : (
              <>
                <ChevronUp className="w-3 h-3" />
                <span>3D Controls</span>
              </>
            )}
          </button>

          {dockOpen && (
            <div className="flex flex-wrap items-center justify-center gap-1.5 px-3 py-2 rounded-md border border-outline-variant bg-[#121215]/95 shadow-2xl">
              <button
                type="button"
                onClick={() => {
                  const next = !exploded;
                  setExploded(next);
                  setCameraPreset(next ? 'exploded' : 'hero');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-[11px] font-semibold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 ${
                  exploded
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-high text-bone hover:text-primary'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{exploded ? 'Assemble' : 'Explode View'}</span>
              </button>

              <div className="h-4 w-[1px] bg-outline-variant mx-1 hidden sm:block" />

              {(['ember', 'chrome', 'midnight'] as LightingPreset[]).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setLighting(preset)}
                  className={`px-2.5 py-1.5 rounded text-[11px] font-medium uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 ${
                    lighting === preset
                      ? 'bg-bone text-obsidian'
                      : 'text-on-surface-variant hover:text-bone'
                  }`}
                >
                  {preset}
                </button>
              ))}

              <div className="h-4 w-[1px] bg-outline-variant mx-1 hidden sm:block" />

              <button
                type="button"
                onClick={() => {
                  setCameraPreset('macro');
                  setExploded(false);
                }}
                className="px-2.5 py-1.5 rounded text-[11px] font-medium uppercase tracking-wider text-on-surface-variant hover:text-bone whitespace-nowrap shrink-0"
              >
                Macro
              </button>

              <button
                type="button"
                onClick={() => {
                  setCameraPreset('hero');
                  setExploded(false);
                }}
                aria-label="Reset 3D view"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-[11px] font-medium uppercase tracking-wider text-on-surface-variant hover:text-bone whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
