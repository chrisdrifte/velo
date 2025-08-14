export const genZone = () => {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const r = () => A[Math.floor(Math.random() * 26)];
  return `${r()}${r()}${r()}`;
};
