import { useEffect, useRef, useState } from 'preact/hooks';
import * as THREE from 'three';

type ViewId = 'hero' | 'kernel' | 'base' | 'ai' | 'desktop';
type LightPresetId = 'gradient' | 'obsidian' | 'aurora' | 'amber';
type StageDisplay = 'render' | 'webgl';

interface ViewConfig {
  id: ViewId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
  tier?: string;
  title: string;
  summary: string;
  chips: readonly string[];
  image?: string;
  imageAlt?: string;
}

interface LightConfig {
  id: LightPresetId;
  label: string;
  keyColor: number;
  keyIntensity: number;
  rimColor: number;
  rimIntensity: number;
  sparkColor: number;
  sparkIntensity: number;
  bgHex: number;
  fogHex: number;
}

const VIEW_ORDER: readonly ViewId[] = ['hero', 'kernel', 'base', 'ai', 'desktop'];
const LIGHT_ORDER: readonly LightPresetId[] = ['gradient', 'obsidian', 'aurora', 'amber'];

const VIEWS: Record<ViewId, ViewConfig> = {
  hero: {
    id: 'hero',
    label: 'Overview',
    position: [0.3, 0.7, 7.6],
    target: [0, 0.1, 0],
    title: 'FeatherOS 4-Tier 3D Architecture',
    summary:
      'Orbit through FeatherOS’s layered stack — custom Linux 7.3.4 kernel, hardened Debian 13 base, offline local AI core, and KDE Plasma 6 + Windows 11 RemoteApp shell.',
    chips: ['v2.6.0', 'Linux 7.3.4', '48 Packages', 'GPL-3.0'],
  },
  kernel: {
    id: 'kernel',
    label: 'Tier 1 · Kernel',
    position: [-3.9, -1.7, 5.2],
    target: [0, -0.75, 0],
    tier: 'Tier 1',
    title: 'Custom Linux 7.3.4 Agentic Kernel',
    summary:
      'Built natively as linux-image-7.3.4-featheros with built-in NVMe/Intel VMD storage drivers, eBPF/BTF, Landlock, sched_ext, io_uring, TPM 2.0, KVM, and zRAM.',
    chips: ['NVMe + VMD', 'eBPF + BTF', 'Landlock', '5.52 s Boot'],
    image: '/assets/tiers/tier-1-kernel.png',
    imageAlt: '3D render of custom Linux 7.3.4 silicon processor core and cryptographic shield ring',
  },
  base: {
    id: 'base',
    label: 'Tier 2 · Base',
    position: [4.2, -0.7, 4.9],
    target: [0, -0.2, 0],
    tier: 'Tier 2',
    title: 'Hardened Debian 13 & Btrfs Rollback',
    summary:
      'mmdebstrap Trixie foundation fortified with Kicksecure security-misc, AppArmor profiles, LUKS2 + Argon2id encryption, and 10 Btrfs subvolumes for instant GRUB rollback.',
    chips: ['Debian 13', 'Kicksecure', 'LUKS2', 'Btrfs Snapshots'],
    image: '/assets/tiers/tier-2-base.png',
    imageAlt: '3D render of amethyst crystal vault layers and Btrfs snapshot discs orbiting a lock core',
  },
  ai: {
    id: 'ai',
    label: 'Tier 3 · Local AI',
    position: [2.7, 2.3, 4.6],
    target: [0.35, 0.65, 0],
    tier: 'Tier 3',
    title: '100% Offline Local AI Core',
    summary:
      'featherd (/run/feather/ai.sock) bundles llama.cpp b13171 with Qwen2.5-0.5B-Instruct and SmolVLM-256M-Instruct under Landlock + seccomp-bpf + SHA-256 ledger sandboxing.',
    chips: ['Qwen2.5-0.5B', 'SmolVLM-256M', 'Meta+Space HUD', 'agent-ledger'],
    image: '/assets/tiers/tier-3-ai.png',
    imageAlt: '3D render of crystalline neural octahedron core suspended inside synaptic glass rings',
  },
  desktop: {
    id: 'desktop',
    label: 'Tier 4 · Desktop',
    position: [-2.8, 2.7, 5.1],
    target: [0, 0.55, 0],
    tier: 'Tier 4',
    title: 'KDE Plasma 6 & Windows 11 RemoteApp',
    summary:
      '48 native featheros-* packages unifying Wayland Plasma 6, offline-ready Store, Steam/Proton gaming, 13-step OOBE, and KVM + FreeRDP3 Windows 11 RemoteApp windows.',
    chips: ['Plasma 6', 'Win11 Mode', 'Steam/Proton', '13-Step OOBE'],
    image: '/assets/tiers/tier-4-desktop.png',
    imageAlt: '3D render of floating frosted-glass desktop workspace windows above a glowing dock',
  },
};

const LIGHTS: Record<LightPresetId, LightConfig> = {
  gradient: {
    id: 'gradient',
    label: 'Gradient Violet',
    keyColor: 0xc4b5fd,
    keyIntensity: 2.8,
    rimColor: 0x7453fa,
    rimIntensity: 2.6,
    sparkColor: 0xfaeeff,
    sparkIntensity: 4.8,
    bgHex: 0x13002f,
    fogHex: 0x13002f,
  },
  obsidian: {
    id: 'obsidian',
    label: 'Obsidian',
    keyColor: 0x5eead4,
    keyIntensity: 2.6,
    rimColor: 0x0ea5e9,
    rimIntensity: 2.0,
    sparkColor: 0xfbbf24,
    sparkIntensity: 4.5,
    bgHex: 0x060a10,
    fogHex: 0x060a10,
  },
  aurora: {
    id: 'aurora',
    label: 'Aurora',
    keyColor: 0x34d399,
    keyIntensity: 3.0,
    rimColor: 0x2dd4bf,
    rimIntensity: 2.8,
    sparkColor: 0x67e8f9,
    sparkIntensity: 4.0,
    bgHex: 0x041216,
    fogHex: 0x041216,
  },
  amber: {
    id: 'amber',
    label: 'Amber Spark',
    keyColor: 0xfde68a,
    keyIntensity: 2.7,
    rimColor: 0x14b8a6,
    rimIntensity: 2.1,
    sparkColor: 0xf59e0b,
    sparkIntensity: 5.5,
    bgHex: 0x0d0b0a,
    fogHex: 0x0d0b0a,
  },
};

function createParticleTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.35, 'rgba(196,181,253,0.68)');
    grad.addColorStop(1, 'rgba(19,0,47,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function createFeatherShape(): THREE.Shape {
  const shape = new THREE.Shape();
  shape.moveTo(-0.85, -1.65);
  shape.bezierCurveTo(-0.55, -0.55, -0.15, 0.75, 1.35, 1.85);
  shape.bezierCurveTo(1.15, 0.65, 0.65, -0.05, 0.15, -0.25);
  shape.bezierCurveTo(0.45, -0.35, 0.75, -0.45, 0.95, -0.55);
  shape.bezierCurveTo(0.45, -1.25, -0.15, -1.55, -0.85, -1.65);
  return shape;
}

function createSparkMesh(): THREE.Mesh {
  const geo = new THREE.OctahedronGeometry(0.28, 0);
  geo.scale(0.85, 1.35, 0.85);
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xe9d5ff,
    emissive: 0x7453fa,
    emissiveIntensity: 1.5,
    metalness: 0.35,
    roughness: 0.15,
    clearcoat: 1,
  });
  return new THREE.Mesh(geo, mat);
}

interface FeatherHero3DProps {
  mode?: 'hero' | 'studio';
}

export default function FeatherHero3D({ mode = 'hero' }: Readonly<FeatherHero3DProps>) {
  const mountRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<ViewId>('hero');
  const lightRef = useRef<LightPresetId>('gradient');

  const [viewId, setViewId] = useState<ViewId>('hero');
  const [lightId, setLightId] = useState<LightPresetId>('gradient');
  const [stageDisplay, setStageDisplay] = useState<StageDisplay>('webgl');
  const [webglError, setWebglError] = useState(false);

  const selectView = (id: ViewId) => {
    setViewId(id);
    if (mode === 'studio') {
      setStageDisplay(id === 'hero' ? 'webgl' : 'render');
    }
  };

  viewRef.current = viewId;
  lightRef.current = lightId;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch {
      setWebglError(true);
      return;
    }

    const reducedMotion = globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches;
    renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = 'block h-full w-full';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initialLight = LIGHTS[lightRef.current];
    scene.background = new THREE.Color(initialLight.bgHex);
    scene.fog = new THREE.FogExp2(initialLight.fogHex, 0.055);

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    renderer.setSize(width, height);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    camera.position.set(...VIEWS.hero.position);
    const currentTarget = new THREE.Vector3(...VIEWS.hero.target);

    // Lighting rig
    const ambient = new THREE.HemisphereLight(0xddd6fe, 0x13002f, 0.95);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(initialLight.keyColor, initialLight.keyIntensity);
    keyLight.position.set(5, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(initialLight.rimColor, initialLight.rimIntensity);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    const sparkPoint = new THREE.PointLight(initialLight.sparkColor, initialLight.sparkIntensity, 10, 1.6);
    sparkPoint.position.set(-1.3, 1.2, 1.5);
    scene.add(sparkPoint);

    // Core 3D Sculpture Group
    const heroGroup = new THREE.Group();
    scene.add(heroGroup);

    // Sculpted 3D Feather Vane
    const featherGeo = new THREE.ExtrudeGeometry(createFeatherShape(), {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.07,
      bevelSize: 0.06,
      bevelSegments: 5,
      curveSegments: 28,
    });
    featherGeo.center();
    const featherMat = new THREE.MeshPhysicalMaterial({
      color: 0x7453fa,
      emissive: 0x3b1c9e,
      emissiveIntensity: 0.45,
      metalness: 0.45,
      roughness: 0.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
    });
    const featherMesh = new THREE.Mesh(featherGeo, featherMat);
    featherMesh.rotation.z = -0.08;
    heroGroup.add(featherMesh);

    // Luminous Quill Spine
    const spineCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.05, -1.75, 0.11),
      new THREE.Vector3(-0.35, -0.55, 0.18),
      new THREE.Vector3(0.42, 0.62, 0.16),
      new THREE.Vector3(1.12, 1.72, 0.08),
    ]);
    const spineGeo = new THREE.TubeGeometry(spineCurve, 40, 0.038, 12, false);
    const spineMat = new THREE.MeshStandardMaterial({
      color: 0xfaeeff,
      emissive: 0xa78bfa,
      emissiveIntensity: 1.4,
      roughness: 0.2,
      metalness: 0.2,
    });
    const spineMesh = new THREE.Mesh(spineGeo, spineMat);
    heroGroup.add(spineMesh);

    // Orbiting AI Spark Crystal
    const sparkGroup = new THREE.Group();
    const sparkMesh = createSparkMesh();
    sparkMesh.position.set(-1.35, 1.25, 0.85);
    sparkGroup.add(sparkMesh);
    heroGroup.add(sparkGroup);

    // 4-Tier Architecture Orbital Rings + Nodes
    const ringSpecs = [
      { radius: 2.15, y: -0.78, tiltX: 1.42, tiltZ: 0.12, color: 0x5b37e8, nodeColor: 0xc4b5fd },
      { radius: 2.55, y: -0.25, tiltX: 1.32, tiltZ: -0.18, color: 0x7453fa, nodeColor: 0xe9d5ff },
      { radius: 2.95, y: 0.35, tiltX: 1.18, tiltZ: 0.22, color: 0x8b5cf6, nodeColor: 0xf5d0fe },
      { radius: 3.35, y: 0.82, tiltX: 1.46, tiltZ: -0.08, color: 0xa78bfa, nodeColor: 0xfaeeff },
    ];

    const ringGroups: THREE.Group[] = [];
    const nodeGeo = new THREE.SphereGeometry(0.11, 18, 18);
    const createdGeos: THREE.BufferGeometry[] = [featherGeo, spineGeo, sparkMesh.geometry, nodeGeo];
    const createdMats: THREE.Material[] = [featherMat, spineMat, sparkMesh.material as THREE.Material];

    for (const spec of ringSpecs) {
      const rGroup = new THREE.Group();
      rGroup.position.y = spec.y;
      rGroup.rotation.set(spec.tiltX, 0, spec.tiltZ);

      const torusGeo = new THREE.TorusGeometry(spec.radius, 0.018, 14, 128);
      const torusMat = new THREE.MeshStandardMaterial({
        color: spec.color,
        emissive: spec.color,
        emissiveIntensity: 0.55,
        transparent: true,
        opacity: 0.48,
        roughness: 0.25,
        metalness: 0.6,
      });
      const torus = new THREE.Mesh(torusGeo, torusMat);
      rGroup.add(torus);

      const nMat = new THREE.MeshStandardMaterial({
        color: spec.nodeColor,
        emissive: spec.nodeColor,
        emissiveIntensity: 1.8,
      });
      const nodeMesh = new THREE.Mesh(nodeGeo, nMat);
      nodeMesh.position.set(spec.radius, 0, 0);
      rGroup.add(nodeMesh);

      heroGroup.add(rGroup);
      ringGroups.push(rGroup);
      createdGeos.push(torusGeo);
      createdMats.push(torusMat, nMat);
    }

    // Soft Atmospheric Particle Field
    const particleCount = 160;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 14 - 2;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleTex = createParticleTexture();
    const particleMat = new THREE.PointsMaterial({
      size: 0.16,
      map: particleTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);
    createdGeos.push(particleGeo);
    createdMats.push(particleMat);

    // Interaction state
    let pointerX = 0;
    let pointerY = 0;
    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const handlePointerLeave = () => {
      pointerX = 0;
      pointerY = 0;
    };
    container.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave);

    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const targetPos = new THREE.Vector3();
    const targetLook = new THREE.Vector3();
    const targetBg = new THREE.Color();
    const targetKey = new THREE.Color();
    const targetRim = new THREE.Color();
    const targetSpark = new THREE.Color();
    const startTime = performance.now();
    let rafId = 0;
    let paused = false;

    const handleVisibility = () => {
      paused = document.hidden;
    };
    document.addEventListener('visibilitychange', handleVisibility);

    const animate = () => {
      rafId = globalThis.requestAnimationFrame(animate);
      if (paused) return;

      const t = reducedMotion ? 0 : (performance.now() - startTime) * 0.001;
      const v = VIEWS[viewRef.current];
      const l = LIGHTS[lightRef.current];

      // Smoothly blend lighting preset
      targetBg.setHex(l.bgHex);
      targetKey.setHex(l.keyColor);
      targetRim.setHex(l.rimColor);
      targetSpark.setHex(l.sparkColor);
      if (scene.background instanceof THREE.Color) {
        scene.background.lerp(targetBg, 0.06);
      }
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.lerp(targetBg, 0.06);
      }
      keyLight.color.lerp(targetKey, 0.06);
      keyLight.intensity += (l.keyIntensity - keyLight.intensity) * 0.06;
      rimLight.color.lerp(targetRim, 0.06);
      rimLight.intensity += (l.rimIntensity - rimLight.intensity) * 0.06;
      sparkPoint.color.lerp(targetSpark, 0.06);
      sparkPoint.intensity += (l.sparkIntensity - sparkPoint.intensity) * 0.06;

      // Gentle 3D sculptural animation
      heroGroup.position.y = Math.sin(t * 0.75) * 0.14;
      heroGroup.rotation.y = Math.sin(t * 0.25) * 0.18 + pointerX * 0.28;
      heroGroup.rotation.x = Math.cos(t * 0.22) * 0.06 + pointerY * 0.14;

      sparkMesh.rotation.y = t * 1.1;
      sparkMesh.rotation.x = t * 0.65;
      sparkPoint.position.set(
        sparkMesh.position.x + Math.sin(t * 0.9) * 0.2,
        sparkMesh.position.y + Math.cos(t * 1.1) * 0.15,
        sparkMesh.position.z + 0.5,
      );

      ringGroups.forEach((rg, idx) => {
        rg.rotation.y = t * (0.18 + idx * 0.05) * (idx % 2 === 0 ? 1 : -1);
      });

      particles.rotation.y = t * 0.025;

      // Smoothly fly camera to active vantage preset
      const scrollDrift = mode === 'hero' ? Math.min(globalThis.scrollY / 900, 1) * 1.1 : 0;
      targetPos.set(v.position[0], v.position[1] - scrollDrift * 0.45, v.position[2] + scrollDrift);
      targetLook.set(v.target[0], v.target[1], v.target[2]);
      camera.position.lerp(targetPos, 0.055);
      currentTarget.lerp(targetLook, 0.055);
      camera.lookAt(currentTarget);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      globalThis.cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', handleVisibility);
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      resizeObserver.disconnect();
      for (const g of createdGeos) g.dispose();
      for (const m of createdMats) m.dispose();
      particleTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [mode]);

  const activeView = VIEWS[viewId];
  const hasTierImage = Boolean(activeView.image);
  const showTierRender = mode === 'studio' && stageDisplay === 'render' && hasTierImage;
  const containerHeight = mode === 'studio' ? 'h-[72vh] min-h-[540px]' : 'h-[360px] sm:h-[440px]';

  if (webglError) {
    return (
      <div class={`relative flex items-center justify-center rounded-2xl border border-violet-400/30 bg-[#13002f] p-8 text-center ${containerHeight}`}>
        <div class="max-w-md space-y-3">
          <p class="font-mono text-xs uppercase tracking-wider text-violet-300">3D View Fallback</p>
          <p class="text-sm text-[#bdb8c5]">
            WebGL is unavailable in this browser. Explore real FeatherOS screenshots and benchmarks instead.
          </p>
          <a href="/explore/" class="inline-block rounded-full bg-violet-400 px-5 py-2 text-xs font-semibold text-[#13002f]">
            Open Explore Tour
          </a>
        </div>
      </div>
    );
  }

  return (
    <div class="space-y-4">
      <div class={`relative overflow-hidden rounded-2xl border border-violet-400/30 bg-[#13002f] shadow-[0_24px_80px_-24px_rgba(116,83,250,0.45)] ${containerHeight}`}>
        <div ref={mountRef} class="h-full w-full cursor-grab active:cursor-grabbing" aria-label="Interactive 3D FeatherOS architecture visualization" />

        {/* High-res 3D Tier Render Overlay (keeps WebGL mounted underneath) */}
        {mode === 'studio' && activeView.image && (
          <div
            class={`absolute inset-0 z-10 bg-[#13002f] transition-opacity duration-500 ${
              showTierRender ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
            aria-hidden={!showTierRender}
          >
            <img
              src={activeView.image}
              alt={activeView.imageAlt ?? activeView.title}
              class="h-full w-full object-cover"
            />
            <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#13002f]/90 via-[#13002f]/20 to-[#13002f]/40" />
          </div>
        )}

        {/* Top-Left Live Badge or Render/WebGL Switcher */}
        {mode === 'studio' && hasTierImage ? (
          <div
            class="absolute top-3.5 left-3.5 z-20 flex items-center gap-1 rounded-full border border-violet-300/30 bg-[#13002f]/85 p-1 backdrop-blur-md"
            role="group"
            aria-label="Stage display mode"
          >
            <button
              type="button"
              onClick={() => setStageDisplay('render')}
              aria-pressed={stageDisplay === 'render'}
              class={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                stageDisplay === 'render'
                  ? 'bg-violet-400 text-[#13002f]'
                  : 'text-[#bdb8c5] hover:text-white'
              }`}
            >
              3D Tier Render
            </button>
            <button
              type="button"
              onClick={() => setStageDisplay('webgl')}
              aria-pressed={stageDisplay === 'webgl'}
              class={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                stageDisplay === 'webgl'
                  ? 'bg-violet-400 text-[#13002f]'
                  : 'text-[#bdb8c5] hover:text-white'
              }`}
            >
              Interactive WebGL
            </button>
          </div>
        ) : (
          <div class="pointer-events-none absolute top-3.5 left-3.5 z-20 flex items-center gap-2 rounded-full border border-violet-300/30 bg-[#13002f]/80 px-3 py-1 backdrop-blur-md">
            <span class="h-2 w-2 rounded-full bg-violet-300 animate-pulse" aria-hidden="true" />
            <span class="font-mono text-[11px] font-medium text-[#faeeff]">
              Interactive WebGL 3D · Move cursor to orbit
            </span>
          </div>
        )}

        {/* Lighting Preset Switcher (Top-Right) */}
        <div
          class="absolute top-3.5 right-3.5 z-20 flex items-center gap-1 rounded-full border border-white/15 bg-[#13002f]/80 p-1 backdrop-blur-md"
          role="group"
          aria-label="3D lighting presets"
        >
          {LIGHT_ORDER.map((id) => {
            const preset = LIGHTS[id];
            const isActive = lightId === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setLightId(id)}
                aria-pressed={isActive}
                class={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-violet-400 text-[#13002f]'
                    : 'text-[#bdb8c5] hover:text-white'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Compact Vantage Controls (Bottom) */}
        {mode === 'hero' ? (
          <div class="absolute bottom-3.5 left-3.5 right-3.5 z-20 flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap gap-1 rounded-full border border-white/15 bg-[#13002f]/80 p-1 backdrop-blur-md">
              {VIEW_ORDER.map((id) => {
                const isActive = viewId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => selectView(id)}
                    aria-pressed={isActive}
                    class={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-violet-500/30 text-[#faeeff] border border-violet-300/40'
                        : 'border border-transparent text-[#bdb8c5] hover:text-white'
                    }`}
                  >
                    {VIEWS[id].label}
                  </button>
                );
              })}
            </div>
            <a
              href="/3d/"
              class="rounded-full border border-violet-300/40 bg-[#13002f]/85 px-3.5 py-1.5 text-[11px] font-semibold text-[#faeeff] backdrop-blur-md hover:bg-violet-500/25 transition-colors"
            >
              Fullscreen 3D Studio →
            </a>
          </div>
        ) : (
          <div class="absolute bottom-4 left-4 right-4 z-20 max-w-xl rounded-2xl border border-violet-300/30 bg-[#13002f]/85 p-4 sm:p-5 backdrop-blur-md">
            <div class="flex flex-wrap items-center gap-2">
              {activeView.tier && (
                <span class="rounded-full border border-violet-300/40 bg-violet-500/20 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#e9d5ff]">
                  {activeView.tier}
                </span>
              )}
              <h2 class="font-display text-base sm:text-lg font-semibold text-white">{activeView.title}</h2>
            </div>
            <p class="mt-2 text-xs sm:text-sm leading-relaxed text-[#bdb8c5]">{activeView.summary}</p>
            <div class="mt-3 flex flex-wrap gap-1.5">
              {activeView.chips.map((chip) => (
                <span
                  key={chip}
                  class="rounded-full border border-white/15 bg-[#1a073a]/90 px-2.5 py-0.5 font-mono text-[10px] text-[#e9d5ff]"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Full Studio Layer Selector Cards */}
      {mode === 'studio' && (
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5" role="group" aria-label="Architecture camera views">
          {VIEW_ORDER.map((id) => {
            const v = VIEWS[id];
            const isActive = viewId === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => selectView(id)}
                aria-pressed={isActive}
                class={`group overflow-hidden rounded-2xl border text-left transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 ${
                  isActive
                    ? 'border-violet-400 bg-violet-500/15 shadow-sm'
                    : 'border-violet-200/80 dark:border-white/10 bg-white dark:bg-[#1a073a]/80 hover:border-violet-400/60'
                }`}
              >
                {v.image ? (
                  <div class="aspect-video w-full overflow-hidden bg-[#13002f]">
                    <img
                      src={v.image}
                      alt={v.imageAlt ?? v.title}
                      class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                ) : (
                  <div class="flex aspect-video w-full items-center justify-center bg-gradient-to-br from-[#13002f] via-[#2b1068] to-[#7453fa]">
                    <span class="rounded-full border border-white/25 bg-white/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#faeeff] backdrop-blur-md">
                      Live WebGL
                    </span>
                  </div>
                )}
                <div class="p-3.5">
                  <p class="font-mono text-[11px] font-semibold text-violet-700 dark:text-violet-300">
                    {v.label}
                  </p>
                  <p class="mt-1 font-display text-xs font-semibold leading-snug text-[#13002f] dark:text-[#faeeff]">
                    {v.title}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
