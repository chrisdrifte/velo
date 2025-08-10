export type TrackerContextValue = {
  context: Record<string, unknown>;
  addContext: (context: object) => void;
  deleteContext: (key: string) => void;
  clearContext: () => void;
};
