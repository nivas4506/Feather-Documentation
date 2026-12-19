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

const OS_TABS: readonly { id: OSId; label: string }[] = [
  { id: 'unix', label: 'Linux / macOS' },
  { id: 'cmd', label: 'Windows (CMD)' },
  { id: 'powershell', label: 'PowerShell' },
];

const OS_LABELS: Record<OSId, string> = {
  unix: 'Linux / macOS',
  cmd: 'Windows CMD',
  powershell: 'Windows PowerShell',
};

function getQuickStartCommand(
  os: OSId,
  filename: string,
  sha256: string,
  partA: string,
  partB: string,
): string {
  switch (os) {
    case 'cmd':
      return `copy /b ${partA} + ${partB} ${filename}\ncertutil -hashfile ${filename} SHA256`;
    case 'powershell':
      return `cmd /c "copy /b ${partA} + ${partB} ${filename}"\n(Get-FileHash .\\${filename} -Algorithm SHA256).Hash.ToLower() -eq "${sha256}"`;
    case 'unix':
      return `cat ${filename}.part.* > ${filename}\nsha256sum -c ${filename}.sha256`;
  }
}

export default function QuickStartTabs({
  filename,
  sha256,
  partA,
  partB,
  version,
}: Readonly<QuickStartTabsProps>) {
  const [os, setOs] = useState<OSId>('unix');

  const command = getQuickStartCommand(os, filename, sha256, partA, partB);
  const label = `${OS_LABELS[os]} · v${version}`;

  return (
    <div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b131e] p-5 sm:p-6 shadow-xs space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div
          class="flex flex-wrap gap-1.5"
          role="tablist"
          aria-label="Select host operating system"
        >
          {OS_TABS.map((item) => {
            const active = os === item.id;
            return (
              <button
                key={item.id}
                id={`quickstart-tab-${item.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls="quickstart-panel"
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

      <div
        id="quickstart-panel"
        role="tabpanel"
        aria-labelledby={`quickstart-tab-${os}`}
      >
        <CopyBlock label={label} code={command} wrap />
      </div>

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
