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
  const cls = 'h-5 w-5 text-blue-600 dark:text-blue-400';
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
                class={`rounded-full px-4 py-1.5 text-sm font-medium transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm dark:bg-blue-400 dark:text-[#04070d] font-semibold'
                    : 'border border-blue-200 dark:border-white/15 bg-white dark:bg-[#04070d]/70 text-[#475569] dark:text-[#cbd5e1] hover:border-blue-400/60 hover:text-[#04070d] dark:hover:text-white'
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
              class="group flex flex-col justify-between rounded-2xl border border-blue-200 dark:border-white/10 bg-white dark:bg-[#0a1222] p-5 shadow-xs transition-all hover:border-blue-500/60 hover:-translate-y-0.5"
            >
              <div>
                <div class="flex items-start justify-between gap-2">
                  <div class="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 dark:bg-blue-400/10 border border-blue-500/20">
                    <AppIcon name={app.icon} />
                  </div>
                  <span class="rounded-full bg-blue-100 dark:bg-white/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#334155] dark:text-[#cbd5e1]">
                    {app.badge}
                  </span>
                </div>
                <h3 class="mt-4 text-base font-bold text-[#04070d] dark:text-white">
                  {app.name}
                </h3>
                <p class="mt-1.5 text-sm leading-relaxed text-[#475569] dark:text-[#94a3b8]">
                  {app.summary}
                </p>
              </div>
              <div class="mt-4 pt-3 border-t border-blue-200 dark:border-white/10">
                <span class="text-xs font-medium text-blue-700 dark:text-blue-400">
                  {app.category}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Full 48-Package Suite Matrix */}
      <div class="rounded-2xl border border-blue-200 dark:border-white/10 bg-white dark:bg-[#0a1222] p-6 sm:p-8">
        <div class="flex flex-wrap items-baseline justify-between gap-3 border-b border-blue-200 dark:border-white/10 pb-4">
          <div>
            <h3 class="text-lg font-bold text-[#04070d] dark:text-white">
              Complete Native Package Suite ({packageCount} packages)
            </h3>
            <p class="mt-1 text-xs text-[#64748b] dark:text-[#94a3b8]">
              Built directly from <code class="font-mono">packages/featheros-*</code> in{' '}
              <a
                href="https://github.com/nivas4506/FeatherOS/tree/main/packages"
                target="_blank"
                rel="noopener noreferrer"
                class="text-blue-600 dark:text-blue-400 hover:underline"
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
              <h4 class="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                {group.category} ({group.packages.length})
              </h4>
              <div class="flex flex-wrap gap-1.5">
                {group.packages.map((pkg) => (
                  <span
                    key={pkg}
                    class="rounded-md border border-blue-200 dark:border-white/15 bg-blue-50 dark:bg-[#04070d]/70 px-2 py-1 font-mono text-[11px] text-[#334155] dark:text-[#cbd5e1]"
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
