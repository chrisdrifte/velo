import { useEffect, useState } from 'react';
import { Dict } from '../../types/Dict';
import { DictLoader } from '../../types/DictLoader';
import { useI18nContext } from '../I18nContext/useI18nContext';
import { isRecord } from '@velo/helpers';

declare global {
  var __DICTS__: { [key: string]: unknown } | unknown | undefined;
}

export function useDict<T extends Dict<string[]>>({
  key,
  loader,
}: {
  key: string;
  loader?: DictLoader<T>;
}) {
  const { language } = useI18nContext();

  // reading from a global variable allows us to inject dicts
  // during build time or server render
  const injectedGlobal = globalThis.__DICTS__;
  let injectedDict: T | undefined;

  if (isRecord(injectedGlobal)) {
    injectedDict = injectedGlobal[key] as T | undefined;
  }

  const [dict, setDict] = useState<{ [language: string]: T | undefined }>({
    [language]: injectedDict,
  });

  // access translations via the d function
  // similar to the common t function approach in i18n libs
  const d = (key: keyof T) => {
    return dict?.[language]?.[key] ?? '';
  };

  // fall back to loading at runtime - although this will result in a flash
  // of unrendered strings
  const hasDict = !!dict[language];

  useEffect(() => {
    if (hasDict) {
      return;
    }

    if (!loader) {
      return;
    }

    const loadDict = async () => {
      try {
        const module = await loader(language);

        const dict =
          'default' in module && typeof module.default === 'object'
            ? // imported as esm
              module.default
            : // imported as commonjs
              module ??
              // we can fall back to an empty object because dicts are not nested
              {};

        setDict((prev) => ({ ...prev, [language]: dict as T }));
      } catch (err) {
        let message = 'Unknown error';
        if (err instanceof Error) {
          message = err.message;
        }
        console.error(`Could not load dict for ${key}: ${message}`);
      }
    };

    loadDict();
  }, [hasDict, loader, key, language]);

  return d;
}
