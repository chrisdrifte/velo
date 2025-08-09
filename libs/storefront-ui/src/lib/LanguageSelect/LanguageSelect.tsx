import { Language, languages } from '@velo/i18n';
import { DictProps, useDict } from '@velo/i18n-react';

export type LanguageSelectDict = Record<'label' | Language, string>;

export type LanguageSelectProps = DictProps<LanguageSelectDict>;

export function LanguageSelect({
  dictLoader = (language) =>
    import(`./${LanguageSelect.name}.${language}.json`),
}: LanguageSelectProps) {
  const d = useDict<LanguageSelectDict>({
    key: LanguageSelect.name,
    loader: dictLoader,
  });

  return (
    <aside>
      <h5>{d('label')}</h5>
      <nav className="flex space-x-4">
        {languages.map((language) => (
          <button key={language}>{d(language)}</button>
        ))}
      </nav>
    </aside>
  );
}
