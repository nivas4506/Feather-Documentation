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

const STAGE_TABS: StageTab[] = [
  {
    id: 'demo',
    label: 'Live Boot Demo',
    src: '/screenshots/featheros-demo.gif',
    alt: 'FeatherOS live boot to KDE Plasma 6 desktop walkthrough in QEMU',
    caption: 'Boot-to-desktop walkthrough captured in QEMU — custom Linux 7.3.4 kernel to Plasma 6.',
    meta: '5.52 s graphical.target',
  },
  {
    id: 'desktop',
    label: 'Desktop Shell',
    src: '/screenshots/02-desktop-live.png',
    alt: 'FeatherOS live KDE Plasma 6 desktop with pinned Feather AI Assistant and HUD',
    caption: 'KDE Plasma 6 Wayland shell with Feather AI Assistant (Meta+A) and HUD (Meta+Space) pinned on the dock.',
    meta: 'Debian 13 · Wayland',
  },
  {
    id: 'launcher',
    label: 'App Launcher',
    src: '/screenshots/03-app-launcher.png',
    alt: 'FeatherOS unified Start Menu and paginated app launcher',
    caption: 'Deduplicated Start Menu with clickable pagination dots, instant search, and FeatherOS utilities.',
    meta: '48 Native Packages',
  },
  {
    id: 'grub',
    label: 'GRUB Boot Menu',
    src: '/screenshots/01-grub-boot.png',
    alt: 'FeatherOS GRUB boot menu with hybrid BIOS/UEFI and snapshot rollback entries',
    caption: 'Hybrid BIOS/UEFI boot menu with Intel PSR flicker fix and Btrfs rollback entries.',
    meta: 'Btrfs Snapshot Ready',
  },
];

function StageIcon({ id, active }: { id: StageTabId; active: boolean }) {
  const cls = `h-3.5 w-3.5 ${active ? 'text-teal-300' : 'text-slate-400'}`;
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
  const active = STAGE_TABS.find((t) => t.id === activeId) ?? STAGE_TABS[0];

  return (
    <div class="mx-auto max-w-5xl">
      <div class="overflow-hidden rounded-2xl border border-teal-500/30 bg-[#060a10] shadow-[0_24px_80px_-20px_rgba(20,184,166,0.28)]">
        {/* Top Window Chrome */}
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/90 bg-[#0b131e]/95 px-4 py-2.5">
          <div class="flex items-center gap-3">
            <div class="flex items-center gap-1.5" aria-hidden="true">
              <span class="h-2.5 w-2.5 rounded-full bg-rose-500/75" />
              <span class="h-2.5 w-2.5 rounded-full bg-amber-400/75" />
              <span class="h-2.5 w-2.5 rounded-full bg-emerald-400/75" />
            </div>
            <span class="hidden sm:inline font-mono text-[11px] text-slate-400">
              FeatherOS v2.6.0 · Linux 7.3.4 · KDE Plasma 6
            </span>
          </div>

          <div
            class="flex flex-wrap items-center gap-1"
            role="tablist"
            aria-label="Preview FeatherOS screens"
          >
            {STAGE_TABS.map((tab) => {
              const isActive = tab.id === activeId;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveId(tab.id)}
                  class={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400 ${
                    isActive
                      ? 'bg-teal-500/20 text-teal-200 border border-teal-400/40'
                      : 'border border-transparent text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
                  }`}
                >
                  <StageIcon id={tab.id} active={isActive} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Media Viewport */}
        <div class="relative bg-[#060a10] aspect-[16/9] overflow-hidden">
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
        <div class="flex flex-col gap-2 border-t border-slate-800/90 bg-[#0b131e]/95 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p class="text-slate-300">{active.caption}</p>
          <div class="flex items-center gap-3 shrink-0">
            <span class="rounded-full border border-teal-500/30 bg-teal-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-teal-300">
              {active.meta}
            </span>
            <a
              href="/explore/#tour"
              class="font-semibold text-teal-400 hover:text-teal-300 transition-colors whitespace-nowrap"
            >
              Full tour →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
