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
  /**
   * ```html
   * <script defer data-domain="localhost" src="http://localhost:9999/js/script.file-downloads.outbound-links.pageview-props.revenue.tagged-events.js"></script>
   * ```
   */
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

    const isMounted = !!document.querySelector(
      `script[src="${src}"][data-domain="${dataDomain}"]`
    );

    if (!isMounted) {
      return;
    }

    const script = document.createElement('script');
    script.defer = true;
    script.src = src;
    script.setAttribute('data-domain', dataDomain);
    script.setAttribute('data-injected-by', PlausibleScript.name);
    document.body.appendChild(script);

    const setup = async () => {
      const { plausibleEvents } = await import('./plausibleEvents.js');
      plausibleEvents();
    };

    setup();
  }, [src, dataDomain]);

  return null;
}
