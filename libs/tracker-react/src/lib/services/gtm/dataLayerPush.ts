export const dataLayerPush = (value: unknown) => {
  const _window = globalThis as unknown as Record<string, unknown[]>;
  _window.dataLayer ??= [];
  _window.dataLayer.push(value);
};
