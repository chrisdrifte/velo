type ContextualDataValue = string | number | boolean;

export type ContextualData = Record<
  string,
  Record<string, ContextualDataValue | ContextualDataValue[]>
>;
