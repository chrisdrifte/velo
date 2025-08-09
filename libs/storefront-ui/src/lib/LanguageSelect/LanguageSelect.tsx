import { languages } from '@velo/i18n';
import { useLanguageSelectDict } from './useLanguageSelectDict.gen';

export function LanguageSelect() {
  const d = useLanguageSelectDict();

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
