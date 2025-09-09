import { extractI18nData } from '../helpers/extractI18nData.js';
type Source = ReturnType<typeof extractI18nData>;
export declare class Sync {
    rootDir: string;
    outDir: string;
    static id({ lib, component, language, }: {
        lib: string;
        component: string;
        language: string;
    }): string;
    constructor(rootDir: string, outDir: string);
    getTargetPath(language: string): string;
    getIndexPath(): string;
    /**
     * Returns all i18n files in all directories
     */
    getSources(): Promise<{
        filePath: string;
        lib: string;
        component: string;
        language: string;
    }[]>;
    /**
     * All source files are crawled, and their values are merged into a single file
     * per language. Any data in existing target files is lost.
     */
    up(): Promise<void>;
    /**
     * All source files are crawled and their values are replaced by the values held
     * in the corresponding target file. Any additional data in source files is lost.
     */
    down(): Promise<void>;
    createIndexFile(languages: string[]): Promise<void>;
    createHookFile(source: Source): Promise<void>;
}
export {};
//# sourceMappingURL=Sync.d.ts.map