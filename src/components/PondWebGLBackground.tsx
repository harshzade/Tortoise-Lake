import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface PondWebGLBackgroundProps {
  bloomEnabled: boolean;
  isPaused: boolean;
  ripplePulseCount: number;
}

const _vec3 = new THREE.Vector3();
const _dummy = new THREE.Object3D();

export const PondWebGLBackground: React.FC<PondWebGLBackgroundProps> = ({
  bloomEnabled,
  isPaused,
  ripplePulseCount,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const stateRef = useRef({
    bloomEnabled,
    isPaused,
    pulseIntensity: 0,
  });

  useEffect(() => {
    stateRef.current.bloomEnabled = bloomEnabled;
  }, [bloomEnabled]);

  useEffect(() => {
    stateRef.current.isPaused = isPaused;
  }, [isPaused]);

  useEffect(() => {
    if (ripplePulseCount > 0) {
      stateRef.current.pulseIntensity = 1.0;
    }
  }, [ripplePulseCount]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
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
      setWebglFailed(true);
      return;
    }

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 240);

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = false;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.appendChild(canvas);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const onContextRestored = () => {
      setWebglFailed(false);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x06141f);
    scene.fog = new THREE.FogExp2(0x06141f, 0.042);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    camera.position.set(0, 14.5, 11.5);
    camera.lookAt(0, 0, 0);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // Three-point warm/cool pond lighting
    const hemiLight = new THREE.HemisphereLight(0x4fdbc8, 0x060e20, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffc174, 1.35);
    keyLight.position.set(8, 12, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x5bb8fe, 0.85);
    rimLight.position.set(-10, 7, -8);
    scene.add(rimLight);

    // Procedural Water Plane extended beyond edges with onBeforeCompile ripples & caustics
    const waterUniforms = {
      uTime: { value: 0 },
      uPulse: { value: 0 },
      uBloom: { value: bloomEnabled ? 1.0 : 0.35 },
    };

    const waterGeo = new THREE.PlaneGeometry(38, 28, 48, 36);
    waterGeo.rotateX(-Math.PI / 2);

    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x08222e,
      roughness: 0.22,
      metalness: 0.18,
      envMapIntensity: 1.2,
    });

    waterMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = waterUniforms.uTime;
      shader.uniforms.uPulse = waterUniforms.uPulse;
      shader.uniforms.uBloom = waterUniforms.uBloom;

      shader.vertexShader =
        `
        uniform float uTime;
        uniform float uPulse;
        varying vec3 vPondPos;
      ` +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
          #include <begin_vertex>
          float waveA = sin(transformed.x * 0.55 + uTime * 1.15) * 0.12;
          float waveB = cos(transformed.z * 0.65 - uTime * 0.9) * 0.10;
          float distC = length(transformed.xz);
          float ripple = sin(distC * 1.9 - uTime * 3.2) * exp(-distC * 0.12) * (0.08 + uPulse * 0.28);
          transformed.y += waveA + waveB + ripple;
          vPondPos = transformed;
        `
        );

      shader.fragmentShader =
        `
        uniform float uTime;
        uniform float uPulse;
        uniform float uBloom;
        varying vec3 vPondPos;
      ` +
        shader.fragmentShader.replace(
          '#include <color_fragment>',
          `
          #include <color_fragment>
          float caustic1 = sin(vPondPos.x * 1.4 + uTime * 1.1) * cos(vPondPos.z * 1.3 - uTime * 0.85);
          float caustic2 = sin((vPondPos.x + vPondPos.z) * 1.9 - uTime * 1.4);
          float causticMask = smoothstep(0.35, 0.98, (caustic1 + caustic2) * 0.5 + 0.5);
          float centerGlow = exp(-length(vPondPos.xz) * 0.14);
          vec3 tealCaustic = vec3(0.18, 0.72, 0.66) * causticMask * (0.22 * uBloom + uPulse * 0.25);
          vec3 amberAccent = vec3(0.85, 0.56, 0.18) * centerGlow * 0.09 * uBloom;
          diffuseColor.rgb += tealCaustic + amberAccent;
        `
        );
    };

    const waterMesh = new THREE.Mesh(waterGeo, waterMat);
    scene.add(waterMesh);

    // Subtle deep pond floor beneath water
    const floorGeo = new THREE.PlaneGeometry(42, 32);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x040d18,
      roughness: 0.92,
      metalness: 0.05,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.y = -0.85;
    scene.add(floorMesh);

    // Instanced floating bioluminescent motes & lily pads (3-part composite feel)
    const lilyCount = 26;
    const lilyGeo = new THREE.CylinderGeometry(0.42, 0.45, 0.06, 16);
    const lilyMat = new THREE.MeshStandardMaterial({
      color: 0x0e5e58,
      roughness: 0.55,
      metalness: 0.08,
    });
    const lilyInstanced = new THREE.InstancedMesh(lilyGeo, lilyMat, lilyCount);
    const lilyData: Array<{ x: number; z: number; scale: number; phase: number; rot: number }> = [];

    for (let i = 0; i < lilyCount; i++) {
      const angle = (i / lilyCount) * Math.PI * 2 + (i % 3) * 0.4;
      const radius = 5.5 + (i % 5) * 2.1;
      const x = Math.cos(angle) * radius * 1.25;
      const z = Math.sin(angle) * radius * 0.82;
      const scale = 0.75 + (i % 4) * 0.22;
      lilyData.push({ x, z, scale, phase: i * 0.7, rot: angle });
      _dummy.position.set(x, 0.04, z);
      _dummy.rotation.set(0, angle, 0);
      _dummy.scale.set(scale, 1, scale * 0.85);
      _dummy.updateMatrix();
      lilyInstanced.setMatrixAt(i, _dummy.matrix);
      lilyInstanced.setColorAt(
        i,
        new THREE.Color(i % 2 === 0 ? 0x0b6b62 : 0x137a6f).offsetHSL(0, 0, (i % 3) * 0.03)
      );
    }
    lilyInstanced.computeBoundingSphere();
    scene.add(lilyInstanced);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let lastTimeMs = performance.now();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync && gl.deleteSync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const nowMs = performance.now();
      const delta = Math.min((nowMs - lastTimeMs) / 1000, 0.1);
      lastTimeMs = nowMs;
      const { isPaused: paused, bloomEnabled: bloom } = stateRef.current;

      if (!paused) {
        waterUniforms.uTime.value += delta;
      }

      if (stateRef.current.pulseIntensity > 0) {
        stateRef.current.pulseIntensity = Math.max(0, stateRef.current.pulseIntensity - delta * 1.4);
      }
      waterUniforms.uPulse.value = stateRef.current.pulseIntensity;
      waterUniforms.uBloom.value = THREE.MathUtils.damp(
        waterUniforms.uBloom.value,
        bloom ? 1.0 : 0.35,
        5,
        delta
      );

      // Gentle bobbing on outer lily pads
      const t = waterUniforms.uTime.value;
      for (let i = 0; i < lilyCount; i++) {
        const d = lilyData[i];
        _dummy.position.set(d.x, 0.04 + Math.sin(t * 1.2 + d.phase) * 0.04, d.z);
        _dummy.rotation.set(
          Math.sin(t + d.phase) * 0.03,
          d.rot + Math.sin(t * 0.3 + d.phase) * 0.05,
          0
        );
        _dummy.scale.set(d.scale, 1, d.scale * 0.85);
        _dummy.updateMatrix();
        lilyInstanced.setMatrixAt(i, _dummy.matrix);
      }
      lilyInstanced.instanceMatrix.needsUpdate = true;

      _vec3.set(Math.sin(t * 0.15) * 0.35, 14.5, 11.5);
      camera.position.lerp(_vec3, 0.04);
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    const handleResize = () => {
      if (!container || disposed) return;
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 240);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      waterGeo.dispose();
      waterMat.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      lilyGeo.dispose();
      lilyMat.dispose();
      envTex.dispose();
      renderer.dispose();

      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{
        background: 'linear-gradient(180deg, #06151f 0%, #09222c 55%, #04121a 100%)',
      }}
    >
      {!webglFailed && <div ref={mountRef} className="w-full h-full" />}
    </div>
  );
};
