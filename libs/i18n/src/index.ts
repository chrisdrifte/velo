import dataIndex from './data/index.json' with { type: 'json' };

export const i18n = dataIndex.languages.reduce(
  (obj, language) => ({
    ...obj,
    [language]: async () => {
      const module = await import(`./data/${language}.json`);
      return module.default || module;
    },
  }),
  {} as Record<string, () => Promise<Record<string, string>>>
);

