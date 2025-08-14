export const isIsoDatetime = (v: string) => !Number.isNaN(Date.parse(v));
