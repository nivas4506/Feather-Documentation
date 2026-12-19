import { useState } from 'preact/hooks';
import { ArrowUpRight, ShieldCheck } from 'lucide-preact';
import CopyBlock from './CopyBlock';

interface QuickStartTabsProps {
  filename: string;
  sha256: string;
  partA: string;
  partB: string;
  version: string;
}

type OSId = 'unix' | 'cmd' | 'powershell';

export default function QuickStartTabs({
  filename,
  sha256,
  partA,
  partB,
  version,
}: QuickStartTabsProps) {
  const [os, setOs] = useState<OSId>('unix');

  const command =
    os === 'unix'
      ? `cat ${filename}.part.* > ${filename}\nsha256sum -c ${filename}.sha256`
      : os === 'cmd'
        ? `copy /b ${partA} + ${partB} ${filename}\ncertutil -hashfile ${filename} SHA256`
        : `cmd /c "copy /b ${partA} + ${partB} ${filename}"\n(Get-FileHash .\\${filename} -Algorithm SHA256).Hash.ToLower() -eq "${sha256}"`;

  const label =
    os === 'unix'
      ? `Linux / macOS · v${version}`
      : os === 'cmd'
        ? `Windows CMD · v${version}`
        : `Windows PowerShell · v${version}`;

  return (
    <div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b131e] p-5 sm:p-6 shadow-xs space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div
          class="flex flex-wrap gap-1.5"
          role="tablist"
          aria-label="Select host operating system"
        >
          {(
            [
              { id: 'unix', label: 'Linux / macOS' },
              { id: 'cmd', label: 'Windows (CMD)' },
              { id: 'powershell', label: 'PowerShell' },
            ] as const
          ).map((item) => {
            const active = os === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setOs(item.id)}
                class={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500 ${
                  active
                    ? 'bg-teal-600 text-white dark:bg-teal-400 dark:text-slate-950'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800/90 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <span class="inline-flex items-center gap-1.5 rounded-full border border-teal-500/25 bg-teal-500/10 px-2.5 py-1 font-mono text-[11px] text-teal-700 dark:text-teal-300">
          <ShieldCheck class="h-3.5 w-3.5" />
          SHA-256: {sha256.slice(0, 12)}…
        </span>
      </div>

      <CopyBlock label={label} code={command} wrap />

      <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span>
          Flash with <strong class="text-slate-700 dark:text-slate-200">Rufus (DD mode)</strong>, Balena Etcher, or Ventoy — disable Secure Boot in BIOS/UEFI.
        </span>
        <a
          href="/download/"
          class="inline-flex items-center gap-1 font-semibold text-teal-600 dark:text-teal-400 hover:underline whitespace-nowrap"
        >
          Open Download Hub
          <ArrowUpRight class="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}
