import { readDir } from '../helpers/readDir.js';
import { extractI18nData } from '../helpers/extractI18nData.js';
import { findI18nFiles } from '../helpers/findI18nFiles.js';
import { readJsonFile } from '../helpers/readJsonFile.js';
import { writeJsonFile } from '../helpers/writeJsonFile.js';
import { writeFile } from '../helpers/writeFile.js';

import path from 'node:path';

type I18nData = ReturnType<typeof extractI18nData>;

type MergedData = {
  [language: string]: {
    [lib: string]: { [component: string]: { [message: string]: string } };
  };
};

/**
 * Syncs language strings between source files in the code and a single merged
 * file per language.
 *
 * @example
 *
 * During an up sync operation, strings are written from source files
 *
 * ```ts
 * # Source files
 *
 * # /libs/ui/Button/Button.en.json
 * {
 *   "text": "Click me"
 * }
 *
 * # /libs/ui/Slider/Slider.en.json
 * {
 *   "prev": "Previous"
 *   "next": "Next"
 * }
 *
 * # Resulting target file after sync.execute("up")
 *
 * # /libs/i18n/src/data/en.json
 * {
 *   "Button": {
 *     "text": "Click me"
 *   },
 *   "Slider": {
 *     "prev": "Previous"
 *     "next": "Next"
 *   },
 * }
 * ```
 *
 * @example
 *
 * During a down sync operation, strings are written *to* source files
 *
 * ```ts
 * # Source files
 *
 * # /libs/ui/Button/Button.en.json
 * {
 *   "text": "Click me"
 * }
 *
 * # /libs/ui/Slider/Slider.en.json
 * {
 *   "prev": "Previous"
 *   "next": "Next"
 * }
 *
 * # Target file
 *
 * # /libs/i18n/src/data/en.json
 * {
 *   "Button": {
 *     "text": "Click here" <------ different text
 *   },
 *   "Slider": {
 *     "prev": "Previous"
 *     "next": "Next"
 *   },
 * }
 *
 * # Resulting source file after sync.execute("down")
 *
 * # /libs/ui/Button/Button.en.json
 * {
 *   "text": "Click here" <------ text has been updated
 * }
 * ```
 *
 * ### Artifacts
 *
 * | Artifact                              | Purpose                                                        |
 * | ------------------------------------- | -------------------------------------------------------------- |
 * | `/libs/i18n/src/data/{language}.json` | Contains all strings for each language present in source files |
 * | `/libs/i18n/src/data/index.json`      | An object of languages present in source files                 |
 *
 */
export class Sync {
  static id({
    lib,
    component,
    language,
  }: {
    lib: string;
    component: string;
    language: string;
  }) {
    return `${lib}:${component}:${language}`;
  }

  constructor(public rootDir: string, public outDir: string) {}

  public getTargetPath(language: string) {
    return `${this.outDir}/${language}.json`;
  }

  public getIndexPath() {
    return path.join(this.outDir, '../index.gen.ts');
  }

  /**
   * Returns all i18n files in all directories
   */
  public async getSources() {
    const files = await findI18nFiles(this.rootDir);
    const sources = new Map<string, I18nData>();

    for (const file of files) {
      const i18nData = extractI18nData(file);

      const sourceId = Sync.id(i18nData);

      if (sources.has(sourceId)) {
        throw new Error(
          `Component names must be unique within their lib, but ${i18nData.component} appears more than once`
        );
      }

      sources.set(sourceId, i18nData);
    }

    return [...sources.values()];
  }

  /**
   * All source files are crawled, and their values are merged into a single file
   * per language. Any data in existing target files is lost.
   */
  public async up() {
    const sources = await this.getSources();
    let mergedData: MergedData = {};

    for (const source of sources) {
      mergedData = {
        ...mergedData,
        [source.language]: {
          ...mergedData[source.language],
          [source.lib]: {
            ...mergedData[source.language]?.[source.lib],
            [source.component]: await readJsonFile(source.filePath),
          },
        },
      };
    }

    // write target files
    const languages = new Set<string>();

    for (const [language, data] of Object.entries(mergedData)) {
      const targetPath = this.getTargetPath(language);
      await writeJsonFile(targetPath, data);

      languages.add(language);
    }

    // write index file
    await this.createIndexFile([...languages]);
  }

  /**
   * All source files are crawled and their values are replaced by the values held
   * in the corresponding target file. Any additional data in source files is lost.
   */
  public async down() {
    const targetFiles = await readDir(this.outDir);

    const languages = targetFiles
      .map((targetPath) => targetPath.match(/([a-z]{2})\.json$/)?.[1])
      .filter((language): language is string => !!language);

    const mergedData: MergedData = {};

    for (const language of languages) {
      const targetPath = this.getTargetPath(language);
      mergedData[language] = await readJsonFile(targetPath);
    }

    const sources = await this.getSources();
    const filePathTemplates = new Set<string>();

    for (const source of sources) {
      filePathTemplates.add(
        source.filePath.replace(/\.([a-z]{2})\.json$/, '.{language}.json')
      );
    }

    for (const filePathTemplate of filePathTemplates) {
      for (const language of languages) {
        const filePath = filePathTemplate.replace('{language}', language);
        const { lib, component } = extractI18nData(filePath);

        const data = mergedData[language]?.[lib]?.[component];

        if (!data) {
          console.warn(
            `Data from ${filePath} is missing -- you may need to sync translations up`
          );
        }

        // write source file
        await writeJsonFile(filePath, data);
      }
    }

    // write index file
    await this.createIndexFile(languages);
  }

  public async createIndexFile(languages: string[]) {
    const indexPath = this.getIndexPath();
    const code = `
/** This file is automatically generated by \`nx sync\` - do not edit! */

${languages
  .map(
    (language) =>
      `import ${language} from "./data/${language}.json" with { type: "json" };`
  )
  .join('\n')}

export const languages = [
${languages.map((language) => `  '${language}',`).join('\n')}
] as const;

export type Language = (typeof languages)[number];

export const i18n = {
${languages.map((language) => `  ${language},`).join('\n')}
} 

// @ts-expect-error warn devs who don't understand bundling
if(typeof window !== "undefined") {
  console.warn("All translations are present in client bundle")
}
    `.trim();

    await writeFile(indexPath, code);
  }
}
