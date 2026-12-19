import { useState } from 'preact/hooks';
import {
  CircleCheck,
  Cpu,
  HardDrive,
  Layers,
  MonitorPlay,
  Sparkles,
  Terminal,
} from 'lucide-preact';

type TourId = 'demo' | 'desktop' | 'launcher' | 'grub' | 'ai' | 'winmode';

interface TourItem {
  id: TourId;
  label: string;
  headline: string;
  description: string;
  bullets: string[];
  image?: string;
  imageAlt?: string;
  caption?: string;
}

const TOUR_ORDER: readonly TourId[] = ['demo', 'desktop', 'launcher', 'grub', 'ai', 'winmode'];

const TOUR_BY_ID: Record<TourId, TourItem> = {
  demo: {
    id: 'demo',
    label: 'Live Boot Demo',
    headline: 'From GRUB boot menu to KDE Plasma 6 in seconds',
    description:
      'Watch a real boot-to-desktop walkthrough captured directly from FeatherOS running inside QEMU—showing the custom Linux 7.3.4 kernel, splash handoff, and live desktop session.',
    bullets: [
      'Measured 5.52 s systemd-analyze graphical.target boot',
      'Hybrid BIOS & UEFI bootable live ISO via GRUB + xorriso',
      'Smooth Intel Iris Xe, AMD, and NVIDIA loadable kernel modules',
    ],
    image: '/screenshots/featheros-demo.gif',
    imageAlt: 'FeatherOS Live Boot & Desktop Demo captured in QEMU',
    caption: 'Captured directly from nivas4506/FeatherOS docs/featheros-demo.gif',
  },
  desktop: {
    id: 'desktop',
    label: 'Desktop Shell',
    headline: 'Polished KDE Plasma 6 Wayland session with pinned AI tools',
    description:
      'FeatherOS pairs Debian 13 (Trixie) and KDE Plasma 6 with a clean custom shell, bottom dock, Start Menu pagination, and front-and-center access to Feather AI.',
    bullets: [
      'Feather AI Assistant (Meta+A) and Feather HUD (Meta+Space) pinned on the dock',
      'Offline-ready FeatherOS Store with pre-seeded Debian AppStream & Flathub metadata',
      '13-step first-boot OOBE onboarding (featheros-setup) with themes & PIN setup',
    ],
    image: '/screenshots/02-desktop-live.png',
    imageAlt: 'FeatherOS Live KDE Plasma 6 Desktop',
    caption: 'Real screenshot: docs/screenshots/02-desktop-live.png',
  },
  launcher: {
    id: 'launcher',
    label: 'App Launcher',
    headline: 'Unified Start Menu, search, and paginated pinned grid',
    description:
      'Find apps, launch FeatherOS utilities, jump straight into Welcome/Settings, or open Windows Mode apps without cluttered duplicate launchers.',
    bullets: [
      'Clickable pagination dots for multi-page pinned apps',
      'Clean deduplicated launchers alongside FeatherOS Archive and Capture',
      'Consistent Feather + Spark vector iconography across shell and apps',
    ],
    image: '/screenshots/03-app-launcher.png',
    imageAlt: 'FeatherOS App Launcher menu',
    caption: 'Real screenshot: docs/screenshots/03-app-launcher.png',
  },
  grub: {
    id: 'grub',
    label: 'GRUB & Recovery',
    headline: 'Clean boot menu with Btrfs rollback safety built in',
    description:
      'Start live sessions safely, pass Intel PSR flicker-free flags automatically, and recover from broken upgrades by selecting any prior Btrfs snapshot.',
    bullets: [
      'i915.enable_psr=0 applied automatically on Intel laptops',
      'NVMe, Intel VMD, SATA AHCI, eMMC/SD, and USB UAS drivers built into Linux 7.3.4',
      'Boot Doctor diagnostics written to /run/feather/boot-doctor.json',
    ],
    image: '/screenshots/01-grub-boot.png',
    imageAlt: 'FeatherOS GRUB Boot Menu',
    caption: 'Real screenshot: docs/screenshots/01-grub-boot.png',
  },
  ai: {
    id: 'ai',
    label: 'Local AI Core',
    headline: '100% offline SLM + VLM inference with a sandboxed agent kernel',
    description:
      'FeatherOS bundles llama.cpp (b13171) and offline GGUF models inside /usr/share/feather/models/ so AI chat, screen vision, and local RAG work with zero internet connection.',
    bullets: [
      'featherd (/run/feather/ai.sock) serving Qwen2.5-0.5B-Instruct & SmolVLM-256M-Instruct',
      'feather-agent-exec sandbox: Landlock + seccomp-bpf + cgroups v2 + SHA-256 ledger',
      'feather-kernel-guard auto-yields AI CPU quota during games, VMs, or low battery',
    ],
  },
  winmode: {
    id: 'winmode',
    label: 'Windows 11 Mode',
    headline: 'Run Windows apps side-by-side as native desktop windows',
    description:
      'featheros-winmode and featheros-rdp orchestrate a KVM/libvirt Windows 11 Pro guest with FreeRDP3 RemoteApp streaming, USB passthrough, and shared folders.',
    bullets: [
      'Dedicated nocow Btrfs subvolumes (/@winmode & /@libvirt) for fast VM I/O',
      'Automatic idle hibernation keeps host memory free when Windows apps close',
      'Host isolation managed through KVM, libvirt, and AppArmor boundaries',
    ],
  },
};

function TourIcon({ id, active }: Readonly<{ id: TourId; active: boolean }>) {
  let colorClass = 'text-[#6a5c85] dark:text-[#bdb8c5]';
  if (active) {
    colorClass = id === 'ai' ? 'text-amber-500 dark:text-amber-400' : 'text-violet-600 dark:text-violet-300';
  }
  const cls = `h-4 w-4 ${colorClass}`;
  switch (id) {
    case 'demo':
      return <MonitorPlay class={cls} />;
    case 'desktop':
      return <Layers class={cls} />;
    case 'launcher':
      return <Terminal class={cls} />;
    case 'grub':
      return <HardDrive class={cls} />;
    case 'ai':
      return <Sparkles class={cls} />;
    case 'winmode':
      return <Cpu class={cls} />;
  }
}

function TourPreview({ active }: Readonly<{ active: TourItem }>) {
  if (active.image) {
    return (
      <figure class="overflow-hidden rounded-2xl border border-violet-200 dark:border-white/15 bg-[#13002f] shadow-xl">
        <img
          src={active.image}
          alt={active.imageAlt ?? active.label}
          class="w-full h-auto block object-cover"
          loading="lazy"
        />
      </figure>
    );
  }

  if (active.id === 'ai') {
    return (
      <div class="rounded-2xl border border-violet-500/30 bg-[#13002f] p-5 sm:p-6 font-mono text-xs text-[#e4dcf2] shadow-2xl space-y-3">
        <div class="flex items-center justify-between border-b border-white/10 pb-2.5 text-[11px]">
          <span class="text-violet-400 font-semibold">featherd · /run/feather/ai.sock</span>
          <span class="text-amber-400">● 100% Offline</span>
        </div>
        <p><span class="text-violet-400">$</span> feather-ai status</p>
        <p class="text-[#e4dcf2] pl-2">Daemon    : active (llama.cpp b13171)</p>
        <p class="text-[#e4dcf2] pl-2">SLM       : Qwen2.5-0.5B-Instruct-Q4_K_M.gguf</p>
        <p class="text-[#e4dcf2] pl-2">VLM       : SmolVLM-256M-Instruct-Q8_0.gguf</p>
        <p class="text-[#e4dcf2] pl-2">Sandbox   : Landlock + seccomp-bpf + cgroups v2</p>
        <p class="text-[#e4dcf2] pl-2">Ledger    : agent-ledger.jsonl (SHA-256 chained)</p>
        <p class="pt-1"><span class="text-violet-400">$</span> feather-ai ask &quot;Explain Linux zRAM in one sentence&quot;</p>
        <p class="text-fuchsia-300 pl-2">zRAM creates a compressed RAM-backed block device for faster swap and lower disk wear.</p>
      </div>
    );
  }

  return (
    <div class="rounded-2xl border border-violet-500/30 bg-linear-to-br from-[#13002f] via-[#1a073a] to-[#25134d] p-6 shadow-2xl space-y-4 text-[#faeeff]">
      <div class="flex items-center justify-between border-b border-white/15 pb-3">
        <span class="text-sm font-bold text-white">Windows Mode Architecture</span>
        <span class="rounded-full bg-violet-500/15 border border-violet-500/30 px-2.5 py-0.5 text-[11px] font-mono text-violet-300">
          KVM + FreeRDP3
        </span>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div class="rounded-xl border border-white/15 bg-[#13002f]/70 p-3.5">
          <p class="font-semibold text-violet-300">1. Isolated KVM</p>
          <p class="mt-1 text-[#bdb8c5]">Windows 11 Pro guest stored on nocow /@winmode Btrfs subvolume.</p>
        </div>
        <div class="rounded-xl border border-white/15 bg-[#13002f]/70 p-3.5">
          <p class="font-semibold text-amber-300">2. RemoteApp</p>
          <p class="mt-1 text-[#bdb8c5]">Streams individual Windows apps seamlessly beside KDE Plasma windows.</p>
        </div>
        <div class="rounded-xl border border-white/15 bg-[#13002f]/70 p-3.5">
          <p class="font-semibold text-fuchsia-300">3. Auto-Hibernate</p>
          <p class="mt-1 text-[#bdb8c5]">Suspends idle guest to free RAM while keeping USB &amp; shared folders ready.</p>
        </div>
      </div>
      <p class="text-[11px] font-mono text-[#bdb8c5]">
        Packages: featheros-winmode · featheros-rdp · featheros-appbridge
      </p>
    </div>
  );
}

export default function FeatureTour() {
  const [activeId, setActiveId] = useState<TourId>('demo');
  const active = TOUR_BY_ID[activeId];

  return (
    <div class="rounded-3xl border border-violet-200 dark:border-white/10 bg-white dark:bg-[#1a073a] p-4 sm:p-6 lg:p-8 shadow-sm">
      <div class="flex flex-wrap gap-2 border-b border-violet-200 dark:border-white/10 pb-5" role="tablist" aria-label="FeatherOS showcase views">
        {TOUR_ORDER.map((id) => {
          const item = TOUR_BY_ID[id];
          const isActive = id === activeId;
          return (
            <button
              key={id}
              id={`tour-tab-${id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls="tour-panel"
              onClick={() => setActiveId(id)}
              class={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 ${
                isActive
                  ? 'bg-violet-500/10 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300 border border-violet-500/30 font-semibold'
                  : 'border border-transparent text-[#524769] dark:text-[#bdb8c5] hover:bg-violet-100 dark:hover:bg-white/10 hover:text-[#13002f] dark:hover:text-white'
              }`}
            >
              <TourIcon id={id} active={isActive} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <div
        id="tour-panel"
        role="tabpanel"
        aria-labelledby={`tour-tab-${activeId}`}
        class="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center"
      >
        <div class="lg:col-span-5 space-y-5">
          <h3 class="text-2xl font-bold tracking-tight text-[#13002f] dark:text-white">
            {active.headline}
          </h3>
          <p class="text-sm sm:text-base leading-relaxed text-[#524769] dark:text-[#bdb8c5]">
            {active.description}
          </p>
          <ul class="space-y-3 pt-1">
            {active.bullets.map((bullet) => (
              <li key={bullet} class="flex items-start gap-2.5 text-sm text-[#3b2d57] dark:text-[#e4dcf2]">
                <CircleCheck class="mt-0.5 h-4 w-4 shrink-0 text-violet-500" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
          {active.caption && (
            <p class="text-xs font-mono text-[#6a5c85] dark:text-[#bdb8c5] pt-1">
              {active.caption}
            </p>
          )}
        </div>

        <div class="lg:col-span-7">
          <TourPreview active={active} />
        </div>
      </div>
    </div>
  );
}
