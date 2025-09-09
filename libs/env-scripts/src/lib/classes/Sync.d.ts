export declare class Sync {
    /** Read schema defaults once; used for all generators. */
    private getSchemaDefaults;
    /** Write .env.production.local from defaults + empty for optionals (so we can preserve existing). */
    writeProdEnv(): Promise<void>;
    /** Write .env.dev.local from defaults + dev transform for *_INTERNAL + empty for optionals. */
    writeDevEnv(): Promise<void>;
    /** Generate libs/env-types/src/__generated__/process.d.ts (all strings; optionals marked with ?:). */
    writeProcessDts(): Promise<void>;
    /** Generate .github/workflows/_setup-env.yml mapping each key to ${{ secrets.KEY }}. */
    writeReusableWorkflow(): Promise<void>;
    /** Generate a precomputed Vite define map for *_PUBLIC keys (dev + prod). */
    writeClientDefineTs(): Promise<void>;
    /** Full sync. */
    run(): Promise<void>;
}
//# sourceMappingURL=Sync.d.ts.map