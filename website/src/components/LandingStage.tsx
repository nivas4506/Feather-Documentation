import { useState } from 'preact/hooks';
import { HardDrive, Layers, LayoutGrid, MonitorPlay } from 'lucide-preact';

type StageTabId = 'demo' | 'desktop' | 'launcher' | 'grub';

interface StageTab {
  id: StageTabId;
  label: string;
  src: string;
  alt: string;
  caption: string;
  meta: string;
}

const STAGE_ORDER: readonly StageTabId[] = ['demo', 'desktop', 'launcher', 'grub'];

const STAGE_BY_ID: Record<StageTabId, StageTab> = {
  demo: {
    id: 'demo',
    label: 'Live Boot Demo',
    src: '/screenshots/featheros-demo.gif',
    alt: 'FeatherOS live boot to KDE Plasma 6 desktop walkthrough in QEMU',
    caption: 'Boot-to-desktop walkthrough captured in QEMU — custom Linux 7.3.4 kernel to Plasma 6.',
    meta: '5.52 s graphical.target',
  },
  desktop: {
    id: 'desktop',
    label: 'Desktop Shell',
    src: '/screenshots/02-desktop-live.png',
    alt: 'FeatherOS live KDE Plasma 6 desktop with pinned Feather AI Assistant and HUD',
    caption: 'KDE Plasma 6 Wayland shell with Feather AI Assistant (Meta+A) and HUD (Meta+Space) pinned on the dock.',
    meta: 'Debian 13 · Wayland',
  },
  launcher: {
    id: 'launcher',
    label: 'App Launcher',
    src: '/screenshots/03-app-launcher.png',
    alt: 'FeatherOS unified Start Menu and paginated app launcher',
    caption: 'Deduplicated Start Menu with clickable pagination dots, instant search, and FeatherOS utilities.',
    meta: '48 Native Packages',
  },
  grub: {
    id: 'grub',
    label: 'GRUB Boot Menu',
    src: '/screenshots/01-grub-boot.png',
    alt: 'FeatherOS GRUB boot menu with hybrid BIOS/UEFI and snapshot rollback entries',
    caption: 'Hybrid BIOS/UEFI boot menu with Intel PSR flicker fix and Btrfs rollback entries.',
    meta: 'Btrfs Snapshot Ready',
  },
};

function StageIcon({ id, active }: Readonly<{ id: StageTabId; active: boolean }>) {
  const cls = `h-3.5 w-3.5 ${active ? 'text-blue-200' : 'text-[#94a3b8]'}`;
  switch (id) {
    case 'demo':
      return <MonitorPlay class={cls} />;
    case 'desktop':
      return <Layers class={cls} />;
    case 'launcher':
      return <LayoutGrid class={cls} />;
    case 'grub':
      return <HardDrive class={cls} />;
  }
}

export default function LandingStage() {
  const [activeId, setActiveId] = useState<StageTabId>('demo');
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });
  const active = STAGE_BY_ID[activeId];

  function handlePointerMove(e: PointerEvent) {
    const el = e.currentTarget;
    if (!(el instanceof HTMLElement)) return;
    if (globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - ny) * 4.5,
      ry: (nx - 0.5) * 6,
      gx: nx * 100,
      gy: ny * 100,
      hovering: true,
    });
  }

  function handlePointerLeave() {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });
  }

  const transformStyle = tilt.hovering
    ? `perspective(1200px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`
    : 'perspective(1200px) rotateX(0deg) rotateY(0deg)';

  return (
    <div
      class="mx-auto max-w-5xl"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div
        class="relative overflow-hidden rounded-2xl border border-blue-400/30 bg-[#04070d] shadow-[0_24px_80px_-20px_rgba(37,99,235,0.38)] transition-transform duration-200 ease-out"
        style={{ transform: transformStyle }}
      >
        {/* Specular 3D Light Glare */}
        <div
          class="pointer-events-none absolute inset-0 z-10 transition-opacity duration-200"
          style={{
            opacity: tilt.hovering ? 1 : 0,
            background: `radial-gradient(520px circle at ${tilt.gx}% ${tilt.gy}%, rgba(96,165,250,0.14), transparent 55%)`,
          }}
          aria-hidden="true"
        />

        {/* Top Window Chrome */}
        <div class="relative z-20 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0a1222]/95 px-4 py-2.5">
          <div class="flex items-center gap-3">
            <div class="flex items-center gap-1.5" aria-hidden="true">
              <span class="h-2.5 w-2.5 rounded-full bg-rose-400/75" />
              <span class="h-2.5 w-2.5 rounded-full bg-amber-300/75" />
              <span class="h-2.5 w-2.5 rounded-full bg-blue-300/75" />
            </div>
            <span class="hidden sm:inline font-mono text-[11px] text-[#94a3b8]">
              FeatherOS v2.6.0 · Linux 7.3.4 · KDE Plasma 6
            </span>
          </div>

          <div
            class="flex flex-wrap items-center gap-1"
            role="tablist"
            aria-label="Preview FeatherOS screens"
          >
            {STAGE_ORDER.map((id) => {
              const tab = STAGE_BY_ID[id];
              const isActive = id === activeId;
              return (
                <button
                  key={id}
                  id={`stage-tab-${id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls="stage-panel"
                  onClick={() => setActiveId(id)}
                  class={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300 ${
                    isActive
                      ? 'bg-blue-500/25 text-[#f8fafc] border border-blue-300/40'
                      : 'border border-transparent text-[#94a3b8] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <StageIcon id={id} active={isActive} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Media Viewport */}
        <div
          id="stage-panel"
          role="tabpanel"
          aria-labelledby={`stage-tab-${activeId}`}
        >
          <div class="relative bg-[#04070d] aspect-video overflow-hidden">
            <img
              key={active.id}
              src={active.src}
              alt={active.alt}
              class="h-full w-full object-cover object-top block"
              width="1280"
              height="720"
            />
          </div>

          {/* Caption Strip */}
          <div class="flex flex-col gap-2 border-t border-white/10 bg-[#0a1222]/95 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between">
            <p class="text-[#cbd5e1]">{active.caption}</p>
            <div class="flex items-center gap-3 shrink-0">
              <span class="rounded-full border border-blue-300/30 bg-blue-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#bfdbfe]">
                {active.meta}
              </span>
              <a
                href="/explore/#tour"
                class="font-semibold text-blue-300 hover:text-white transition-colors whitespace-nowrap"
              >
                Full tour →
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
