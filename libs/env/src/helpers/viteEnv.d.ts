import { EnvData } from '../lib/EnvData.js';
type ResolveArg<K extends keyof EnvData = keyof EnvData> = K | {
    resolve: string;
};
export declare function viteEnv<K extends keyof EnvData>(arg: ResolveArg<K>): string;
export {};
//# sourceMappingURL=viteEnv.d.ts.map