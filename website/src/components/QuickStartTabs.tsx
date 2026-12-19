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
    <div class="rounded-2xl border border-violet-200 dark:border-white/10 bg-white dark:bg-[#1a073a] p-5 sm:p-6 shadow-xs space-y-4">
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
                class={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 ${
                  active
                    ? 'bg-violet-600 text-white dark:bg-violet-400 dark:text-[#13002f]'
                    : 'bg-violet-100 text-[#524769] hover:bg-violet-100 dark:bg-white/10 dark:text-[#e4dcf2] dark:hover:bg-white/15'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <span class="inline-flex items-center gap-1.5 rounded-full border border-violet-500/25 bg-violet-500/10 px-2.5 py-1 font-mono text-[11px] text-violet-700 dark:text-violet-300">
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

      <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6a5c85] dark:text-[#bdb8c5]">
        <span>
          Flash with <strong class="text-[#3b2d57] dark:text-[#e4dcf2]">Rufus (DD mode)</strong>, Balena Etcher, or Ventoy — disable Secure Boot in BIOS/UEFI.
        </span>
        <a
          href="/download/"
          class="inline-flex items-center gap-1 font-semibold text-violet-600 dark:text-violet-400 hover:underline whitespace-nowrap"
        >
          Open Download Hub
          <ArrowUpRight class="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}
