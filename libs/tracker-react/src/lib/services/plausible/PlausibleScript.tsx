import { useEffect } from 'react';

export type PlausibleScriptProps = {
  hasConsent?: boolean;
  src?: string;
  dataDomain?: string;
};

export function PlausibleScript({
  hasConsent = false,
  src,
  dataDomain,
}: PlausibleScriptProps) {
  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    if (!hasConsent) {
      return;
    }

    if (!src || !dataDomain) {
      return;
    }

    // only set up if the script already exists (eg. was injected by server render)
    const script: HTMLScriptElement | null = document.querySelector(
      `script[src="${src}"][data-domain="${dataDomain}"]`
    );

    if (!script) {
      return;
    }

    if (script.dataset.setup) {
      return;
    }

    const setup = async () => {
      const { plausibleEvents } = await import('./plausibleEvents.js');
      plausibleEvents();
    };

    setup();

    // ensure the set up happens only one time for the life of the script
    script.setAttribute('data-setup', 'true');
  }, [src, dataDomain]);

  return <script defer data-domain={dataDomain} src={src} />;
}
