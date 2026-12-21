import { useState } from 'preact/hooks';
import {
  Gamepad2,
  Layers,
  LayoutGrid,
  Mic,
  Package,
  Shield,
  Sparkles,
  Terminal,
} from 'lucide-preact';

export interface AppItem {
  id: string;
  name: string;
  category: string;
  icon: string;
  badge: string;
  summary: string;
}

export interface PackageGroup {
  category: string;
  packages: string[];
}

interface AppsGalleryProps {
  apps: AppItem[];
  packageGroups: PackageGroup[];
  packageCount: number;
}

const CATEGORIES = ['All', 'AI & Voice', 'Desktop & Apps', 'Windows & Gaming', 'Security & System'];

function AppIcon({ name }: Readonly<{ name: string }>) {
  const cls = 'h-5 w-5 text-violet-600 dark:text-violet-400';
  switch (name) {
    case 'sparkles':
      return <Sparkles class="h-5 w-5 text-amber-500 dark:text-amber-400" />;
    case 'terminal':
      return <Terminal class={cls} />;
    case 'mic':
      return <Mic class={cls} />;
    case 'layers':
      return <Layers class={cls} />;
    case 'gamepad':
      return <Gamepad2 class={cls} />;
    case 'package':
      return <Package class={cls} />;
    case 'layout':
      return <LayoutGrid class={cls} />;
    case 'shield':
      return <Shield class={cls} />;
    default:
      return <Layers class={cls} />;
  }
}

export default function AppsGallery({ apps, packageGroups, packageCount }: Readonly<AppsGalleryProps>) {
  const [selected, setSelected] = useState('All');

  const filtered =
    selected === 'All' ? apps : apps.filter((app) => app.category === selected);

  return (
    <div class="space-y-12">
      <div>
        <div
          class="mb-8 flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Filter FeatherOS capabilities"
        >
          {CATEGORIES.map((category) => {
            const isActive = selected === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelected(category)}
                class={`rounded-full px-4 py-1.5 text-sm font-medium transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 ${
                  isActive
                    ? 'bg-violet-600 text-white shadow-sm dark:bg-violet-400 dark:text-[#13002f] font-semibold'
                    : 'border border-violet-200 dark:border-white/15 bg-white dark:bg-[#13002f]/70 text-[#524769] dark:text-[#e4dcf2] hover:border-violet-400/60 hover:text-[#13002f] dark:hover:text-white'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((app) => (
            <article
              key={app.id}
              class="group flex flex-col justify-between rounded-2xl border border-violet-200 dark:border-white/10 bg-white dark:bg-[#1a073a] p-5 shadow-xs transition-all hover:border-violet-500/60 hover:-translate-y-0.5"
            >
              <div>
                <div class="flex items-start justify-between gap-2">
                  <div class="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 dark:bg-violet-400/10 border border-violet-500/20">
                    <AppIcon name={app.icon} />
                  </div>
                  <span class="rounded-full bg-violet-100 dark:bg-white/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#3b2d57] dark:text-[#e4dcf2]">
                    {app.badge}
                  </span>
                </div>
                <h3 class="mt-4 text-base font-bold text-[#13002f] dark:text-white">
                  {app.name}
                </h3>
                <p class="mt-1.5 text-sm leading-relaxed text-[#524769] dark:text-[#bdb8c5]">
                  {app.summary}
                </p>
              </div>
              <div class="mt-4 pt-3 border-t border-violet-200 dark:border-white/10">
                <span class="text-xs font-medium text-violet-700 dark:text-violet-400">
                  {app.category}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Full 48-Package Suite Matrix */}
      <div class="rounded-2xl border border-violet-200 dark:border-white/10 bg-white dark:bg-[#1a073a] p-6 sm:p-8">
        <div class="flex flex-wrap items-baseline justify-between gap-3 border-b border-violet-200 dark:border-white/10 pb-4">
          <div>
            <h3 class="text-lg font-bold text-[#13002f] dark:text-white">
              Complete Native Package Suite ({packageCount} packages)
            </h3>
            <p class="mt-1 text-xs text-[#6a5c85] dark:text-[#bdb8c5]">
              Built directly from <code class="font-mono">packages/featheros-*</code> in{' '}
              <a
                href="https://github.com/nivas4506/FeatherOS/tree/main/packages"
                target="_blank"
                rel="noopener noreferrer"
                class="text-violet-600 dark:text-violet-400 hover:underline"
              >
                nivas4506/FeatherOS
              </a>
              .
            </p>
          </div>
        </div>

        <div class="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {packageGroups.map((group) => (
            <div key={group.category} class="space-y-2.5">
              <h4 class="text-xs font-semibold uppercase tracking-wider text-violet-700 dark:text-violet-400">
                {group.category} ({group.packages.length})
              </h4>
              <div class="flex flex-wrap gap-1.5">
                {group.packages.map((pkg) => (
                  <span
                    key={pkg}
                    class="rounded-md border border-violet-200 dark:border-white/15 bg-violet-50 dark:bg-[#13002f]/70 px-2 py-1 font-mono text-[11px] text-[#3b2d57] dark:text-[#e4dcf2]"
                  >
                    {pkg}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
