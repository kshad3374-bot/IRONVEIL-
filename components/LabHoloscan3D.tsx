'use client';

import React, { useEffect, useRef, useState } from 'react';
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

export interface LabHoloscanProps {
  status: 'verified' | 'invalid' | 'unavailable';
  isScanning: boolean;
  lotCode: string;
}

const STATUS_COLOR = {
  verified: 0xd4ff3a,
  scanning: 0xff5a1f,
  unavailable: 0x7a7f87,
  invalid: 0xff5449,
};

const _targetCol = new THREE.Color();

/**
 * Interactive 3D Molecular Containment Scanner for the Batch Verification Portal.
 * Reacts physically in speed, laser sweep, and color state to verified / scanning /
 * unavailable / invalid states. Clearly labeled as a demonstration visualization.
 */
export function LabHoloscan3D({ status, isScanning, lotCode }: LabHoloscanProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [failed, setFailed] = useState(false);

  const stateRef = useRef({ status, isScanning });
  useEffect(() => {
    stateRef.current = { status, isScanning };
  }, [status, isScanning]);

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
      const t = window.setTimeout(() => setFailed(true), 0);
      return () => window.clearTimeout(t);
    }

    const w = container.clientWidth || 320;
    const h = container.clientHeight || 220;
    renderer.setSize(w, h);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 40);
    camera.position.set(0, 0.4, 4.6);

    const disposables: { dispose: () => void }[] = [envTex];
    const track = <T extends { dispose: () => void }>(obj: T): T => {
      disposables.push(obj);
      return obj;
    };

    const hemi = new THREE.HemisphereLight(0xd2d8e2, 0x161618, 0.65);
    scene.add(hemi);
    const coreLight = new THREE.PointLight(STATUS_COLOR.verified, 22, 10, 2);
    coreLight.position.set(0, 0, 1.5);
    scene.add(coreLight);

    const assembly = new THREE.Group();
    scene.add(assembly);

    // Core faceted crystalline sample core
    const coreGeo = track(new THREE.IcosahedronGeometry(0.68, 1));
    const coreMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x1b1e23,
        metalness: 0.92,
        roughness: 0.16,
        emissive: new THREE.Color(STATUS_COLOR.verified),
        emissiveIntensity: 0.35,
      })
    );
    const core = new THREE.Mesh(coreGeo, coreMat);
    assembly.add(core);

    // Outer diagnostic wireframe cage
    const cageGeo = track(new THREE.IcosahedronGeometry(0.96, 1));
    const cageWireGeo = track(new THREE.WireframeGeometry(cageGeo));
    const cageMat = track(
      new THREE.LineBasicMaterial({
        color: STATUS_COLOR.verified,
        transparent: true,
        opacity: 0.52,
      })
    );
    const cage = new THREE.LineSegments(cageWireGeo, cageMat);
    assembly.add(cage);

    // Precision gimbal rings
    const ring1Geo = track(new THREE.TorusGeometry(1.26, 0.018, 10, 72));
    const ringMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xd0d6de,
        metalness: 0.94,
        roughness: 0.18,
      })
    );
    const ring1 = new THREE.Mesh(ring1Geo, ringMat);
    ring1.rotation.x = Math.PI * 0.38;
    assembly.add(ring1);

    const ring2Geo = track(new THREE.TorusGeometry(1.48, 0.012, 10, 72));
    const ring2Mat = track(
      new THREE.MeshStandardMaterial({
        color: STATUS_COLOR.verified,
        emissive: STATUS_COLOR.verified,
        emissiveIntensity: 1.4,
      })
    );
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.y = Math.PI * 0.35;
    assembly.add(ring2);

    // Horizontal holographic laser scan disc
    const scanGeo = track(new THREE.RingGeometry(0.75, 1.56, 64));
    const scanMat = track(
      new THREE.MeshBasicMaterial({
        color: STATUS_COLOR.verified,
        transparent: true,
        opacity: 0.25,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const scanDisc = new THREE.Mesh(scanGeo, scanMat);
    scanDisc.rotation.x = Math.PI / 2;
    scene.add(scanDisc);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const ro = new ResizeObserver(() => {
      const nw = container.clientWidth || 1;
      const nh = container.clientHeight || 1;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(container);

    let frameId = 0;
    let disposed = false;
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
          const s = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (s === gl.UNSIGNALED) {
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

      const cur = stateRef.current;
      const colHex = cur.isScanning
        ? STATUS_COLOR.scanning
        : STATUS_COLOR[cur.status];
      _targetCol.setHex(colHex);

      coreMat.emissive.lerp(_targetCol, 1 - Math.exp(-5 * dt));
      cageMat.color.lerp(_targetCol, 1 - Math.exp(-5 * dt));
      ring2Mat.color.lerp(_targetCol, 1 - Math.exp(-5 * dt));
      ring2Mat.emissive.lerp(_targetCol, 1 - Math.exp(-5 * dt));
      scanMat.color.lerp(_targetCol, 1 - Math.exp(-5 * dt));
      coreLight.color.lerp(_targetCol, 1 - Math.exp(-5 * dt));

      const speedMult = cur.isScanning ? 3.8 : cur.status === 'invalid' ? 1.8 : cur.status === 'unavailable' ? 0.35 : 1.0;

      if (!reducedMotion) {
        core.rotation.y += dt * 0.65 * speedMult;
        core.rotation.x += dt * 0.28 * speedMult;
        cage.rotation.y -= dt * 0.42 * speedMult;
        ring1.rotation.z += dt * 0.5 * speedMult;
        ring2.rotation.x -= dt * 0.72 * speedMult;
        scanDisc.position.y = Math.sin(elapsed * (cur.isScanning ? 5.2 : 1.4)) * 1.05;
        scanMat.opacity = cur.isScanning ? 0.45 : 0.16;
      }

      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = window.requestAnimationFrame(tick);
    };

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      ro.disconnect();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, []);

  if (failed) return null;

  return (
    <div className="relative h-52 w-full rounded bg-obsidian border border-outline-variant overflow-hidden">
      <div ref={mountRef} className="w-full h-full" aria-hidden="true" />
      <div className="pointer-events-none absolute top-2.5 left-3 flex flex-col gap-0.5">
        <span className="text-[10px] uppercase tracking-[0.2em] text-on-surface-variant">
          3D Containment Scan · Demo
        </span>
        <span className="text-xs font-semibold tabular-nums text-bone">
          {isScanning ? 'Scanning...' : lotCode}
        </span>
      </div>
      <div className="pointer-events-none absolute bottom-2.5 right-3 text-[10px] uppercase tracking-[0.2em] text-secondary">
        {isScanning
          ? 'Active Sweep'
          : status === 'verified'
            ? 'Verified Demo'
            : status === 'unavailable'
              ? 'Archived'
              : 'Not Found'}
      </div>
    </div>
  );
}
