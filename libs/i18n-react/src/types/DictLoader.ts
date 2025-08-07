import { Language } from '@velo/i18n-config';
import { Module } from './Module';

export type DictLoader<T> = (language: Language) => Promise<Module<T>>;
