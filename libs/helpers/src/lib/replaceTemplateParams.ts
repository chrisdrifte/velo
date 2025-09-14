export const replaceTemplateParams = (
  pathTemplate: string,
  params: Record<string, unknown> = {},
) => {
  const path = Object.entries(params).reduce(
    (path, [key, value]) =>
      path.replace(new RegExp(`:${key}`, 'g'), String(value)),
    pathTemplate,
  );

  return path;
};