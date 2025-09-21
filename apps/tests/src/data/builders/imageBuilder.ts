import test from '@playwright/test';
import { uniqueString } from '../../helpers/uniqueString';

export const imageBuilder = (
  overrides?: Partial<{ language: string; fileName: string }>,
) => {
  const fileName =
    overrides?.fileName ??
    `e2e-${uniqueString('asset')}-${test.info().parallelIndex}.png`;

  return {
    language: overrides?.language ?? 'en',
    file: {
      name: fileName,
      mimeType: 'image/png',
      buffer: Buffer.from(
        // 1x1 pixel PNG
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAAXNSR0IArs4c6QAAAA1JREFUGFdj+P///38ACfsD/QFTOVMAAAAASUVORK5CYII=',
        'base64',
      ),
    },
  };
};
