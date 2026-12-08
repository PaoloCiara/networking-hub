import { useState } from 'react';
import { avatarColor, companyDomainGuess, initials } from '@/lib/format';

type Stage = 'clearbit' | 'favicon' | 'initials';

/**
 * Company logo with graceful fallbacks: Clearbit, then Google's favicon
 * service (which returns a tiny generic globe for unknown domains, detected
 * by size), then a colored initials tile.
 */
export function CompanyLogo({ name, size = 36 }: { name: string; size?: number }) {
  const [stage, setStage] = useState<Stage>('clearbit');
  const domain = companyDomainGuess(name);

  if (stage === 'initials') {
    return (
      <div
        aria-hidden
        className="flex shrink-0 items-center justify-center rounded-lg font-semibold text-white"
        style={{ width: size, height: size, background: avatarColor(name), fontSize: Math.round(size * 0.36) }}
      >
        {initials(name)}
      </div>
    );
  }

  const src = stage === 'clearbit'
    ? `https://logo.clearbit.com/${domain}`
    : `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;

  return (
    <img
      key={stage}
      src={src}
      alt=""
      className="shrink-0 rounded-lg border border-line bg-white object-contain p-[3px]"
      style={{ width: size, height: size }}
      onError={() => setStage(stage === 'clearbit' ? 'favicon' : 'initials')}
      onLoad={e => {
        if (stage === 'favicon' && e.currentTarget.naturalWidth < 32) setStage('initials');
      }}
    />
  );
}
